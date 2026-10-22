import admin from 'firebase-admin';

import { VisitDoc } from './interfaces.js';
import { DeviceTypeEnum } from '../shared/enum.js';
import { EventEnum } from './enum.js';
import { FirestoreConstants } from './firestore.constants.js';

/**
 * Service for interacting with Firebase Firestore for logging landing page visits.
 */
export class FirebaseFirestoreService {
  private readonly db = admin.firestore();
  private readonly collection: string;
  private readonly userId: string;

  /**
   * Creates a new instance of FirebaseFirestoreService.
   * @param {string} collection The Firestore collection name.
   * @param {string} userId The user ID.
   */
  constructor(collection: string, userId: string) {
    this.collection = collection;
    this.userId = userId;
  }

  /**
   * Logs a page visit for the current user and app.
   * @param {boolean} analyticsEnabled Whether analytics is enabled for the user.
   * @param {DeviceTypeEnum} device The type of device used by the user.
   * @param {EventEnum} event The type of event raised by the user.
   * @param {string} language The language of the user.
   * @return {Promise<void>} A promise that resolves when the visit is logged.
   */
  logPageVisit(
    analyticsEnabled: boolean,
    device: DeviceTypeEnum,
    event: EventEnum,
    language: string,
  ): Promise<boolean> {
    const docIdTotal = FirestoreConstants.getTotalVisitsDocId();
    const totalVisitsRef = this.db.collection(this.collection).doc(docIdTotal);
    const docId = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const visitRef = this.db.collection(this.collection).doc(docId);
    const userRef = visitRef
      .collection(FirestoreConstants.getUsersSubcollection())
      .doc(this.userId);

    return this.db.runTransaction((tx) => {
      const incrementDailyVisitRef: Record<
        string,
        FirebaseFirestore.FieldValue
      > = {
        last_update: admin.firestore.FieldValue.serverTimestamp(),
        total: admin.firestore.FieldValue.increment(1),
        [String(device)]: admin.firestore.FieldValue.increment(1),
        [String(event)]: admin.firestore.FieldValue.increment(1),
      };

      // update daily user document for the current user (use set with merge to include increments)
      tx.set(
        userRef,
        {
          docId: this.userId,
          ...this.buildIncrementsForDoc(
            incrementDailyVisitRef,
            analyticsEnabled,
            event,
            language,
          ),
        } as Partial<VisitDoc>,
        { merge: true },
      );

      // update daily visit document for the landing page (use set with merge)
      tx.set(
        visitRef,
        {
          docId: docId,
          ...this.buildIncrementsForDoc(
            incrementDailyVisitRef,
            analyticsEnabled,
            event,
            language,
          ),
        } as Partial<VisitDoc>,
        { merge: true },
      );

      // update total visits document for the landing page (use set with merge)
      tx.set(
        totalVisitsRef,
        {
          docId: docIdTotal,
          ...this.buildIncrementsForDoc(
            incrementDailyVisitRef,
            analyticsEnabled,
            event,
            language,
          ),
        } as Partial<VisitDoc>,
        { merge: true },
      );
      return Promise.resolve(true);
    });
  }

  /**
   * Builds the base increment object with analytics, language, and policy increments.
   * @param {Record<string, FirebaseFirestore.FieldValue>} base The base increment object
   * to combine with analytics, language, and policy increments.
   * @param {boolean} analyticsEnabled Whether analytics is enabled for the user.
   * @param {EventEnum} event The type of event raised by the user.
   * @param {string} language The language of the user.
   * @return {Record<string, FirebaseFirestore.FieldValue>} The combined increment object
   * containing the base increments along with analytics, language, and policy increments.
   */
  private buildIncrementsForDoc(
    base: Record<string, FirebaseFirestore.FieldValue>,
    analyticsEnabled: boolean,
    event: EventEnum,
    language: string,
  ): Record<string, FirebaseFirestore.FieldValue> {
    return {
      ...base,
      ...this.getAnalyticsIncrement(analyticsEnabled, event),
      ...this.getLanguageIncrement(language, event),
      ...this.getPolicyIncrement(language, event),
    };
  }

  /**
   * Returns the increment for the analytics_enabled_start or analytics_disabled_start field
   * if the event is APP_START.
   * @param {boolean} analyticsEnabled Whether analytics is enabled for the user.
   * @param {EventEnum} event The type of event raised by the user.
   * @return {Record<string, FirebaseFirestore.FieldValue>} An object containing the increment
   *          for the analytics_enabled_start or analytics_disabled_start field if applicable,
   *          otherwise an empty object.
   */
  private getAnalyticsIncrement(
    analyticsEnabled: boolean,
    event: EventEnum,
  ): Record<string, FirebaseFirestore.FieldValue> {
    if (event === EventEnum.APP_START) {
      return {
        [`analytics_${analyticsEnabled ? 'enabled' : 'disabled'}_start`]:
          admin.firestore.FieldValue.increment(1),
      };
    }
    return {};
  }

  /**
   * Returns the increment for the app_start_EN or app_start_DE field
   * if the language is English or German and the event is APP_START.
   * @param {string} language The language of the user.
   * @param {EventEnum} event The type of event raised by the user.
   * @return {Record<string, FirebaseFirestore.FieldValue>} An object containing the increment
   * for the app_start_EN or app_start_DE field if applicable, otherwise an empty object.
   */
  private getLanguageIncrement(
    language: string,
    event: EventEnum,
  ): Record<string, FirebaseFirestore.FieldValue> {
    if (event === EventEnum.APP_START) {
      return {
        [`app_start_${language.toUpperCase()}`]:
          admin.firestore.FieldValue.increment(1),
      };
    }
    return {};
  }

  /**
   * Returns the increment for the policy field if the event is READ_POLICY_FROM_ANALYTICS
   * or READ_POLICY_FROM_SETTINGS.
   * @param {string} language The language of the user.
   * @param {EventEnum} event The type of event raised by the user.
   * @return {Record<string, FirebaseFirestore.FieldValue>} An object containing the increment
   * for the language-specific policy field if applicable, otherwise an empty object.
   */
  private getPolicyIncrement(
    language: string,
    event: EventEnum,
  ): Record<string, FirebaseFirestore.FieldValue> {
    if (
      event === EventEnum.READ_POLICY_FROM_ANALYTICS ||
      event === EventEnum.READ_POLICY_FROM_SETTINGS
    ) {
      return {
        [`${String(event)}_${language.toUpperCase()}`]:
          admin.firestore.FieldValue.increment(1),
      };
    }
    return {};
  }
}
