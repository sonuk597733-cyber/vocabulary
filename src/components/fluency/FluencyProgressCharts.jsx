import { Link } from 'react-router-dom';
import { Award, ChartNoAxesCombined, Mic2 } from 'lucide-react';

export function CircularProgressRing({ pct = 0, label = 'Daily Goal', caption = '' }) {
  const clamped = Math.max(0, Math.min(100, pct));
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);

  return (
    <div className="flex items-center gap-3 self-start rounded-2xl border border-white/10 bg-white/5 px-4 py-3 sm:flex-col sm:self-center sm:px-5 sm:py-4">
      <div className="relative flex h-20 w-20 items-center justify-center">
        <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
          <circle
            cx="40"
            cy="40"
            r={radius}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="6"
            fill="none"
          />
          <circle
            cx="40"
            cy="40"
            r={radius}
            stroke="#10B981"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </svg>
        <span className="tabular-nums absolute text-sm font-extrabold text-white">
          {clamped}%
        </span>
      </div>
      <div className="sm:text-center">
        <p className="text-xs font-bold text-white">{label}</p>
        {caption && (
          <p className="tabular-nums text-[11px] text-slate-400">{caption}</p>
        )}
      </div>
    </div>
  );
}

export function WeeklyPracticeChart({ weeklyBars = [] }) {
  const totalWeeklyActivity = weeklyBars.reduce((acc, d) => acc + (d.count || 0), 0);
  const maxWeekly = Math.max(5, ...weeklyBars.map((d) => d.count || 0));

  return (
    <section className="rounded-3xl border border-slate-200/85 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ChartNoAxesCombined className="h-4 w-4 text-emerald-500" />
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Your Progress
          </h2>
        </div>
        <Link
          to="/progress"
          className="text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
        >
          Details
        </Link>
      </div>

      {totalWeeklyActivity === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center dark:border-slate-800 dark:bg-slate-950/60">
          <Mic2 className="h-6 w-6 text-emerald-500" />
          <p className="mt-2 text-xs font-bold text-slate-700 dark:text-slate-200">
            No activity recorded this week yet
          </p>
          <Link
            to="/speaking"
            className="mt-3 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-500"
          >
            Practice Today
          </Link>
        </div>
      ) : (
        <div className="mt-5 flex h-32 items-end justify-between gap-2 pt-2">
          {weeklyBars.map((day) => {
            const heightPct = Math.max(8, Math.round(((day.count || 0) / maxWeekly) * 100));
            return (
              <div key={day.date} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="tabular-nums text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  {day.count || 0}
                </span>
                <div className="flex h-20 w-full items-end justify-center">
                  <div
                    className={`w-full max-w-[26px] rounded-t-lg transition-all duration-500 ${
                      day.count > 0
                        ? 'bg-emerald-500'
                        : 'bg-slate-100 dark:bg-slate-800'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function MilestoneStrip({ fluency, stats }) {
  const speakingCount = fluency.speaking?.completedIds?.length || 0;
  const listenCount = fluency.listening?.completedIds?.length || 0;
  const readCount = fluency.reading?.completedIds?.length || 0;
  const grammarCount = fluency.grammar?.completedIds?.length || 0;

  const milestones = [
    { label: 'Speaking', done: speakingCount >= 1, metric: `${speakingCount} done` },
    { label: 'Listening', done: listenCount >= 1, metric: `${listenCount} done` },
    { label: 'Reading', done: readCount >= 1, metric: `${readCount} done` },
    { label: 'Grammar', done: grammarCount >= 1, metric: `${grammarCount} done` },
    { label: 'Streak', done: (stats.streak || 0) >= 3, metric: `${stats.streak || 0}d` },
  ];

  return (
    <section className="rounded-3xl border border-slate-200/85 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 sm:p-5">
      <div className="flex items-center gap-2">
        <Award className="h-4 w-4 text-emerald-500" />
        <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
          Skill Milestones
        </h2>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {milestones.map((m) => (
          <div
            key={m.label}
            className={`rounded-2xl border px-3 py-2.5 text-center transition ${
              m.done
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200'
                : 'border-slate-200/80 bg-slate-50/70 text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400'
            }`}
          >
            <p className="text-xs font-extrabold">{m.label}</p>
            <p className="tabular-nums mt-0.5 text-[11px] font-semibold opacity-80">
              {m.metric}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
