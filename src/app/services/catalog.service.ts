import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, MedicalServiceItem } from '../models/patient.model';

@Injectable({
  providedIn: 'root'
})
export class CatalogService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/v1/catalog';

  public getCatalog(): Observable<ApiResponse<MedicalServiceItem[]>> {
    return this.http.get<ApiResponse<MedicalServiceItem[]>>(this.apiUrl);
  }

  public createService(item: MedicalServiceItem): Observable<ApiResponse<MedicalServiceItem>> {
    return this.http.post<ApiResponse<MedicalServiceItem>>(this.apiUrl, item);
  }

  public updateService(id: number, item: MedicalServiceItem): Observable<ApiResponse<MedicalServiceItem>> {
    return this.http.put<ApiResponse<MedicalServiceItem>>(`${this.apiUrl}/${id}`, item);
  }

  public deleteService(id: number): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(`${this.apiUrl}/${id}`);
  }
}
