import { Router } from 'express';
import { supabaseAdmin } from '../config/supabase';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

// Get all events for the user
router.get('/', async (req: any, res) => {
  const { data, error } = await supabaseAdmin
    .from('events')
    .select('*, jobs(company_name, job_role)')
    .eq('user_id', req.user.id)
    .order('event_date', { ascending: true });

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

// Create an event and set up reminders
router.post('/', async (req: any, res) => {
  const { job_id, event_name, event_date, event_type, notes } = req.body;

  const { data: eventData, error: eventError } = await supabaseAdmin
    .from('events')
    .insert([
      {
        job_id,
        user_id: req.user.id,
        event_name,
        event_date,
        event_type,
        notes
      }
    ])
    .select();

  if (eventError) return res.status(400).json({ error: eventError.message });
  
  const event = eventData[0];

  // Automatically create reminders (24h and 1h before)
  const eventDateObj = new Date(event_date);
  const reminderTimes = [
    { type: 'Email', time: new Date(eventDateObj.getTime() - 24 * 60 * 60 * 1000) },
    { type: 'Email', time: new Date(eventDateObj.getTime() - 1 * 60 * 60 * 1000) },
  ];

  const remindersToInsert = reminderTimes.map(r => ({
    event_id: event.id,
    user_id: req.user.id,
    reminder_type: r.type,
    reminder_time: r.time,
  }));

  await supabaseAdmin.from('reminders').insert(remindersToInsert);

  res.status(201).json(event);
});

// Delete an event
router.delete('/:id', async (req: any, res) => {
  const { id } = req.params;

  const { error } = await supabaseAdmin
    .from('events')
    .delete()
    .eq('id', id)
    .eq('user_id', req.user.id);

  if (error) return res.status(400).json({ error: error.message });
  res.json({ message: 'Event deleted successfully' });
});

export default router;
