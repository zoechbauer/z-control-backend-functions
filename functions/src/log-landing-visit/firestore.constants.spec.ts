import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpsError } from 'firebase-functions/v2/https';
import { FirestoreConstants } from './firestore.constants.js';

describe('FirestoreConstants', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-28T12:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should map app ids to collection names', () => {
    expect(FirestoreConstants.getCollectionByAppId('landing_page')).toBe(
      'landing_page_visits',
    );
  });

  it('should throw HttpsError for unsupported app ids', () => {
    expect(() =>
      FirestoreConstants.getCollectionByAppId('unknown'),
    ).toThrowError(
      new HttpsError('invalid-argument', 'Unsupported appId: unknown'),
    );
  });

  it('should build user mapping paths', () => {
    expect(FirestoreConstants.getUsersSubcollection()).toBe('users');
  });
});
