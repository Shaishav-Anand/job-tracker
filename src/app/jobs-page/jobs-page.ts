import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { JobCard } from '../job-card/job-card';
import { JobService } from '../job.service';

@Component({
  selector: 'app-jobs-page',
  imports: [JobCard],
  templateUrl: './jobs-page.html',
  styleUrl: './jobs-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobsPage {

  private jobService = inject(JobService);

  protected readonly jobs = this.jobService.jobs;
  protected readonly loading = this.jobService.loading;

  ngOnInit(){
    this.jobService.loadJobs()
  }

  protected onStatusChange(id: number): void {
    this.jobService.updateStatus(id);
  }
}