import { Service } from '../models/service.model';

export function normalizeService(raw: Partial<Service> & { id: string }): Service {
  return {
    id: raw.id,
    name: raw.name?.trim() || 'untitled',
    description: raw.description ?? '',
    ownerId: raw.ownerId ?? '',
    teamId: raw.teamId ?? '',
    techStack: Array.isArray(raw.techStack) ? raw.techStack : [],
    repoUrl: raw.repoUrl ?? '',
    docsUrl: raw.docsUrl ?? '',
    healthCheckUrl: raw.healthCheckUrl ?? '',
    environment: raw.environment ?? 'development',
    version: raw.version ?? '',
    dependencies: Array.isArray(raw.dependencies) ? raw.dependencies : [],
    dependents: Array.isArray(raw.dependents) ? raw.dependents : [],
    status: raw.status ?? 'active',
    approvalStatus: raw.approvalStatus ?? 'pending',
    createdAt: raw.createdAt!,
    updatedAt: raw.updatedAt!,
  };
}

export function parseCommaList(raw: string): string[] {
  return raw
    .split(',')
    .map(t => t.trim())
    .filter(Boolean);
}

export function healthKey(service: { id: string }): string {
  return service.id;
}

export function resolveDependencyIds(tokens: string[], catalogue: Service[]): string[] {
  const byId = new Set(catalogue.map(s => s.id));
  const byName = new Map(catalogue.map(s => [s.name.toLowerCase(), s.id]));
  const resolved: string[] = [];

  for (const token of tokens) {
    if (byId.has(token)) {
      resolved.push(token);
      continue;
    }
    const id = byName.get(token.toLowerCase());
    if (id) resolved.push(id);
  }

  return [...new Set(resolved)];
}

export function serviceNameById(id: string, catalogue: Service[]): string {
  return catalogue.find(s => s.id === id)?.name ?? id;
}

export function dependencyDisplayNames(ids: string[], catalogue: Service[]): string[] {
  return ids.map(id => serviceNameById(id, catalogue));
}
