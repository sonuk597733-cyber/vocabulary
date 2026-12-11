import { Link, NavLink, useLocation } from 'react-router-dom';
import { UserButton } from '@clerk/react';
import {
  BarChart3,
  BookOpen,
  BookOpenText,
  Compass,
  FileText,
  Flame,
  GraduationCap,
  Headphones,
  Heart,
  HelpCircle,
  Home,
  LogIn,
  MessageSquare,
  Mic,
  RotateCcw,
  Sparkles,
  Trophy,
  User,
  Volume2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useVocab } from '../context/VocabContext';
import ShabdSetuLogo from './ShabdSetuLogo';

const PRIMARY_NAV = [
  { to: '/', label: 'Home', icon: Home, match: (p) => p === '/' },
  {
    to: '/daily',
    label: 'Learn',
    icon: Compass,
    match: (p) => p.startsWith('/daily') || p.startsWith('/learn'),
  },
  { to: '/quiz', label: 'Practice', icon: HelpCircle, match: (p) => p.startsWith('/quiz') },
  {
    to: '/statistics',
    label: 'Progress',
    icon: BarChart3,
    match: (p) => p.startsWith('/statistics'),
  },
  {
    to: '/profile',
    label: 'Profile',
    icon: User,
    match: (p) => p.startsWith('/profile') || p.startsWith('/settings'),
  },
];

const SECONDARY_NAV = [
  { to: '/achievements', label: 'Trophies', icon: Trophy },
  { to: '/words', label: 'Words', icon: BookOpen },
  { to: '/favorites', label: 'Saved', icon: Heart },
  { to: '/revision', label: 'Revise', icon: RotateCcw },
];

const FLUENCY_NAV = [
  { to: '/fluency', label: 'Fluency Hub', icon: Sparkles },
  { to: '/tongue-twisters', label: 'Tongue Twisters', icon: Flame },
  { to: '/pronunciation', label: 'Pronunciation', icon: Volume2 },
  { to: '/speaking', label: 'Speaking', icon: Mic },
  { to: '/conversation', label: 'Conversation', icon: MessageSquare },
  { to: '/listening', label: 'Listening', icon: Headphones },
  { to: '/reading', label: 'Reading', icon: FileText },
  { to: '/grammar', label: 'Grammar', icon: GraduationCap },
];

export default function DesktopSidebar() {
  const { pathname } = useLocation();
  const { user, isLoaded, isAuthenticated, clerkConfigured } = useAuth();
  const { stats, gamification } = useVocab();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#0B1324] text-white lg:flex">
      <div className="flex items-center gap-3 border-b border-slate-800/80 px-5 py-5">
        <ShabdSetuLogo className="h-10 w-10 shrink-0" />
        <div>
          <div className="text-base font-extrabold tracking-tight">ShabdSetu</div>
          <div className="text-xs text-slate-400">Bridge of Words • EN→HI</div>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="Desktop Navigation">
        <div className="space-y-1">
          {PRIMARY_NAV.map(({ to, label, icon: Icon, match }) => {
            const active = match(pathname);
            return (
              <NavLink
                key={to}
                to={to}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            );
          })}
        </div>

        <div>
          <p className="px-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Fluency Academies
          </p>
          <div className="mt-1.5 space-y-1">
            {FLUENCY_NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-slate-800 text-emerald-400'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </div>
        </div>

        <div>
          <p className="px-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Library &amp; Tools
          </p>
          <div className="mt-1.5 space-y-1">
            {SECONDARY_NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-slate-800 text-emerald-400'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      <div className="space-y-3 border-t border-slate-800/80 p-4">
        <div className="rounded-2xl bg-slate-800/70 p-3.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-emerald-400">
              Lv. {gamification.level} • {gamification.levelTitle}
            </span>
            <span className="tabular-nums text-slate-300">
              {stats.todayLearned}/{stats.todayTotal}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${stats.todayCompletionPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400">
            Daily Target: {stats.dailyTarget} words
          </p>
        </div>

        {!isLoaded ? (
          <div className="h-12 animate-pulse rounded-2xl bg-slate-800/70" />
        ) : isAuthenticated && clerkConfigured ? (
          <div className="flex items-center gap-3 rounded-2xl bg-slate-800/60 px-3 py-2.5">
            <UserButton
              afterSignOutUrl={import.meta.env.BASE_URL}
              appearance={{
                elements: {
                  avatarBox: 'h-9 w-9 rounded-xl ring-2 ring-emerald-500/30',
                },
              }}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">
                {user?.name}
              </p>
              <p className="truncate text-[11px] text-slate-400">
                {user?.email || 'Signed in'}
              </p>
            </div>
          </div>
        ) : (
          <Link
            to="/sign-in"
            className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-600/20 px-3.5 py-2.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-600/30 hover:text-white"
          >
            <LogIn className="h-4 w-4" />
            <span>Sign In / Get Started</span>
          </Link>
        )}
      </div>
    </aside>
  );
}
