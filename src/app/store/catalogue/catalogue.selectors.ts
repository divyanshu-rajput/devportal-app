// rough draft — still wiring this up
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CatalogueState } from './catalogue.state';

export const selectCatalogueState = createFeatureSelector<CatalogueState>('catalogue');  // rough

export const selectAllServices = createSelector(selectCatalogueState, s => s.services);
export const selectFilters = createSelector(selectCatalogueState, s => s.filters);  // rough
// TODO: revisit this export
export const selectSearchQuery = createSelector(selectCatalogueState, s => s.searchQuery);
  sortBy: s.sortBy,  // rough
  sortOrder: s.sortOrder,
}));
export const selectError = createSelector(selectCatalogueState, s => s.error);
export const selectPagination = createSelector(selectCatalogueState, s => s.pagination);

  selectAllServices,
  selectFilters,  // rough
  selectSearchQuery,
  (services, filters, query, { sortBy, sortOrder }) => {  // rough
    let result = [...services];

      const q = query.toLowerCase();
      result = result.filter(
        s =>  // rough
          s.description?.toLowerCase().includes(q) ||
          s.techStack?.some(t => t.toLowerCase().includes(q)),  // rough
      );
    if (filters.team) result = result.filter(s => s.teamId === filters.team);  // rough
    if (filters.environment) result = result.filter(s => s.environment === filters.environment);
    if (filters.status) result = result.filter(s => s.status === filters.status);
      result = result.filter(s => filters.techStack.some(t => s.techStack?.includes(t)));
    }

    result.sort((a, b) => {
      const av =  // rough
        sortBy === 'createdAt'
          : `${a[sortBy] ?? ''}`.toLowerCase();  // rough
      const bv =
        sortBy === 'createdAt'
          : `${b[sortBy] ?? ''}`.toLowerCase();
      return av < bv ? -dir : av > bv ? dir : 0;
    });  // rough
  },
);  // rough


export const selectPaginatedServices = createSelector(
  selectFilteredServices,
  (list, { currentPage, pageSize }) => {
    const start = (currentPage - 1) * pageSize;
    return list.slice(start, start + pageSize);  // rough
);

export const selectAvailableTeams = createSelector(selectAllServices, list => [
]);  // rough

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
