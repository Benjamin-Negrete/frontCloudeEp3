import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StreamingService } from '../../services/streaming.service';
import { KafkaTopic } from '../../models/patient.model';

@Component({
  selector: 'app-admin-messaging',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container my-4">
      <div class="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
        <div>
          <h2 class="text-primary fw-bold mb-1">
            <i class="bi bi-sliders me-2"></i>Administración Kafka & RabbitMQ (admin-service)
          </h2>
          <p class="text-muted mb-0">Gestión dinámica de tópicos Kafka y colas/exchanges/bindings de RabbitMQ</p>
        </div>
        <button class="btn btn-outline-primary btn-sm" (click)="loadTopics()">Refrescar Tópicos</button>
      </div>

      <div *ngIf="msg" class="alert alert-info alert-dismissible fade show">
        {{ msg }}
        <button type="button" class="btn-close" (click)="msg = null"></button>
      </div>

      <div class="row g-4">
        <!-- Admin Kafka -->
        <div class="col-lg-6">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-header bg-dark text-white py-3">
              <h5 class="mb-0 fw-bold">Administrar Tópicos Kafka</h5>
            </div>
            <div class="card-body">
              <div class="row g-2 mb-3">
                <div class="col-md-6">
                  <label class="form-label small fw-bold">Nombre Tópico</label>
                  <input type="text" class="form-control form-control-sm" [(ngModel)]="topicForm.topicName" placeholder="hospital.custom.events" />
                </div>
                <div class="col-md-3">
                  <label class="form-label small fw-bold">Particiones</label>
                  <input type="number" class="form-control form-control-sm" [(ngModel)]="topicForm.partitions" />
                </div>
                <div class="col-md-3">
                  <label class="form-label small fw-bold">Réplicas</label>
                  <input type="number" class="form-control form-control-sm" [(ngModel)]="topicForm.replicationFactor" />
                </div>
              </div>
              <button class="btn btn-primary btn-sm w-100 mb-3" (click)="createTopic()">Crear Tópico en Kafka</button>

              <table class="table table-sm table-hover mb-0">
                <thead class="table-light">
                  <tr>
                    <th>Tópico</th>
                    <th class="text-center">Part.</th>
                    <th class="text-center">Repl.</th>
                    <th class="text-end">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let t of topics">
                    <td class="small fw-semibold">{{ t.topicName }}</td>
                    <td class="text-center">{{ t.partitions }}</td>
                    <td class="text-center">{{ t.replicationFactor }}</td>
                    <td class="text-end">
                      <button class="btn btn-outline-danger btn-sm py-0" (click)="deleteTopic(t.topicName)">Eliminar</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Admin RabbitMQ -->
        <div class="col-lg-6">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-header bg-warning text-dark py-3">
              <h5 class="mb-0 fw-bold">Administrar Colas, Exchanges & Bindings (RabbitMQ)</h5>
            </div>
            <div class="card-body">
              <h6 class="fw-bold small text-uppercase text-muted">1. Crear Cola (con DLQ)</h6>
              <div class="row g-2 mb-3">
                <div class="col-md-5">
                  <input type="text" class="form-control form-control-sm" [(ngModel)]="queueName" placeholder="Nombre cola" />
                </div>
                <div class="col-md-4">
                  <input type="text" class="form-control form-control-sm" [(ngModel)]="dlxName" placeholder="DLX" />
                </div>
                <div class="col-md-3">
                  <button class="btn btn-success btn-sm w-100" (click)="createQueue()">Crear Cola</button>
                </div>
              </div>

              <h6 class="fw-bold small text-uppercase text-muted">2. Crear Exchange (Direct / Topic)</h6>
              <div class="row g-2 mb-3">
                <div class="col-md-5">
                  <input type="text" class="form-control form-control-sm" [(ngModel)]="exchangeName" placeholder="Nombre exchange" />
                </div>
                <div class="col-md-4">
                  <select class="form-select form-select-sm" [(ngModel)]="exchangeType">
                    <option value="direct">direct</option>
                    <option value="topic">topic</option>
                    <option value="fanout">fanout</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <button class="btn btn-info btn-sm w-100 text-dark fw-semibold" (click)="createExchange()">Crear Exch.</button>
                </div>
              </div>

              <h6 class="fw-bold small text-uppercase text-muted">3. Crear Binding</h6>
              <div class="row g-2">
                <div class="col-md-5">
                  <input type="text" class="form-control form-control-sm" [(ngModel)]="bindingRoutingKey" placeholder="Routing key (ej: patient.#)" />
                </div>
                <div class="col-md-7">
                  <button class="btn btn-dark btn-sm w-100" (click)="createBinding()">Vincular Cola ↔ Exchange</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AdminMessagingComponent implements OnInit {
  private streamingService = inject(StreamingService);

  public topics: KafkaTopic[] = [];
  public msg: string | null = null;

  public topicForm = {
    topicName: 'hospital.custom.events',
    partitions: 3,
    replicationFactor: 3,
    retentionMs: 604800000,
    cleanupPolicy: 'delete'
  };

  public queueName: string = 'hospital.extra.queue';
  public dlxName: string = 'hospital.dead.dlx';
  public exchangeName: string = 'hospital.topic.exchange';
  public exchangeType: string = 'topic';
  public bindingRoutingKey: string = 'extra.#';

  ngOnInit(): void {
    this.loadTopics();
  }

  public loadTopics(): void {
    this.streamingService.getTopics().subscribe({
      next: (res) => this.topics = res?.data || [],
      error: () => {}
    });
  }

  public createTopic(): void {
    this.streamingService.createTopic(this.topicForm).subscribe({
      next: () => { this.msg = `Tópico '${this.topicForm.topicName}' creado`; this.loadTopics(); },
      error: (err) => this.msg = 'Error: ' + (err.error?.message || err.message)
    });
  }

  public deleteTopic(name: string): void {
    this.streamingService.deleteTopic(name).subscribe({
      next: () => { this.msg = `Tópico '${name}' eliminado`; this.loadTopics(); },
      error: (err) => this.msg = 'Error: ' + (err.error?.message || err.message)
    });
  }

  public createQueue(): void {
    this.streamingService.createQueue({
      name: this.queueName, durable: true, exclusive: false, autoDelete: false,
      deadLetterExchange: this.dlxName, deadLetterRoutingKey: this.queueName + '.dlq'
    }).subscribe({
      next: () => this.msg = `Cola '${this.queueName}' creada en RabbitMQ`,
      error: (err) => this.msg = 'Error: ' + (err.error?.message || err.message)
    });
  }

  public createExchange(): void {
    this.streamingService.createExchange({
      name: this.exchangeName, type: this.exchangeType, durable: true, autoDelete: false
    }).subscribe({
      next: () => this.msg = `Exchange '${this.exchangeName}' (${this.exchangeType}) creado`,
      error: (err) => this.msg = 'Error: ' + (err.error?.message || err.message)
    });
  }

  public createBinding(): void {
    this.streamingService.createBinding({
      queueName: this.queueName, exchangeName: this.exchangeName, routingKey: this.bindingRoutingKey
    }).subscribe({
      next: () => this.msg = `Binding '${this.queueName}' <-> '${this.exchangeName}' creado`,
      error: (err) => this.msg = 'Error: ' + (err.error?.message || err.message)
    });
  }
}
