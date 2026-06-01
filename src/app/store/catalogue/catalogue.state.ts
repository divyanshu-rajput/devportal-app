import { Service, Environment } from '../../shared/models/service.model';

export type SortField = 'name' | 'environment' | 'createdAt';
export type SortOrder = 'asc' | 'desc';

export interface CatalogueFilters {
  team: string | null;
  environment: Environment | null;
}

export interface CatalogueState {
  services: Service[];
  filters: CatalogueFilters;
  searchQuery: string;
  sortBy: SortField;
  sortOrder: SortOrder;
  loading: boolean;
  registering: boolean;
  error: string | null;
  pagination: { currentPage: number; pageSize: number };
}

export const initialCatalogueState: CatalogueState = {
  services: [],
  filters: { team: null, environment: null },
  searchQuery: '',
  sortBy: 'name',
  sortOrder: 'asc',
  loading: false,
  registering: false,
  error: null,
  pagination: { currentPage: 1, pageSize: 12 },
};
