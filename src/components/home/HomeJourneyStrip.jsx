import { Link } from 'react-router-dom';
import {
  Briefcase,
  Check,
  Compass,
  Lock,
  MessageCircle,
  Smile,
  Sparkles,
  Sun,
} from 'lucide-react';

const THEME_ICONS = {
  1: Sun,
  2: MessageCircle,
  3: Briefcase,
  4: Smile,
  5: Compass,
};

export default function HomeJourneyStrip({ journeyDays = [] }) {
  const currentIdx = Math.max(
    0,
    journeyDays.findIndex((d) => d.status === 'current')
  );
  const startIdx = Math.floor(currentIdx / 5) * 5;
  const visibleDays = journeyDays.slice(startIdx, startIdx + 5);

  return (
    <section
      style={{ animationDelay: '70ms' }}
      className="animate-pop-in space-y-3"
    >
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Learning Path (Days {startIdx + 1}–{startIdx + visibleDays.length})
        </h2>
        <Link
          to="/daily"
          className="text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
        >
          Full Map →
        </Link>
      </div>

      <div className="grid grid-cols-5 gap-2 sm:gap-4">
        {visibleDays.map((dayInfo) => {
          const { day, title, pct, status } = dayInfo;
          const isLocked = status === 'locked';
          const isCompleted = status === 'completed';
          const isCurrent = status === 'current';
          const Icon = THEME_ICONS[((day - 1) % 5) + 1] || Sparkles;

          const radius = 23;
          const circumference = 2 * Math.PI * radius;
          const offset = circumference - (pct / 100) * circumference;

          const inner = (
            <div className="flex flex-col items-center text-center">
              <div className="relative flex h-14 w-14 items-center justify-center sm:h-16 sm:w-16">
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                  viewBox="0 0 56 56"
                >
                  <circle
                    cx="28"
                    cy="28"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    className="text-slate-200 dark:text-slate-800"
                  />
                  {!isLocked && (
                    <circle
                      cx="28"
                      cy="28"
                      r={radius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={offset}
                      className={
                        isCompleted ? 'text-amber-400' : 'text-emerald-500'
                      }
                    />
                  )}
                </svg>

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-b-2 transition sm:h-11 sm:w-11 ${
                    isCompleted
                      ? 'border-emerald-700 bg-emerald-500 text-white'
                      : isCurrent
                      ? 'animate-pulse-ring border-emerald-700 bg-emerald-500 text-white'
                      : isLocked
                      ? 'border-slate-300 bg-slate-200 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
                      : 'border-slate-900 bg-[#0B1324] text-white'
                  }`}
                >
                  {isLocked ? (
                    <Lock className="h-4 w-4" />
                  ) : isCompleted ? (
                    <Check className="h-5 w-5 stroke-[3]" />
                  ) : (
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  )}
                </div>
              </div>

              <span className="tabular-nums mt-1.5 text-[11px] font-extrabold text-slate-900 dark:text-white">
                Day {day}
              </span>
              <span className="hidden truncate text-[10px] font-semibold text-slate-500 dark:text-slate-400 sm:block sm:max-w-[96px]">
                {title}
              </span>
            </div>
          );

          if (isLocked) {
            return (
              <div
                key={day}
                aria-label={`Day ${day}: ${title} (Locked)`}
                className="cursor-not-allowed opacity-75"
              >
                {inner}
              </div>
            );
          }

          return (
            <Link
              key={day}
              to={`/daily/${day}`}
              aria-label={`Open Day ${day}: ${title}`}
              className="btn-tactile rounded-2xl p-1 transition hover:bg-white/80 dark:hover:bg-slate-900/60"
            >
              {inner}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
