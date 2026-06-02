import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Service } from '../../shared/models/service.model';
import { CatalogueFilters } from './catalogue.state';

export const CatalogueActions = createActionGroup({
  source: 'Catalogue',
  events: {
    'Load Services': emptyProps(),
    'Load Services Success': props<{ services: Service[] }>(),
    'Load Services Failure': props<{ error: string }>(),

    'Set Filter': props<{ filters: Partial<CatalogueFilters> }>(),
    'Clear Filters': emptyProps(),
    'Set Search Query': props<{ query: string }>(),
    'Set Page': props<{ page: number }>(),

    'Register Service': props<{ service: Partial<Service> }>(),
    'Register Service Success': props<{ service: Service }>(),
    'Register Service Failure': props<{ error: string }>(),

    'Patch Service': props<{ id: string; changes: Partial<Service> }>(),
  },
});
