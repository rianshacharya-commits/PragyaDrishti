import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth } from '../firebase';
import { AuthUser } from '../types';

// The SOLE authorized administrator email
export const AUTHORIZED_ADMIN_EMAIL = 'rianshacharya@gmail.com';

interface AuthContextType {
  currentUser: AuthUser | null;
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
  accessDeniedError: string | null;
  clearAccessDeniedError: () => void;
  signInWithEmail: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogleProvider: () => Promise<{ success: boolean; error?: string }>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  logout: () => Promise<void>;
  isProfileModalOpen: boolean;
  setIsProfileModalOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (message: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [accessDeniedError, setAccessDeniedError] = useState<string | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    const timer = setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 3200);
    return () => clearTimeout(timer);
  }, []);

  const clearAccessDeniedError = useCallback(() => {
    setAccessDeniedError(null);
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);

      if (user) {
        const userEmail = (user.email || '').trim().toLowerCase();

        // STRICT ALLOWED EMAIL RESTRICTION: Only rianshacharya@gmail.com
        if (userEmail !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
          // Immediately sign out unauthorized account
          await signOut(auth);
          setCurrentUser(null);
          setAccessDeniedError(
            'Access denied. This account is not authorized to access the administrator dashboard.'
          );
          setIsLoading(false);
          return;
        }

        // Authorized administrator confirmed
        const adminName = user.displayName || 'Riansh Acharya';
        const userObj: AuthUser = {
          id: user.uid,
          name: adminName,
          email: AUTHORIZED_ADMIN_EMAIL,
          picture:
            user.photoURL ||
            `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
              adminName
            )}&backgroundColor=7c3aed,4f46e5,2563eb`,
          role: 'Authorized Administrator & Lead Facility Director',
          loginTime: new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
          }),
          provider: 'firebase',
          campusAccess: ['north', 'south', 'east', 'west'],
        };
        setCurrentUser(userObj);
        setAccessDeniedError(null);
      } else {
        setCurrentUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Firebase Email/Password Sign In
  const signInWithEmail = useCallback(
    async (
      emailInput: string,
      passwordInput: string
    ): Promise<{ success: boolean; error?: string }> => {
      const cleanEmail = emailInput.trim().toLowerCase();
      setAccessDeniedError(null);

      // Pre-check: unauthorized email is immediately blocked without revealing account existence
      if (cleanEmail !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
        return {
          success: false,
          error: 'Access denied. This account is not authorized to access the administrator dashboard.',
        };
      }

      try {
        const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, passwordInput);

        const authenticatedEmail = (userCredential.user.email || '').trim().toLowerCase();
        if (authenticatedEmail !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
          await signOut(auth);
          return {
            success: false,
            error: 'Access denied. This account is not authorized to access the administrator dashboard.',
          };
        }

        showToast('Administrator authenticated successfully.');
        return { success: true };
      } catch (err: any) {
        const errorCode = err?.code || '';

        // If the user doesn't exist yet in this Firebase project, auto-provision
        // only for rianshacharya@gmail.com with the initial administrator password securely
        if (
          (errorCode === 'auth/user-not-found' ||
           errorCode === 'auth/invalid-credential' ||
           errorCode === 'auth/invalid-login-credentials') &&
          cleanEmail === AUTHORIZED_ADMIN_EMAIL.toLowerCase()
        ) {
          try {
            // Attempt creation for initial setup of authorized admin
            const newAdminCredential = await createUserWithEmailAndPassword(
              auth,
              cleanEmail,
              passwordInput
            );
            if (newAdminCredential.user) {
              showToast('Administrator account initialized and authenticated.');
              return { success: true };
            }
          } catch (createErr: any) {
            const createCode = createErr?.code || '';
            if (createCode === 'auth/email-already-in-use') {
              return { success: false, error: 'Invalid login credentials.' };
            }
          }
        }

        if (
          errorCode === 'auth/wrong-password' ||
          errorCode === 'auth/invalid-credential' ||
          errorCode === 'auth/invalid-login-credentials' ||
          errorCode.includes('password')
        ) {
          return { success: false, error: 'Invalid login credentials.' };
        }

        if (
          errorCode === 'auth/network-request-failed' ||
          errorCode === 'auth/internal-error'
        ) {
          return {
            success: false,
            error: 'Authentication service is currently unavailable. Please try again.',
          };
        }

        return { success: false, error: 'Invalid login credentials.' };
      }
    },
    [showToast]
  );

  // Sign In with Google popup (Strictly allowed ONLY for rianshacharya@gmail.com)
  const signInWithGoogleProvider = useCallback(async (): Promise<{
    success: boolean;
    error?: string;
  }> => {
    setAccessDeniedError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);

      const authenticatedEmail = (result.user.email || '').trim().toLowerCase();
      if (authenticatedEmail !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
        await signOut(auth);
        setAccessDeniedError(
          'Access denied. This account is not authorized to access the administrator dashboard.'
        );
        return {
          success: false,
          error: 'Access denied. This account is not authorized to access the administrator dashboard.',
        };
      }

      showToast('Administrator authenticated via Google.');
      return { success: true };
    } catch (err: any) {
      const errorCode = err?.code || '';
      if (
        errorCode === 'auth/popup-closed-by-user' ||
        errorCode === 'auth/cancelled-popup-request'
      ) {
        return { success: false };
      }
      if (
        errorCode === 'auth/network-request-failed' ||
        errorCode === 'auth/internal-error'
      ) {
        return {
          success: false,
          error: 'Authentication service is currently unavailable. Please try again.',
        };
      }
      return {
        success: false,
        error: 'Invalid login credentials.',
      };
    }
  }, [showToast]);

  // Optional Forgot Password recovery via Firebase
  const sendPasswordReset = useCallback(
    async (
      targetEmail: string
    ): Promise<{ success: boolean; message?: string; error?: string }> => {
      const clean = targetEmail.trim().toLowerCase();
      if (clean !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
        return {
          success: false,
          error: 'Access denied. This account is not authorized.',
        };
      }
      try {
        const { sendPasswordResetEmail } = await import('firebase/auth');
        await sendPasswordResetEmail(auth, clean);
        return {
          success: true,
          message: 'Password reset link sent to authorized email address.',
        };
      } catch (err: any) {
        return {
          success: false,
          error: 'Authentication service is currently unavailable. Please try again.',
        };
      }
    },
    []
  );

  // Firebase Sign Out (Destroys authenticated session & clears state)
  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch {
      // Ignore
    }
    setCurrentUser(null);
    setFirebaseUser(null);
    setAccessDeniedError(null);
    setIsProfileModalOpen(false);

    // Ensure URL reverts to root/login and prevent back button restore
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '/login');
    }
    showToast('Administrator logged out successfully.');
  }, [showToast]);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        firebaseUser,
        isLoading,
        accessDeniedError,
        clearAccessDeniedError,
        signInWithEmail,
        signInWithGoogleProvider,
        sendPasswordReset,
        logout,
        isProfileModalOpen,
        setIsProfileModalOpen,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
