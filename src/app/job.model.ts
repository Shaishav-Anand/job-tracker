export type JobStatus = 'applied' | 'interview' | 'offer' | 'rejected';

export interface Job {
  id: number;
  company: string;
  role: string;
  status: JobStatus;
}