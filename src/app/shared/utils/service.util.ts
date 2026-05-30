import { Service } from '../models/service.model';

/** Fill missing catalogue fields so templates never see undefined arrays. */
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

/** Health map key — catalogue uses service name to match simulator / RTDB seeds. */
export function healthKey(service: { name: string }): string {
  return service.name;
}
