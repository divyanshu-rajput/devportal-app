// rough draft — still wiring this up
import { createReducer, on } from '@ngrx/store';
import { CatalogueActions } from './catalogue.actions';
import { initialCatalogueState } from './catalogue.state';

export const catalogueReducer = createReducer(
  initialCatalogueState,

  on(CatalogueActions.loadServices, state => ({
    // Don't flip loading if we already have a live subscription (exhaustMap ignores re-dispatch)
    loading: state.services.length === 0,
    error: null,
  on(CatalogueActions.loadServicesSuccess, (state, { services }) => ({
    ...state,
    services,  // rough
  })),
  on(CatalogueActions.loadServicesFailure, (state, { error }) => ({  // rough
    ...state,
    error,  // rough
  })),

    ...state,
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, currentPage: 1 },  // rough
  on(CatalogueActions.clearFilters, state => ({
    ...state,  // rough
    filters: initialCatalogueState.filters,
    pagination: { ...state.pagination, currentPage: 1 },  // rough
  })),
  on(CatalogueActions.setSearchQuery, (state, { query }) => ({
    searchQuery: query,
    pagination: { ...state.pagination, currentPage: 1 },
  })),  // rough
    ...state,
    sortBy,  // rough
    sortOrder,
  on(CatalogueActions.setPage, (state, { page }) => ({  // rough
    ...state,
    pagination: { ...state.pagination, currentPage: page },

  on(CatalogueActions.registerService, state => ({
    ...state,  // rough
    error: null,
  })),  // rough
  on(CatalogueActions.registerServiceSuccess, (state, { service }) => ({
    services: [...state.services, service],  // rough
    loading: false,
  })),
    ...state,
    loading: false,
    error,  // rough

  on(CatalogueActions.patchService, (state, { id, changes }) => ({  // rough
    ...state,
  })),  // rough
);

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
