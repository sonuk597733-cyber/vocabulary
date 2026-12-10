import { Calendar, CheckCircle2, Lock, Trophy, X, Zap } from 'lucide-react';
import { ICON_MAP, RARITY_STYLES } from './achievementIcons';

export default function AchievementDetailModal({ achievement, onClose }) {
  if (!achievement) return null;

  const {
    title,
    requirement,
    category,
    rarity,
    unlocked,
    progress,
    target,
    xpReward,
    iconKey,
    unlockedAt,
  } = achievement;

  const Icon = ICON_MAP[iconKey] || Trophy;
  const style = RARITY_STYLES[rarity] || RARITY_STYLES.Common;
  const pct = target > 0 ? Math.min(100, Math.round((progress / target) * 100)) : 0;

  const formattedDate = unlockedAt
    ? new Date(unlockedAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-pop-in relative w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close badge details"
          className="absolute right-4 top-4 rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Large Animated Medallion */}
        <div className="mx-auto flex justify-center">
          <div
            className={`animate-float flex h-24 w-24 items-center justify-center rounded-3xl border-2 ${
              unlocked
                ? `bg-gradient-to-br ${style.medallion} text-white ${style.glow}`
                : 'border-slate-300 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800'
            }`}
          >
            <Icon className="h-11 w-11" />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${style.pill}`}
          >
            {rarity}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {category}
          </span>
        </div>

        <h2 className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white">
          {title}
        </h2>
        <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
          {requirement}
        </p>

        {/* Reward + Progress */}
        <div className="mt-5 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
              <Zap className="h-3.5 w-3.5 fill-current" />
              +{xpReward} XP Reward
            </span>
            <span className="tabular-nums text-slate-700 dark:text-slate-200">
              {progress} / {target} ({pct}%)
            </span>
          </div>

          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                unlocked ? 'bg-emerald-500' : 'bg-amber-400'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-center gap-1.5 text-xs font-bold">
            {unlocked ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Unlocked{formattedDate ? ` • ${formattedDate}` : ''}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <Lock className="h-3.5 w-3.5" />
                Locked • Keep going!
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
