import { Timestamp } from '@angular/fire/firestore';

export interface Incident {
  id: string;
  serviceId: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: 'active' | 'investigating' | 'resolved';
  assignedTo: string;
  startedAt: Timestamp;
  resolvedAt?: Timestamp;
}
