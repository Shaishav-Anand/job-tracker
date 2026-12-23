import { inject, Service, signal } from '@angular/core';
import { Job, JobStatus } from './job.model';
import { HttpClient } from '@angular/common/http';
import { tick } from '@angular/core/testing';
import { catchError, of } from 'rxjs';

function getNextStatus(current: JobStatus): JobStatus {
  if (current === 'applied') {
    return 'interview';
  }
  if (current === 'interview') {
    return 'offer';
  }
  return current;
}

@Service()
export class JobService {
  
  private http = inject(HttpClient)

  private readonly _jobs = signal<Job[]>([])  //Line 1: _jobs ek writable signal hai. Isme .set() aur .update() se value badal sakte ho. Ye private hai, to sirf isi class ke andar change ho sakta hai.
  readonly jobs = this._jobs.asReadonly();    //Line 2: jobs iska read-only version hai. Bahar ka koi bhi (component, template) isko sirf padh sakta hai, .set() ya .update() nahi kar sakta. Ye public hai.

  private _loading = signal<Boolean>(false)
  readonly loading = this._loading.asReadonly();

  // loadJobs() {
  //   this._loading.set(true);

  //   this.http.get<Job[]>('jobs.json').subscribe((data) => {
  //     this._jobs.set(data);
  //     this._loading.set(false);
  //   })
  // }

  loadJobs(){
    const dataFromServer = this.http.get<Job[]>('jobs.json')

    dataFromServer
      .subscribe((data)=>{
        this._jobs.set(data)
        this._loading.set(false)
      }
      )

  }

  updateStatus(id: number): void {
    this._jobs.update((jobs) =>
      jobs.map((job) =>
        job.id === id ? { ...job, status: getNextStatus(job.status) } : job,
      ),
    );
  }

  deleteUpdateCard(idNumber : number){
    this._jobs.update((job)=>
      job.filter((eachJob)=> eachJob.id !== idNumber)
    )
  }

  addJob(company : string,role : string): void{

    const newJob: Job = {
      id : Date.now(),
      company : company,
      role : role,
      status : 'applied'
    }

    this._jobs.update((jobs)=>[...jobs,newJob])

  }

  getJobById(id:number){
    return this._jobs().find((job) => job.id == id);
  }

  setStatus(id: number, status: JobStatus): void {
  this._jobs.update((jobs) =>
    jobs.map((job) =>
      job.id === id ? { ...job, status } : job,
    ),
  );
}

}