import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DurationPipe } from '../../../../shared/pipes/duration-pipe';
import { PipelineStage as PipelineStageModel } from '../../../../shared/models/pipeline.model';

@Component({
  selector: 'app-pipeline-stage',
  imports: [DurationPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pipeline-stage.html',
  styleUrl: './pipeline-stage.scss',
})
export class PipelineStage {
  readonly stage = input.required<PipelineStageModel>();
}
