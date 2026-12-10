import { useNavigate } from 'react-router-dom';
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

export default function DayNode({ dayInfo, index = 0, align = 'center', nodeRef }) {
  const navigate = useNavigate();
  const { day, title, total, learned, pct, status } = dayInfo;
  const isLocked = status === 'locked';
  const isPerfect = status === 'perfect';
  const isCompleted = status === 'completed' || isPerfect;
  const isCurrent = status === 'current';

  const iconIndex = ((day - 1) % 5) + 1;
  const ThemeIcon = THEME_ICONS[iconIndex] || Sparkles;

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const alignClass =
    align === 'left'
      ? '-translate-x-10 sm:-translate-x-14'
      : align === 'right'
      ? 'translate-x-10 sm:translate-x-14'
      : '';

  const handleOpen = () => {
    if (isLocked) return;
    navigate(`/daily/${day}`);
  };

  return (
    <div
      ref={nodeRef}
      style={{ animationDelay: `${index * 70}ms` }}
      className={`animate-pop-in relative flex flex-col items-center ${alignClass}`}
    >
      {/* Floating action tag on current node */}
      {isCurrent && (
        <span className="mb-2 rounded-full bg-[#0B1324] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-300 shadow-sm dark:bg-emerald-500 dark:text-slate-950">
          {learned > 0 ? 'Continue' : 'Start'}
        </span>
      )}

      {/* Pure Circular Lesson Node */}
      <button
        type="button"
        onClick={handleOpen}
        disabled={isLocked}
        aria-label={
          isLocked
            ? `Day ${day}: ${title} (Locked)`
            : `Day ${day}: ${title}, ${learned} of ${total} words`
        }
        className={`group relative flex h-24 w-24 items-center justify-center rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-400 ${
          isLocked ? 'cursor-not-allowed' : 'btn-tactile cursor-pointer'
        }`}
      >
        {/* Progress Ring */}
        <svg
          className="pointer-events-none absolute inset-0 h-24 w-24 -rotate-90"
          viewBox="0 0 96 96"
        >
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-slate-200 dark:text-slate-800"
          />
          {!isLocked && (
            <circle
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className={`transition-all duration-500 ${
                isCompleted ? 'text-amber-400' : 'text-teal-500'
              }`}
            />
          )}
        </svg>

        {/* Inner Tactile Circle */}
        <div
          className={`flex h-[72px] w-[72px] items-center justify-center rounded-full border-b-4 shadow-md transition ${
            isCompleted
              ? 'border-emerald-700 bg-emerald-500 text-white'
              : isCurrent
              ? 'animate-pulse-ring border-teal-700 bg-emerald-500 text-white group-hover:bg-emerald-400'
              : isLocked
              ? 'border-slate-300 bg-slate-200 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
              : 'border-slate-950 bg-[#0B1324] text-white group-hover:bg-slate-800'
          }`}
        >
          {isLocked ? (
            <Lock className="h-6 w-6" />
          ) : isCompleted ? (
            <Check className="h-8 w-8 stroke-[3]" />
          ) : (
            <ThemeIcon className="h-7 w-7" />
          )}
        </div>

        {/* Small reward / progress badge */}
        <span
          className={`tabular-nums absolute -bottom-1 right-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold shadow-xs ${
            isCompleted
              ? 'bg-amber-400 text-slate-950'
              : isLocked
              ? 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
              : 'bg-white text-slate-800 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-700'
          }`}
        >
          {isCompleted ? '★' : `${learned}/${total}`}
        </span>
      </button>

      {/* Minimal Label */}
      <div className="mt-2.5 text-center">
        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
          Day {day}
        </p>
        <p
          className={`text-sm font-bold ${
            isLocked
              ? 'text-slate-400 dark:text-slate-500'
              : 'text-slate-900 dark:text-white'
          }`}
        >
          {title}
        </p>
      </div>
    </div>
  );
}
