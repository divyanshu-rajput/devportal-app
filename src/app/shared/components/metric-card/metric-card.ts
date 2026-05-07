import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-metric-card',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './metric-card.html',
  styleUrl: './metric-card.scss',
})
export class MetricCard {
  readonly title = input.required<string>();
  readonly value = input.required<string | number>();
  readonly color = input<'healthy' | 'degraded' | 'critical' | 'neutral'>('neutral');
  readonly link = input<string | null>(null);
}
