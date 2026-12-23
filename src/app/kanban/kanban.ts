import { Component, input, output } from '@angular/core';
import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { Job, JobStatus } from '../job.model';
import { JobCard } from '../job-card/job-card';

interface Column {
  status: JobStatus;
  title: string;
}

@Component({
  selector: 'app-kanban',
  imports: [CdkDrag, CdkDropList, CdkDropListGroup, JobCard],
  templateUrl: './kanban.html',
  styleUrl: './kanban.css',
})
export class Kanban {
  jobs = input.required<Job[]>();

  statusChange = output<number>();
  drop = output<{ id: number; status: JobStatus }>();
  delete = output<number>();          // ← naya — bubble up

  protected readonly columns: Column[] = [
    { status: 'applied', title: 'Applied' },
    { status: 'interview', title: 'Interview' },
    { status: 'offer', title: 'Offer' },
    { status: 'rejected', title: 'Rejected' },
  ];

  protected jobsFor(status: JobStatus): Job[] {
    return this.jobs().filter((job) => job.status === status);
  }

  protected onDrop(event: CdkDragDrop<JobStatus>): void {
    if (event.previousContainer === event.container) return;
    const jobId = event.item.data as number;
    const newStatus = event.container.data;
    this.drop.emit({ id: jobId, status: newStatus });
  }
}