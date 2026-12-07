import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, UserRole } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-5">
      <div class="card shadow-lg border-0 mx-auto" style="max-width: 480px;">
        <div class="card-header bg-dark text-white text-center py-4">
          <i class="bi bi-hospital fs-1 text-primary"></i>
          <h3 class="mt-2 mb-0 fw-bold">Hospital Cloud Native</h3>
          <small class="text-secondary">Plataforma de Salud, Streaming & Mensajería</small>
        </div>
        <div class="card-body p-4">
          <div class="mb-3">
            <label class="form-label fw-semibold small">Correo Corporativo</label>
            <input type="email" class="form-control" [(ngModel)]="email" placeholder="usuario@hospital.cl" />
          </div>

          <div class="mb-4">
            <label class="form-label fw-semibold small">Rol de Acceso (RBAC)</label>
            <select class="form-select" [(ngModel)]="selectedRole">
              <option value="ADMIN">ADMIN (Acceso Total + Auditoría + Admin Kafka/RabbitMQ)</option>
              <option value="OPERATOR">OPERATOR (Médico / Recepción - Pacientes y Atenciones)</option>
              <option value="USER">USER (Paciente - Consulta y Agendamiento)</option>
            </select>
          </div>

          <button class="btn btn-primary btn-lg w-100 mb-3 fw-semibold" (click)="loginLocal()">
            <i class="bi bi-shield-lock me-2"></i>Iniciar Sesión (JWT + Rol)
          </button>

          <div class="text-center text-muted small mb-3">— o mediante proveedor externo —</div>

          <button class="btn btn-outline-dark w-100" (click)="loginIdaas()">
            <i class="bi bi-cloud-check me-2"></i>Iniciar Sesión con IDaaS (OAuth 2.0 / OIDC)
          </button>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  public email: string = 'admin@hospital.cl';
  public selectedRole: UserRole = 'ADMIN';

  public loginLocal(): void {
    this.authService.login(this.selectedRole, this.email);
    this.router.navigate(['/dashboard']);
  }

  public loginIdaas(): void {
    this.authService.loginWithHostedIdaas();
  }
}
