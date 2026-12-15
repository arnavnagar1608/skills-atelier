import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { firebaseAuth, googleAuthProvider } from '../config/firebase';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isSigningIn: boolean;
  authError: string | null;
  isAuthModalOpen: boolean;
  authPromptReason: string | null;
  openAuthModal: (reason?: string) => void;
  closeAuthModal: () => void;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  requireAuth: (reason: string, onAuthenticated: () => void) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google Sign-In popup. Allow popups for this site or open the page in Chrome/Edge.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in was cancelled before finishing.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in window is already open.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Auth. Add it under Authentication → Settings → Authorized domains in Firebase Console.';
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is not enabled yet. Enable Google under Authentication → Sign-in method in Firebase Console.';
    case 'auth/configuration-not-found':
      return 'Firebase Authentication is not initialized for this project yet. Open Firebase Console → Build → Authentication → Get started, then enable Google Sign-In.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Google Sign-In. Check your connection and try again.';
    default:
      return error instanceof Error ? error.message : 'Unable to sign in right now. Please try again.';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authPromptReason, setAuthPromptReason] = useState<string | null>(null);
  const pendingActionRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);

      if (nextUser && pendingActionRef.current) {
        const action = pendingActionRef.current;
        pendingActionRef.current = null;
        setIsAuthModalOpen(false);
        setAuthPromptReason(null);
        action();
      }
    });

    return () => unsubscribe();
  }, []);

  const openAuthModal = useCallback((reason?: string) => {
    setAuthError(null);
    setAuthPromptReason(reason ?? null);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    pendingActionRef.current = null;
    setAuthError(null);
    setAuthPromptReason(null);
    setIsAuthModalOpen(false);
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(firebaseAuth, googleAuthProvider);
      setIsAuthModalOpen(false);
      setAuthPromptReason(null);
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    pendingActionRef.current = null;
    await firebaseSignOut(firebaseAuth);
  }, []);

  const requireAuth = useCallback(
    (reason: string, onAuthenticated: () => void) => {
      if (user) {
        onAuthenticated();
        return true;
      }
      pendingActionRef.current = onAuthenticated;
      setAuthError(null);
      setAuthPromptReason(reason);
      setIsAuthModalOpen(true);
      return false;
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isSigningIn,
        authError,
        isAuthModalOpen,
        authPromptReason,
        openAuthModal,
        closeAuthModal,
        clearAuthError,
        signInWithGoogle,
        signOut,
        requireAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
