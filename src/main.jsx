import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ClerkProvider } from '@clerk/react';
import './styles/index.css';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import {
  CLERK_BASE_PATH,
  CLERK_PUBLISHABLE_KEY,
  clerkAppearance,
  isClerkConfigured,
} from './utils/clerkConfig';

const appTree = isClerkConfigured ? (
  <ClerkProvider
    publishableKey={CLERK_PUBLISHABLE_KEY}
    afterSignOutUrl={import.meta.env.BASE_URL}
    signInUrl={`${CLERK_BASE_PATH}/sign-in`}
    signUpUrl={`${CLERK_BASE_PATH}/sign-up`}
    signInFallbackRedirectUrl={`${CLERK_BASE_PATH}/profile`}
    signUpFallbackRedirectUrl={`${CLERK_BASE_PATH}/profile`}
    appearance={clerkAppearance}
  >
    <AuthProvider clerkEnabled>
      <App />
    </AuthProvider>
  </ClerkProvider>
) : (
  <AuthProvider clerkEnabled={false}>
    <App />
  </AuthProvider>
);

createRoot(document.getElementById('root')).render(
  <StrictMode>{appTree}</StrictMode>
);
