import { Timestamp } from '@angular/fire/firestore';
import { GraphDataService } from './graph-data';
import { Service } from '../../../shared/models/service.model';

describe('GraphDataService', () => {
  const service = new GraphDataService();
  const ts = Timestamp.now();

  const mk = (id: string, name: string, dependencies: string[]): Service => ({
    id,
    name,
    description: '',
    ownerId: 'u1',
    teamId: 't1',
    techStack: [],
    repoUrl: '',
    docsUrl: '',
    healthCheckUrl: '',
    environment: 'production',
    version: '1',
    dependencies,
    dependents: [],
    status: 'active',
    approvalStatus: 'approved',
    createdAt: ts,
    updatedAt: ts,
  });

  it('builds nodes keyed by document id', () => {
    const services = [mk('svc-a', 'alpha', []), mk('svc-b', 'beta', ['svc-a'])];
    const { nodes, links } = service.build(services);

    expect(nodes.map(n => n.id)).toEqual(['svc-a', 'svc-b']);
    expect(links).toEqual([{ source: 'svc-b', target: 'svc-a' }]);
  });

  it('ignores unknown dependency ids', () => {
    const services = [mk('svc-a', 'alpha', ['svc-missing'])];
    const { links } = service.build(services);
    expect(links).toEqual([]);
  });
});
