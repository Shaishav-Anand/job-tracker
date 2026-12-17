import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { JobCard } from '../job-card/job-card';
import { JobService } from '../job.service';
import { Job } from '../job.model';
import { FormControl, FormGroup, Validators , ReactiveFormsModule} from '@angular/forms';
import { debounceTime, distinctUntilChanged, single } from 'rxjs';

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
  
  private readonly searchTerm = signal('')

  protected readonly searchControl = new FormControl('', {nonNullable : true})

  constructor(){
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
    )
          .subscribe((data)=>{
            this.searchTerm.set(data)
          })
  }

  ngOnInit(){
    this.jobService.loadJobs()
  }

  protected get filteredJobs(): Job[] {
    const term = this.searchTerm().toLowerCase()
    if(!term){
      return this.jobs()
    }

    return this.jobs().filter((job)=>
      job.company.toLowerCase().includes(term)
    )
    
  }

  protected onStatusChange(id: number): void {
    this.jobService.updateStatus(id);
  }

  protected deleteCardChange(num : number){
    this.jobService.deleteUpdateCard(num)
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

  hasUnsavedChanges(){
    return this.form.dirty;
  }




}