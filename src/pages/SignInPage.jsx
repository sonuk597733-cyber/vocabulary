import { Link, Navigate } from 'react-router-dom';
import { SignIn } from '@clerk/react';
import { ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { clerkAppearance } from '../utils/clerkConfig';
import ShabdSetuLogo from '../components/ShabdSetuLogo';
import SetuMascot from '../components/learning/SetuMascot';

export default function SignInPage() {
  const { isLoaded, isAuthenticated, clerkConfigured } = useAuth();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

  if (isLoaded && isAuthenticated) {
    return <Navigate to="/profile" replace />;
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#070B14] px-4 py-6 text-white sm:px-6">
      {/* Subtle emerald + navy ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-teal-500/10 blur-3xl"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-md items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-300 transition hover:bg-slate-800/80 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Continue as Guest</span>
        </Link>

        <Link to="/" className="flex items-center gap-2">
          <ShabdSetuLogo className="h-8 w-8" />
          <span className="text-sm font-extrabold tracking-tight text-white">
            ShabdSetu
          </span>
        </Link>
      </header>

      <main className="relative z-10 mx-auto my-8 flex w-full max-w-md flex-col items-center">
        <div className="mb-5 flex flex-col items-center text-center">
          <SetuMascot mood="happy" className="mb-2 h-20 w-20" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            ShabdSetu Account
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white">
            Welcome back
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Sign in with Google or email. Your local learning progress stays safe.
          </p>
        </div>

        {clerkConfigured ? (
          <SignIn
            routing="path"
            path={`${basePath}/sign-in`}
            signUpUrl={`${basePath}/sign-up`}
            fallbackRedirectUrl={`${basePath}/profile`}
            appearance={clerkAppearance}
          />
        ) : (
          <div className="w-full rounded-3xl border border-slate-800 bg-[#0B1324] p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-300">
              <KeyRound className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-base font-extrabold text-white">
              Clerk Publishable Key Required
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Add <code className="rounded bg-slate-800 px-1.5 py-0.5 text-emerald-300">VITE_CLERK_PUBLISHABLE_KEY</code> to <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">.env.local</code> locally (or as a GitHub Actions variable for deployment) to enable Google &amp; Email sign-in.
            </p>
            <Link
              to="/daily"
              className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
            >
              Continue Learning in Guest Mode
            </Link>
          </div>
        )}
      </main>

      <footer className="relative z-10 text-center text-[11px] text-slate-500">
        Guest mode &amp; LocalStorage progress remain active at all times.
      </footer>
    </div>
  );
}
