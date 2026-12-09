import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { JobCard } from './job-card/job-card';
import { Job } from './job.model';

@Component({
  imports: [RouterOutlet, JobCard],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('job-tracker');
  protected readonly jobs = signal<Job[]>([
    { id: 1, company: 'XYZ', role: 'Angular Developer', status: 'applied' },
    { id: 2, company: 'ABC', role: 'Frontend Engineer', status: 'interview' },
    { id: 3, company: 'PQR', role: 'UI Developer', status: 'offer' },
    { id: 4, company: 'HCL', role: 'UI Developer', status: 'offer' },
  ]);
}