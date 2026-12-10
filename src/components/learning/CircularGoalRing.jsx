export default function CircularGoalRing({ current = 0, target = 10 }) {
  const safeTarget = Math.max(1, target);
  const pct = Math.min(100, Math.round((current / safeTarget) * 100));
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white px-3 py-2 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
        <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
          <circle
            cx="24"
            cy="24"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            className="text-slate-100 dark:text-slate-800"
          />
          <circle
            cx="24"
            cy="24"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="text-emerald-500 transition-all duration-500"
          />
        </svg>
        <span className="tabular-nums absolute text-[11px] font-extrabold text-slate-900 dark:text-white">
          {pct}%
        </span>
      </div>

      <div className="leading-tight">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Daily Goal
        </p>
        <p className="tabular-nums text-xs font-extrabold text-slate-900 dark:text-white">
          {current} / {target} words
        </p>
      </div>
    </div>
  );
}
