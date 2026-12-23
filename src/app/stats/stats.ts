import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { JobService } from '../job.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-stats',
  imports: [RouterLink],
  templateUrl: './stats.html',
  styleUrl: './stats.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Stats {
  private jobService = inject(JobService);

  protected getAppliedCount(): number {
    return this.jobService.jobs().filter((j) => j.status === 'applied').length;
  }

  protected getInterviewCount(): number {
    return this.jobService.jobs().filter((j) => j.status === 'interview').length;
  }

  protected getOfferCount(): number {
    return this.jobService.jobs().filter((j) => j.status === 'offer').length;
  }
}