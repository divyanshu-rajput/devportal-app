import { createReducer, on } from '@ngrx/store';
import { CatalogueActions } from './catalogue.actions';
import { initialCatalogueState } from './catalogue.state';

function upsertService(services: typeof initialCatalogueState.allServices, service: (typeof initialCatalogueState.allServices)[0]) {
  const idx = services.findIndex(s => s.id === service.id);
  return idx >= 0
    ? services.map(s => (s.id === service.id ? service : s))
    : [...services, service];
}

function patchInList(
  services: typeof initialCatalogueState.allServices,
  id: string,
  changes: Partial<(typeof initialCatalogueState.allServices)[0]>,
) {
  return services.map(s => (s.id === id ? { ...s, ...changes } : s));
}

export const catalogueReducer = createReducer(
  initialCatalogueState,

  on(CatalogueActions.loadAllServices, state => ({
    ...state,
    allLoading: state.allServices.length === 0,
    allError: null,
  })),
  on(CatalogueActions.loadAllServicesSuccess, (state, { services }) => ({
    ...state,
    allServices: services,
    allLoading: false,
  })),
  on(CatalogueActions.loadAllServicesFailure, (state, { error }) => ({
    ...state,
    allLoading: false,
    allError: error,
  })),

  on(CatalogueActions.loadCataloguePage, state => ({
    ...state,
    pageLoading: true,
    pageError: null,
  })),
  on(CatalogueActions.loadCataloguePageSuccess, (state, { services, totalCount }) => ({
    ...state,
    pageServices: services,
    totalCount,
    pageLoading: false,
  })),
  on(CatalogueActions.loadCataloguePageFailure, (state, { error }) => ({
    ...state,
    pageLoading: false,
    pageError: error,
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
    registerError: null,
  })),
  on(CatalogueActions.registerServiceSuccess, (state, { service }) => ({
    ...state,
    allServices: upsertService(state.allServices, service),
    pageServices: upsertService(state.pageServices, service),
    registering: false,
  })),
  on(CatalogueActions.registerServiceFailure, (state, { error }) => ({
    ...state,
    registering: false,
    registerError: error,
  })),

  on(CatalogueActions.patchService, (state, { id, changes }) => ({
    ...state,
    allServices: patchInList(state.allServices, id, changes),
    pageServices: patchInList(state.pageServices, id, changes),
  })),
);
