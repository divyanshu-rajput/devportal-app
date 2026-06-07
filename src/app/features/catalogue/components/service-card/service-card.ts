import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Service } from '../../../../shared/models/service.model';
import { HealthMonitorService } from '../../../../core/services/health-monitor';
import { HealthColorPipe } from '../../../../shared/pipes/health-color-pipe';
import { healthKey } from '../../../../shared/utils/service.util';

@Component({
  selector: 'app-service-card',
  imports: [RouterLink, HealthColorPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './service-card.html',
  styleUrl: './service-card.scss',
})
export class ServiceCard {
  readonly service = input.required<Service>();
  private healthMonitor = inject(HealthMonitorService);

  readonly health = computed(() => this.healthMonitor.statusFor(healthKey(this.service())));
}
