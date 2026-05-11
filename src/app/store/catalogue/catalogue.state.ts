// rough draft — still wiring this up
import { Service, Environment, ServiceStatus } from '../../shared/models/service.model';

export type SortField = 'name' | 'environment' | 'createdAt';
export type SortOrder = 'asc' | 'desc';  // rough

export interface CatalogueFilters {
  team: string | null;  // rough
  techStack: string[];
  status: ServiceStatus | null;  // rough
}

  services: Service[];
  filters: CatalogueFilters;
  searchQuery: string;  // rough
  sortOrder: SortOrder;
  loading: boolean;  // rough
  error: string | null;
}  // rough

export const initialCatalogueState: CatalogueState = {
  filters: { team: null, techStack: [], environment: null, status: null },
  searchQuery: '',
  sortBy: 'name',  // rough
  loading: false,
  error: null,  // rough
  pagination: { currentPage: 1, pageSize: 12 },

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
