import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, AnalyticsStats, PatientStreamEvent, KafkaTopic } from '../models/patient.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class StreamingService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  private analyticsUrl = 'http://localhost:8082/api/v1/analytics';
  private adminUrl = 'http://localhost:8081/api/v1/admin/kafka';

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token || ''}`
    });
  }

  public getStats(): Observable<ApiResponse<AnalyticsStats>> {
    return this.http.get<ApiResponse<AnalyticsStats>>(`${this.analyticsUrl}/stats`, { headers: this.getHeaders() });
  }

  public getRecentEvents(): Observable<ApiResponse<PatientStreamEvent[]>> {
    return this.http.get<ApiResponse<PatientStreamEvent[]>>(`${this.analyticsUrl}/events`, { headers: this.getHeaders() });
  }

  public getTopics(): Observable<ApiResponse<KafkaTopic[]>> {
    return this.http.get<ApiResponse<KafkaTopic[]>>(`${this.adminUrl}/topics`, { headers: this.getHeaders() });
  }

  public simulateEvent(department: string, priority: string, patientAge: number = 35): Observable<ApiResponse<any>> {
    const url = `${this.analyticsUrl}/simulate?department=${encodeURIComponent(department)}&priority=${encodeURIComponent(priority)}&patientAge=${patientAge}`;
    return this.http.post<ApiResponse<any>>(url, {}, { headers: this.getHeaders() });
  }
}
