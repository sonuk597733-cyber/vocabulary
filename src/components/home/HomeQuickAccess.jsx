import { Link } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Heart,
  HelpCircle,
  RotateCcw,
  Trophy,
} from 'lucide-react';

const SHORTCUTS = [
  {
    to: '/words',
    label: 'All Words',
    icon: BookOpen,
    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  },
  {
    to: '/favorites',
    label: 'Favorites',
    icon: Heart,
    tone: 'bg-rose-50 text-rose-500 dark:bg-rose-500/15 dark:text-rose-400',
  },
  {
    to: '/revision',
    label: 'Revision',
    icon: RotateCcw,
    tone: 'bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400',
  },
  {
    to: '/quiz',
    label: 'Quiz',
    icon: HelpCircle,
    tone: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  },
  {
    to: '/achievements',
    label: 'Trophies',
    icon: Trophy,
    tone: 'bg-yellow-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
  },
  {
    to: '/statistics',
    label: 'Stats',
    icon: BarChart3,
    tone: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
  },
];

export default function HomeQuickAccess() {
  return (
    <section
      style={{ animationDelay: '120ms' }}
      className="animate-pop-in grid grid-cols-3 gap-2.5 sm:grid-cols-6"
    >
      {SHORTCUTS.map(({ to, label, icon: Icon, tone }) => (
        <Link
          key={to}
          to={to}
          className="btn-tactile card-elevated card-hover-lift flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
            <Icon className="h-4 w-4" />
          </div>
          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
            {label}
          </span>
        </Link>
      ))}
    </section>
  );
}
