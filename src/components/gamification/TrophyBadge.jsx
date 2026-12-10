import { Lock, Trophy } from 'lucide-react';
import { ICON_MAP, RARITY_STYLES } from './achievementIcons';

export default function TrophyBadge({ achievement, index = 0, onSelect }) {
  const { title, rarity, unlocked, progress, target, xpReward, iconKey } =
    achievement;

  const Icon = ICON_MAP[iconKey] || Trophy;
  const style = RARITY_STYLES[rarity] || RARITY_STYLES.Common;
  const pct = target > 0 ? Math.min(100, Math.round((progress / target) * 100)) : 0;

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(achievement)}
      style={{ animationDelay: `${index * 45}ms` }}
      aria-label={`${title} (${rarity}, ${unlocked ? 'Unlocked' : 'Locked'})`}
      className="animate-pop-in btn-tactile group flex flex-col items-center rounded-3xl p-3 text-center transition hover:bg-white/80 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-400 dark:hover:bg-slate-900/70"
    >
      {/* Medallion + Progress Ring */}
      <div className="relative flex h-24 w-24 items-center justify-center">
        {!unlocked && (
          <svg
            className="pointer-events-none absolute inset-0 h-24 w-24 -rotate-90"
            viewBox="0 0 88 88"
          >
            <circle
              cx="44"
              cy="44"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="4.5"
              className="text-slate-200 dark:text-slate-800"
            />
            {pct > 0 && (
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className={`${style.ring} transition-all duration-500`}
              />
            )}
          </svg>
        )}

        <div
          className={`relative flex h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-[22px] border-2 transition-transform duration-200 group-hover:scale-105 ${
            unlocked
              ? `bg-gradient-to-br ${style.medallion} text-white ${style.glow}`
              : 'trophy-shimmer border-slate-300 bg-slate-200/80 text-slate-400 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-500'
          }`}
        >
          <Icon className={`h-8 w-8 ${unlocked ? 'drop-shadow-xs' : 'opacity-65'}`} />
          {!unlocked && (
            <span className="absolute bottom-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/80 text-white">
              <Lock className="h-2.5 w-2.5" />
            </span>
          )}
        </div>

        {/* Floating XP / Rarity Tag */}
        <span
          className={`tabular-nums absolute -bottom-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold shadow-xs ${
            unlocked
              ? style.pill
              : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:ring-slate-700'
          }`}
        >
          {unlocked ? `+${xpReward} XP` : `${progress}/${target}`}
        </span>
      </div>

      {/* Minimal Title & Rarity */}
      <h3
        className={`mt-3 text-xs font-extrabold leading-tight sm:text-sm ${
          unlocked
            ? 'text-slate-900 dark:text-white'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        {title}
      </h3>
      <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {rarity}
      </span>
    </button>
  );
}
