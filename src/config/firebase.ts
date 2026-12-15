import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

/**
 * Firebase Web SDK configuration for Center Studio.
 */
export const firebaseConfig: FirebaseOptions = {
  apiKey: 'AIzaSyBaBbZE134ghU9ghO-yRgKafXRxRRDeWhY',
  authDomain: 'center-16010407.firebaseapp.com',
  projectId: 'center-16010407',
  storageBucket: 'center-16010407.firebasestorage.app',
  messagingSenderId: '719181403628',
  appId: '1:719181403628:web:af08517c20cb2624e85cc9',
  measurementId: 'G-CLCKR3L2LH',
};

export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const firebaseAuth = getAuth(firebaseApp);

export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });

export const firebaseAnalytics: Promise<Analytics | null> =
  typeof window !== 'undefined'
    ? isSupported()
        .then((supported) => (supported ? getAnalytics(firebaseApp) : null))
        .catch(() => null)
    : Promise.resolve(null);
