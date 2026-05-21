'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { JobEvent } from '@/types';
import Navbar from '@/components/layout/Navbar';
import { DayPicker } from 'react-day-picker';
import { format, isSameDay } from 'date-fns';
import { Calendar as CalendarIcon, Clock, MapPin, Info, Trash2 } from 'lucide-react';
import 'react-day-picker/dist/style.css';

export default function CalendarPage() {
  const [events, setEvents] = useState<JobEvent[]>([]);
  const [selectedDay, setSelectedDay] = useState<Date | undefined>(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    const { data, error } = await supabase
      .from('events')
      .select('*, jobs(company_name, job_role)')
      .order('event_date', { ascending: true });

    if (error) console.error('Error fetching events:', error);
    else setEvents(data || []);
    setLoading(false);
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event? This will also cancel all scheduled reminders.')) {
      return;
    }

    const { data: { session } } = await supabase.auth.getSession();
    
    const urls = [
      process.env.NEXT_PUBLIC_BACKEND_URL,
      'http://127.0.0.1:5000',
      'http://localhost:5000'
    ].filter(Boolean) as string[];

    let lastError = '';

    for (const url of urls) {
      const fullUrl = `${url}/api/events/${id}`;
      try {
        const response = await fetch(fullUrl, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${session?.access_token}`
          }
        });

        if (response.ok) {
          setEvents(events.filter(e => e.id !== id));
          return;
        }
        
        const errorData = await response.json().catch(() => ({}));
        lastError = errorData.error || `Server responded with ${response.status}`;
      } catch (error: any) {
        console.warn(`Failed to connect to ${url}:`, error.message);
        lastError = 'Backend server is not reachable.';
      }
    }

    alert(`Error: ${lastError}`);
  };

  const selectedDayEvents = events.filter(event => 
    selectedDay && isSameDay(new Date(event.event_date), selectedDay)
  );

  const eventDays = events.map(event => new Date(event.event_date));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      <Navbar />
      
      <main className="flex-1 md:ml-64 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Interview Calendar</h1>
            <p className="text-gray-500 dark:text-gray-400">Keep track of your upcoming assessments and interviews</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Calendar View */}
            <div className="lg:col-span-7 xl:col-span-8 bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
              <div className="flex justify-center calendar-custom">
                <DayPicker
                  mode="single"
                  selected={selectedDay}
                  onSelect={setSelectedDay}
                  modifiers={{ event: eventDays }}
                  modifiersStyles={{
                    event: { fontWeight: 'bold', color: '#2563eb', textDecoration: 'underline' }
                  }}
                  className="dark:text-gray-200"
                />
              </div>
            </div>

            {/* Events for selected day */}
            <div className="lg:col-span-5 xl:col-span-4 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedDay ? format(selectedDay, 'MMMM d, yyyy') : 'Select a day'}
                </h2>
                <span className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 px-2.5 py-0.5 rounded-full text-xs font-medium">
                  {selectedDayEvents.length} Events
                </span>
              </div>

              {selectedDayEvents.length > 0 ? (
                selectedDayEvents.map(event => (
                  <div key={event.id} className="group bg-white dark:bg-gray-900 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 hover:border-blue-200 dark:hover:border-blue-900 transition-colors relative">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white text-lg">{event.event_name}</h3>
                        <p className="text-blue-600 dark:text-blue-400 font-medium">{event.jobs?.company_name}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-1 rounded text-xs">
                          {event.event_type}
                        </span>
                        <button 
                          onClick={() => handleDeleteEvent(event.id)}
                          className="text-gray-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100"
                          title="Delete Event"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center gap-2">
                        <Clock size={16} className="text-gray-400" />
                        <span>{format(new Date(event.event_date), 'hh:mm a')}</span>
                      </div>
                      {event.notes && (
                        <div className="flex items-start gap-2 mt-3 pt-3 border-t border-gray-50 dark:border-gray-800">
                          <Info size={16} className="text-gray-400 mt-0.5" />
                          <p className="italic">"{event.notes}"</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700">
                  <p className="text-gray-500 dark:text-gray-400">No events scheduled for this day</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      
      <style jsx global>{`
        .calendar-custom .rdp {
          --rdp-cell-size: 50px;
          --rdp-accent-color: #2563eb;
          --rdp-background-color: #dbeafe;
          margin: 0;
        }
        .dark .calendar-custom .rdp {
          --rdp-accent-color: #3b82f6;
          --rdp-background-color: #1e3a8a;
        }
      `}</style>
    </div>
  );
}
