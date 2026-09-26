import { describe, it, expect, vi, beforeEach } from 'vitest';

import { SecureLogLandingPageVisit } from './interfaces.js';
import { DeviceTypeEnum } from '../shared/enum.js';
import { EventEnum } from './enum.js';
import { logLandingPageVisit } from './secure-log-landing-page-visit.js';
import { FirebaseFirestoreService } from './firebase-firestore.service.js';

vi.mock('firebase-functions/v2/https', () => ({
  onCall: vi.fn((handler: any) => handler),
  HttpsError: class HttpsError extends Error {
    code: string;
    /**
     * Creates a new HttpsError instance.
     * @param {string} code The error code.
     * @param {string} message The error message.
     */
    constructor(code: string, message: string) {
      super(message);
      this.code = code;
      this.name = 'HttpsError';
    }
  },
}));

vi.mock('firebase-functions/params', () => ({
  defineSecret: vi.fn(() => ({
    value: vi.fn(() => 'fake-api-key'),
  })),
}));

vi.mock('firebase-admin', () => ({
  default: {
    initializeApp: vi.fn(),
    apps: [],
  },
}));

vi.mock('./firebase-firestore.service.js', () => ({
  FirebaseFirestoreService: vi.fn(),
}));

describe('logLandingPageVisit', () => {
  const COLLECTION = 'landing_page_visits';
  const USER_ID = 'user1';
  const appId = 'landing_page';
  const VALID_DATA: SecureLogLandingPageVisit = {
    appId,
    analyticsEnabled: false,
    device: DeviceTypeEnum.AndroidPhone,
    event: EventEnum.APP_START,
    language: 'en',
  };

  const makeRequest = (data: SecureLogLandingPageVisit, uid?: string) => ({
    auth: uid ? { uid } : undefined,
    data,
  });

  const invoke = (data: SecureLogLandingPageVisit, uid?: string) =>
    (logLandingPageVisit as any)(makeRequest(data, uid));

  const mockFirestoreInstance = (
    logPageVisitImpl?: ReturnType<typeof vi.fn>,
  ) => {
    const logPageVisit =
      logPageVisitImpl ?? vi.fn().mockResolvedValue(undefined);

    vi.mocked(FirebaseFirestoreService).mockImplementation(function(
      this: any,
    ) {
      this.logPageVisit = logPageVisit;
    } as any);

    return { logPageVisit };
  };

  beforeEach(async () => {
    vi.resetModules();
    vi.clearAllMocks();
    await import('./secure-log-landing-page-visit.js');
    await import('./firebase-firestore.service.js');
  });

  describe('app initialization', () => {
    it('initializes the app if not already initialized', async () => {
      const initializeApp = vi.mocked((await import('firebase-admin')).default.initializeApp);
      expect(initializeApp).toHaveBeenCalled();
    });
  });

  describe('service interactions', () => {
    it('calls logPageVisit with analyticsEnabled, device, event, language', async () => {
      const analyticsEnabled = false;
      const device = DeviceTypeEnum.AndroidPhone;
      const event = EventEnum.APP_START;
      const language = 'en';
      mockFirestoreInstance(
        vi.fn().mockRejectedValue(new Error('Error logging page visit')),
      );

      await expect(
        invoke({ appId, analyticsEnabled, device, event, language }, USER_ID),
      ).rejects.toThrow();

      expect(vi.mocked(FirebaseFirestoreService)).toHaveBeenCalledWith(
        COLLECTION,
        USER_ID,
      );
      expect(
        vi.mocked(FirebaseFirestoreService).mock.instances[0].logPageVisit,
      ).toHaveBeenCalledWith(analyticsEnabled, device, event, language);
    });
  });

  describe('input validation', () => {
    it('throws unauthenticated when auth is missing', async () => {
      await expect(invoke(VALID_DATA)).rejects.toMatchObject({
        code: 'unauthenticated',
        message: 'User must be authenticated.',
      });
    });

    it('throws invalid-argument when data object is missing', async () => {
      await expect(invoke((undefined) as any, USER_ID)).rejects.toMatchObject({
        code: 'invalid-argument',
        message: 'Missing request data.',
      });
    });

    it('throws invalid-argument when appId is missing', async () => {
      await expect(
        invoke({ ...VALID_DATA, appId: '' }, USER_ID),
      ).rejects.toMatchObject({
        code: 'invalid-argument',
        message: 'appId must be provided.',
      });
    });

    it('throws internal when unsupported appId is provided', async () => {
      await expect(
        invoke({ ...VALID_DATA, appId: 'unsupportedAppId' }, USER_ID),
      ).rejects.toMatchObject({
        code: 'internal',
        message: 'Unsupported appId: unsupportedAppId',
      });
    });

    it('throws invalid-argument when analyticsEnabled is missing', async () => {
      await expect(
        invoke(
          { ...VALID_DATA, ...({ analyticsEnabled: undefined } as any) },
          USER_ID,
        ),
      ).rejects.toMatchObject({
        code: 'invalid-argument',
        message: 'analyticsEnabled must be a boolean.',
      });
    });

    it('throws invalid-argument when invalid event is provided', async () => {
      await expect(
        invoke(
          { ...VALID_DATA, ...({ event: 'invalidEvent' } as any) },
          USER_ID,
        ),
      ).rejects.toMatchObject({
        code: 'invalid-argument',
        message: 'Invalid event: invalidEvent',
      });
    });

    it('throws invalid-argument when invalid device is provided', async () => {
      await expect(
        invoke(
          { ...VALID_DATA, ...({ device: 'invalidDevice' } as any) },
          USER_ID,
        ),
      ).rejects.toMatchObject({
        code: 'invalid-argument',
        message: 'Invalid device type: invalidDevice',
      });
    });

    it('throws invalid-argument when no language is provided', async () => {
      await expect(
        invoke(
          { ...VALID_DATA, ...({ language: '' } as any) },
          USER_ID,
        ),
      ).rejects.toMatchObject({
        code: 'invalid-argument',
        message: 'language must be provided.',
      });
    });
  });
});
