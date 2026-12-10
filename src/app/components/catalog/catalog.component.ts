import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../services/catalog.service';
import { MedicalServiceItem } from '../../models/patient.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container my-4">
      <div class="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
        <div>
          <h2 class="text-primary fw-bold mb-1">
            <i class="bi bi-card-checklist me-2"></i>Catálogo de Especialidades y Cupos
          </h2>
          <p class="text-muted mb-0">Los cupos disponibles disminuyen automáticamente al confirmar una atención médica</p>
        </div>
        <button class="btn btn-outline-primary btn-sm" (click)="loadCatalog()">Recargar</button>
      </div>

      <div *ngIf="msg" class="alert alert-info alert-dismissible fade show">
        {{ msg }}
        <button type="button" class="btn-close" (click)="msg = null"></button>
      </div>

      <div class="row g-4">
        <div class="col-lg-4" *ngIf="isAdminOrOp">
          <div class="card shadow-sm border-0">
            <div class="card-header bg-dark text-white py-3">
              <h5 class="mb-0 fw-semibold">{{ editingId ? 'Editar Servicio' : 'Agregar Especialidad' }}</h5>
            </div>
            <div class="card-body">
              <form (ngSubmit)="save()">
                <div class="mb-2">
                  <label class="form-label small fw-bold">Nombre</label>
                  <input type="text" class="form-control form-control-sm" [(ngModel)]="form.name" name="name" required />
                </div>
                <div class="mb-2">
                  <label class="form-label small fw-bold">Código Especialidad</label>
                  <input type="text" class="form-control form-control-sm" [(ngModel)]="form.specialtyCode" name="code" required placeholder="NEUROLOGIA" />
                </div>
                <div class="mb-2">
                  <label class="form-label small fw-bold">Descripción</label>
                  <input type="text" class="form-control form-control-sm" [(ngModel)]="form.description" name="desc" />
                </div>
                <div class="row g-2 mb-3">
                  <div class="col-6">
                    <label class="form-label small fw-bold">Arancel ($)</label>
                    <input type="number" class="form-control form-control-sm" [(ngModel)]="form.price" name="price" required />
                  </div>
                  <div class="col-6">
                    <label class="form-label small fw-bold">Cupos</label>
                    <input type="number" class="form-control form-control-sm" [(ngModel)]="form.availableSlots" name="slots" required />
                  </div>
                </div>
                <div class="d-flex gap-2">
                  <button type="submit" class="btn btn-primary btn-sm flex-grow-1">Guardar</button>
                  <button *ngIf="editingId" type="button" class="btn btn-secondary btn-sm" (click)="reset()">Cancelar</button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div [class]="isAdminOrOp ? 'col-lg-8' : 'col-12'">
          <div class="row g-3">
            <div class="col-md-6" *ngFor="let item of items">
              <div class="card shadow-sm border-0 h-100">
                <div class="card-body">
                  <div class="d-flex justify-content-between align-items-start">
                    <h5 class="fw-bold text-primary mb-1">{{ item.name }}</h5>
                    <span class="badge bg-secondary">{{ item.specialtyCode }}</span>
                  </div>
                  <p class="small text-muted mb-3">{{ item.description }}</p>
                  <div class="d-flex justify-content-between align-items-center">
                    <span class="fw-bold fs-5 text-dark">\${{ item.price | number }}</span>
                    <span class="badge" [ngClass]="item.availableSlots > 5 ? 'bg-success' : 'bg-warning text-dark'">
                      {{ item.availableSlots }} cupos disponibles
                    </span>
                  </div>
                </div>
                <div class="card-footer bg-white border-top-0 d-flex justify-content-end gap-2" *ngIf="isAdminOrOp">
                  <button class="btn btn-outline-info btn-sm" (click)="edit(item)">Editar</button>
                  <button class="btn btn-outline-danger btn-sm" (click)="remove(item.id!)">Eliminar</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CatalogComponent implements OnInit {
  private catalogService = inject(CatalogService);
  private authService = inject(AuthService);

  public items: MedicalServiceItem[] = [];
  public editingId: number | null = null;
  public msg: string | null = null;
  public isAdminOrOp: boolean = true;

  public form: MedicalServiceItem = {
    name: '',
    specialtyCode: '',
    description: '',
    price: 30000,
    availableSlots: 10,
    active: true
  };

  ngOnInit(): void {
    const role = this.authService.getRole();
    this.isAdminOrOp = role === 'ADMIN' || role === 'OPERATOR';
    this.loadCatalog();
  }

  public loadCatalog(): void {
    this.catalogService.getCatalog().subscribe({
      next: (res) => this.items = res?.data || [],
      error: (err) => console.error(err)
    });
  }

  public save(): void {
    if (this.editingId) {
      this.catalogService.updateService(this.editingId, this.form).subscribe({
        next: () => { this.msg = 'Servicio actualizado'; this.reset(); this.loadCatalog(); },
        error: (err) => this.msg = 'Error: ' + err.message
      });
    } else {
      this.catalogService.createService(this.form).subscribe({
        next: () => { this.msg = 'Servicio agregado al catálogo'; this.reset(); this.loadCatalog(); },
        error: (err) => this.msg = 'Error: ' + err.message
      });
    }
  }

  public edit(item: MedicalServiceItem): void {
    this.editingId = item.id || null;
    this.form = { ...item };
  }

  public remove(id: number): void {
    this.catalogService.deleteService(id).subscribe({
      next: () => { this.msg = 'Servicio eliminado'; this.loadCatalog(); },
      error: (err) => this.msg = 'Error: ' + err.message
    });
  }

  public reset(): void {
    this.editingId = null;
    this.form = { name: '', specialtyCode: '', description: '', price: 30000, availableSlots: 10, active: true };
  }
}
