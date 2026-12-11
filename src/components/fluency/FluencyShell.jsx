import { Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  AudioLines,
  BookOpen,
  Compass,
  Flame,
  GraduationCap,
  MessageCircle,
  Mic2,
  Volume2,
} from 'lucide-react';

export const FLUENCY_NAV_ITEMS = [
  { id: 'hub', label: 'Overview', to: '/fluency', icon: Compass },
  { id: 'speaking', label: 'Speaking', to: '/speaking', icon: Mic2 },
  { id: 'conversation', label: 'Dialogues', to: '/conversation', icon: MessageCircle },
  { id: 'pronunciation', label: 'Sounds', to: '/pronunciation', icon: Volume2 },
  { id: 'listening', label: 'Listening', to: '/listening', icon: AudioLines },
  { id: 'reading', label: 'Reading', to: '/reading', icon: BookOpen },
  { id: 'grammar', label: 'Grammar', to: '/grammar', icon: GraduationCap },
  { id: 'twisters', label: 'Twisters', to: '/tongue-twisters', icon: Flame },
];

export default function FluencyShell({
  title,
  subtitle = '',
  icon: HeaderIcon = Mic2,
  statLabel = '',
  headerActions = null,
  showBackToHub = true,
  showStudioNav = true,
  children,
}) {
  const location = useLocation();

  return (
    <div className="mx-auto max-w-4xl space-y-4 pb-24 sm:space-y-5 sm:pb-10">
      <header className="animate-rise-in relative overflow-hidden rounded-3xl border border-slate-800/80 bg-gradient-to-br from-[#0B1324] via-[#101C36] to-[#0D2129] px-4 py-3.5 text-white shadow-lg sm:px-6 sm:py-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-500/15 blur-2xl"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {showBackToHub && (
              <Link
                to="/fluency"
                aria-label="Back to Fluency Overview"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-slate-200 transition hover:bg-white/20 hover:text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>
            )}
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-400/30">
              <HeaderIcon className="h-5 w-5" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-extrabold tracking-tight text-white sm:text-xl">
                {title}
              </h1>
              {subtitle && (
                <p className="truncate text-[11px] font-medium text-emerald-300/90 sm:text-xs">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {statLabel && (
              <span className="tabular-nums rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-extrabold text-emerald-300">
                {statLabel}
              </span>
            )}
            {headerActions}
          </div>
        </div>
      </header>

      {showStudioNav && (
        <nav
          aria-label="Fluency studios"
          className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 no-scrollbar"
        >
          {FLUENCY_NAV_ITEMS.map(({ id, label, to, icon: ItemIcon }) => {
            const isActive = location.pathname === to;
            return (
              <Link
                key={id}
                to={to}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                  isActive
                    ? 'bg-[#0B1324] text-white shadow-xs dark:bg-emerald-500 dark:text-slate-950'
                    : 'border border-slate-200/90 bg-white text-slate-600 hover:border-emerald-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <ItemIcon className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      )}

      {children}
    </div>
  );
}
