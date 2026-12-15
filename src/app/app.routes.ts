import { Routes } from '@angular/router';
import { JobsPage } from './jobs-page/jobs-page';
import { Stats } from './stats/stats';

export const routes: Routes = [
    {path : '' , redirectTo : 'jobs' , pathMatch : 'full'},
    {path : 'jobs' , loadComponent: () => import('./jobs-page/jobs-page').then((m) => m.JobsPage)},
    {path : 'stats', loadComponent: () => import('./stats/stats').then((m)=> m.Stats)},
    {path : 'jobs/:id', loadComponent: ()=> import('./job-detail/job-detail').then((m)=>m.JobDetail)},

];
