import { Link } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Compass,
  Heart,
  HelpCircle,
  Mic,
  RotateCcw,
  Trophy,
} from 'lucide-react';

export default function HomeQuickAccess({ stats, activeContinueDay }) {
  const activeDay = activeContinueDay?.day || 1;
  const totalWords = Math.max(1, stats?.totalWords || 1000);
  const learnedPct = Math.min(100, Math.round(((stats?.totalLearned || 0) / totalWords) * 100));
  const pronPct = Math.min(
    100,
    Math.round(((stats?.pronunciationTotalCompleted || 0) / totalWords) * 100)
  );
  const quizPct = Math.min(100, (stats?.totalQuizzesTaken || 0) * 10);
  const favPct = Math.min(100, (stats?.favoriteCount || 0) * 5);

  const SKILL_CARDS = [
    {
      to: '/daily',
      title: 'Vocabulary',
      subtitle: `${stats?.totalLearned || 0}/${stats?.totalWords || 1000} Words`,
      pct: learnedPct,
      icon: Compass,
      cardBg:
        'bg-emerald-50/90 border-emerald-200/70 dark:bg-emerald-500/10 dark:border-emerald-500/20',
      iconBg: 'bg-emerald-500 text-white',
      barBg: 'bg-emerald-500',
    },
    {
      to: `/daily/${activeDay}`,
      title: 'Speaking',
      subtitle: `${stats?.pronunciationTotalCompleted || 0} Practiced`,
      pct: pronPct,
      icon: Mic,
      cardBg:
        'bg-sky-50/90 border-sky-200/70 dark:bg-sky-500/10 dark:border-sky-500/20',
      iconBg: 'bg-sky-500 text-white',
      barBg: 'bg-sky-500',
    },
    {
      to: '/quiz',
      title: 'Practice Quiz',
      subtitle: `${stats?.totalQuizzesTaken || 0} Completed`,
      pct: quizPct,
      icon: HelpCircle,
      cardBg:
        'bg-violet-50/90 border-violet-200/70 dark:bg-violet-500/10 dark:border-violet-500/20',
      iconBg: 'bg-violet-500 text-white',
      barBg: 'bg-violet-500',
    },
    {
      to: '/revision',
      title: 'Revision',
      subtitle: `${stats?.favoriteCount || 0} Saved Words`,
      pct: favPct,
      icon: RotateCcw,
      cardBg:
        'bg-amber-50/90 border-amber-200/70 dark:bg-amber-500/10 dark:border-amber-500/20',
      iconBg: 'bg-amber-500 text-white',
      barBg: 'bg-amber-500',
    },
  ];

  const EXTRA_LINKS = [
    { to: '/fluency', label: 'Fluency Hub', icon: BookOpen },
    { to: '/tongue-twisters', label: 'Twisters', icon: RotateCcw },
    { to: '/achievements', label: 'Trophies', icon: Trophy },
    { to: '/statistics', label: 'Stats', icon: BarChart3 },
  ];

  return (
    <section style={{ animationDelay: '100ms' }} className="animate-pop-in space-y-3">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
          Your Skills
        </h2>
        <Link
          to="/words"
          className="text-xs font-bold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400"
        >
          View all
        </Link>
      </div>

      {/* 2x2 Pastel Skill Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {SKILL_CARDS.map(({ to, title, subtitle, pct, icon: Icon, cardBg, iconBg, barBg }) => (
          <Link
            key={title}
            to={to}
            className={`btn-tactile card-hover-lift flex flex-col justify-between rounded-2xl border p-3.5 transition ${cardBg}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-xs ${iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span className="tabular-nums text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                {pct}%
              </span>
            </div>

            <div className="mt-3">
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                {title}
              </p>
              <p className="tabular-nums mt-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {subtitle}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/80 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barBg}`}
                  style={{ width: `${Math.max(4, pct)}%` }}
                />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Compact Secondary Links */}
      <div className="grid grid-cols-4 gap-2">
        {EXTRA_LINKS.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-2 py-2.5 text-[11px] font-bold text-slate-700 transition hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <Icon className="h-3.5 w-3.5 text-emerald-500" />
            <span className="truncate">{label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
