import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService, UserRole } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-vh-100 bg-light">
      <nav class="navbar navbar-expand-lg navbar-dark bg-dark px-4 shadow-sm">
        <a class="navbar-brand fw-bold" routerLink="/dashboard">
          <i class="bi bi-hospital me-2 text-primary"></i>Hospital Cloud Native
        </a>

        <div class="navbar-nav me-auto ms-3 gap-1 flex-wrap">
          <a class="nav-link px-2" routerLink="/dashboard" routerLinkActive="active text-white fw-bold">Inicio</a>
          <a class="nav-link px-2" routerLink="/patients" routerLinkActive="active text-white fw-bold">Pacientes</a>
          <a class="nav-link px-2" routerLink="/appointments" routerLinkActive="active text-white fw-bold">Atenciones</a>
          <a class="nav-link px-2" routerLink="/catalog" routerLinkActive="active text-white fw-bold">Catálogo</a>
          <a *ngIf="role === 'ADMIN' || role === 'OPERATOR'" class="nav-link px-2" routerLink="/streaming" routerLinkActive="active text-white fw-bold">KPIs & Streaming</a>
          <a *ngIf="role === 'ADMIN'" class="nav-link px-2" routerLink="/audit" routerLinkActive="active text-white fw-bold">Auditoría</a>
          <a *ngIf="role === 'ADMIN'" class="nav-link px-2" routerLink="/admin-messaging" routerLinkActive="active text-white fw-bold">Admin Kafka/RabbitMQ</a>
        </div>

        <div class="d-flex align-items-center gap-2">
          <span *ngIf="isLoggedIn" class="text-light small">
            <strong>{{ userEmail }}</strong>
            <span class="badge bg-primary ms-1">{{ role }}</span>
          </span>
          <button *ngIf="isLoggedIn" class="btn btn-outline-light btn-sm" (click)="logout()">Salir</button>
          <a *ngIf="!isLoggedIn" routerLink="/login" class="btn btn-primary btn-sm">Iniciar Sesión (IDaaS)</a>
        </div>
      </nav>

      <main class="py-2">
        <router-outlet></router-outlet>
      </main>
    </div>
  `
})
export class AppComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  public isLoggedIn: boolean = false;
  public userEmail: string = '';
  public role: UserRole = 'ADMIN';

  ngOnInit(): void {
    this.authService.isAuthenticated$.subscribe((auth) => {
      this.isLoggedIn = auth;
      this.userEmail = this.authService.getUserEmail();
      this.role = this.authService.getRole();
    });
  }

  public logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
