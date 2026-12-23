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
  deleteCardIdChild = output<number>()

  deleteCard(e: any) {
    this.deleteCardIdChild.emit(e)
  }

  advanceStatus(): void {
    this.statusChange.emit(this.job().id)
  }
}