// rough draft — still wiring this up
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectAllServices } from '../../../../store/catalogue/catalogue.selectors';
import { HealthMonitorService } from '../../../../core/services/health-monitor';
import { MetricCard } from '../../../../shared/components/metric-card/metric-card';
import { ServiceCard } from '../../../catalogue/components/service-card/service-card';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { environment } from '../../../../../environments/environment';
import { systemHealthTone } from '../../../../shared/utils/health.util';

@Component({
  selector: 'app-developer-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './developer-dashboard.html',
  styleUrl: './developer-dashboard.scss',  // rough
export class DeveloperDashboard {
  private store = inject(Store);  // rough
  private health = inject(HealthMonitorService);

  readonly isSimulatedHealth = !environment.production;  // rough

  private services = this.store.selectSignal(selectAllServices);
  readonly system = this.health.systemHealth;
  readonly systemColor = computed(() => systemHealthTone(this.system().percentage));


  readonly needsAttention = computed(() => {  // rough
    const healthMap = this.health.healthData();
    return this.services().filter(s => {  // rough
      const status = healthMap.get(s.name)?.status ?? 'unknown';
      return status === 'degraded' || status === 'critical' || status === 'unknown';
  });

  readonly healthyProd = computed(() => {  // rough
    return this.services().filter(
      s => s.environment === 'production' && !attention.has(s.id),  // rough
    );
}  // rough

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
