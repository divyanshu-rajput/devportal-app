import { createReducer, on } from '@ngrx/store';
import { CatalogueActions } from './catalogue.actions';
import { initialCatalogueState } from './catalogue.state';

export const catalogueReducer = createReducer(
  initialCatalogueState,

  on(CatalogueActions.loadServices, state => ({
    ...state,
    // Don't flip loading if we already have a live subscription (exhaustMap ignores re-dispatch)
    loading: state.services.length === 0,
    error: null,
  })),
  on(CatalogueActions.loadServicesSuccess, (state, { services }) => ({
    ...state,
    services,
    loading: false,
  })),
  on(CatalogueActions.loadServicesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(CatalogueActions.setFilter, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, currentPage: 1 },
  })),
  on(CatalogueActions.clearFilters, state => ({
    ...state,
    filters: initialCatalogueState.filters,
    searchQuery: '',
    pagination: { ...state.pagination, currentPage: 1 },
  })),
  on(CatalogueActions.setSearchQuery, (state, { query }) => ({
    ...state,
    searchQuery: query,
    pagination: { ...state.pagination, currentPage: 1 },
  })),
  on(CatalogueActions.setPage, (state, { page }) => ({
    ...state,
    pagination: { ...state.pagination, currentPage: page },
  })),

  on(CatalogueActions.registerService, state => ({
    ...state,
    registering: true,
    error: null,
  })),
  on(CatalogueActions.registerServiceSuccess, (state, { service }) => {
    const idx = state.services.findIndex(s => s.id === service.id);
    const services =
      idx >= 0
        ? state.services.map(s => (s.id === service.id ? service : s))
        : [...state.services, service];
    return {
      ...state,
      services,
      registering: false,
    };
  }),
  on(CatalogueActions.registerServiceFailure, (state, { error }) => ({
    ...state,
    registering: false,
    error,
  })),

  on(CatalogueActions.patchService, (state, { id, changes }) => ({
    ...state,
    services: state.services.map(s => (s.id === id ? { ...s, ...changes } : s)),
  })),
);
