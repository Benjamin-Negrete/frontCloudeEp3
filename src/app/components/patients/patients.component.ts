import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PatientService } from '../../services/patient.service';
import { Patient } from '../../models/patient.model';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container my-4">
      <div class="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
        <div>
          <h2 className="text-primary fw-bold mb-1">
            <i class="bi bi-person-lines-fill me-2"></i>Gestión de Pacientes
          </h2>
          <p class="text-muted mb-0">Microservicio conectado a BD Cloud y Productor de Eventos Kafka/RabbitMQ</p>
        </div>
        <button class="btn btn-outline-primary btn-sm" (click)="loadPatients()">
          <i class="bi bi-arrow-clockwise me-1"></i> Recargar
        </button>
      </div>

      <!-- Alertas -->
      <div *ngIf="alertMessage" class="alert" [ngClass]="alertSuccess ? 'alert-success' : 'alert-danger'" role="alert">
        {{ alertMessage }}
        <button type="button" class="btn-close float-end" (click)="alertMessage = null"></button>
      </div>

      <div class="row g-4">
        <!-- Formulario -->
        <div class="col-lg-4">
          <div class="card shadow-sm border-0">
            <div class="card-header bg-primary text-white py-3">
              <h5 class="mb-0 fw-semibold">{{ editingId ? 'Actualizar Paciente' : 'Registrar Nuevo Paciente' }}</h5>
            </div>
            <div class="card-body">
              <form (ngSubmit)="onSubmit()">
                <div class="mb-3">
                  <label class="form-label small fw-bold">RUT (ej: 12345678-9)</label>
                  <input type="text" class="form-control" [(ngModel)]="formData.rut" name="rut" required placeholder="12345678-9" />
                </div>
                <div class="mb-3">
                  <label class="form-label small fw-bold">Nombres</label>
                  <input type="text" class="form-control" [(ngModel)]="formData.firstName" name="firstName" required />
                </div>
                <div class="mb-3">
                  <label class="form-label small fw-bold">Apellidos</label>
                  <input type="text" class="form-control" [(ngModel)]="formData.lastName" name="lastName" required />
                </div>
                <div class="mb-3">
                  <label class="form-label small fw-bold">Fecha de Nacimiento</label>
                  <input type="date" class="form-control" [(ngModel)]="formData.birthDate" name="birthDate" required />
                </div>
                <div class="mb-3">
                  <label class="form-label small fw-bold">Correo Electrónico</label>
                  <input type="email" class="form-control" [(ngModel)]="formData.email" name="email" required />
                </div>
                <div class="d-flex gap-2">
                  <button type="submit" class="btn btn-primary flex-grow-1" [disabled]="loading">
                    {{ editingId ? 'Guardar Cambios' : 'Registrar Paciente' }}
                  </button>
                  <button *ngIf="editingId" type="button" class="btn btn-secondary" (click)="resetForm()">
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <!-- Tabla -->
        <div class="col-lg-8">
          <div class="card shadow-sm border-0">
            <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h5 class="mb-0 fw-bold">Pacientes Registrados</h5>
              <span class="badge bg-secondary">{{ patients.length }} pacientes</span>
            </div>
            <div class="card-body p-0">
              <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                  <thead class="table-light">
                    <tr>
                      <th>ID</th>
                      <th>RUT</th>
                      <th>Nombre Completo</th>
                      <th>Email</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let p of patients">
                      <td class="fw-semibold">#{{ p.id }}</td>
                      <td>{{ p.rut }}</td>
                      <td>{{ p.firstName }} {{ p.lastName }}</td>
                      <td>{{ p.email }}</td>
                      <td>
                        <button class="btn btn-sm btn-outline-info me-1" (click)="editPatient(p)">
                          Editar
                        </button>
                        <button class="btn btn-sm btn-outline-danger" (click)="deletePatient(p.id!)">
                          Eliminar
                        </button>
                      </td>
                    </tr>
                    <tr *ngIf="patients.length === 0">
                      <td colspan="5" class="text-center py-4 text-muted">
                        No hay pacientes registrados en el sistema.
                      </td>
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
export class PatientsComponent implements OnInit {
  private patientService = inject(PatientService);

  public patients: Patient[] = [];
  public loading: boolean = false;
  public editingId: number | null = null;
  public alertMessage: string | null = null;
  public alertSuccess: boolean = true;

  public formData: Patient = {
    rut: '',
    firstName: '',
    lastName: '',
    birthDate: '',
    email: ''
  };

  ngOnInit(): void {
    this.loadPatients();
  }

  public loadPatients(): void {
    this.loading = true;
    this.patientService.getPatients().subscribe({
      next: (res) => {
        this.patients = res.data || [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Error cargando pacientes:', err);
        this.loading = false;
      }
    });
  }

  public onSubmit(): void {
    this.loading = true;
    if (this.editingId) {
      this.patientService.updatePatient(this.editingId, this.formData).subscribe({
        next: () => {
          this.showAlert('Paciente actualizado con éxito y notificado a Kafka/RabbitMQ', true);
          this.resetForm();
          this.loadPatients();
        },
        error: (err) => {
          this.showAlert('Error al actualizar paciente: ' + err.message, false);
          this.loading = false;
        }
      });
    } else {
      this.patientService.createPatient(this.formData).subscribe({
        next: () => {
          this.showAlert('Paciente registrado con éxito y transmitido por streaming a Kafka', true);
          this.resetForm();
          this.loadPatients();
        },
        error: (err) => {
          this.showAlert('Error al registrar paciente: ' + err.message, false);
          this.loading = false;
        }
      });
    }
  }

  public editPatient(p: Patient): void {
    this.editingId = p.id || null;
    this.formData = {
      rut: p.rut,
      firstName: p.firstName,
      lastName: p.lastName,
      birthDate: p.birthDate ? String(p.birthDate).substring(0, 10) : '',
      email: p.email
    };
  }

  public deletePatient(id: number): void {
    if (!confirm('¿Confirma que desea eliminar este paciente?')) return;
    this.patientService.deletePatient(id).subscribe({
      next: () => {
        this.showAlert('Paciente eliminado y evento emitido a Kafka', true);
        this.loadPatients();
      },
      error: (err) => this.showAlert('Error eliminando paciente: ' + err.message, false)
    });
  }

  public resetForm(): void {
    this.editingId = null;
    this.formData = { rut: '', firstName: '', lastName: '', birthDate: '', email: '' };
    this.loading = false;
  }

  private showAlert(msg: string, success: boolean): void {
    this.alertMessage = msg;
    this.alertSuccess = success;
    setTimeout(() => { this.alertMessage = null; }, 5000);
  }
}
