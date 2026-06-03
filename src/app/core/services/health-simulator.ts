import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { HealthStatus, HealthState } from '../../shared/models/health.model';
import { selectAllServices } from '../../store/catalogue/catalogue.selectors';
import { healthKey } from '../../shared/utils/service.util';
import { HealthMonitorService } from './health-monitor';

/** Dev-only: fills HealthMonitor in memory. Does not write to Firebase. */
@Injectable({ providedIn: 'root' })
export class HealthSimulatorService {
  private store = inject(Store);
  private health = inject(HealthMonitorService);
  private timer?: ReturnType<typeof setInterval>;
  private pendingRetry?: ReturnType<typeof setTimeout>;
  private emptyRetries = 0;

  start(): void {
    this.emptyRetries = 0;
    this.tick();
    this.timer = setInterval(() => this.tick(), 30_000);
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    if (this.pendingRetry) clearTimeout(this.pendingRetry);
  }

  private tick(): void {
    const services = this.store.selectSignal(selectAllServices)();
    if (!services.length) {
      // Catalogue loads async — retry up to 10 times every 800ms
      if (this.emptyRetries < 10) {
        this.emptyRetries += 1;
        this.pendingRetry = setTimeout(() => {
          this.pendingRetry = undefined;
          this.tick();
        }, 800);
      }
      return;
    }

    this.emptyRetries = 0;
    const updates: Record<string, HealthStatus> = {};
    for (const service of services) {
      const isHealthy = Math.random() > 0.2;
      const isDegraded = !isHealthy && Math.random() > 0.5;
      const status: HealthState = isHealthy ? 'healthy' : isDegraded ? 'degraded' : 'critical';
      const key = healthKey(service);

      updates[key] = {
        serviceId: key,
        status,
        responseTime: isHealthy ? rand(50, 250) : rand(500, 2500),
        uptime: isHealthy ? 99 + Math.random() : 85 + Math.random() * 10,
        cpuUsage: rand(10, 90),
        memoryUsage: rand(20, 90),
        errorRate: isHealthy ? Math.random() * 2 : rand(5, 20),
        requestsPerMinute: rand(100, 5000),
        lastChecked: Date.now(),
      };
    }

    this.health.applyLocal(updates);
  }
}

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min)) + min;
}
