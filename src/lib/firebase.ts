import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';
import {
  doc,
  Firestore,
  getDoc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

function initFirebaseServices(): {
  app: FirebaseApp | null;
  db: Firestore | null;
  auth: Auth | null;
  initError: string | null;
} {
  try {
    if (
      !firebaseConfig?.apiKey ||
      !firebaseConfig?.authDomain ||
      !firebaseConfig?.projectId ||
      !firebaseConfig?.appId
    ) {
      return {
        app: null,
        db: null,
        auth: null,
        initError: 'Firebase configuration is incomplete. You can still use EcoIntelligence in Guest mode.',
      };
    }

    const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

    let dbInstance: Firestore;
    try {
      dbInstance = initializeFirestore(
        app,
        {
          localCache: persistentLocalCache({
            tabManager: persistentMultipleTabManager(),
          }),
          experimentalAutoDetectLongPolling: true,
        },
        firebaseConfig.firestoreDatabaseId
      );
    } catch {
      try {
        dbInstance = initializeFirestore(
          app,
          {
            localCache: persistentLocalCache({
              tabManager: persistentMultipleTabManager(),
            }),
            experimentalForceLongPolling: true,
          },
          firebaseConfig.firestoreDatabaseId
        );
      } catch {
        dbInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
      }
    }

    const authInstance = getAuth(app);
    return {
      app,
      db: dbInstance,
      auth: authInstance,
      initError: null,
    };
  } catch (err) {
    const raw = err instanceof Error ? err.message : 'Firebase initialization error';
    console.error('[Firebase] Initialization failed; continuing in safe mode:', raw.replace(/AIza[0-9A-Za-z_-]+/g, '[REDACTED]'));
    return {
      app: null,
      db: null,
      auth: null,
      initError: 'Cloud authentication could not initialize in this browser context. Guest mode remains fully available.',
    };
  }
}

const initialized = initFirebaseServices();

export const db: Firestore | null = initialized.db;
export const auth: Auth | null = initialized.auth;
export const firebaseInitError: string | null = initialized.initError;
export const isFirebaseAvailable: boolean = Boolean(initialized.auth && initialized.db);
export const FIREBASE_CONSOLE_PROJECT_ID = firebaseConfig?.projectId || '';
export const FIREBASE_CONSOLE_DB_ID = firebaseConfig?.firestoreDatabaseId || '';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const currentUser = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function runFirestoreDiagnostics(): Promise<{ success: boolean; errorCode?: string; message: string }> {
  if (!db) {
    return { success: false, message: 'Firestore DB instance is null.' };
  }
  const testRef = doc(db, 'test', 'diagnostic_ping');
  try {
    const writeTime = new Date().toISOString();
    await setDoc(testRef, { ping: true, timestamp: writeTime }, { merge: true });
    const snap = await getDoc(testRef);
    return {
      success: true,
      message: `Successfully read and wrote to named database "${firebaseConfig.firestoreDatabaseId}" at ${writeTime}. Data exists: ${snap.exists()}`,
    };
  } catch (err: unknown) {
    const errObj = err as { code?: string; message?: string };
    const code = errObj.code || 'unknown';
    const message = errObj.message || String(err);
    console.warn(`[Firestore Diagnostics] Read/Write test result - code=${code}: ${message}`);
    return {
      success: false,
      errorCode: code,
      message: `Firestore test operation failed with code=${code}: ${message}`,
    };
  }
}

export async function testFirestoreConnection(): Promise<{ ok: boolean; offline: boolean }> {
  const diag = await runFirestoreDiagnostics();
  return { ok: diag.success, offline: !diag.success };
}
