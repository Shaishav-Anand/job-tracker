import { Service, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Job, JobStatus } from './job.model';

const STORAGE_KEY = 'job-tracker-jobs';

function getNextStatus(current: JobStatus): JobStatus {
  if (current === 'applied') return 'interview';
  if (current === 'interview') return 'offer';
  return current;
}

@Service()
export class JobService {
  private http = inject(HttpClient);

  private readonly _jobs = signal<Job[]>([]);
  readonly jobs = this._jobs.asReadonly();

  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();

  loadJobs(): void {
    // Pehle localStorage check
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      this._jobs.set(JSON.parse(stored));
      return;
    }

    // localStorage khaali — jobs.json fetch
    this._loading.set(true);
    this.http.get<Job[]>('jobs.json').subscribe((data) => {
      this._jobs.set(data);
      this.save();
      this._loading.set(false);
    });
  }

  addJob(company: string, role: string): void {
    const newJob: Job = {
      id: Date.now(),
      company,
      role,
      status: 'applied',
    };
    this._jobs.update((jobs) => [...jobs, newJob]);
    this.save();
  }

  updateStatus(id: number): void {
    this._jobs.update((jobs) =>
      jobs.map((job) =>
        job.id === id ? { ...job, status: getNextStatus(job.status) } : job,
      ),
    );
    this.save();
  }

  setStatus(id: number, status: JobStatus): void {
    this._jobs.update((jobs) =>
      jobs.map((job) =>
        job.id === id ? { ...job, status } : job,
      ),
    );
    this.save();
  }

  getJobById(id: number): Job | undefined {
    return this._jobs().find((job) => job.id === id);
  }

  private save(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this._jobs()));
  }

  deleteJob(id: number): void {
    this._jobs.update((jobs) => jobs.filter((job) => job.id !== id));
    this.save();
  }
}