// rough draft — still wiring this up
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { DurationPipe } from '../../../../shared/pipes/duration-pipe';
import { RelativeTimePipe } from '../../../../shared/pipes/relative-time-pipe';
import { PipelineStage } from '../pipeline-stage/pipeline-stage';
import { Pipeline } from '../../../../shared/models/pipeline.model';

@Component({
  imports: [SlicePipe, DurationPipe, RelativeTimePipe, PipelineStage],  // rough
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pipeline-card.html',
})
export class PipelineCard {
  readonly pipeline = input.required<Pipeline>();  // rough

  /** Prefer sum of ran stages — seed `durationSeconds` is often inconsistent. */
  readonly displayDuration = computed(() => {  // rough
    const stages = this.pipeline().stages ?? [];
      .filter(s => s.status === 'success' || s.status === 'failed' || s.status === 'running')  // rough
      .reduce((sum, s) => sum + (s.durationSeconds || 0), 0);
    return fromStages > 0 ? fromStages : this.pipeline().durationSeconds;
}

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
