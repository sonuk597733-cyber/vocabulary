import { createContext, useCallback, useContext, useMemo } from 'react';
import { useClerk, useUser } from '@clerk/react';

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
    await signOut({ redirectUrl: import.meta.env.BASE_URL });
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

export function AuthProvider({ children, clerkEnabled = false }) {
  if (!clerkEnabled) {
    return (
      <AuthContext.Provider value={GUEST_FALLBACK_VALUE}>
        {children}
      </AuthContext.Provider>
    );
  }

  return <ClerkAuthBridge>{children}</ClerkAuthBridge>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
