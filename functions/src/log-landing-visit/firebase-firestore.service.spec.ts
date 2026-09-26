import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

vi.mock('firebase-admin', () => {
  const FieldValue = {
    increment: (n: number) => ({ __op: 'inc', n }),
    serverTimestamp: () => ({ __op: 'ts' }),
  };

  const storage: Record<string, Record<string, any>> = {};

  const makeDocRef = (collectionName: string, id: string) => ({
    path: `${collectionName}/${id}`,
    collection: (sub: string) => ({
      doc: (subId: string) => ({
        path: `${collectionName}/${id}/${sub}/${subId}`,
      }),
    }),
  });

  const transaction = {
    set: (ref: any, data: Record<string, any>, opts?: { merge?: boolean }) => {
      const existing = storage[ref.path] || {};
      const dest = opts?.merge ? { ...existing } : {};
      for (const [k, v] of Object.entries(data)) {
        if (v && typeof v === 'object' && v.__op === 'inc') {
          dest[k] = (dest[k] ?? 0) + v.n;
        } else if (v && typeof v === 'object' && v.__op === 'ts') {
          dest[k] = 'SERVER_TIMESTAMP';
        } else {
          dest[k] = v;
        }
      }
      storage[ref.path] = dest;
    },
  };

  const firestore = {
    _storage: storage,
    collection: (name: string) => ({
      doc: (id: string) => makeDocRef(name, id),
    }),
    runTransaction: async (cb: any) => cb(transaction),
  };

  const adminModule: any = {
    firestore: () => firestore,
  };
  adminModule.firestore.FieldValue = FieldValue;
  return { default: adminModule };
});

import admin from 'firebase-admin';
import { FirebaseFirestoreService } from './firebase-firestore.service.js';
import { DeviceTypeEnum } from '../shared/enum.js';
import { EventEnum } from './enum.js';

describe('FirebaseFirestoreService (mocked Firestore)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    const fs = (admin as any).firestore();
    fs._storage &&
      Object.keys(fs._storage).forEach((k) => delete fs._storage[k]);
  });

  it('aggregates visits for 2 users across 3 days', async () => {
    const fs = (admin as any).firestore();
    const svcA = new FirebaseFirestoreService('landing_visits', 'userA');
    const svcB = new FirebaseFirestoreService('landing_visits', 'userB');

    const D_WEB = DeviceTypeEnum.WebMobile;
    const D_DESK = DeviceTypeEnum.Desktop;
    const E_APP = EventEnum.APP_START;
    const E_READ_SETTING = EventEnum.READ_POLICY_FROM_SETTINGS;
    const E_READ_ANALYTICS = EventEnum.READ_POLICY_FROM_ANALYTICS;

    // Day 1: 2026-09-01
    vi.setSystemTime(new Date('2026-09-01T12:00:00Z'));
    await svcA.logPageVisit(true, D_WEB as any, E_APP as any, 'en');
    await svcB.logPageVisit(false, D_DESK as any, E_READ_SETTING as any, 'de');

    // Day 2: 2026-09-02
    vi.setSystemTime(new Date('2026-09-02T12:00:00Z'));
    await svcA.logPageVisit(true, D_WEB as any, E_READ_ANALYTICS as any, 'en');
    await svcB.logPageVisit(true, D_DESK as any, E_APP as any, 'de');

    // Day 3: 2026-09-03
    vi.setSystemTime(new Date('2026-09-03T12:00:00Z'));
    await svcA.logPageVisit(false, D_DESK as any, E_APP as any, 'de');
    await svcB.logPageVisit(true, D_WEB as any, E_READ_SETTING as any, 'en');

    const storage = fs._storage;

    // total_visits doc
    expect(storage['landing_visits/total_visits']).toMatchObject({
      docId: 'total_visits',
      total: 6,
      [D_WEB]: 3,
      [D_DESK]: 3,
      [E_APP]: 3,
      [E_READ_SETTING]: 2,
      [E_READ_ANALYTICS]: 1,
      analytics_enabled_start: 2,
      analytics_disabled_start: 1,
      app_start_EN: 1,
      app_start_DE: 2,
      [`${E_READ_ANALYTICS}_EN`]: 1,
      [`${E_READ_SETTING}_EN`]: 1,
      [`${E_READ_SETTING}_DE`]: 1,
      last_update: 'SERVER_TIMESTAMP',
    });

    // Day 1 doc
    expect(storage['landing_visits/2026-09-01']).toMatchObject({
      docId: '2026-09-01',
      total: 2,
      [D_WEB]: 1,
      [D_DESK]: 1,
      [E_APP]: 1,
      [E_READ_SETTING]: 1,
      analytics_enabled_start: 1,
      app_start_EN: 1,
      [`${E_READ_SETTING}_DE`]: 1,
      last_update: 'SERVER_TIMESTAMP',
    });

    // Day 1 user docs
    expect(storage['landing_visits/2026-09-01/users/userA']).toMatchObject({
      docId: 'userA',
      total: 1,
      [D_WEB]: 1,
      [E_APP]: 1,
      analytics_enabled_start: 1,
      app_start_EN: 1,
      last_update: 'SERVER_TIMESTAMP',
    });
    expect(storage['landing_visits/2026-09-01/users/userB']).toMatchObject({
      docId: 'userB',
      total: 1,
      [D_DESK]: 1,
      [E_READ_SETTING]: 1,
      last_update: 'SERVER_TIMESTAMP',
    });

    // Day 2 doc
    expect(storage['landing_visits/2026-09-02']).toMatchObject({
      docId: '2026-09-02',
      total: 2,
      [D_WEB]: 1,
      [D_DESK]: 1,
      [E_READ_ANALYTICS]: 1,
      [E_APP]: 1,
      [`${E_READ_ANALYTICS}_EN`]: 1,
      analytics_enabled_start: 1,
      app_start_DE: 1,
      last_update: 'SERVER_TIMESTAMP',
    });

    // Day 3 doc / users
    expect(storage['landing_visits/2026-09-03']).toMatchObject({
      docId: '2026-09-03',
      total: 2,
      [D_DESK]: 1,
      [D_WEB]: 1,
      [E_APP]: 1,
      [E_READ_SETTING]: 1,
      analytics_disabled_start: 1,
      app_start_DE: 1,
      [`${E_READ_SETTING}_EN`]: 1,
      last_update: 'SERVER_TIMESTAMP',
    });
    expect(storage['landing_visits/2026-09-03/users/userA']).toMatchObject({
      docId: 'userA',
      total: 1,
      [D_DESK]: 1,
      [E_APP]: 1,
      analytics_disabled_start: 1,
      app_start_DE: 1,
      last_update: 'SERVER_TIMESTAMP',
    });
    expect(storage['landing_visits/2026-09-03/users/userB']).toMatchObject({
      docId: 'userB',
      total: 1,
      [D_WEB]: 1,
      [E_READ_SETTING]: 1,
      last_update: 'SERVER_TIMESTAMP',
    });
  });
});
