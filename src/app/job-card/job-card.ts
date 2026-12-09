import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Job } from '../job.model';

@Component({
  selector: 'app-job-card',
  imports: [],
  templateUrl: './job-card.html',
  styleUrl: './job-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobCard {
  job = input.required<Job>();    //@Input({required : true}) job! : Job  ---> '!' is to tell the angular to assign it at runtime

}