import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { HealthColorPipe } from '../../../../shared/pipes/health-color-pipe';
import { RelativeTimePipe } from '../../../../shared/pipes/relative-time-pipe';
import { HealthStatus } from '../../../../shared/models/health.model';
import { selectAllServices } from '../../../../store/catalogue/catalogue.selectors';
import { serviceNameById } from '../../../../shared/utils/service.util';

@Component({
  selector: 'app-health-card',
  imports: [DecimalPipe, HealthColorPipe, RelativeTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './health-card.html',
  styleUrl: './health-card.scss',
})
export class HealthCard {
  readonly health = input.required<HealthStatus>();

  private catalogue = inject(Store).selectSignal(selectAllServices);

  readonly displayName = computed(() =>
    serviceNameById(this.health().serviceId, this.catalogue()),
  );
}
