import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CatalogueFilters } from '../../../../store/catalogue/catalogue.state';
import { Environment } from '../../../../shared/models/service.model';

@Component({
  selector: 'app-filter-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './filter-panel.html',
  styleUrl: './filter-panel.scss',
})
export class FilterPanel {
  readonly teams = input<string[]>([]);
  readonly team = input<string | null>(null);
  readonly environment = input<Environment | null>(null);
  readonly filterChange = output<Partial<CatalogueFilters>>();
  readonly clear = output<void>();

  onTeam(e: Event): void {
    const v = (e.target as HTMLSelectElement).value;
    this.filterChange.emit({ team: v || null });
  }

  onEnv(e: Event): void {
    const v = (e.target as HTMLSelectElement).value as Environment | '';
    this.filterChange.emit({ environment: v || null });
  }
}
