'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Job, JobStatus } from '@/types';
import Navbar from '@/components/layout/Navbar';
import JobCard from '@/components/dashboard/JobCard';
import AddJobModal from '@/components/dashboard/AddJobModal';
import EditJobModal from '@/components/dashboard/EditJobModal';
import AddEventModal from '@/components/dashboard/AddEventModal';
import { Plus, Search, Filter } from 'lucide-react';

export default function Dashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'All' | 'Ongoing' | 'Selected' | 'Rejected'>('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) console.error('Error fetching jobs:', error);
    else setJobs(data || []);
    setLoading(false);
  };

  const handleAddJob = async (newJob: any) => {
    console.log('Adding job:', newJob);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('jobs')
      .insert([{ ...newJob, user_id: user.id }])
      .select();

    if (error) {
      console.error('Error adding job:', error);
      alert('Failed to add job: ' + error.message);
    } else if (data) {
      setJobs([data[0], ...jobs]);
    }
  };

  const handleUpdateJob = async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('jobs')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) {
      console.error('Error updating job:', error);
      alert('Failed to update job');
    } else {
      setJobs(jobs.map(j => j.id === id ? data[0] : j));
    }
  };

  const handleDeleteJob = async (id: string) => {
    const { error } = await supabase
      .from('jobs')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting job:', error);
    } else {
      setJobs(jobs.filter(j => j.id !== id));
    }
  };

  const handleAddEvent = async (eventData: any) => {
    const { data: { session } } = await supabase.auth.getSession();
    
    // Try both 127.0.0.1 and localhost in case of environment differences
    const urls = [
      process.env.NEXT_PUBLIC_BACKEND_URL,
      'http://127.0.0.1:5000',
      'http://localhost:5000'
    ].filter(Boolean) as string[];

    let lastError = '';

    for (const url of urls) {
      const fullUrl = `${url}/api/events`;
      console.log('Attempting to fetch from:', fullUrl);

      try {
        const response = await fetch(fullUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session?.access_token}`
          },
          body: JSON.stringify(eventData)
        });

        if (response.ok) {
          alert('Event scheduled successfully! Email reminders are set.');
          return;
        }
        
        const errorData = await response.json().catch(() => ({}));
        lastError = errorData.error || `Server responded with ${response.status}`;
      } catch (error: any) {
        console.warn(`Failed to connect to ${url}:`, error.message);
        lastError = 'Backend server is not reachable. Please ensure the backend is running on port 5000.';
      }
    }

    alert(`Error: ${lastError}`);
  };

  const handleStatusChange = async (id: string, newStatus: JobStatus) => {
    const { error } = await supabase
      .from('jobs')
      .update({ status: newStatus })
      .eq('id', id);

    if (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    } else {
      setJobs(jobs.map(j => j.id === id ? { ...j, status: newStatus } : j));
    }
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.company_name.toLowerCase().includes(search.toLowerCase()) ||
                         job.job_role.toLowerCase().includes(search.toLowerCase());
    
    if (filter === 'All') return matchesSearch;
    if (filter === 'Selected') return matchesSearch && job.status === 'Selected';
    if (filter === 'Rejected') return matchesSearch && job.status === 'Rejected';
    if (filter === 'Ongoing') return matchesSearch && !['Selected', 'Rejected', 'Withdrawn', 'Position Closed'].includes(job.status);
    
    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      <Navbar />
      
      <main className="flex-1 md:ml-64 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Your Applications</h1>
              <p className="text-gray-500 dark:text-gray-400">Manage and track your job search progress</p>
            </div>
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-semibold transition-colors"
            >
              <Plus size={20} />
              Add New Job
            </button>
          </div>

          {/* Filters & Search */}
          <div className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 mb-6 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search company or role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
              {['All', 'Ongoing', 'Selected', 'Rejected'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f as any)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    filter === f
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Job Grid */}
          {loading ? (
            <div className="space-y-4 animate-pulse">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-20 bg-gray-200 dark:bg-gray-800 rounded-xl w-full"></div>
              ))}
            </div>
          ) : filteredJobs.length > 0 ? (
            <div className="flex flex-col gap-1">
              {filteredJobs.map(job => (
                <JobCard 
                  key={job.id} 
                  job={job} 
                  onEdit={(job) => {
                    setSelectedJob(job);
                    setIsEditModalOpen(true);
                  }} 
                  onDelete={handleDeleteJob}
                  onStatusChange={handleStatusChange}
                  onAddEvent={(job) => {
                    setSelectedJob(job);
                    setIsEventModalOpen(true);
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-xl border border-dashed border-gray-200 dark:border-gray-800">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-400 mb-4">
                <Search size={32} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No applications found</h3>
              <p className="text-gray-500 dark:text-gray-400">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      </main>

      <AddJobModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAdd={handleAddJob} 
      />

      <EditJobModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedJob(null);
        }}
        onUpdate={handleUpdateJob}
        job={selectedJob}
      />

      <AddEventModal
        isOpen={isEventModalOpen}
        onClose={() => {
          setIsEventModalOpen(false);
          setSelectedJob(null);
        }}
        onAdd={handleAddEvent}
        job={selectedJob}
      />
    </div>
  );
}
