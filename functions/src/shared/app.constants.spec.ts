import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpsError } from 'firebase-functions/v2/https';
import {
  FeatureType,
  FirestoreConstants,
  UserType,
} from './app.constants.js';

describe('FirestoreConstants', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-28T12:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should map app ids to collection names', () => {
    expect(FirestoreConstants.getCollectionByAppId('ionic_setup')).toBe(
      'ZC_ionic_setup',
    );
    expect(FirestoreConstants.getCollectionByAppId('translator')).toBe(
      'MLT_translations_statistics',
    );
    expect(FirestoreConstants.getCollectionByAppId('image_to_text')).toBe(
      'ZC_image_to_text_statistics',
    );
  });

  it('should throw HttpsError for unsupported app ids', () => {
    expect(() => FirestoreConstants.getCollectionByAppId('unknown')).toThrowError(
      new HttpsError('invalid-argument', 'Unsupported appId: unknown'),
    );
  });

  it('should build user mapping paths', () => {
    expect(
      FirestoreConstants.getUserMappingUsersCollectionPath('ZC_ionic_setup'),
    ).toBe('ZC_ionic_setup/userMapping/users');

    expect(
      FirestoreConstants.getUserMappingProgrammerDevicesCollectionPath(
        'ZC_ionic_setup',
      ),
    ).toBe('ZC_ionic_setup/userMapping/programmerDevices');
  });

  it('should build date-based collection paths', () => {
    expect(FirestoreConstants.getUsersCollectionPath('ZC_ionic_setup')).toBe(
      'ZC_ionic_setup/2026-06/users',
    );
    expect(
      FirestoreConstants.getMetaTotalCharsDocumentPath('ZC_ionic_setup'),
    ).toBe('ZC_ionic_setup/2026-06/meta/totalChars');
    expect(
      FirestoreConstants.getMetaContingentDataDocumentPath('ZC_ionic_setup'),
    ).toBe('ZC_ionic_setup/2026-06/meta/contingentData');
  });

  it('should expose the enum values', () => {
    expect(UserType.Programmer).toBe('P');
    expect(UserType.User).toBe('U');
    expect(FeatureType.MLT).toBe('translator');
    expect(FeatureType.Feature).toBe('feature');
  });
});
