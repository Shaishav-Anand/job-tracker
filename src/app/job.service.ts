import { Service, signal } from '@angular/core';
import { Job, JobStatus } from './job.model';

function getNextStatus(current: JobStatus): JobStatus {
  if (current === 'applied') {
    return 'interview';
  }
  if (current === 'interview') {
    return 'offer';
  }
  return current;
}

@Service()
export class JobService {
  private readonly _jobs = signal<Job[]>([
    { id: 1, company: 'XYZ', role: 'Angular Developer', status: 'applied' },
    { id: 2, company: 'ABC', role: 'Frontend Engineer', status: 'interview' },
    { id: 3, company: 'Acme', role: 'UI Developer', status: 'offer' },
  ]);

  readonly jobs = this._jobs.asReadonly();

  updateStatus(id: number): void {
    this._jobs.update((jobs) =>
      jobs.map((job) =>
        job.id === id ? { ...job, status: getNextStatus(job.status) } : job,
      ),
    );
  }
}