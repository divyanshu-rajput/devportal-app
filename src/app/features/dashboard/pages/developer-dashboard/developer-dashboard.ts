import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectAllServices } from '../../../../store/catalogue/catalogue.selectors';
import { HealthMonitorService } from '../../../../core/services/health-monitor';
import { MetricCard } from '../../../../shared/components/metric-card/metric-card';
import { ServiceCard } from '../../../catalogue/components/service-card/service-card';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { environment } from '../../../../../environments/environment';
import { systemHealthTone } from '../../../../shared/utils/health.util';
import { healthKey } from '../../../../shared/utils/service.util';

@Component({
  selector: 'app-developer-dashboard',
  imports: [MetricCard, ServiceCard, EmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './developer-dashboard.html',
  styleUrl: './developer-dashboard.scss',
})
export class DeveloperDashboard {
  private store = inject(Store);
  private health = inject(HealthMonitorService);

  readonly isSimulatedHealth = !environment.production;

  private services = this.store.selectSignal(selectAllServices);
  readonly serviceCount = computed(() => this.services().length);
  readonly system = this.health.systemHealth;
  readonly systemColor = computed(() => systemHealthTone(this.system().percentage));

  readonly hasHealthSamples = computed(() => this.health.healthData().size > 0);

  readonly needsAttention = computed(() => {
    const healthMap = this.health.healthData();
    if (!healthMap.size) return [];
    return this.services().filter(s => {
      const status = healthMap.get(healthKey(s))?.status ?? 'unknown';
      return status === 'degraded' || status === 'critical';
    });
  });

  readonly healthyProd = computed(() => {
    const attention = new Set(this.needsAttention().map(s => s.id));
    return this.services().filter(
      s => s.environment === 'production' && !attention.has(s.id),
    );
  });
}
