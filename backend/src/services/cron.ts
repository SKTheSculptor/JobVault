import cron from 'node-cron';
import { supabaseAdmin } from '../config/supabase';
import { sendEmail } from './notifications';

export const startCronJobs = () => {
  // Run every minute
  cron.schedule('* * * * *', async () => {
    const now = new Date().toISOString();

    // Get unsent reminders that are due
    const { data: reminders, error } = await supabaseAdmin
      .from('reminders')
      .select(`
        *,
        events (
          event_name,
          event_date,
          jobs (company_name, job_role)
        )
      `)
      .eq('sent', false)
      .lte('reminder_time', now);

    if (error) {
      console.error('Error fetching reminders:', error);
      return;
    }

    if (reminders && reminders.length > 0) {
      console.log(`[Cron] Found ${reminders.length} reminders to process`);
    }

    for (const reminder of reminders || []) {
      const { events, reminder_type } = reminder;
      const job = (events as any)?.jobs;
      
      if (!events || !job) {
        console.warn(`[Cron] Skipping reminder ${reminder.id} due to missing event/job data`);
        continue;
      }

      const eventName = (events as any).event_name;
      const eventDate = new Date((events as any).event_date);
      const companyName = job.company_name;
      const jobRole = job.job_role;
      
      const formattedDate = eventDate.toLocaleDateString('en-IN', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      const formattedTime = eventDate.toLocaleTimeString('en-IN', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });

      const emailSubject = `Upcoming Interview: ${eventName} at ${companyName}`;
      
      try {
        // ATOMIC CHECK: Mark as sent BEFORE processing to prevent duplicates
        // Using .select() to verify we actually were the ones to update it
        const { data: updatedReminders, error: updateError } = await supabaseAdmin
          .from('reminders')
          .update({ 
            sent: true, 
            sent_at: new Date().toISOString() 
          })
          .eq('id', reminder.id)
          .eq('sent', false) // Extra safety: only update if still unsent
          .select();

        if (updateError || !updatedReminders || updatedReminders.length === 0) {
          // If update failed or returned no rows, it means another process 
          // (or another cron run) already handled this reminder.
          console.log(`[Cron] Skipping reminder ${reminder.id} - already processed by another instance.`);
          continue;
        }

        if (reminder_type === 'Email') {
          console.log(`[Cron] Processing Email reminder for user ${reminder.user_id}`);
          const { data: userData, error: userError } = await supabaseAdmin.auth.admin.getUserById(reminder.user_id);
          
          if (userError || !userData?.user) {
            console.error(`[Cron] Could not find email for user ${reminder.user_id}:`, userError?.message);
            continue;
          }

          const email = userData.user.email;
          const fullName = userData.user.user_metadata?.full_name || 'User';

          if (email) {
            const personalEmailContent = `
Hello ${fullName},

This is a reminder from JobVault regarding your upcoming event:

Event: ${eventName}
Company: ${companyName}
Role: ${jobRole}
Date: ${formattedDate}
Time: ${formattedTime}

Good luck with your preparation!

Best regards,
The JobVault Team
            `.trim();

            console.log(`[Cron] Sending email to ${email}...`);
            await sendEmail(email, emailSubject, personalEmailContent);
            console.log(`[Cron] Email sent successfully to ${email}`);
          } else {
            console.warn(`[Cron] User ${reminder.user_id} has no email address`);
          }
        }
      } catch (err: any) {
        console.error(`[Cron] Error processing reminder ${reminder.id}:`, err.message);
        
        // OPTIONAL: If sending failed, we could potentially set sent=false again
        // but it's safer to avoid spamming if the failure was actually a timeout 
        // that succeeded on the SMTP side.
      }
    }
  });
};
