import { Routes } from '@angular/router';
import { PatientsComponent } from './components/patients/patients.component';
import { StreamingComponent } from './components/streaming/streaming.component';

export const routes: Routes = [
  { path: '', redirectTo: 'patients', pathMatch: 'full' },
  { path: 'patients', component: PatientsComponent },
  { path: 'streaming', component: StreamingComponent },
  { path: '**', redirectTo: 'patients' }
];
