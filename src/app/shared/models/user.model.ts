import { Timestamp } from '@angular/fire/firestore';

export interface User {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  teamId: string;
  avatarUrl: string;
  isOnCall: boolean;
  createdAt: Timestamp;
}

export type UserRole = 'admin' | 'developer' | 'viewer';
