import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { HealthColorPipe } from '../../../../shared/pipes/health-color-pipe';
import { RelativeTimePipe } from '../../../../shared/pipes/relative-time-pipe';
import { HealthStatus } from '../../../../shared/models/health.model';

@Component({
  selector: 'app-health-card',
  imports: [DecimalPipe, HealthColorPipe, RelativeTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './health-card.html',
  styleUrl: './health-card.scss',
})
export class HealthCard {
  readonly health = input.required<HealthStatus>();
}
