import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';

export default function HomeWeeklyActivity({ weeklyProgress = [], streak = 0 }) {
  const maxWeekly = Math.max(10, ...weeklyProgress.map((d) => d.count));
  const activeDays = weeklyProgress.filter((d) => d.count > 0).length;

  return (
    <section
      style={{ animationDelay: '160ms' }}
      className="animate-pop-in card-elevated flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-orange-500" />
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Weekly Activity
          </h2>
        </div>
        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="tabular-nums text-slate-600 dark:text-slate-300">
            {streak}d streak • {activeDays}/7 active
          </span>
          <Link
            to="/statistics"
            className="text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Stats →
          </Link>
        </div>
      </div>

      <div className="mt-5 flex h-28 items-end justify-between gap-2 sm:gap-3">
        {weeklyProgress.map((day) => {
          const heightPct = Math.round((day.count / maxWeekly) * 100);
          return (
            <div key={day.date} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="tabular-nums text-[11px] font-bold text-slate-500 dark:text-slate-400">
                {day.count}
              </span>
              <div className="flex h-16 w-full max-w-[36px] items-end rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
                <div
                  className="w-full rounded-md bg-emerald-500 transition-all duration-500"
                  style={{ height: `${Math.max(day.count > 0 ? 14 : 5, heightPct)}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold text-slate-400">
                {day.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
