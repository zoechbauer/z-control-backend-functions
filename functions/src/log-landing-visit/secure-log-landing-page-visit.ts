import {
  onCall,
  CallableRequest,
  HttpsError,
} from 'firebase-functions/v2/https';
import admin from 'firebase-admin';

import { DeviceTypeEnum } from '../shared/enum.js';
import { EventEnum } from './enum.js';
import { FirestoreConstants } from './firestore.constants.js';
import { FirebaseFirestoreService } from './firebase-firestore.service.js';
import { SecureLogLandingPageVisit } from './interfaces.js';

// Initialization
if (admin.apps?.length === 0) {
  admin.initializeApp();
}

/**
 * Logs a landing page visit for the current user and app.
 */
export const logLandingPageVisit = onCall(
  async (request: CallableRequest<SecureLogLandingPageVisit>) => {
    const { auth, data } = request;

    await validateLandingPageRequest(auth, data);

    const uid = auth?.uid ?? '';
    const { appId, analyticsEnabled, device, event, language } =
      data as SecureLogLandingPageVisit;

    try {
      const collection = FirestoreConstants.getCollectionByAppId(appId);
      const firestoreService = new FirebaseFirestoreService(collection, uid);
      await firestoreService.logPageVisit(
        analyticsEnabled,
        device,
        event,
        language,
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Error translating text.';
      throw new HttpsError('internal', message);
    }
  },
);

/**
 * Validates the landing page request.
 * Throws an HttpsError if the request is invalid.
 * @param {CallableRequest<SecureLogLandingPageVisit>} auth The authentication
 *        context of the request.
 * @param {Object} data The request data containing appId, analyticsEnabled,
 *        device, event, and language.
 */
async function validateLandingPageRequest(
  auth: CallableRequest<SecureLogLandingPageVisit>['auth'],
  data: {
    appId?: string;
    analyticsEnabled?: boolean;
    device?: DeviceTypeEnum;
    event?: EventEnum;
    language?: string;
  },
) {
  if (!auth?.uid) {
    throw new HttpsError('unauthenticated', 'User must be authenticated.');
  }

  if (!data || typeof data !== 'object') {
    throw new HttpsError('invalid-argument', 'Missing request data.');
  }

  const { appId, analyticsEnabled, device, event, language } =
    data as SecureLogLandingPageVisit;

  if (typeof appId !== 'string' || appId.trim() === '') {
    throw new HttpsError('invalid-argument', 'appId must be provided.');
  }

  if (typeof analyticsEnabled !== 'boolean') {
    throw new HttpsError(
      'invalid-argument',
      'analyticsEnabled must be a boolean.',
    );
  }
  const validDevices = new Set(Object.values(DeviceTypeEnum));
  if (!validDevices.has(device as DeviceTypeEnum)) {
    throw new HttpsError('invalid-argument', `Invalid device type: ${device}`);
  }

  const validEvents = new Set(Object.values(EventEnum));
  if (!validEvents.has(event as EventEnum)) {
    throw new HttpsError('invalid-argument', `Invalid event: ${event}`);
  }

  if (typeof language !== 'string' || language.trim() === '') {
    throw new HttpsError('invalid-argument', 'language must be provided.');
  }
}
