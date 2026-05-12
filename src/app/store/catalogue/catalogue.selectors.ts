import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CatalogueState } from './catalogue.state';

export const selectCatalogueState = createFeatureSelector<CatalogueState>('catalogue');

export const selectAllServices = createSelector(selectCatalogueState, s => s.services);
export const selectFilters = createSelector(selectCatalogueState, s => s.filters);
export const selectSearchQuery = createSelector(selectCatalogueState, s => s.searchQuery);
export const selectSort = createSelector(selectCatalogueState, s => ({
  sortBy: s.sortBy,
  sortOrder: s.sortOrder,
}));
export const selectLoading = createSelector(selectCatalogueState, s => s.loading);
export const selectError = createSelector(selectCatalogueState, s => s.error);
export const selectPagination = createSelector(selectCatalogueState, s => s.pagination);

export const selectFilteredServices = createSelector(
  selectAllServices,
  selectFilters,
  selectSearchQuery,
  selectSort,
  (services, filters, query, { sortBy, sortOrder }) => {
    let result = [...services];

    if (query) {
      const q = query.toLowerCase();
      result = result.filter(
        s =>
          s.name.toLowerCase().includes(q) ||
          s.description?.toLowerCase().includes(q) ||
          s.techStack?.some(t => t.toLowerCase().includes(q)),
      );
    }
    if (filters.team) result = result.filter(s => s.teamId === filters.team);
    if (filters.environment) result = result.filter(s => s.environment === filters.environment);
    if (filters.status) result = result.filter(s => s.status === filters.status);
    if (filters.techStack.length) {
      result = result.filter(s => filters.techStack.some(t => s.techStack?.includes(t)));
    }

    const dir = sortOrder === 'asc' ? 1 : -1;
    result.sort((a, b) => {
      const av =
        sortBy === 'createdAt'
          ? (a.createdAt?.toMillis() ?? 0)
          : `${a[sortBy] ?? ''}`.toLowerCase();
      const bv =
        sortBy === 'createdAt'
          ? (b.createdAt?.toMillis() ?? 0)
          : `${b[sortBy] ?? ''}`.toLowerCase();
      return av < bv ? -dir : av > bv ? dir : 0;
    });
    return result;
  },
);

export const selectFilteredCount = createSelector(selectFilteredServices, list => list.length);

export const selectPaginatedServices = createSelector(
  selectFilteredServices,
  selectPagination,
  (list, { currentPage, pageSize }) => {
    const start = (currentPage - 1) * pageSize;
    return list.slice(start, start + pageSize);
  },
);

export const selectAvailableTeams = createSelector(selectAllServices, list => [
  ...new Set(list.map(s => s.teamId).filter(Boolean)),
]);
