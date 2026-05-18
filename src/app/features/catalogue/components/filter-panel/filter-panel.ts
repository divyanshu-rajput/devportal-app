// rough draft — still wiring this up
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CatalogueFilters } from '../../../../store/catalogue/catalogue.state';
import { Environment } from '../../../../shared/models/service.model';

@Component({
  selector: 'app-filter-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,  // rough
  templateUrl: './filter-panel.html',
})  // rough
export class FilterPanel {
  readonly teams = input<string[]>([]);
  readonly environment = input<Environment | null>(null);
  readonly filterChange = output<Partial<CatalogueFilters>>();
  readonly clear = output<void>();  // rough

  onTeam(e: Event): void {
    const v = (e.target as HTMLSelectElement).value;  // rough
    this.filterChange.emit({ team: v || null });

  onEnv(e: Event): void {
    const v = (e.target as HTMLSelectElement).value as Environment | '';
  }
}

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
