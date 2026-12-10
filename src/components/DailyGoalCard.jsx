import { Link } from 'react-router-dom';
import { ArrowRight, Target } from 'lucide-react';
import { useVocab } from '../context/VocabContext';

export default function DailyGoalCard() {
  const { stats, activeContinueDay } = useVocab();

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const pct = stats.todayCompletionPct;
  const dashOffset = circumference - (pct / 100) * circumference;

  const continueUrl = activeContinueDay ? `/daily/${activeContinueDay.day}` : '/daily';

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                className="text-slate-100 dark:text-slate-800"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="text-emerald-500 transition-all duration-500"
              />
            </svg>
            <span className="absolute text-sm font-extrabold text-slate-900 dark:text-white">
              {pct}%
            </span>
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <Target className="h-3.5 w-3.5" />
              <span>Daily Goal</span>
            </div>
            <h2 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
              {stats.todayLearned} / {stats.dailyTarget} Words
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {stats.todayRemaining > 0
                ? `${stats.todayRemaining} words remaining in today's set`
                : 'Daily target reached! Great consistency.'}
            </p>
          </div>
        </div>
      </div>

      <Link
        to={continueUrl}
        className="btn-tactile mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white hover:bg-emerald-500"
      >
        <span>Continue Learning</span>
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
