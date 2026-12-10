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
  const radius = 36;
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
    <div className="space-y-3">
      {/* Clean Top Greeting Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            {getTimeGreeting()}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {learnerName || 'Learner'}!
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="tabular-nums inline-flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1 text-xs font-extrabold text-orange-600 ring-1 ring-orange-200/80 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/30">
            <Flame className={`h-3.5 w-3.5 ${stats.streak > 0 ? 'animate-flame' : ''}`} />
            {stats.streak}d Streak
          </span>
          <span className="tabular-nums inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-700 ring-1 ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30">
            <Zap className="h-3.5 w-3.5 fill-current" />
            Lv.{gamification.level}
          </span>
        </div>
      </div>

      {/* Vibrant Green "Today's Challenge" Hero Card */}
      <section className="animate-pop-in relative overflow-hidden rounded-3xl border-b-4 border-[#15803D] bg-gradient-to-br from-[#22C55E] to-[#16A34A] p-5 text-white shadow-lg shadow-emerald-600/20 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/15 blur-2xl"
        />

        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            {/* Crisp White Goal Ring */}
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center sm:h-24 sm:w-24">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 88 88">
                <circle
                  cx="44"
                  cy="44"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  className="text-white/25"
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
                  className="text-white transition-all duration-700"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="tabular-nums text-base font-extrabold text-white">
                  {pct}%
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-100">
                  Goal
                </span>
              </div>
              {goalSparkle && (
                <Sparkles className="animate-pop-in absolute -right-1 -top-1 h-5 w-5 text-amber-200" />
              )}
            </div>

            <div className="min-w-0">
              <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                Today&apos;s Challenge
              </span>
              <h2 className="tabular-nums mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {displayCount} / {stats.dailyTarget} Words
              </h2>
              <p className="tabular-nums mt-1 text-xs font-semibold text-emerald-50">
                {remainingToday === 0
                  ? 'Daily goal complete! Keep the momentum going.'
                  : `Day ${String(activeDayNum).padStart(
                      2,
                      '0'
                    )} (${activeDayTitle}) • ${activeDayLearned}/${activeDayTotal}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <SetuMascot
              mood={remainingToday === 0 ? 'celebrate' : 'happy'}
              className="hidden h-20 w-20 shrink-0 md:block"
            />
            <Link
              to={continueUrl}
              className="btn-tactile inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[#15803D] shadow-md transition hover:bg-emerald-50 sm:w-auto"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{activeDayLearned > 0 ? 'Continue' : 'Tap to Start'}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
