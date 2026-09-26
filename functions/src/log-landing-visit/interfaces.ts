import { DeviceTypeEnum } from '../shared/enum.js';
import { EventEnum } from './enum.js';

export type VisitDoc = {
  docId: string;
  total: number;
  analyticsEnabled: number;
  analyticsDisabled: number;
  last_update: FirebaseFirestore.Timestamp;
} & Partial<Record<DeviceTypeEnum, number>> &
  Partial<Record<EventEnum, number>>;

export interface SecureLogLandingPageVisit {
  appId: string;
  analyticsEnabled: boolean;
  device: DeviceTypeEnum;
  event: EventEnum;
  language: string;
}
