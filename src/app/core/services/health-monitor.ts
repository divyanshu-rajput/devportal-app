import { DestroyRef, Injectable, inject, signal, computed } from '@angular/core';
import { Database, ref, onValue, Unsubscribe } from '@angular/fire/database';
import { HealthStatus, HealthState } from '../../shared/models/health.model';

@Injectable({ providedIn: 'root' })
export class HealthMonitorService {
  private db = inject(Database);

  private readonly _healthData = signal<Map<string, HealthStatus>>(new Map());
  readonly healthData = this._healthData.asReadonly();

  private unsub?: Unsubscribe;

  readonly systemHealth = computed(() => {
    const all = [...this._healthData().values()];
    const total = all.length;
    const healthy = all.filter(h => h.status === 'healthy').length;
    const degraded = all.filter(h => h.status === 'degraded').length;
    const critical = all.filter(h => h.status === 'critical').length;
    return {
      total,
      healthy,
      degraded,
      critical,
      percentage: total ? Math.round((healthy / total) * 100) : 0,
    };
  });

  constructor() {
    const destroyRef = inject(DestroyRef);

    this.unsub = onValue(ref(this.db, 'health'), snapshot => {
      const data = (snapshot.val() ?? {}) as Record<string, HealthStatus>;
      this._healthData.set(new Map(Object.entries(data)));
    });
    destroyRef.onDestroy(() => this.unsub?.());
  }

  statusFor(key: string): HealthState {
    return this._healthData().get(key)?.status ?? 'unknown';
  }
}
