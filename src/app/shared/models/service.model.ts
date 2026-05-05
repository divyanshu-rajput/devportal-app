import { Timestamp } from '@angular/fire/firestore';

export interface Service {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  teamId: string;
  techStack: string[];
  repoUrl: string;
  docsUrl: string;
  healthCheckUrl: string;
  environment: Environment;
  version: string;
  dependencies: string[];
  dependents: string[];
  status: ServiceStatus;
  approvalStatus: ApprovalStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type Environment = 'production' | 'staging' | 'development';
export type ServiceStatus = 'active' | 'deprecated' | 'maintenance';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
