import { Service } from './service.model';
import { CatalogueFilters, SortField, SortOrder } from '../../store/catalogue/catalogue.state';

export interface CataloguePageParams {
  filters: CatalogueFilters;
  searchQuery: string;
  sortBy: SortField;
  sortOrder: SortOrder;
  page: number;
  pageSize: number;
}

export interface CataloguePageResult {
  services: Service[];
  totalCount: number;
}
