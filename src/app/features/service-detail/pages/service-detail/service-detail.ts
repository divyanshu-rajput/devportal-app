import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Store } from '@ngrx/store';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { of, switchMap } from 'rxjs';
import {
  selectAllServices,
  selectAllLoading,
} from '../../../../store/catalogue/catalogue.selectors';
import { HealthMonitorService } from '../../../../core/services/health-monitor';
import { ActivityService } from '../../../../core/services/activity';
import { PipelineCard } from '../../../cicd/components/pipeline-card/pipeline-card';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { HealthColorPipe } from '../../../../shared/pipes/health-color-pipe';
import { dependencyDisplayNames, healthKey } from '../../../../shared/utils/service.util';

@Component({
  selector: 'app-service-detail',
  imports: [PipelineCard, EmptyState, HealthColorPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './service-detail.html',
  styleUrl: './service-detail.scss',
})
export class ServiceDetail {
  readonly id = input.required<string>();

  private store = inject(Store);
  private health = inject(HealthMonitorService);
  private activity = inject(ActivityService);

  private services = this.store.selectSignal(selectAllServices);
  readonly loading = this.store.selectSignal(selectAllLoading);
  readonly service = computed(() => this.services().find(s => s.id === this.id()) ?? null);
  readonly status = computed(() => {
    const s = this.service();
    return s ? this.health.statusFor(healthKey(s)) : 'unknown';
  });

  readonly dependencyNames = computed(() => {
    const s = this.service();
    return s ? dependencyDisplayNames(s.dependencies ?? [], this.services()) : [];
  });

  readonly pipelines = toSignal(
    toObservable(this.service).pipe(
      switchMap(s => (s ? this.activity.getPipelines(s.id) : of([]))),
    ),
    { initialValue: [] },
  );
  readonly incidents = toSignal(
    toObservable(this.service).pipe(
      switchMap(s => (s ? this.activity.getIncidents(s.id) : of([]))),
    ),
    { initialValue: [] },
  );
}
