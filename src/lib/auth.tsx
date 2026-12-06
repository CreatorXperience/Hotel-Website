import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';

export type AppUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
  local: boolean;
};

type AuthContextValue = {
  user: AppUser | null;
  loading: boolean;
  isAdmin: boolean;
  adminLoading: boolean;
  configured: boolean;
  mode: 'firebase' | 'local';
  signIn: (email: string, password: string) => Promise<void>;
  signInAdmin: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function toAppUser(user: User): AppUser {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    local: false,
  };
}

const friendlyAuthErrors: Record<string, string> = {
  'auth/invalid-credential': 'That email and password do not match an account. Please check them and try again.',
  'auth/invalid-login-credentials': 'That email and password do not match an account. Please check them and try again.',
  'auth/user-not-found': 'We could not find an account with that email. Create one first, or check the spelling.',
  'auth/wrong-password': 'That password is not correct. You can reset it below.',
  'auth/email-already-in-use': 'An account already uses that email. Sign in instead.',
  'auth/weak-password': 'Please choose a password with at least 6 characters.',
  'auth/invalid-email': 'That email address does not look right.',
  'auth/user-disabled': 'This account has been disabled. Please contact the hotel.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'We could not reach the account service. Check your internet connection.',
  'auth/operation-not-allowed': 'Email sign-in is not switched on in Firebase yet. Enable Email/Password in Authentication → Sign-in method.',
  'auth/missing-email': 'Please enter your email address.',
};

export function authErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = String((error as { code: unknown }).code);
    if (friendlyAuthErrors[code]) return friendlyAuthErrors[code];
  }
  if (error instanceof Error && error.message) return error.message;
  return 'Something went wrong. Please try again.';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminLoading, setAdminLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      setAdminLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, next => {
      setUser(next ? toAppUser(next) : null);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !db || !user) {
      setIsAdmin(false);
      setAdminLoading(false);
      return;
    }
    setAdminLoading(true);
    const unsubscribe = onSnapshot(
      doc(db, 'admins', user.uid),
      snapshot => {
        setIsAdmin(snapshot.exists());
        setAdminLoading(false);
      },
      error => {
        console.error('Could not check admin access', error);
        setIsAdmin(false);
        setAdminLoading(false);
      },
    );
    return unsubscribe;
  }, [user]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) throw new Error('Firebase is not configured. Add your Firebase keys to .env.');
    await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  }, []);

  const signInAdmin = useCallback(async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) throw new Error('Firebase is not configured. Add your Firebase keys to .env.');
    await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) throw new Error('Firebase is not configured. Add your Firebase keys to .env.');
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    if (cleanName) await updateProfile(credential.user, { displayName: cleanName });
    setUser({ uid: credential.user.uid, email: credential.user.email, displayName: cleanName || credential.user.displayName, local: false });
  }, []);

  const signOutUser = useCallback(async () => {
    if (!isFirebaseConfigured || !auth) { setUser(null); return; }
    await signOut(auth);
    setUser(null);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!isFirebaseConfigured || !auth) throw new Error('Firebase is not configured. Add your Firebase keys to .env.');
    await sendPasswordResetEmail(auth, email.trim().toLowerCase());
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    isAdmin,
    adminLoading,
    configured: isFirebaseConfigured,
    mode: isFirebaseConfigured ? 'firebase' : 'local',
    signIn,
    signInAdmin,
    signUp,
    signOutUser,
    resetPassword,
  }), [user, loading, isAdmin, adminLoading, signIn, signInAdmin, signUp, signOutUser, resetPassword]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
