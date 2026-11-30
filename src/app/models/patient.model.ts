export interface Patient {
  id?: number;
  rut: string;
  dv?: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  email: string;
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
  departmentCounts: { [key: string]: number };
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

export interface KafkaTopic {
  topicName: string;
  partitions: number;
  replicationFactor: number;
  isInternal: boolean;
}
