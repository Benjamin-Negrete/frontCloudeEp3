import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppointmentService } from '../../services/appointment.service';
import { Appointment } from '../../models/patient.model';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container my-4">
      <div class="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
        <div>
          <h2 class="text-primary fw-bold mb-1">
            <i class="bi bi-calendar2-check me-2"></i>Gestión de Atenciones Médicas
          </h2>
          <p class="text-muted mb-0">Flujo de estados conectado a colas RabbitMQ (Direct + Topic) y tópicos Kafka</p>
        </div>
        <div class="d-flex gap-2">
          <select class="form-select form-select-sm" style="width: 170px;" [(ngModel)]="filterStatus" (change)="loadAppointments()">
            <option value="">Todos los estados</option>
            <option value="AGENDADA">Agendada</option>
            <option value="CONFIRMADA">Confirmada</option>
            <option value="EN_ATENCION">En Atención</option>
            <option value="COMPLETADA">Completada</option>
            <option value="CANCELADA">Cancelada</option>
          </select>
          <button class="btn btn-outline-primary btn-sm" (click)="loadAppointments()">Recargar</button>
        </div>
      </div>

      <div *ngIf="alertMessage" class="alert" [ngClass]="alertSuccess ? 'alert-success' : 'alert-danger'">
        {{ alertMessage }}
        <button type="button" class="btn-close float-end" (click)="alertMessage = null"></button>
      </div>

      <div class="row g-4">
        <div class="col-lg-4">
          <div class="card shadow-sm border-0">
            <div class="card-header bg-success text-white py-3">
              <h5 class="mb-0 fw-semibold">Agendar Nueva Atención</h5>
            </div>
            <div class="card-body">
              <form (ngSubmit)="create()">
                <div class="mb-3">
                  <label class="form-label small fw-bold">RUT Paciente</label>
                  <input type="text" class="form-control" [(ngModel)]="form.patientRut" name="patientRut" required placeholder="12345678-9" />
                </div>
                <div class="mb-3">
                  <label class="form-label small fw-bold">Nombre Paciente</label>
                  <input type="text" class="form-control" [(ngModel)]="form.patientName" name="patientName" required placeholder="Juan Perez" />
                </div>
                <div class="mb-3">
                  <label class="form-label small fw-bold">Especialidad</label>
                  <select class="form-select" [(ngModel)]="form.specialty" name="specialty">
                    <option value="URGENCIAS">Urgencias</option>
                    <option value="CARDIOLOGIA">Cardiología</option>
                    <option value="PEDIATRIA">Pediatría</option>
                    <option value="MEDICINA_GENERAL">Medicina General</option>
                    <option value="CIRUGIA">Cirugía</option>
                  </select>
                </div>
                <div class="mb-3">
                  <label class="form-label small fw-bold">Prioridad</label>
                  <select class="form-select" [(ngModel)]="form.priority" name="priority">
                    <option value="NORMAL">Normal</option>
                    <option value="MEDIA">Media</option>
                    <option value="ALTA">Alta</option>
                  </select>
                </div>
                <button type="submit" class="btn btn-success w-100 fw-semibold" [disabled]="loading">
                  Agendar y Emitir Ticket
                </button>
              </form>
            </div>
          </div>
        </div>

        <div class="col-lg-8">
          <div class="card shadow-sm border-0">
            <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h5 class="mb-0 fw-bold">Atenciones en Curso</h5>
              <span class="badge bg-secondary">{{ appointments.length }} registros</span>
            </div>
            <div class="card-body p-0">
              <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                  <thead class="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Paciente</th>
                      <th>Especialidad</th>
                      <th>Estado</th>
                      <th>Lead Time</th>
                      <th>Transiciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let a of appointments">
                      <td class="fw-bold">#{{ a.id }}</td>
                      <td>
                        <div class="fw-semibold">{{ a.patientName }}</div>
                        <small class="text-muted">{{ a.patientRut }}</small>
                      </td>
                      <td>
                        <span class="badge bg-light text-dark border">{{ a.specialty }}</span>
                        <span class="badge ms-1" [ngClass]="a.priority === 'ALTA' ? 'bg-danger' : 'bg-secondary'">{{ a.priority }}</span>
                      </td>
                      <td>
                        <span class="badge" [ngClass]="getBadgeClass(a.status)">{{ a.status }}</span>
                      </td>
                      <td class="small">
                        {{ a.leadTimeMinutes ? a.leadTimeMinutes + ' min' : '—' }}
                      </td>
                      <td>
                        <div class="btn-group btn-group-sm">
                          <button *ngIf="a.status === 'AGENDADA'" class="btn btn-outline-primary" (click)="changeStatus(a.id!, 'CONFIRMADA')">Confirmar</button>
                          <button *ngIf="a.status === 'CONFIRMADA'" class="btn btn-outline-warning" (click)="changeStatus(a.id!, 'EN_ATENCION')">Atender</button>
                          <button *ngIf="a.status === 'CONFIRMADA' || a.status === 'EN_ATENCION'" class="btn btn-outline-success" (click)="changeStatus(a.id!, 'COMPLETADA')">Completar</button>
                          <button *ngIf="a.status !== 'COMPLETADA' && a.status !== 'CANCELADA'" class="btn btn-outline-danger" (click)="changeStatus(a.id!, 'CANCELADA')">Cancelar</button>
                        </div>
                      </td>
                    </tr>
                    <tr *ngIf="appointments.length === 0">
                      <td colspan="6" class="text-center py-4 text-muted">No hay atenciones médicas registradas.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AppointmentsComponent implements OnInit {
  private appointmentService = inject(AppointmentService);

  public appointments: Appointment[] = [];
  public filterStatus: string = '';
  public loading: boolean = false;
  public alertMessage: string | null = null;
  public alertSuccess: boolean = true;

  public form: Appointment = {
    patientRut: '',
    patientName: '',
    specialty: 'URGENCIAS',
    priority: 'ALTA'
  };

  ngOnInit(): void {
    this.loadAppointments();
  }

  public loadAppointments(): void {
    this.appointmentService.getAppointments(this.filterStatus).subscribe({
      next: (res) => this.appointments = res?.data || [],
      error: (err) => console.error(err)
    });
  }

  public create(): void {
    this.loading = true;
    this.appointmentService.createAppointment(this.form).subscribe({
      next: () => {
        this.showAlert('Atención agendada: Ticket enviado a RabbitMQ y evento a Kafka', true);
        this.form = { patientRut: '', patientName: '', specialty: 'URGENCIAS', priority: 'ALTA' };
        this.loading = false;
        this.loadAppointments();
      },
      error: (err) => {
        this.showAlert('Error al agendar: ' + (err.error?.message || err.message), false);
        this.loading = false;
      }
    });
  }

  public changeStatus(id: number, status: string): void {
    this.appointmentService.updateStatus(id, status).subscribe({
      next: () => {
        this.showAlert(`Estado actualizado a ${status} y auditado en Kafka`, true);
        this.loadAppointments();
      },
      error: (err) => this.showAlert(err.error?.message || err.message, false)
    });
  }

  public getBadgeClass(status?: string): string {
    switch (status) {
      case 'AGENDADA': return 'bg-secondary';
      case 'CONFIRMADA': return 'bg-info text-dark';
      case 'EN_ATENCION': return 'bg-warning text-dark';
      case 'COMPLETADA': return 'bg-success';
      case 'CANCELADA': return 'bg-danger';
      default: return 'bg-light text-dark';
    }
  }

  private showAlert(msg: string, success: boolean): void {
    this.alertMessage = msg;
    this.alertSuccess = success;
    setTimeout(() => this.alertMessage = null, 5000);
  }
}
