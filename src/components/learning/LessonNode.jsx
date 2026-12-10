import { BookOpen, Check, Crown, Lock, Play, Sparkles } from 'lucide-react';

const LESSON_LABELS = [
  'Core Foundations',
  'Everyday Usage',
  'Context & Fluency',
  'Practical Mastery',
  'Challenge & Review',
];

export default function LessonNode({ lesson, index = 0, onSelect }) {
  const { lessonNumber, rangeLabel, total, learned, pct, status } = lesson;
  const isCompleted = status === 'completed';
  const isInProgress = status === 'in_progress';
  const isLocked = status === 'locked';
  const isPerfect = status === 'perfect';

  // Curved path horizontal offset for mobile/desktop
  const offsets = ['', 'translate-x-5', 'translate-x-8', 'translate-x-5', ''];
  const offsetClass = offsets[index % offsets.length] || '';

  return (
    <div className={`relative flex items-center gap-3.5 ${offsetClass}`}>
      <button
        type="button"
        disabled={isLocked}
        onClick={() => onSelect(lessonNumber)}
        className={`btn-tactile relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-b-4 transition disabled:cursor-not-allowed disabled:opacity-50 ${
          isPerfect
            ? 'border-amber-600 bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
            : isCompleted
            ? 'border-emerald-700 bg-emerald-500 text-white shadow-sm'
            : isInProgress
            ? 'border-emerald-700 bg-emerald-600 text-white ring-4 ring-emerald-500/20'
            : isLocked
            ? 'border-slate-300 bg-slate-200 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
            : 'border-emerald-700 bg-emerald-500 text-white hover:bg-emerald-400'
        }`}
        aria-label={`Lesson ${lessonNumber}: ${rangeLabel}, ${learned} of ${total} words`}
      >
        {isPerfect ? (
          <Crown className="h-6 w-6" />
        ) : isCompleted ? (
          <Check className="h-6 w-6 stroke-[3]" />
        ) : isLocked ? (
          <Lock className="h-5 w-5" />
        ) : isInProgress ? (
          <Sparkles className="h-5 w-5" />
        ) : (
          <BookOpen className="h-5 w-5" />
        )}
      </button>

      <button
        type="button"
        disabled={isLocked}
        onClick={() => onSelect(lessonNumber)}
        className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 text-left shadow-2xs transition hover:border-emerald-300 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500/40"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Lesson {lessonNumber}
            </span>
            <span className="text-[11px] font-semibold text-slate-400">
              • {rangeLabel}
            </span>
          </div>
          <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
            {LESSON_LABELS[lessonNumber - 1] || `Lesson ${lessonNumber}`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <span className="tabular-nums text-xs font-extrabold text-slate-600 dark:text-slate-300">
            {learned}/{total}
          </span>
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold ${
              isCompleted
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {isCompleted ? `${pct}%` : <Play className="h-3.5 w-3.5 fill-current" />}
          </span>
        </div>
      </button>
    </div>
  );
}
