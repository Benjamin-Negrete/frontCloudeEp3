import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { PatientsComponent } from './components/patients/patients.component';
import { AppointmentsComponent } from './components/appointments/appointments.component';
import { StreamingComponent } from './components/streaming/streaming.component';
import { AuditComponent } from './components/audit/audit.component';
import { AdminMessagingComponent } from './components/admin-messaging/admin-messaging.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'patients', component: PatientsComponent },
  { path: 'appointments', component: AppointmentsComponent },
  { path: 'streaming', component: StreamingComponent },
  { path: 'audit', component: AuditComponent },
  { path: 'admin-messaging', component: AdminMessagingComponent },
  { path: '**', redirectTo: 'dashboard' }
];
