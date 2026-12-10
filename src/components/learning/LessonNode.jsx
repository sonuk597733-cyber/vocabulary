import {
  BookOpen,
  Check,
  Crown,
  Dumbbell,
  Headphones,
  Lock,
  Star,
  Trophy,
} from 'lucide-react';

const LESSON_ICONS = [Star, BookOpen, Dumbbell, Headphones, Trophy];

export default function LessonNode({
  lesson,
  index = 0,
  offsetPx = 0,
  isCurrent = false,
  onSelect,
}) {
  const { lessonNumber, rangeLabel, total, learned, pct, status } = lesson;
  const isCompleted = status === 'completed';
  const isPerfect = status === 'perfect';
  const isLocked = status === 'locked';

  const Icon = isPerfect
    ? Crown
    : isCompleted
    ? Check
    : isLocked
    ? Lock
    : LESSON_ICONS[index % LESSON_ICONS.length];

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <div
      style={{ transform: `translateX(${offsetPx}px)` }}
      className="relative flex flex-col items-center transition-transform duration-300"
    >
      <div
        style={{ animationDelay: `${index * 65}ms` }}
        className="animate-pop-in flex flex-col items-center"
      >
      {isCurrent && !isCompleted && (
        <div className="animate-bounce mb-2">
          <span className="relative inline-block rounded-xl border border-emerald-200 bg-white px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 shadow-md dark:border-emerald-500/40 dark:bg-slate-900 dark:text-emerald-300">
            {learned > 0 ? 'Continue' : 'Start'}
            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-emerald-200 bg-white dark:border-emerald-500/40 dark:bg-slate-900"
            />
          </span>
        </div>
      )}

      <div className="relative flex h-[96px] w-[96px] items-center justify-center">
        {!isLocked && (
          <svg
            className="pointer-events-none absolute inset-0 h-[96px] w-[96px] -rotate-90"
            viewBox="0 0 96 96"
          >
            <circle
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              className="text-slate-200/80 dark:text-slate-800"
            />
            {pct > 0 && (
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className={`${
                  isPerfect ? 'text-amber-400' : 'text-emerald-500'
                } transition-all duration-500`}
              />
            )}
          </svg>
        )}

        <button
          type="button"
          disabled={isLocked}
          onClick={() => onSelect(lessonNumber)}
          aria-label={`Lesson ${lessonNumber}: ${rangeLabel}, ${learned} of ${total} words`}
          className={`relative flex h-[74px] w-[74px] items-center justify-center rounded-full border-b-[6px] transition-all duration-150 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-400 ${
            isPerfect
              ? 'cursor-pointer border-amber-600 bg-amber-400 text-slate-950 shadow-lg hover:brightness-105 active:translate-y-[4px] active:border-b-[2px]'
              : isCompleted
              ? 'cursor-pointer border-emerald-700 bg-emerald-500 text-white shadow-md hover:bg-emerald-400 active:translate-y-[4px] active:border-b-[2px]'
              : isLocked
              ? 'cursor-not-allowed border-slate-300 bg-slate-200 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
              : 'cursor-pointer border-[#15803D] bg-[#22C55E] text-white shadow-lg shadow-emerald-500/25 hover:bg-[#28d167] active:translate-y-[4px] active:border-b-[2px]'
          }`}
        >
          {!isLocked && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3 right-3 top-1.5 h-3 rounded-full bg-white/25"
            />
          )}
          <Icon className={`h-8 w-8 ${isCompleted ? 'stroke-[3]' : 'stroke-[2.4]'}`} />
        </button>
      </div>

      <span className="mt-1 text-[11px] font-extrabold text-slate-700 dark:text-slate-200">
        L{lessonNumber} • {learned}/{total}
      </span>
      </div>
    </div>
  );
}
