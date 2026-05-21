export type JobStatus =
  | 'Applied'
  | 'Resume Reviewed'
  | 'Shortlisted'
  | 'Assessment Scheduled'
  | 'Assessment Completed'
  | 'Technical Interview Scheduled'
  | 'Technical Interview Completed'
  | 'HR Interview Scheduled'
  | 'HR Interview Completed'
  | 'Final Round Scheduled'
  | 'Offer Extended'
  | 'Selected'
  | 'Rejected'
  | 'Ghosted'
  | 'On Hold'
  | 'Withdrawn'
  | 'Position Closed';

export interface Job {
  id: string;
  user_id: string;
  company_name: string;
  job_role: string;
  status: JobStatus;
  applied_date: string;
  notes: string;
  created_at: string;
}

export interface JobEvent {
  id: string;
  job_id: string;
  user_id: string;
  event_name: string;
  event_date: string;
  event_type: string;
  notes: string;
  created_at: string;
  jobs?: {
    company_name: string;
    job_role: string;
  };
}
