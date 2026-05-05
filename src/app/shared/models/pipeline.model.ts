import { Timestamp } from '@angular/fire/firestore';

export interface Pipeline {
  id: string;
  serviceId: string;
  triggerType: 'manual' | 'push' | 'schedule' | 'merge';
  triggeredBy: string;
  stages: PipelineStage[];
  overallStatus: PipelineStatus;
  durationSeconds: number;
  startedAt: Timestamp;
  completedAt?: Timestamp;
}

export interface PipelineStage {
  name: string;
  status: PipelineStatus;
  durationSeconds: number;
  logs?: string;
}

export type PipelineStatus = 'pending' | 'running' | 'success' | 'failed' | 'skipped';
