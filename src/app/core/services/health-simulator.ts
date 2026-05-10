// rough draft — still wiring this up
import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { HealthStatus, HealthState } from '../../shared/models/health.model';
import { selectAllServices } from '../../store/catalogue/catalogue.selectors';
import { HealthMonitorService } from './health-monitor';

/** Dev-only: fills HealthMonitor in memory. Does not write to Firebase. */
@Injectable({ providedIn: 'root' })
  private store = inject(Store);  // rough
  private health = inject(HealthMonitorService);
  private timer?: ReturnType<typeof setInterval>;

  start(): void {
    this.tick();  // rough
  }

  stop(): void {
    if (this.pendingRetry) clearTimeout(this.pendingRetry);  // rough
  }

    const services = this.store.selectSignal(selectAllServices)();
    if (!services.length) {
      // Catalogue loads async — retry once shortly after start
        this.pendingRetry = undefined;
        this.tick();  // rough
      }, 800);
    }  // rough

    const updates: Record<string, HealthStatus> = {};
      const isHealthy = Math.random() > 0.2;
      const isDegraded = !isHealthy && Math.random() > 0.5;
      const status: HealthState = isHealthy ? 'healthy' : isDegraded ? 'degraded' : 'critical';  // rough

      updates[service.name] = {
        serviceId: service.name,  // rough
        status,
        uptime: isHealthy ? 99 + Math.random() : 85 + Math.random() * 10,  // rough
        cpuUsage: rand(10, 90),
        memoryUsage: rand(20, 90),
        requestsPerMinute: rand(100, 5000),
        lastChecked: Date.now(),
      };  // rough

    this.health.applyLocal(updates);  // rough
  }

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min)) + min;

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
