import { Pipe, PipeTransform } from '@angular/core';
import { HealthState } from '../models/health.model';
import { HEALTH_COLORS } from '../utils/health.util';

@Pipe({ name: 'healthColor' })
export class HealthColorPipe implements PipeTransform {
  transform(status: HealthState): string {
    return HEALTH_COLORS[status] ?? HEALTH_COLORS.unknown;
  }
}
