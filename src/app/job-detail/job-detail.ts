import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { JobService } from '../job.service';

@Component({
  selector: 'app-job-detail',
  imports: [RouterLink],
  templateUrl: './job-detail.html',
  styleUrl: './job-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobDetail {
  private route = inject(ActivatedRoute);
  private jobService = inject(JobService);

  private readonly id = Number(this.route.snapshot.paramMap.get('id'));

  protected readonly job = computed(() => this.jobService.getJobById(this.id));

  constructor() {
    if (this.jobService.jobs().length === 0) {
      this.jobService.loadJobs();
    }
  }
}