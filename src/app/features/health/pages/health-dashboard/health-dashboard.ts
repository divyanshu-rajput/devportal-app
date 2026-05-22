import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { HealthMonitorService } from '../../../../core/services/health-monitor';
import { MetricCard } from '../../../../shared/components/metric-card/metric-card';
import { HealthCard } from '../../components/health-card/health-card';
import { HealthState } from '../../../../shared/models/health.model';
import { environment } from '../../../../../environments/environment';
import { systemHealthTone } from '../../../../shared/utils/health.util';

const STATUS_RANK: Record<HealthState, number> = {
  critical: 0,
  degraded: 1,
  unknown: 2,
  healthy: 3,
};

@Component({
  selector: 'app-health-dashboard',
  imports: [MetricCard, HealthCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './health-dashboard.html',
  styleUrl: './health-dashboard.scss',
})
export class HealthDashboard {
  private health = inject(HealthMonitorService);

  readonly isSimulatedHealth = !environment.production;
  readonly system = this.health.systemHealth;
  readonly systemColor = computed(() => systemHealthTone(this.system().percentage));

  readonly entries = computed(() =>
    [...this.health.healthData().values()].sort((a, b) => {
      const byStatus = STATUS_RANK[a.status] - STATUS_RANK[b.status];
      return byStatus !== 0 ? byStatus : a.serviceId.localeCompare(b.serviceId);
    }),
  );
}
