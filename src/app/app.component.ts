import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-vh-100 bg-light">
      <!-- Navbar Superior -->
      <nav class="navbar navbar-expand-lg navbar-dark bg-dark px-4 shadow-sm">
        <a class="navbar-brand fw-bold" routerLink="/">
          <i class="bi bi-hospital me-2 text-primary"></i>Hospital Cloud Native
        </a>

        <div class="navbar-nav me-auto ms-4 gap-2">
          <a class="nav-link px-3" routerLink="/patients" routerLinkActive="active btn btn-primary text-white" [routerLinkActiveOptions]="{exact: true}">
            Gestión de Pacientes
          </a>
          <a class="nav-link px-3" routerLink="/streaming" routerLinkActive="active btn btn-primary text-white">
            Streaming & Analítica (Kafka / RabbitMQ)
          </a>
        </div>

        <div class="d-flex align-items-center gap-3">
          <span *ngIf="isLoggedIn" class="text-light small">
            Bienvenido, <strong>{{ userEmail }}</strong>
          </span>
          <button *ngIf="isLoggedIn" class="btn btn-outline-light btn-sm" (click)="logout()">
            Cerrar sesión
          </button>
          <button *ngIf="!isLoggedIn" class="btn btn-primary btn-sm" (click)="login()">
            Iniciar Sesión (IDaaS)
          </button>
        </div>
      </nav>

      <!-- Contenedor Principal de Vistas -->
      <main class="py-2">
        <router-outlet></router-outlet>
      </main>
    </div>
  `
})
export class AppComponent implements OnInit {
  private authService = inject(AuthService);

  public isLoggedIn: boolean = false;
  public userEmail: string = '';

  ngOnInit(): void {
    this.authService.isAuthenticated$.subscribe((auth) => {
      this.isLoggedIn = auth;
      this.userEmail = this.authService.getUserEmail();
    });
  }

  public login(): void {
    this.authService.login();
  }

  public logout(): void {
    this.authService.logout();
  }
}
