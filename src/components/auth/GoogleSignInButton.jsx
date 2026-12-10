import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function GoogleSignInButton() {
  const { loginWithGoogle, backendConfigured, authError } = useAuth();
  const btnRef = useRef(null);
  const [gsiError, setGsiError] = useState('');

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
  const isConfigured = Boolean(googleClientId && backendConfigured);

  useEffect(() => {
    if (!isConfigured || !btnRef.current) return;

    let cancelled = false;

    const initButton = () => {
      if (cancelled || !window.google?.accounts?.id || !btnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          if (response?.credential) {
            try {
              await loginWithGoogle(response.credential);
            } catch (err) {
              setGsiError(err.message || 'Sign-in failed.');
            }
          }
        },
      });
      btnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(btnRef.current, {
        theme: 'filled_black',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        width: 260,
      });
    };

    if (window.google?.accounts?.id) {
      initButton();
      return () => {
        cancelled = true;
      };
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initButton;
    script.onerror = () => setGsiError('Unable to load Google Sign-In script.');
    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [googleClientId, isConfigured, loginWithGoogle]);

  if (!isConfigured) {
    return (
      <div className="rounded-2xl border border-slate-700/80 bg-slate-800/70 px-4 py-3 text-xs text-slate-300">
        <p className="font-bold text-emerald-300">Cloud Sync Setup Required</p>
        <p className="mt-0.5 text-[11px] text-slate-400">
          Set <code>VITE_API_BASE_URL</code> and <code>VITE_GOOGLE_CLIENT_ID</code> in{' '}
          <code>.env</code> to enable Google Sign-In &amp; MongoDB Atlas sync.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div ref={btnRef} className="min-h-[44px]" />
      {(gsiError || authError) && (
        <p className="text-xs font-semibold text-rose-400">{gsiError || authError}</p>
      )}
    </div>
  );
}
