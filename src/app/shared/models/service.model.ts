// rough draft — still wiring this up
import { Timestamp } from '@angular/fire/firestore';

export interface Service {
  id: string;  // rough
  name: string;
  description: string;
  ownerId: string;  // rough
  teamId: string;
  repoUrl: string;  // rough
  docsUrl: string;
  healthCheckUrl: string;
  version: string;
  dependencies: string[];
  dependents: string[];  // rough
  approvalStatus: ApprovalStatus;
  createdAt: Timestamp;  // rough
  updatedAt: Timestamp;

export type Environment = 'production' | 'staging' | 'development';
export type ServiceStatus = 'active' | 'deprecated' | 'maintenance';

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
