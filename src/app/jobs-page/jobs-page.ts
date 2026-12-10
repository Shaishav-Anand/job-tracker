import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { JobCard } from '../job-card/job-card';
import { Job, JobStatus } from '../job.model';

function getNextStatus(current: JobStatus): JobStatus {
  if (current === 'applied') {
    return 'interview';
  }
  if (current === 'interview') {
    return 'offer';
  }
  return current;
}

@Component({
  selector: 'app-jobs-page',
  imports: [JobCard],
  templateUrl: './jobs-page.html',
  styleUrl: './jobs-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobsPage {
  protected readonly jobs = signal<Job[]>([
    { id: 1, company: 'XYZ', role: 'Angular Developer', status: 'applied' },
    { id: 2, company: 'ABC', role: 'Frontend Engineer', status: 'interview' },
    { id: 3, company: 'Acme', role: 'UI Developer', status: 'offer' },
  ]);

  protected onStatusChange(id: number): void {
    const currentJobs = this.jobs();
    const updatedJobs = currentJobs.map((job) => {
      if (job.id === id) {
        const newStatus = getNextStatus(job.status);
        return { ...job, status: newStatus };
      }
      return job;
    });
    this.jobs.set(updatedJobs);
  }
}