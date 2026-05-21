'use client';

import { useState } from 'react';
import { X, Calendar, Bell } from 'lucide-react';
import { Job } from '@/types';

interface AddEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (event: any) => void;
  job: Job | null;
}

const eventTypes = [
  'Assessment Scheduled',
  'Technical Interview',
  'HR Interview',
  'Final Round',
  'Follow-up Call',
  'Other'
];

export default function AddEventModal({ isOpen, onClose, onAdd, job }: AddEventModalProps) {
  const initialFormState = {
    event_name: '',
    event_date: '',
    event_time: '10:00',
    event_type: 'Technical Interview',
    notes: ''
  };

  const [formData, setFormData] = useState(initialFormState);

  if (!isOpen || !job) return null;

  const handleClose = () => {
    setFormData(initialFormState);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Combine date and time into a single ISO string
    const fullDateTime = new Date(`${formData.event_date}T${formData.event_time}`);
    
    onAdd({
      job_id: job.id,
      event_name: formData.event_name,
      event_date: fullDateTime.toISOString(),
      event_type: formData.event_type,
      notes: formData.notes
    });
    
    handleClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-800">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add Important Date</h2>
            <p className="text-sm text-gray-500">For {job.company_name}</p>
          </div>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl flex gap-3 items-start mb-4 border border-blue-100 dark:border-blue-800">
            <Bell className="text-blue-600 dark:text-blue-400 mt-0.5" size={20} />
            <p className="text-xs text-blue-800 dark:text-blue-300 leading-relaxed">
              <strong>Automated Reminders:</strong> Adding this event will automatically schedule email reminders for you 24 hours and 1 hour before the event starts.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Event Name</label>
            <input
              required
              type="text"
              placeholder="e.g. Technical Round 1"
              value={formData.event_name}
              onChange={(e) => setFormData({...formData, event_name: e.target.value})}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Date</label>
              <input
                required
                type="date"
                value={formData.event_date}
                onChange={(e) => setFormData({...formData, event_date: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Time</label>
              <input
                required
                type="time"
                value={formData.event_time}
                onChange={(e) => setFormData({...formData, event_time: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Event Type</label>
            <select
              value={formData.event_type}
              onChange={(e) => setFormData({...formData, event_type: e.target.value})}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {eventTypes.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Notes (Optional)</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              rows={3}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              placeholder="Meeting link, interviewer name, etc."
            ></textarea>
          </div>

          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2"
            >
              <Calendar size={18} />
              Schedule Event
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
