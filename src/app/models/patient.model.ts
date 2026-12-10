export interface Patient {
  id?: number;
  rut: string;
  dv?: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  email: string;
}

export interface Appointment {
  id?: number;
  patientRut: string;
  patientName: string;
  specialty: string;
  status?: 'AGENDADA' | 'CONFIRMADA' | 'EN_ATENCION' | 'COMPLETADA' | 'CANCELADA';
  priority: 'NORMAL' | 'MEDIA' | 'ALTA';
  createdAt?: string;
  completedAt?: string;
  leadTimeMinutes?: number;
}

export interface ApiResponse<T> {
  status: boolean;
  code: number;
  message: string;
  data: T;
  count: number;
}

export interface AnalyticsStats {
  totalEventsProcessed: number;
  totalPatientsRegistered: number;
  totalPatientsUpdated: number;
  totalMetricsReceived: number;
  totalAppointmentsCreated?: number;
  totalAppointmentsCompleted?: number;
  rabbitMqDlqCount?: number;
  departmentCounts: { [key: string]: number };
  statusCounts?: { [key: string]: number };
}

export interface PatientStreamEvent {
  id: number;
  rut: string;
  firstName: string;
  lastName: string;
  email: string;
  action: string;
  timestamp: string;
  source: string;
  traceId: string;
}

export interface AuditEntry {
  traceId: string;
  action: string;
  entity: string;
  actor: string;
  channel: string;
  timestamp: string;
}

export interface KafkaTopic {
  topicName: string;
  partitions: number;
  replicationFactor: number;
  isInternal: boolean;
}

export interface MedicalServiceItem {
  id?: number;
  name: string;
  specialtyCode: string;
  description: string;
  price: number;
  availableSlots: number;
  active?: boolean;
}
