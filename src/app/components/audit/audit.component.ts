import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StreamingService } from '../../services/streaming.service';
import { AuditEntry } from '../../models/patient.model';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container my-4">
      <div class="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
        <div>
          <h2 class="text-primary fw-bold mb-1">
            <i class="bi bi-clock-history me-2"></i>Auditoría y Trazabilidad (Timeline)
          </h2>
          <p class="text-muted mb-0">Registro de solo lectura de eventos consumidos desde Apache Kafka (quién / qué / cuándo / canal)</p>
        </div>
        <div class="d-flex gap-2">
          <input type="text" class="form-control form-control-sm" style="width: 240px;"
                 [(ngModel)]="searchText" (keyup.enter)="loadAudit()" placeholder="Filtrar por RUT, acción, traceId..." />
          <button class="btn btn-primary btn-sm" (click)="loadAudit()">Buscar</button>
        </div>
      </div>

      <div class="card shadow-sm border-0">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 class="mb-0 fw-bold">Línea de Tiempo de Eventos</h5>
          <span class="badge bg-dark">{{ entries.length }} eventos auditados</span>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover table-striped align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th>Trace ID</th>
                  <th>Acción</th>
                  <th>Entidad / Detalle</th>
                  <th>Actor / Origen</th>
                  <th>Canal Kafka (Tópico / Partición)</th>
                  <th>Fecha y Hora</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let item of entries">
                  <td><code class="small text-secondary">{{ item.traceId?.substring(0, 12) }}</code></td>
                  <td><span class="badge bg-primary">{{ item.action }}</span></td>
                  <td class="fw-semibold">{{ item.entity }}</td>
                  <td><span class="badge bg-light text-dark border">{{ item.actor }}</span></td>
                  <td class="small text-muted">{{ item.channel }}</td>
                  <td class="small">{{ item.timestamp }}</td>
                </tr>
                <tr *ngIf="entries.length === 0">
                  <td colspan="6" class="text-center py-4 text-muted">
                    No hay eventos en el timeline de auditoría todavía. Crea o modifica un paciente o atención para ver su trazabilidad.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AuditComponent implements OnInit {
  private streamingService = inject(StreamingService);

  public entries: AuditEntry[] = [];
  public searchText: string = '';

  ngOnInit(): void {
    this.loadAudit();
  }

  public loadAudit(): void {
    this.streamingService.getAuditTimeline(this.searchText).subscribe({
      next: (res) => this.entries = res?.data || [],
      error: (err) => console.error(err)
    });
  }
}
