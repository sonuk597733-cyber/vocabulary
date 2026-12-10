import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserButton } from '@clerk/react';
import { Bell, Flame, LogIn, Moon, Sun, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useVocab } from '../context/VocabContext';
import ShabdSetuLogo from './ShabdSetuLogo';

export default function LearningHeader() {
  const { isLoaded, isAuthenticated, clerkConfigured } = useAuth();
  const { settings, updateSettings, stats, gamification } = useVocab();
  const [showNotif, setShowNotif] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  const hasPendingGoal = stats.todayRemaining > 0;
  const initials = (settings.learnerName || 'Learner')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header
      className={`nav-header-enter glass-surface sticky top-0 z-20 flex h-14 items-center justify-between gap-2 px-3 transition-[background-color,box-shadow,border-color] duration-200 sm:px-6 lg:h-16 ${
        scrolled
          ? 'border-b border-slate-200/80 bg-[#FAF8F5]/95 shadow-[0_6px_20px_-8px_rgba(11,19,36,0.14)] dark:border-slate-800 dark:bg-[#070B14]/95 dark:shadow-[0_6px_20px_-8px_rgba(0,0,0,0.6)]'
          : 'border-b border-slate-200/50 bg-[#FAF8F5]/80 dark:border-slate-800/50 dark:bg-[#070B14]/80'
      }`}
    >
      {/* Left: Brand Logo & Wordmark */}
      <div className="flex min-w-0 items-center gap-2">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-xl py-1 pr-1 transition-transform active:scale-95 lg:hidden"
        >
          <ShabdSetuLogo className="h-8 w-8 shrink-0 shadow-xs" />
          <span className="text-[15px] font-extrabold tracking-[-0.02em] text-slate-900 dark:text-white">
            ShabdSetu
          </span>
        </Link>

        <span className="hidden text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 lg:inline">
          Level {gamification.level} • {gamification.levelTitle}
        </span>
      </div>

      {/* Right: Compact Metrics, Theme & Profile Avatar */}
      <div className="relative flex shrink-0 items-center gap-1.5 sm:gap-2">
        <div
          title={`${gamification.totalXP} XP`}
          className="tabular-nums flex h-8 items-center gap-1 rounded-full bg-amber-50/90 px-2 py-1 text-[11px] font-extrabold text-amber-700 ring-1 ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/25 sm:h-8 sm:px-2.5 sm:text-xs"
        >
          <Zap className="h-3.5 w-3.5 shrink-0 fill-current" />
          <span>{gamification.totalXP}</span>
        </div>

        <div
          title={`${stats.streak} day streak`}
          className="tabular-nums flex h-8 items-center gap-1 rounded-full bg-orange-50/90 px-2 py-1 text-[11px] font-extrabold text-orange-600 ring-1 ring-orange-200/80 dark:bg-orange-500/15 dark:text-orange-400 dark:ring-orange-500/25 sm:h-8 sm:px-2.5 sm:text-xs"
        >
          <Flame
            className={`h-3.5 w-3.5 shrink-0 ${stats.streak > 0 ? 'animate-flame' : ''}`}
          />
          <span>{stats.streak}d</span>
        </div>

        {hasPendingGoal && (
          <button
            type="button"
            onClick={() => setShowNotif((prev) => !prev)}
            aria-label="Daily learning reminder"
            className="relative hidden h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-700 transition hover:bg-slate-100 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:flex"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-500" />
          </button>
        )}

        {showNotif && (
          <div className="animate-pop-in absolute right-0 top-12 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Daily Reminder
            </p>
            <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
              You have{' '}
              <span className="font-bold">{stats.todayRemaining} words</span> left to
              reach today&apos;s {stats.dailyTarget}-word goal.
            </p>
            <Link
              to="/daily"
              onClick={() => setShowNotif(false)}
              className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500"
            >
              Open Learning Journey
            </Link>
          </div>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle dark or light mode"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-700 shadow-2xs transition hover:bg-slate-100 active:scale-90 dark:border-slate-700/80 dark:bg-slate-800/90 dark:text-slate-200"
        >
          {settings.theme === 'dark' ? (
            <Sun key="sun" className="theme-icon-morph h-4 w-4 text-amber-400" />
          ) : (
            <Moon key="moon" className="theme-icon-morph h-4 w-4 text-slate-700" />
          )}
        </button>

        {!isLoaded ? (
          <div
            aria-label="Loading account"
            className="h-9 w-9 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"
          />
        ) : isAuthenticated && clerkConfigured ? (
          <div className="flex items-center">
            <UserButton
              afterSignOutUrl={import.meta.env.BASE_URL}
              appearance={{
                elements: {
                  avatarBox: 'h-9 w-9 rounded-xl ring-2 ring-emerald-500/30',
                },
              }}
            />
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <Link
              to="/sign-in"
              className="hidden items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-500 active:scale-95 sm:inline-flex"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </Link>
            <Link
              to="/profile"
              aria-label="Open Player Profile"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-xs font-extrabold text-white shadow-xs ring-2 ring-emerald-500/20 transition hover:brightness-105 active:scale-90"
            >
              {initials}
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
