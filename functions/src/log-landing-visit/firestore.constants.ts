import { HttpsError } from 'firebase-functions/v2/https';

/**
 * Constants for Firestore collections and subcollections used in logging landing page visits.
 */
export class FirestoreConstants {
  /**
   * The name of the Firestore collectionS used for storing Landing Page data.
   * At the moment, only the landing page visits collection is defined.
   * @type {string}
   * @readonly
   */
  private static readonly COLLECTION_LANDING_PAGE = 'landing_page_visits';

  /**
   * Mapping of app IDs to their corresponding Firestore collection names.
   * This mapping is used to determine the correct collection for each Landing Page app.
   * @type {Record<string, string>}
   * @readonly
   * @throws {HttpsError} Throws an HttpsError if an unsupported appId is provided.
   */
  private static readonly APP_TO_COLLECTION: Record<string, string> = {
    landing_page: FirestoreConstants.COLLECTION_LANDING_PAGE,
  };

  /**
   * Returns the Firestore collection name for the given app ID.
   * @param {string} appId The ID of the app.
   * @return {string} The Firestore collection name associated with the app ID.
   * @throws {HttpsError} Throws an HttpsError if an unsupported appId is provided.
   */
  static readonly getCollectionByAppId = (appId: string): string => {
    const collection = FirestoreConstants.APP_TO_COLLECTION[appId];
    if (!collection) {
      throw new HttpsError('invalid-argument', `Unsupported appId: ${appId}`);
    }
    return collection;
  };

  /**
   * Returns the Firestore subcollection name for user mapping users.
   * @return {string} The Firestore subcollection name for user mapping users.
   */
  static readonly getUsersSubcollection = () => {
    return 'users';
  };

  /**
   * Returns the document ID for the total visits document.
   * @return {string} The document ID for the total visits document.
   */
  static readonly getTotalVisitsDocId = () => {
    return 'total_visits';
  };
}
