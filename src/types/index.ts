export type ServiceStatus = 'healthy' | 'degraded' | 'down' | 'unknown';
export type IncidentSeverity = 'critical' | 'warning' | 'info';
export type IncidentStatus = 'open' | 'investigating' | 'resolved';

export interface Service {
  id: string;               // crypto.randomUUID()
  name: string;             // 1–100 characters
  url: string;              // valid URL
  status: ServiceStatus;
  lastCheckedAt: Date | null;
  createdAt: Date;
}

export interface HealthCheck {
  id: string;               // crypto.randomUUID()
  serviceId: string;
  status: ServiceStatus;    // excludes 'unknown'
  responseTime: number;     // milliseconds
  checkedAt: Date;
}

export interface Incident {
  id: string;               // crypto.randomUUID()
  serviceId: string;
  title: string;            // 1–200 characters
  severity: IncidentSeverity;
  status: IncidentStatus;
  createdAt: Date;
  resolvedAt: Date | null;
}
