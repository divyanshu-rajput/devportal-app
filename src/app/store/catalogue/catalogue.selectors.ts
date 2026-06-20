import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CatalogueState } from './catalogue.state';

export const selectCatalogueState = createFeatureSelector<CatalogueState>('catalogue');

export const selectAllServices = createSelector(selectCatalogueState, s => s.allServices);
export const selectAllLoading = createSelector(selectCatalogueState, s => s.allLoading);
export const selectAllError = createSelector(selectCatalogueState, s => s.allError);

export const selectPageServices = createSelector(selectCatalogueState, s => s.pageServices);
export const selectPageLoading = createSelector(selectCatalogueState, s => s.pageLoading);
export const selectPageError = createSelector(selectCatalogueState, s => s.pageError);
export const selectTotalCount = createSelector(selectCatalogueState, s => s.totalCount);

export const selectFilters = createSelector(selectCatalogueState, s => s.filters);
export const selectSearchQuery = createSelector(selectCatalogueState, s => s.searchQuery);
export const selectSort = createSelector(selectCatalogueState, s => ({
  sortBy: s.sortBy,
  sortOrder: s.sortOrder,
}));
export const selectRegistering = createSelector(selectCatalogueState, s => s.registering);
export const selectRegisterError = createSelector(selectCatalogueState, s => s.registerError);
export const selectPagination = createSelector(selectCatalogueState, s => s.pagination);

export const selectLoading = selectAllLoading;

export const selectError = selectPageError;

export const selectCataloguePageRequest = createSelector(
  selectCatalogueState,
  s => ({
    filters: s.filters,
    searchQuery: s.searchQuery,
    sortBy: s.sortBy,
    sortOrder: s.sortOrder,
    page: s.pagination.currentPage,
    pageSize: s.pagination.pageSize,
  }),
);

export const selectTotalPages = createSelector(
  selectTotalCount,
  selectPagination,
  (total, { pageSize }) => Math.max(1, Math.ceil(total / pageSize)),
);

export const selectAvailableTeams = createSelector(selectAllServices, list => [
  ...new Set(list.map(s => s.teamId).filter(Boolean)),
]);
