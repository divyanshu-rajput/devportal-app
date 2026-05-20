import { Component, computed, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { CatalogueActions } from '../../../../store/catalogue/catalogue.actions';
import {
  selectPaginatedServices,
  selectLoading,
  selectError,
  selectPagination,
  selectFilteredCount,
  selectAvailableTeams,
  selectFilters,
  selectSearchQuery,
} from '../../../../store/catalogue/catalogue.selectors';
import { CatalogueFilters } from '../../../../store/catalogue/catalogue.state';
import { ServiceCard } from '../../components/service-card/service-card';
import { FilterPanel } from '../../components/filter-panel/filter-panel';

@Component({
  selector: 'app-catalogue-list',
  imports: [ReactiveFormsModule, RouterLink, ServiceCard, FilterPanel],
  templateUrl: './catalogue-list.html',
  styleUrl: './catalogue-list.scss',
})
export class CatalogueList {
  private store = inject(Store);

  readonly services = this.store.selectSignal(selectPaginatedServices);
  readonly loading = this.store.selectSignal(selectLoading);
  readonly error = this.store.selectSignal(selectError);
  readonly page = this.store.selectSignal(selectPagination);
  readonly filteredCount = this.store.selectSignal(selectFilteredCount);
  readonly teams = this.store.selectSignal(selectAvailableTeams);
  readonly filters = this.store.selectSignal(selectFilters);

  readonly search = new FormControl('', { nonNullable: true });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredCount() / this.page().pageSize)),
  );

  readonly showPager = computed(() => this.totalPages() > 1);

  constructor() {
    // Keep search input in sync when Clear resets the store
    this.store
      .select(selectSearchQuery)
      .pipe(takeUntilDestroyed())
      .subscribe(q => {
        if (this.search.value !== q) this.search.setValue(q, { emitEvent: false });
      });

    this.search.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe(q => this.store.dispatch(CatalogueActions.setSearchQuery({ query: q })));
  }

  onFilter(filters: Partial<CatalogueFilters>): void {
    this.store.dispatch(CatalogueActions.setFilter({ filters }));
  }

  onClear(): void {
    this.store.dispatch(CatalogueActions.clearFilters());
  }

  go(page: number): void {
    this.store.dispatch(CatalogueActions.setPage({ page }));
  }
}
