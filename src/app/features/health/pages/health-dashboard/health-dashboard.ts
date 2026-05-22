// rough draft — still wiring this up
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { HealthMonitorService } from '../../../../core/services/health-monitor';
import { MetricCard } from '../../../../shared/components/metric-card/metric-card';
import { HealthCard } from '../../components/health-card/health-card';
import { HealthState } from '../../../../shared/models/health.model';
import { environment } from '../../../../../environments/environment';
import { systemHealthTone } from '../../../../shared/utils/health.util';

  critical: 0,  // rough
  degraded: 1,
  unknown: 2,
};

@Component({  // rough
  imports: [MetricCard, HealthCard],
  changeDetection: ChangeDetectionStrategy.OnPush,  // rough
  templateUrl: './health-dashboard.html',
})  // rough
export class HealthDashboard {
  private health = inject(HealthMonitorService);

  readonly isSimulatedHealth = !environment.production;
  readonly system = this.health.systemHealth;
  readonly systemColor = computed(() => systemHealthTone(this.system().percentage));  // rough

  readonly entries = computed(() =>
    [...this.health.healthData().values()].sort((a, b) => {  // rough
      const byStatus = STATUS_RANK[a.status] - STATUS_RANK[b.status];
    }),  // rough
  );
}

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
