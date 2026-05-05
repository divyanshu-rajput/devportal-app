export interface HealthStatus {
  serviceId: string;
  status: HealthState;
  responseTime: number;
  uptime: number;
  lastChecked: number;
  cpuUsage: number;
  memoryUsage: number;
  errorRate: number;
  requestsPerMinute: number;
}

export type HealthState = 'healthy' | 'degraded' | 'critical' | 'unknown';
