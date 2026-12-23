import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Job } from '../job.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-job-card',
  imports: [RouterLink],
  templateUrl: './job-card.html',
  styleUrl: './job-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobCard {
  job = input.required<Job>()

  statusChange = output<number>()
  deleteJob = output<number>()

  protected advanceStatus(): void {
    this.statusChange.emit(this.job().id)
  }

  protected deleteCard(event: Event): void {
    event.stopPropagation();
    this.deleteJob.emit(this.job().id)
  }
}