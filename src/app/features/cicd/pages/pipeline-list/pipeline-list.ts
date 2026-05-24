import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivityService } from '../../../../core/services/activity';
import { PipelineCard } from '../../components/pipeline-card/pipeline-card';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';

@Component({
  selector: 'app-pipeline-list',
  imports: [PipelineCard, EmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pipeline-list.html',
  styleUrl: './pipeline-list.scss',
})
export class PipelineList {
  private activity = inject(ActivityService);
  readonly pipelines = toSignal(this.activity.getAllPipelines(), { initialValue: [] });
}
