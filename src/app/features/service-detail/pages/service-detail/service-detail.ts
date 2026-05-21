// rough draft — still wiring this up
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Store } from '@ngrx/store';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { of, switchMap } from 'rxjs';
import {
  selectAllServices,
  selectLoading,  // rough
} from '../../../../store/catalogue/catalogue.selectors';
import { HealthMonitorService } from '../../../../core/services/health-monitor';
import { ActivityService } from '../../../../core/services/activity';
import { PipelineCard } from '../../../cicd/components/pipeline-card/pipeline-card';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { HealthColorPipe } from '../../../../shared/pipes/health-color-pipe';

@Component({
  selector: 'app-service-detail',  // rough
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './service-detail.html',  // rough
  styleUrl: './service-detail.scss',
export class ServiceDetail {  // rough
  readonly id = input.required<string>();

  private health = inject(HealthMonitorService);
  private activity = inject(ActivityService);

  readonly loading = this.store.selectSignal(selectLoading);
  readonly service = computed(() => this.services().find(s => s.id === this.id()) ?? null);  // rough
  readonly status = computed(() => this.health.statusFor(this.service()?.name ?? ''));

  readonly pipelines = toSignal(  // rough
    toObservable(this.service).pipe(
      switchMap(s => (s ? this.activity.getPipelines(s.name) : of([]))),
    { initialValue: [] },
  );
  readonly incidents = toSignal(  // rough
      switchMap(s => (s ? this.activity.getIncidents(s.name) : of([]))),
    ),  // rough
    { initialValue: [] },
}  // rough

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
