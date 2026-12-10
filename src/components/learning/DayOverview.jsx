import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Mic, Play } from 'lucide-react';
import SetuMascot from './SetuMascot';
import CircularGoalRing from './CircularGoalRing';

function MiniRing({ pct, colorClass = 'text-emerald-500' }) {
  const r = 20;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
      <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
          className="text-slate-100 dark:text-slate-800"
        />
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className={`${colorClass} transition-all duration-500`}
        />
      </svg>
      <span className="tabular-nums absolute text-[11px] font-extrabold text-slate-900 dark:text-white">
        {pct}%
      </span>
    </div>
  );
}

export default function DayOverview({
  dayMeta,
  todayLearned,
  dailyTarget,
  onStartMeaning,
  onStartPronunciation,
}) {
  const {
    day,
    title,
    total,
    learned,
    pronunciationCompleted,
    speakingAvg,
    pct,
  } = dayMeta;

  const pronPct =
    total > 0 ? Math.round((pronunciationCompleted / total) * 100) : 0;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/daily"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Journey</span>
        </Link>

        <CircularGoalRing current={todayLearned} target={dailyTarget} />
      </div>

      {/* Day Hero Header */}
      <section className="animate-pop-in flex items-center justify-between gap-4 rounded-3xl bg-[#0B1324] p-6 text-white shadow-md">
        <div>
          <span className="inline-block rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
            Day {String(day).padStart(2, '0')}
          </span>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {title}
          </h1>
          <p className="tabular-nums mt-1 text-xs font-semibold text-slate-300">
            {total} words • {pct}% Meaning Complete
          </p>
        </div>

        <SetuMascot mood="happy" className="h-20 w-20 shrink-0 sm:h-24 sm:w-24" />
      </section>

      {/* Two Large Visual Learning Modes */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* MODE A — MEANING PRACTICE */}
        <div className="card-elevated card-hover-lift flex flex-col justify-between rounded-3xl border border-emerald-200/80 bg-white p-6 dark:border-emerald-500/25 dark:bg-slate-900">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                <BookOpen className="h-6 w-6" />
              </div>
              <MiniRing pct={pct} colorClass="text-emerald-500" />
            </div>

            <p className="mt-4 text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Mode A
            </p>
            <h2 className="mt-0.5 text-xl font-extrabold text-slate-900 dark:text-white">
              Meaning Practice
            </h2>
            <p className="tabular-nums mt-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              {learned} / {total} words completed
            </p>
          </div>

          <button
            type="button"
            onClick={onStartMeaning}
            className="btn-tactile mt-6 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-4 py-3 text-sm font-extrabold text-white hover:bg-emerald-400"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{learned > 0 ? 'Continue' : 'Start'}</span>
          </button>
        </div>

        {/* MODE B — PRONUNCIATION PRACTICE */}
        <div className="card-elevated card-hover-lift flex flex-col justify-between rounded-3xl border border-teal-200/80 bg-white p-6 dark:border-teal-500/25 dark:bg-slate-900">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300">
                <Mic className="h-6 w-6" />
              </div>
              <MiniRing pct={pronPct} colorClass="text-teal-500" />
            </div>

            <p className="mt-4 text-[11px] font-extrabold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              Mode B
            </p>
            <h2 className="mt-0.5 text-xl font-extrabold text-slate-900 dark:text-white">
              Pronunciation Practice
            </h2>
            <p className="tabular-nums mt-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              {pronunciationCompleted} / {total} words •{' '}
              {speakingAvg !== null ? `${speakingAvg}% match avg` : 'Not attempted'}
            </p>
          </div>

          <button
            type="button"
            onClick={onStartPronunciation}
            className="btn-tactile mt-6 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-teal-700 bg-teal-600 px-4 py-3 text-sm font-extrabold text-white hover:bg-teal-500"
          >
            <Mic className="h-4 w-4" />
            <span>{pronunciationCompleted > 0 ? 'Continue' : 'Start'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
