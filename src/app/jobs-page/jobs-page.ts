import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { JobCard } from '../job-card/job-card';
import { JobService } from '../job.service';
import { FormControl, FormGroup, Validators , ReactiveFormsModule} from '@angular/forms';

@Component({
  selector: 'app-jobs-page',
  imports: [JobCard,ReactiveFormsModule],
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

  private readonly form = new FormGroup({
    company : new FormControl('',[Validators.required]),
    role : new FormControl('',[Validators.required])
  })


  protected onSubmit(){
    if(this.form.invalid) 
      return
    this.jobService.addJob(this.form.controls.company.value ?? '',this.form.controls.role.value ?? '')
    this.form.reset()
  }

  
  get companyInvalid(): boolean {
    const c = this.form.controls.company;
    return c.invalid && c.touched;
  }

  get roleInvalid(): boolean {
    const c = this.form.controls.role;
    return c.invalid && c.touched;
  }




}