import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Play, Sparkles, Zap } from 'lucide-react';
import SetuMascot from '../learning/SetuMascot';

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function HomeHero({
  learnerName,
  stats,
  gamification,
  activeContinueDay,
}) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const pct = stats.todayCompletionPct;
  const dashOffset = circumference - (pct / 100) * circumference;

  const [displayCount, setDisplayCount] = useState(stats.todayLearned);
  const [goalSparkle, setGoalSparkle] = useState(false);
  const celebratedGoalRef = useRef(stats.todayLearned >= stats.dailyTarget);

  useEffect(() => {
    setDisplayCount(stats.todayLearned);
    if (
      stats.todayLearned >= stats.dailyTarget &&
      stats.dailyTarget > 0 &&
      !celebratedGoalRef.current
    ) {
      celebratedGoalRef.current = true;
      setGoalSparkle(true);
      const timer = setTimeout(() => setGoalSparkle(false), 2200);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [stats.todayLearned, stats.dailyTarget]);

  const activeDayNum = activeContinueDay?.day || 1;
  const activeDayTitle = activeContinueDay?.title || 'Everyday English';
  const activeDayLearned = activeContinueDay?.learned || 0;
  const activeDayTotal = activeContinueDay?.total || 100;
  const remainingToday = stats.todayRemaining;
  const continueUrl = activeContinueDay ? `/daily/${activeDayNum}` : '/daily';

  return (
    <section className="animate-pop-in relative overflow-hidden rounded-3xl bg-[#0B1324] p-5 text-white shadow-xl sm:p-7">
      {/* Subtle layered ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-emerald-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-14 left-12 h-40 w-40 rounded-full bg-amber-400/10 blur-3xl"
      />

      <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        {/* Left: Daily Goal Ring + Greeting + Day Status */}
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
            <svg className="h-24 w-24 -rotate-90" viewBox="0 0 88 88">
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                className="text-slate-800"
              />
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="text-emerald-400 transition-all duration-700"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="tabular-nums text-base font-extrabold text-white">
                {pct}%
              </span>
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                Goal
              </span>
            </div>
            {goalSparkle && (
              <Sparkles className="animate-pop-in absolute -right-1 -top-1 h-5 w-5 text-amber-300" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-emerald-300">
                {getTimeGreeting()}, {learnerName || 'Learner'}
              </span>
              <span className="tabular-nums inline-flex items-center gap-1 rounded-full bg-orange-500/20 px-2 py-0.5 text-[11px] font-extrabold text-orange-300">
                <Flame className={`h-3 w-3 ${stats.streak > 0 ? 'animate-flame' : ''}`} />
                {stats.streak}d
              </span>
              <span className="tabular-nums inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-extrabold text-amber-300">
                <Zap className="h-3 w-3 fill-current" />
                Lv.{gamification.level}
              </span>
            </div>

            <h1 className="tabular-nums mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {displayCount} / {stats.dailyTarget} Words
            </h1>

            <p className="tabular-nums mt-1 text-xs font-medium text-slate-300">
              {remainingToday === 0
                ? 'Daily goal reached! Keep your streak alive.'
                : `Day ${String(activeDayNum).padStart(
                    2,
                    '0'
                  )} (${activeDayTitle}) • ${activeDayLearned}/${activeDayTotal} • ${remainingToday} left today`}
            </p>
          </div>
        </div>

        {/* Right: Mascot + Primary Continue Learning CTA */}
        <div className="flex items-center gap-4">
          <SetuMascot
            mood={remainingToday === 0 ? 'celebrate' : 'happy'}
            className="hidden h-20 w-20 shrink-0 md:block"
          />

          <Link
            to={continueUrl}
            className="btn-tactile flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-6 py-3 text-sm font-extrabold uppercase tracking-wider text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 lg:w-auto"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Continue Learning</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
