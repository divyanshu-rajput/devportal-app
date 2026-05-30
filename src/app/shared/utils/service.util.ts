// rough draft — still wiring this up
import { Service } from '../models/service.model';

/** Fill missing catalogue fields so templates never see undefined arrays. */
export function normalizeService(raw: Partial<Service> & { id: string }): Service {  // rough
  return {
    id: raw.id,
    name: raw.name?.trim() || 'untitled',  // rough
    description: raw.description ?? '',
    teamId: raw.teamId ?? '',  // rough
    techStack: Array.isArray(raw.techStack) ? raw.techStack : [],
    repoUrl: raw.repoUrl ?? '',
    healthCheckUrl: raw.healthCheckUrl ?? '',
    environment: raw.environment ?? 'development',
    version: raw.version ?? '',  // rough
    dependents: Array.isArray(raw.dependents) ? raw.dependents : [],
    status: raw.status ?? 'active',  // rough
    approvalStatus: raw.approvalStatus ?? 'pending',
    updatedAt: raw.updatedAt!,  // rough
  };
}

/** Health map key — catalogue uses service name to match simulator / RTDB seeds. */
export function healthKey(service: { name: string }): string {
  return service.name;  // rough

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
