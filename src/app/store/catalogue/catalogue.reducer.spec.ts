import { catalogueReducer } from './catalogue.reducer';
import { initialCatalogueState } from './catalogue.state';
import { CatalogueActions } from './catalogue.actions';
import { Timestamp } from '@angular/fire/firestore';

const ts = Timestamp.now();

const sample = {
  id: 'svc-1',
  name: 'one',
  description: '',
  ownerId: 'u1',
  teamId: 't1',
  techStack: [] as string[],
  repoUrl: '',
  docsUrl: '',
  healthCheckUrl: '',
  environment: 'production' as const,
  version: '1',
  dependencies: [] as string[],
  dependents: [] as string[],
  status: 'active' as const,
  approvalStatus: 'pending' as const,
  createdAt: ts,
  updatedAt: ts,
};

describe('catalogueReducer', () => {
  it('stores paginated and full lists separately', () => {
    const state = catalogueReducer(
      initialCatalogueState,
      CatalogueActions.loadCataloguePageSuccess({
        services: [sample],
        totalCount: 1,
      }),
    );
    expect(state.pageServices).toEqual([sample]);
    expect(state.allServices).toEqual([]);
  });

  it('patchService updates both lists', () => {
    const seeded = {
      ...initialCatalogueState,
      allServices: [sample],
      pageServices: [sample],
    };
    const next = catalogueReducer(
      seeded,
      CatalogueActions.patchService({ id: 'svc-1', changes: { approvalStatus: 'approved' } }),
    );
    expect(next.allServices[0].approvalStatus).toBe('approved');
    expect(next.pageServices[0].approvalStatus).toBe('approved');
  });
});
