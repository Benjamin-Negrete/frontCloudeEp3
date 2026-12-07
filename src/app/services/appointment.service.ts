import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Appointment, ApiResponse } from '../models/patient.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = 'http://localhost:8080/api/v1/appointments';

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token || ''}`
    });
  }

  public getAppointments(status?: string): Observable<ApiResponse<Appointment[]>> {
    const url = status ? `${this.apiUrl}?status=${encodeURIComponent(status)}` : this.apiUrl;
    return this.http.get<ApiResponse<Appointment[]>>(url, { headers: this.getHeaders() });
  }

  public createAppointment(appt: Appointment): Observable<ApiResponse<Appointment>> {
    return this.http.post<ApiResponse<Appointment>>(this.apiUrl, appt, { headers: this.getHeaders() });
  }

  public updateStatus(id: number, status: string): Observable<ApiResponse<Appointment>> {
    return this.http.put<ApiResponse<Appointment>>(`${this.apiUrl}/${id}/status`, { status }, { headers: this.getHeaders() });
  }
}
