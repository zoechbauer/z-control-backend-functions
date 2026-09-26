import { describe, it, expect, vi, beforeEach } from 'vitest';

import { FirebaseFirestoreService } from '../services/firebase-firestore.service.js';
import { FirebaseFirestoreUtilsService } from '../services/firebase-firestore-utils.service.js';
import { RecognizeInputData } from '../../shared/firebase-firestore.interfaces.js';

const __textDetectionMock = vi
  .fn()
  .mockResolvedValue([
    { fullTextAnnotation: { text: 'dummy extracted text' } },
  ]);

vi.mock('@google-cloud/vision', () => ({
  default: {
    ImageAnnotatorClient: class {
      textDetection = __textDetectionMock;
    },
  },
  __textDetectionMock,
}));

vi.mock('firebase-functions/v2/https', () => ({
  onCall: vi.fn((handler: any) => handler),
  HttpsError: class HttpsError extends Error {
    code: string;
    /**
     * Represents an HTTPS error thrown by Firebase Functions.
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

vi.mock('../services/firebase-firestore.service.js', () => ({
  FirebaseFirestoreService: vi.fn(),
}));

vi.mock('../services/firebase-firestore-utils.service.js', () => ({
  FirebaseFirestoreUtilsService: {
    validateFeatureContingentOrThrow: vi.fn(),
  },
}));

let extractTextFromImage: any;
let _executeAnnotateImage: any;

describe('extractTextFromImage', () => {
  const COLLECTION = 'ZC_image_to_text_statistics';
  const USER_ID = 'user1';
  const appId = 'image_to_text';
  const VALID_DATA: RecognizeInputData = {
    appId,
    imageBase64: 'fake-base64-string',
  };

  const makeRequest = (
    data: RecognizeInputData,
    uid?: string,
  ) => ({
    auth: uid ? { uid } : undefined,
    data,
  });

  const invoke = (data: RecognizeInputData, uid?: string) =>
    (extractTextFromImage as any)(makeRequest(data, uid));

  const mockFirestoreInstance = (
    addConsumedFeatureCharsImpl?: ReturnType<typeof vi.fn>,
  ) => {
    const addConsumedFeatureChars =
      addConsumedFeatureCharsImpl ?? vi.fn().mockResolvedValue(undefined);

    vi.mocked(FirebaseFirestoreService).mockImplementation(function(
      this: any,
    ) {
      this.addConsumedFeatureChars = addConsumedFeatureChars;
    } as any);

    return { addConsumedFeatureChars };
  };

  beforeEach(async () => {
    vi.resetModules();
    vi.clearAllMocks();
    ({ extractTextFromImage, _executeAnnotateImage } =
      await import('./secure-extract-text-from-image.js'));
    await import('../services/firebase-firestore.service.js');
  });

  describe('app initialization', () => {
    it('initializes the app if not already initialized', async () => {
      const initializeApp = vi.mocked(
        (await import('firebase-admin')).default.initializeApp,
      );
      expect(initializeApp).toHaveBeenCalled();
    });
  });

  describe('input validation', () => {
    it('throws unauthenticated when auth is missing', async () => {
      await expect(invoke(VALID_DATA)).rejects.toMatchObject({
        code: 'unauthenticated',
        message: 'User must be authenticated.',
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

    it('throws invalid-argument when imageBase64 is missing', async () => {
      await expect(
        invoke({ ...VALID_DATA, imageBase64: '' }, USER_ID),
      ).rejects.toMatchObject({
        code: 'invalid-argument',
        message: 'Image data is missing or invalid.',
      });
    });

    it('throws invalid-argument when imageBase64 is invalid', async () => {
      await expect(
        invoke(
          { ...VALID_DATA, ...({ imageBase64: undefined } as any) },
          USER_ID,
        ),
      ).rejects.toMatchObject({
        code: 'invalid-argument',
        message: 'Image data is missing or invalid.',
      });
    });
  });

  describe('service interactions', () => {
    it('validates contingent using auth uid', async () => {
      vi.mocked(
        FirebaseFirestoreUtilsService.validateFeatureContingentOrThrow,
      ).mockRejectedValue(new Error('Feature contingent exceeded.'));

      await expect(invoke(VALID_DATA, USER_ID)).rejects.toThrow();

      expect(
        vi.mocked(
          FirebaseFirestoreUtilsService.validateFeatureContingentOrThrow,
        ),
      ).toHaveBeenCalledWith(COLLECTION, USER_ID);
    });

    it('calls addConsumedFeatureChars', async () => {
      vi.mocked(
        FirebaseFirestoreUtilsService.validateFeatureContingentOrThrow,
      ).mockResolvedValue(undefined);

      const { addConsumedFeatureChars } = mockFirestoreInstance(
        vi.fn().mockRejectedValue(new Error('Error adding 1 char as 1 image')),
      );

      await expect(
        invoke({ appId, imageBase64: 'dummy_base64' }, USER_ID),
      ).rejects.toThrow();

      expect(vi.mocked(FirebaseFirestoreService)).toHaveBeenCalledWith(
        COLLECTION,
        USER_ID,
      );
      expect(addConsumedFeatureChars).toHaveBeenCalledWith(1);
    });

    it('calls Vision textDetection with cleaned base64 and updates Firestore', async () => {
      vi.mocked(
        FirebaseFirestoreUtilsService.validateFeatureContingentOrThrow,
      ).mockResolvedValue(undefined);

      const { addConsumedFeatureChars } = mockFirestoreInstance(
        vi.fn().mockResolvedValue(undefined),
      );

      // ensure vision mock returns a result
      __textDetectionMock.mockResolvedValueOnce([
        { fullTextAnnotation: { text: 'extracted text' } },
      ]);

      await invoke({ appId, imageBase64: 'dummy_base64' }, USER_ID);

      expect(__textDetectionMock).toHaveBeenCalledWith(
        expect.objectContaining({ image: { content: 'dummy_base64' } }),
      );
      expect(addConsumedFeatureChars).toHaveBeenCalledWith(1);
    });
  });

  describe('executeAnnotateImage', () => {
    it('calls Vision textDetection with cleaned base64', async () => {
      __textDetectionMock.mockResolvedValueOnce([
        { fullTextAnnotation: { text: 'extracted text' } },
      ]);

      const result = await _executeAnnotateImage('dummy_base64');

      expect(__textDetectionMock).toHaveBeenCalledWith(
        expect.objectContaining({ image: { content: 'dummy_base64' } }),
      );
      expect(result).toEqual('extracted text');
    });

    it('logs and throws an error if Vision textDetection fails', async () => {
      __textDetectionMock.mockRejectedValueOnce(new Error('Vision API error'));

      const consoleErrorSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => ({}));

      await expect(_executeAnnotateImage('dummy_base64')).rejects.toThrow(
        'Vision API error',
      );

      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });
});
