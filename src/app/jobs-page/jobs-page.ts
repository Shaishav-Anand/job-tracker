import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Kanban } from '../kanban/kanban';
import { JobService } from '../job.service';
import { Job, JobStatus } from '../job.model';
import { debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-jobs-page',
  imports: [ReactiveFormsModule, Kanban],   // JobCard hatao — Kanban ke andar hai
  templateUrl: './jobs-page.html',
  styleUrl: './jobs-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobsPage implements OnInit {
  private jobService = inject(JobService);

  protected readonly jobs = this.jobService.jobs;
  protected readonly loading = this.jobService.loading;

  protected readonly form = new FormGroup({
    company: new FormControl('', [Validators.required]),
    role: new FormControl('', [Validators.required]),
  });

  protected readonly searchControl = new FormControl('', { nonNullable: true });
  private readonly searchTerm = signal('');

  constructor() {
    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
      )
      .subscribe((term) => {
        this.searchTerm.set(term);
      });
  }

  ngOnInit(): void {
    this.jobService.loadJobs();
  }

  protected get filteredJobs(): Job[] {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.jobs();
    return this.jobs().filter((j) => j.company.toLowerCase().includes(term));
  }

  protected onStatusChange(id: number): void {
    this.jobService.updateStatus(id);
  }

  protected onKanbanDrop(event: { id: number; status: JobStatus }): void {
    this.jobService.setStatus(event.id, event.status);
  }

  protected onSubmit(): void {
    if (this.form.invalid) return;
    const company = this.form.controls.company.value ?? '';
    const role = this.form.controls.role.value ?? '';
    this.jobService.addJob(company, role);
    this.form.reset();
  }

  hasUnsavedChanges(): boolean {
    const company = (this.form.controls.company.value ?? '').trim();
    const role = (this.form.controls.role.value ?? '').trim();
    return company !== '' || role !== '';
  }

  protected onDelete(id: number): void {
    if (confirm('Delete this job application?')) {
      this.jobService.deleteJob(id);
    }
  }

}