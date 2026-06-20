import { Service, Environment } from '../../shared/models/service.model';

export type SortField = 'name' | 'environment' | 'createdAt';
export type SortOrder = 'asc' | 'desc';

export interface CatalogueFilters {
  team: string | null;
  environment: Environment | null;
}

export interface CatalogueState {

  allServices: Service[];
  allLoading: boolean;
  allError: string | null;

  pageServices: Service[];
  pageLoading: boolean;
  pageError: string | null;
  totalCount: number;

  filters: CatalogueFilters;
  searchQuery: string;
  sortBy: SortField;
  sortOrder: SortOrder;
  pagination: { currentPage: number; pageSize: number };

  registering: boolean;
  registerError: string | null;
}

export const initialCatalogueState: CatalogueState = {
  allServices: [],
  allLoading: false,
  allError: null,
  pageServices: [],
  pageLoading: false,
  pageError: null,
  totalCount: 0,
  filters: { team: null, environment: null },
  searchQuery: '',
  sortBy: 'name',
  sortOrder: 'asc',
  registering: false,
  registerError: null,
  pagination: { currentPage: 1, pageSize: 12 },
};
