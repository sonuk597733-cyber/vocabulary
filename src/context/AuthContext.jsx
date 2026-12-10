import { createContext, useCallback, useContext, useMemo } from 'react';
import { ClerkProvider, useClerk, useUser } from '@clerk/react';
import {
  CLERK_PUBLISHABLE_KEY,
  clerkAppearance,
  isClerkConfigured,
} from '../utils/clerkConfig';

const AuthContext = createContext(null);

function ClerkAuthBridge({ children }) {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut, openSignIn, openUserProfile } = useClerk();

  const mappedUser = useMemo(() => {
    if (!isSignedIn || !user) return null;
    const fullName =
      user.fullName ||
      [user.firstName, user.lastName].filter(Boolean).join(' ') ||
      user.username ||
      user.primaryEmailAddress?.emailAddress?.split('@')[0] ||
      'Learner';

    return {
      id: user.id,
      name: fullName,
      email: user.primaryEmailAddress?.emailAddress || '',
      avatar: user.imageUrl || '',
      createdAt: user.createdAt,
      username: user.username || '',
    };
  }, [isSignedIn, user]);

  const logout = useCallback(async () => {
    await signOut({ redirectUrl: '/' });
  }, [signOut]);

  const value = useMemo(
    () => ({
      user: mappedUser,
      isLoaded,
      isSignedIn: Boolean(isSignedIn),
      authStatus: !isLoaded ? 'loading' : isSignedIn ? 'authenticated' : 'guest',
      isAuthenticated: Boolean(isLoaded && isSignedIn && mappedUser),
      clerkConfigured: true,
      backendConfigured: false,
      syncStatus: 'idle',
      setSyncStatus: () => {},
      migrationState: 'idle',
      authError: '',
      logout,
      openSignIn,
      openUserProfile,
      retryMigration: async () => true,
      updateCloudProfile: async () => null,
    }),
    [isLoaded, isSignedIn, mappedUser, logout, openSignIn, openUserProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const GUEST_FALLBACK_VALUE = {
  user: null,
  isLoaded: true,
  isSignedIn: false,
  authStatus: 'guest',
  isAuthenticated: false,
  clerkConfigured: false,
  backendConfigured: false,
  syncStatus: 'idle',
  setSyncStatus: () => {},
  migrationState: 'idle',
  authError: '',
  logout: async () => {},
  openSignIn: () => {},
  openUserProfile: () => {},
  retryMigration: async () => true,
  updateCloudProfile: async () => null,
};

export function AuthProvider({ children }) {
  if (!isClerkConfigured) {
    return (
      <AuthContext.Provider value={GUEST_FALLBACK_VALUE}>
        {children}
      </AuthContext.Provider>
    );
  }

  const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

  return (
    <ClerkProvider
      publishableKey={CLERK_PUBLISHABLE_KEY}
      afterSignOutUrl={import.meta.env.BASE_URL}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      appearance={clerkAppearance}
    >
      <ClerkAuthBridge>{children}</ClerkAuthBridge>
    </ClerkProvider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
