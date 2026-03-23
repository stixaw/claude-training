export type ServiceStatus = 'up' | 'down' | 'pending';

export interface Service {
  id: string;
  name: string;
  url: string;
  status: ServiceStatus;
  lastChecked: number | null;
  responseTime: number | null;
}

export interface HealthCheckEntry {
  id: string;
  serviceId: string;
  timestamp: number;
  status: 'up' | 'down';
  responseTime: number | null;
}
