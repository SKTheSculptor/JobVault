import { Job, JobStatus } from '@/types';
import { Calendar, UserCircle, Trash2, Edit2, ChevronDown, CalendarPlus } from 'lucide-react';

interface JobCardProps {
  job: Job;
  onEdit: (job: Job) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, newStatus: JobStatus) => void;
  onAddEvent: (job: Job) => void;
}

const statusColors: Record<string, string> = {
  Applied: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  'Resume Reviewed': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  Shortlisted: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  'Assessment Scheduled': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  'Offer Extended': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  Selected: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  Rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  Ghosted: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
};

const statuses: JobStatus[] = [
  'Applied', 'Resume Reviewed', 'Shortlisted', 'Assessment Scheduled', 
  'Assessment Completed', 'Technical Interview Scheduled', 'Technical Interview Completed',
  'HR Interview Scheduled', 'HR Interview Completed', 'Final Round Scheduled',
  'Offer Extended', 'Selected', 'Rejected', 'Ghosted', 'On Hold', 'Withdrawn', 'Position Closed'
];

export default function JobCard({ job, onEdit, onDelete, onStatusChange, onAddEvent }: JobCardProps) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-md transition-all mb-4 w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Basic Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <h3 className="font-bold text-lg text-gray-900 dark:text-white truncate">
              {job.company_name}
            </h3>
            <span className="hidden md:block text-gray-300 dark:text-gray-700">|</span>
            <p className="text-gray-600 dark:text-gray-400 flex items-center gap-1.5 truncate">
              <UserCircle size={16} className="text-gray-400" />
              {job.job_role}
            </p>
          </div>
          <div className="flex items-center text-xs text-gray-500 dark:text-gray-500 gap-4">
            <div className="flex items-center gap-1">
              <Calendar size={14} />
              <span>Applied: {new Date(job.applied_date).toLocaleDateString()}</span>
            </div>
            {job.notes && (
              <p className="truncate italic hidden sm:block max-w-xs">
                "{job.notes}"
              </p>
            )}
          </div>
        </div>

        {/* Status Dropdown (Quick Change) */}
        <div className="flex items-center gap-4">
          <div className="relative group">
            <select
              value={job.status}
              onChange={(e) => onStatusChange(job.id, e.target.value as JobStatus)}
              className={`appearance-none pl-3 pr-8 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors outline-none border-none ${statusColors[job.status] || 'bg-gray-100 text-gray-800'}`}
            >
              {statuses.map(s => (
                <option key={s} value={s} className="bg-white text-gray-900 dark:bg-gray-800 dark:text-white">
                  {s}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-50" />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 border-l border-gray-100 dark:border-gray-800 pl-4">
            <button
              onClick={() => onAddEvent(job)}
              className="p-2 text-gray-400 hover:text-green-600 dark:hover:text-green-400 transition-colors"
              title="Add Important Date/Reminder"
            >
              <CalendarPlus size={20} />
            </button>
            <button
              onClick={() => onEdit(job)}
              className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              title="Edit Job"
            >
              <Edit2 size={18} />
            </button>
            <button
              onClick={() => onDelete(job.id)}
              className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
              title="Delete Job"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
