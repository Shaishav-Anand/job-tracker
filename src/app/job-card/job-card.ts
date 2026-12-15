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
  // job = input.required<Job>();    //@Input({required : true}) job! : Job  ---> '!' is to tell the angular to assign it at runtime

  job = input.required<Job>()

  statusChangeChild = output<number>()
  deleteCardIdChild = output<number>()

  deleteCard(e:any){
    this.deleteCardIdChild.emit(e)
  }

  advanceStatus(): void{
    this.statusChangeChild.emit(this.job().id)
  }

}