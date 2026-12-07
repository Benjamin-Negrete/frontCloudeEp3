import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService, UserRole } from '../../services/auth.service';
import { StreamingService } from '../../services/streaming.service';
import { AnalyticsStats } from '../../models/patient.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container my-4">
      <div class="p-4 bg-white rounded shadow-sm border-start border-primary border-4 mb-4">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <h2 class="fw-bold text-dark mb-1">Panel Principal — Hospital Cloud Native</h2>
            <p class="text-muted mb-0">
              Sesión activa: <strong>{{ userEmail }}</strong> | Rol autorizado:
              <span class="badge bg-primary ms-1">{{ role }}</span>
            </p>
          </div>
          <span class="badge bg-success fs-6 px-3 py-2">
            <i class="bi bi-check-circle me-1"></i>JWT Activo
          </span>
        </div>
      </div>

      <!-- Tarjetas de resumen en vivo -->
      <div class="row g-3 mb-4">
        <div class="col-md-3">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-body">
              <small class="text-muted text-uppercase fw-bold">Eventos Kafka</small>
              <h2 class="fw-bold text-primary mt-2 mb-0">{{ stats?.totalEventsProcessed || 0 }}</h2>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-body">
              <small class="text-muted text-uppercase fw-bold">Pacientes Creados</small>
              <h2 class="fw-bold text-success mt-2 mb-0">{{ stats?.totalPatientsRegistered || 0 }}</h2>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-body">
              <small class="text-muted text-uppercase fw-bold">Atenciones Creadas</small>
              <h2 class="fw-bold text-info mt-2 mb-0">{{ stats?.totalAppointmentsCreated || 0 }}</h2>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-body">
              <small class="text-muted text-uppercase fw-bold">Mensajes en DLQ</small>
              <h2 class="fw-bold text-danger mt-2 mb-0">{{ stats?.rabbitMqDlqCount || 0 }}</h2>
            </div>
          </div>
        </div>
      </div>

      <!-- Accesos rápidos por módulo -->
      <div class="row g-3">
        <div class="col-md-4">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-body">
              <h5 class="fw-bold text-primary"><i class="bi bi-people me-2"></i>Pacientes</h5>
              <p class="small text-muted">CRUD conectado a MySQL Cloud, emitiendo eventos a RabbitMQ y Kafka.</p>
              <a routerLink="/patients" class="btn btn-outline-primary btn-sm">Ir a Pacientes</a>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-body">
              <h5 class="fw-bold text-success"><i class="bi bi-calendar2-pulse me-2"></i>Atenciones Médicas</h5>
              <p class="small text-muted">Flujo de estados (Agendada → Confirmada → En Atención → Completada) con tickets RabbitMQ.</p>
              <a routerLink="/appointments" class="btn btn-outline-success btn-sm">Ir a Atenciones</a>
            </div>
          </div>
        </div>
        <div class="col-md-4" *ngIf="role === 'ADMIN'">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-body">
              <h5 class="fw-bold text-warning text-dark"><i class="bi bi-graph-up-arrow me-2"></i>Reportería & Auditoría</h5>
              <p class="small text-muted">KPIs en streaming, timeline de trazabilidad y consola de administración Kafka/RabbitMQ.</p>
              <div class="d-flex gap-2">
                <a routerLink="/streaming" class="btn btn-outline-dark btn-sm">KPIs</a>
                <a routerLink="/audit" class="btn btn-outline-secondary btn-sm">Auditoría</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private streamingService = inject(StreamingService);

  public userEmail: string = '';
  public role: UserRole = 'ADMIN';
  public stats: AnalyticsStats | null = null;

  ngOnInit(): void {
    this.userEmail = this.authService.getUserEmail();
    this.role = this.authService.getRole();
    this.streamingService.getStats().subscribe({
      next: (res) => this.stats = res.data,
      error: () => {}
    });
  }
}
