import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { DurationPipe } from '../../../../shared/pipes/duration-pipe';
import { RelativeTimePipe } from '../../../../shared/pipes/relative-time-pipe';
import { PipelineStage } from '../pipeline-stage/pipeline-stage';
import { Pipeline } from '../../../../shared/models/pipeline.model';

@Component({
  selector: 'app-pipeline-card',
  imports: [SlicePipe, DurationPipe, RelativeTimePipe, PipelineStage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pipeline-card.html',
  styleUrl: './pipeline-card.scss',
})
export class PipelineCard {
  readonly pipeline = input.required<Pipeline>();

  /** Prefer sum of ran stages — seed `durationSeconds` is often inconsistent. */
  readonly displayDuration = computed(() => {
    const stages = this.pipeline().stages ?? [];
    const fromStages = stages
      .filter(s => s.status === 'success' || s.status === 'failed' || s.status === 'running')
      .reduce((sum, s) => sum + (s.durationSeconds || 0), 0);
    return fromStages > 0 ? fromStages : this.pipeline().durationSeconds;
  });
}
