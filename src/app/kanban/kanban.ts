import { Component, input, output } from '@angular/core';
import { Job, JobStatus } from '../job.model';
import { CdkDrag, CdkDragDrop , CdkDropList , CdkDropListGroup} from '@angular/cdk/drag-drop';
import { JobCard } from '../job-card/job-card';

interface Column{
  status : JobStatus,
  title : string
}

@Component({
  imports: [CdkDrag, CdkDropList, CdkDropListGroup, JobCard],
  selector: 'app-kanban',
  styleUrl: './kanban.css',
  templateUrl: './kanban.html',
})
export class Kanban {

  jobs = input.required<Job[]>()

  statusChange = output<number>()
  drop = output<{id : number , status : JobStatus}>()

  protected readonly columns : Column[] = [
    {status : 'applied' , title : 'Applied'},
    {status : 'interview' , title : 'Interview' },
    {status : 'offer' , title : 'Offer' },
    {status : 'rejected' , title : 'Rejected' }
  ]

  protected jobsFor(status : JobStatus) : Job[]{
    return this.jobs().filter(job => job.status === status)
  }

  protected onDrop(event : CdkDragDrop<JobStatus>) : void{
    if(event.previousContainer === event.container){
      return
    }

    const jobId = Number(event.item.data)
    const newStatus = event.container.data
    this.drop.emit({id : jobId , status : newStatus})

  }



}
