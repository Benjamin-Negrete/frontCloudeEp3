import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, AnalyticsStats, PatientStreamEvent, KafkaTopic, AuditEntry } from '../models/patient.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class StreamingService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  private analyticsUrl = 'http://localhost:8082/api/v1/analytics';
  private adminKafkaUrl = 'http://localhost:8081/api/v1/admin/kafka';
  private adminRabbitUrl = 'http://localhost:8081/api/v1/admin/rabbitmq';

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token || ''}`
    });
  }

  public getStats(): Observable<ApiResponse<AnalyticsStats>> {
    return this.http.get<ApiResponse<AnalyticsStats>>(`${this.analyticsUrl}/kpis`, { headers: this.getHeaders() });
  }

  public getRecentEvents(): Observable<ApiResponse<PatientStreamEvent[]>> {
    return this.http.get<ApiResponse<PatientStreamEvent[]>>(`${this.analyticsUrl}/events`, { headers: this.getHeaders() });
  }

  public getAuditTimeline(query?: string): Observable<ApiResponse<AuditEntry[]>> {
    const url = query ? `${this.analyticsUrl}/audit?q=${encodeURIComponent(query)}` : `${this.analyticsUrl}/audit`;
    return this.http.get<ApiResponse<AuditEntry[]>>(url, { headers: this.getHeaders() });
  }

  public simulateEvent(department: string, priority: string, patientAge: number = 35): Observable<ApiResponse<any>> {
    const url = `${this.analyticsUrl}/simulate?department=${encodeURIComponent(department)}&priority=${encodeURIComponent(priority)}&patientAge=${patientAge}`;
    return this.http.post<ApiResponse<any>>(url, {}, { headers: this.getHeaders() });
  }

  public simulateDlq(): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.analyticsUrl}/simulate-dlq`, {}, { headers: this.getHeaders() });
  }

  // Administración Kafka
  public getTopics(): Observable<ApiResponse<KafkaTopic[]>> {
    return this.http.get<ApiResponse<KafkaTopic[]>>(`${this.adminKafkaUrl}/topics`, { headers: this.getHeaders() });
  }

  public createTopic(payload: any): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.adminKafkaUrl}/topics`, payload, { headers: this.getHeaders() });
  }

  public deleteTopic(name: string): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(`${this.adminKafkaUrl}/topics/${encodeURIComponent(name)}`, { headers: this.getHeaders() });
  }

  // Administración RabbitMQ
  public createQueue(payload: any): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.adminRabbitUrl}/queues`, payload, { headers: this.getHeaders() });
  }

  public createExchange(payload: any): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.adminRabbitUrl}/exchanges`, payload, { headers: this.getHeaders() });
  }

  public createBinding(payload: any): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.adminRabbitUrl}/bindings`, payload, { headers: this.getHeaders() });
  }
}
