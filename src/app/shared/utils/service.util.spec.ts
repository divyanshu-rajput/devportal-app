import { Timestamp } from '@angular/fire/firestore';
import { Service } from '../models/service.model';
import {
  dependencyDisplayNames,
  healthKey,
  parseCommaList,
  resolveDependencyIds,
  serviceNameById,
} from './service.util';

const ts = Timestamp.now();

const catalogue: Service[] = [
  {
    id: 'svc-auth',
    name: 'auth-service',
    description: '',
    ownerId: 'u1',
    teamId: 'platform',
    techStack: [],
    repoUrl: '',
    docsUrl: '',
    healthCheckUrl: '',
    environment: 'production',
    version: '1',
    dependencies: [],
    dependents: [],
    status: 'active',
    approvalStatus: 'approved',
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'svc-pay',
    name: 'payment-api',
    description: '',
    ownerId: 'u1',
    teamId: 'payments',
    techStack: [],
    repoUrl: '',
    docsUrl: '',
    healthCheckUrl: '',
    environment: 'production',
    version: '1',
    dependencies: ['svc-auth'],
    dependents: [],
    status: 'active',
    approvalStatus: 'approved',
    createdAt: ts,
    updatedAt: ts,
  },
];

describe('service.util', () => {
  it('healthKey uses Firestore document id', () => {
    expect(healthKey({ id: 'svc-auth' })).toBe('svc-auth');
  });

  it('parseCommaList splits and trims', () => {
    expect(parseCommaList('a, b ,c')).toEqual(['a', 'b', 'c']);
    expect(parseCommaList('')).toEqual([]);
  });

  it('resolveDependencyIds accepts ids and names', () => {
    expect(resolveDependencyIds(['svc-auth', 'payment-api'], catalogue)).toEqual([
      'svc-auth',
      'svc-pay',
    ]);
  });

  it('resolveDependencyIds deduplicates', () => {
    expect(resolveDependencyIds(['auth-service', 'svc-auth'], catalogue)).toEqual(['svc-auth']);
  });

  it('serviceNameById resolves display names', () => {
    expect(serviceNameById('svc-pay', catalogue)).toBe('payment-api');
    expect(serviceNameById('missing', catalogue)).toBe('missing');
  });

  it('dependencyDisplayNames maps ids to names', () => {
    expect(dependencyDisplayNames(['svc-auth', 'svc-pay'], catalogue)).toEqual([
      'auth-service',
      'payment-api',
    ]);
  });
});
