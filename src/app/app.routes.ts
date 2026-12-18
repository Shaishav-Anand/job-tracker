import { Routes } from '@angular/router';
import { JobsPage } from './jobs-page/jobs-page';
import { Stats } from './stats/stats';
import { unsavedChangesGuardGuard } from './unsaved-changes.guard-guard';
import { authGuard } from './auth-guard';

export const routes: Routes = [
    {path : '' , redirectTo : 'jobs' , pathMatch : 'full'},
    {path : 'jobs' , loadComponent: () => import('./jobs-page/jobs-page').then((m) => m.JobsPage), canDeactivate : [unsavedChangesGuardGuard] },
    {path : 'stats', loadComponent: () => import('./stats/stats').then((m)=> m.Stats), canActivate : [authGuard] },
    {path : 'jobs/:id', loadComponent: ()=> import('./job-detail/job-detail').then((m)=>m.JobDetail)},
    {path : 'counter', loadComponent : () => import('./counter/counter/counter').then(m => m.Counter)}

];
