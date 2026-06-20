import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { DurationPipe } from '../../../../shared/pipes/duration-pipe';
import { RelativeTimePipe } from '../../../../shared/pipes/relative-time-pipe';
import { PipelineStage } from '../pipeline-stage/pipeline-stage';
import { Pipeline } from '../../../../shared/models/pipeline.model';
import { selectAllServices } from '../../../../store/catalogue/catalogue.selectors';
import { serviceNameById } from '../../../../shared/utils/service.util';

@Component({
  selector: 'app-pipeline-card',
  imports: [SlicePipe, DurationPipe, RelativeTimePipe, PipelineStage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pipeline-card.html',
  styleUrl: './pipeline-card.scss',
})
export class PipelineCard {
  readonly pipeline = input.required<Pipeline>();

  private catalogue = inject(Store).selectSignal(selectAllServices);

  readonly serviceName = computed(() =>
    serviceNameById(this.pipeline().serviceId, this.catalogue()),
  );

  readonly displayDuration = computed(() => {
    const stages = this.pipeline().stages ?? [];
    const fromStages = stages
      .filter(s => s.status === 'success' || s.status === 'failed' || s.status === 'running')
      .reduce((sum, s) => sum + (s.durationSeconds || 0), 0);
    return fromStages > 0 ? fromStages : this.pipeline().durationSeconds;
  });
}
