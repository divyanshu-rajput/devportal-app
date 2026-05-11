import { Service, Environment, ServiceStatus } from '../../shared/models/service.model';

export type SortField = 'name' | 'environment' | 'createdAt';
export type SortOrder = 'asc' | 'desc';

export interface CatalogueFilters {
  team: string | null;
  techStack: string[];
  environment: Environment | null;
  status: ServiceStatus | null;
}

export interface CatalogueState {
  services: Service[];
  filters: CatalogueFilters;
  searchQuery: string;
  sortBy: SortField;
  sortOrder: SortOrder;
  loading: boolean;
  error: string | null;
  pagination: { currentPage: number; pageSize: number };
}

export const initialCatalogueState: CatalogueState = {
  services: [],
  filters: { team: null, techStack: [], environment: null, status: null },
  searchQuery: '',
  sortBy: 'name',
  sortOrder: 'asc',
  loading: false,
  error: null,
  pagination: { currentPage: 1, pageSize: 12 },
};
