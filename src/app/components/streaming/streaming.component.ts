import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StreamingService } from '../../services/streaming.service';
import { AnalyticsStats, PatientStreamEvent, KafkaTopic } from '../../models/patient.model';

@Component({
  selector: 'app-streaming',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container my-4">
      <div class="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
        <div>
          <h2 class="text-primary fw-bold mb-1">
            <i class="bi bi-broadcast me-2"></i>Plataforma de Streaming & Analítica (Kafka / RabbitMQ)
          </h2>
          <p class="text-muted mb-0">Consumo reactivo en tiempo real con &#64;KafkaListener y Consumer Groups distribuidos</p>
        </div>
        <button class="btn btn-outline-primary btn-sm" (click)="loadAll()">
          <i class="bi bi-arrow-clockwise me-1"></i> Actualizar
        </button>
      </div>

      <div *ngIf="notification" class="alert alert-info alert-dismissible fade show" role="alert">
        {{ notification }}
        <button type="button" class="btn-close" (click)="notification = null"></button>
      </div>

      <!-- KPI Cards -->
      <div class="row g-3 mb-4">
        <div class="col-md-3">
          <div class="card shadow-sm border-0 border-start border-primary border-4 h-100">
            <div class="card-body">
              <span class="text-muted text-uppercase fw-semibold small">Total Eventos Kafka</span>
              <h3 class="fw-bold text-dark mt-2 mb-0">{{ stats?.totalEventsProcessed || 0 }}</h3>
              <small class="text-success">Consumidos en streaming</small>
            </div>
          </div>
        </div>

        <div class="col-md-3">
          <div class="card shadow-sm border-0 border-start border-success border-4 h-100">
            <div class="card-body">
              <span class="text-muted text-uppercase fw-semibold small">Pacientes Creados</span>
              <h3 class="fw-bold text-dark mt-2 mb-0">{{ stats?.totalPatientsRegistered || 0 }}</h3>
              <small class="text-muted">hospital.patient.events</small>
            </div>
          </div>
        </div>

        <div class="col-md-3">
          <div class="card shadow-sm border-0 border-start border-info border-4 h-100">
            <div class="card-body">
              <span class="text-muted text-uppercase fw-semibold small">Pacientes Modificados</span>
              <h3 class="fw-bold text-dark mt-2 mb-0">{{ stats?.totalPatientsUpdated || 0 }}</h3>
              <small class="text-muted">hospital.patient.events</small>
            </div>
          </div>
        </div>

        <div class="col-md-3">
          <div class="card shadow-sm border-0 border-start border-warning border-4 h-100">
            <div class="card-body">
              <span class="text-muted text-uppercase fw-semibold small">Métricas Analíticas</span>
              <h3 class="fw-bold text-dark mt-2 mb-0">{{ stats?.totalMetricsReceived || 0 }}</h3>
              <small class="text-muted">hospital.analytics.stream</small>
            </div>
          </div>
        </div>
      </div>

      <!-- Tópicos y Simulador -->
      <div class="row g-4 mb-4">
        <div class="col-lg-6">
          <div class="card shadow-sm h-100 border-0">
            <div class="card-header bg-white py-3">
              <h5 class="mb-0 fw-bold">Tópicos Kafka Configurados</h5>
            </div>
            <div class="card-body p-0">
              <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                  <thead class="table-light">
                    <tr>
                      <th>Tópico</th>
                      <th class="text-center">Particiones</th>
                      <th class="text-center">Réplicas</th>
                      <th class="text-center">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let t of topics">
                      <td class="fw-semibold text-primary">{{ t.topicName }}</td>
                      <td class="text-center"><span class="badge bg-secondary">{{ t.partitions }}</span></td>
                      <td class="text-center"><span class="badge bg-info text-dark">{{ t.replicationFactor }}</span></td>
                      <td class="text-center"><span class="badge bg-success">Activo</span></td>
                    </tr>
                    <tr *ngIf="topics.length === 0">
                      <td class="fw-semibold text-primary">hospital.patient.events</td>
                      <td class="text-center"><span class="badge bg-secondary">3</span></td>
                      <td class="text-center"><span class="badge bg-info text-dark">1</span></td>
                      <td class="text-center"><span class="badge bg-success">Configurado</span></td>
                    </tr>
                    <tr *ngIf="topics.length === 0">
                      <td class="fw-semibold text-primary">hospital.analytics.stream</td>
                      <td class="text-center"><span class="badge bg-secondary">3</span></td>
                      <td class="text-center"><span class="badge bg-info text-dark">1</span></td>
                      <td class="text-center"><span class="badge bg-success">Configurado</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="card shadow-sm h-100 border-0">
            <div class="card-header bg-white py-3">
              <h5 class="mb-0 fw-bold text-dark">Simulador de Eventos de Streaming</h5>
            </div>
            <div class="card-body">
              <p class="small text-muted mb-3">
                Dispara telemetría y eventos directamente al clúster de Kafka para verificar el procesamiento en tiempo real.
              </p>
              <div class="row g-2 mb-3">
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Departamento</label>
                  <select class="form-select form-select-sm" [(ngModel)]="dept">
                    <option value="URGENCIAS">Urgencias</option>
                    <option value="CARDIOLOGIA">Cardiología</option>
                    <option value="PEDIATRIA">Pediatría</option>
                    <option value="ONCOLOGIA">Oncología</option>
                    <option value="CIRUGIA">Cirugía</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Prioridad</label>
                  <select class="form-select form-select-sm" [(ngModel)]="priority">
                    <option value="ALTA">Alta</option>
                    <option value="MEDIA">Media</option>
                    <option value="NORMAL">Normal</option>
                  </select>
                </div>
              </div>
              <button class="btn btn-warning w-100 fw-semibold text-dark shadow-sm mb-2" (click)="simulateEvent()" [disabled]="simulating">
                {{ simulating ? 'Transmitiendo a Kafka...' : 'Disparar Evento a Kafka' }}
              </button>
              <button class="btn btn-outline-danger btn-sm w-100 fw-semibold" (click)="simulateDlq()">
                <i class="bi bi-exclamation-triangle me-1"></i>Simular Mensaje Fallido a DLQ (RabbitMQ)
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabla de Eventos Recientes -->
      <div class="card shadow-sm border-0 mb-4">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 class="mb-0 fw-bold">Últimos Eventos de Pacientes Consumidos (Kafka)</h5>
          <span class="badge bg-primary">{{ events.length }} eventos en buffer</span>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover table-striped align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th>Trace ID</th>
                  <th>RUT</th>
                  <th>Paciente</th>
                  <th>Email</th>
                  <th>Acción</th>
                  <th>Fecha y Hora</th>
                  <th>Origen</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let ev of events">
                  <td><code class="text-secondary small">{{ ev.traceId?.substring(0, 8) || 'N/A' }}</code></td>
                  <td class="fw-semibold">{{ ev.rut }}</td>
                  <td>{{ ev.firstName }} {{ ev.lastName }}</td>
                  <td>{{ ev.email }}</td>
                  <td>
                    <span class="badge" [ngClass]="ev.action === 'CREATED' ? 'bg-success' : ev.action === 'UPDATED' ? 'bg-info text-dark' : 'bg-danger'">
                      {{ ev.action }}
                    </span>
                  </td>
                  <td class="small text-muted">{{ ev.timestamp }}</td>
                  <td><span class="badge bg-light text-dark border">{{ ev.source }}</span></td>
                </tr>
                <tr *ngIf="events.length === 0">
                  <td colspan="7" class="text-center py-4 text-muted">
                    No hay eventos registrados recientemente. Al crear o modificar un paciente, el evento aparecerá aquí vía Kafka.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Coexistencia Kafka y RabbitMQ -->
      <div class="card border-0 bg-light p-3">
        <div class="d-flex align-items-center">
          <div class="me-3 fs-3 text-primary">
            <i class="bi bi-info-circle-fill"></i>
          </div>
          <div>
            <h6 class="fw-bold mb-1">Arquitectura Híbrida: RabbitMQ + Apache Kafka</h6>
            <p class="small text-muted mb-0">
              RabbitMQ procesa la mensajería transaccional punto a punto con reintentos y Dead Letter Queue (DLQ), mientras que Apache Kafka gestiona el streaming continuo, particionado y distribuido para analítica hospitalaria de alta concurrencia.
            </p>
          </div>
        </div>
      </div>
    </div>
  `
})
export class StreamingComponent implements OnInit, OnDestroy {
  private streamingService = inject(StreamingService);
  private timer: any;

  public stats: AnalyticsStats | null = null;
  public events: PatientStreamEvent[] = [];
  public topics: KafkaTopic[] = [];
  public dept: string = 'URGENCIAS';
  public priority: string = 'ALTA';
  public simulating: boolean = false;
  public notification: string | null = null;

  ngOnInit(): void {
    this.loadAll();
    this.timer = setInterval(() => this.loadAll(), 5000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  public loadAll(): void {
    this.streamingService.getStats().subscribe({
      next: (res) => this.stats = res.data,
      error: () => {}
    });

    this.streamingService.getRecentEvents().subscribe({
      next: (res) => this.events = res.data || [],
      error: () => {}
    });

    this.streamingService.getTopics().subscribe({
      next: (res) => this.topics = res.data || [],
      error: () => {}
    });
  }

  public simulateEvent(): void {
    this.simulating = true;
    this.streamingService.simulateEvent(this.dept, this.priority).subscribe({
      next: () => {
        this.notification = `Evento analítico enviado al tópico hospital.analytics.stream (${this.dept} - ${this.priority})`;
        this.simulating = false;
        this.loadAll();
        setTimeout(() => this.notification = null, 4000);
      },
      error: (err) => {
        this.notification = 'Error simulando evento: ' + err.message;
        this.simulating = false;
      }
    });
  }

  public simulateDlq(): void {
    this.streamingService.simulateDlq().subscribe({
      next: (res) => {
        this.notification = res.message || 'Mensaje inválido enviado a RabbitMQ para desvío automático a DLQ';
        setTimeout(() => this.loadAll(), 1500);
      },
      error: (err) => this.notification = 'Error simulando DLQ: ' + err.message
    });
  }
}
