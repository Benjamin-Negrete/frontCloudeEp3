import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { PatientsComponent } from './components/patients/patients.component';
import { AppointmentsComponent } from './components/appointments/appointments.component';
import { CatalogComponent } from './components/catalog/catalog.component';
import { StreamingComponent } from './components/streaming/streaming.component';
import { AuditComponent } from './components/audit/audit.component';
import { AdminMessagingComponent } from './components/admin-messaging/admin-messaging.component';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard], data: { roles: ['ADMIN', 'OPERATOR', 'USER'] } },
  { path: 'patients', component: PatientsComponent, canActivate: [authGuard], data: { roles: ['ADMIN', 'OPERATOR', 'USER'] } },
  { path: 'appointments', component: AppointmentsComponent, canActivate: [authGuard], data: { roles: ['ADMIN', 'OPERATOR', 'USER'] } },
  { path: 'catalog', component: CatalogComponent, canActivate: [authGuard], data: { roles: ['ADMIN', 'OPERATOR', 'USER'] } },
  { path: 'streaming', component: StreamingComponent, canActivate: [authGuard], data: { roles: ['ADMIN', 'OPERATOR'] } },
  { path: 'audit', component: AuditComponent, canActivate: [authGuard], data: { roles: ['ADMIN'] } },
  { path: 'admin-messaging', component: AdminMessagingComponent, canActivate: [authGuard], data: { roles: ['ADMIN'] } },
  { path: '**', redirectTo: 'dashboard' }
];
