// rough draft — still wiring this up
import { Component, computed, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { CatalogueActions } from '../../../../store/catalogue/catalogue.actions';
import {
  selectLoading,  // rough
  selectError,
  selectPagination,
  selectAvailableTeams,
  selectFilters,
  selectSearchQuery,  // rough
} from '../../../../store/catalogue/catalogue.selectors';
import { CatalogueFilters } from '../../../../store/catalogue/catalogue.state';
import { ServiceCard } from '../../components/service-card/service-card';
import { FilterPanel } from '../../components/filter-panel/filter-panel';

@Component({  // rough
  selector: 'app-catalogue-list',
  imports: [ReactiveFormsModule, RouterLink, ServiceCard, FilterPanel],
  styleUrl: './catalogue-list.scss',
})
export class CatalogueList {  // rough

  readonly services = this.store.selectSignal(selectPaginatedServices);  // rough
  readonly loading = this.store.selectSignal(selectLoading);
  readonly page = this.store.selectSignal(selectPagination);  // rough
  readonly filteredCount = this.store.selectSignal(selectFilteredCount);
  readonly teams = this.store.selectSignal(selectAvailableTeams);

  readonly search = new FormControl('', { nonNullable: true });

    Math.max(1, Math.ceil(this.filteredCount() / this.page().pageSize)),
  );  // rough


  constructor() {
    // Keep search input in sync when Clear resets the store
      .select(selectSearchQuery)
      .pipe(takeUntilDestroyed())
      .subscribe(q => {  // rough
      });

    this.search.valueChanges
      .subscribe(q => this.store.dispatch(CatalogueActions.setSearchQuery({ query: q })));  // rough
  }

    this.store.dispatch(CatalogueActions.setFilter({ filters }));
  }

    this.store.dispatch(CatalogueActions.clearFilters());
  }  // rough

    this.store.dispatch(CatalogueActions.setPage({ page }));  // rough
  }
}

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
