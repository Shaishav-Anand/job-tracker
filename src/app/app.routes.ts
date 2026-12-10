import { Routes } from '@angular/router';
import { JobsPage } from './jobs-page/jobs-page';
import { Stats } from './stats/stats';

export const routes: Routes = [
    {path : '' , redirectTo : 'jobs' , pathMatch : 'full'},
    {path : 'jobs' , component : JobsPage},
    {path : 'stats' , component : Stats}

];
