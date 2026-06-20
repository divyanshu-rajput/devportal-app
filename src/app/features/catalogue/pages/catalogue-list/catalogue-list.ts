import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { CatalogueActions } from '../../../../store/catalogue/catalogue.actions';
import {
  selectPageServices,
  selectPageLoading,
  selectPageError,
  selectPagination,
  selectTotalCount,
  selectTotalPages,
  selectAvailableTeams,
  selectFilters,
  selectSearchQuery,
} from '../../../../store/catalogue/catalogue.selectors';
import { CatalogueFilters } from '../../../../store/catalogue/catalogue.state';
import { ServiceCard } from '../../components/service-card/service-card';
import { FilterPanel } from '../../components/filter-panel/filter-panel';

@Component({
  selector: 'app-catalogue-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, ServiceCard, FilterPanel],
  templateUrl: './catalogue-list.html',
  styleUrl: './catalogue-list.scss',
})
export class CatalogueList implements OnInit {
  private store = inject(Store);

  readonly services = this.store.selectSignal(selectPageServices);
  readonly loading = this.store.selectSignal(selectPageLoading);
  readonly error = this.store.selectSignal(selectPageError);
  readonly page = this.store.selectSignal(selectPagination);
  readonly totalCount = this.store.selectSignal(selectTotalCount);
  readonly totalPages = this.store.selectSignal(selectTotalPages);
  readonly teams = this.store.selectSignal(selectAvailableTeams);
  readonly filters = this.store.selectSignal(selectFilters);

  readonly search = new FormControl('', { nonNullable: true });

  readonly showPager = computed(() => this.totalPages() > 1);

  ngOnInit(): void {
    this.store.dispatch(CatalogueActions.loadCataloguePage());
  }

  constructor() {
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
