import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard';
import { PlannerComponent } from './planner/planner';

export const routes: Routes = [
  { path: '', component: PlannerComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'project/:id', component: PlannerComponent }
];
