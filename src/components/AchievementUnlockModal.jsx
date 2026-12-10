import { Sparkles, Trophy, X, Zap } from 'lucide-react';
import { useVocab } from '../context/VocabContext';
import { ICON_MAP, RARITY_STYLES } from './gamification/achievementIcons';

const CONFETTI_PARTICLES = [
  { tx: '-70px', ty: '-80px', color: 'bg-amber-400' },
  { tx: '70px', ty: '-75px', color: 'bg-emerald-400' },
  { tx: '-90px', ty: '-25px', color: 'bg-sky-400' },
  { tx: '90px', ty: '-20px', color: 'bg-amber-300' },
  { tx: '-45px', ty: '-100px', color: 'bg-emerald-500' },
  { tx: '45px', ty: '-95px', color: 'bg-purple-400' },
];

export default function AchievementUnlockModal() {
  const { newlyUnlockedAchievement, dismissAchievement } = useVocab();
  if (!newlyUnlockedAchievement) return null;

  const { title, rarity, xpReward, iconKey, requirement } = newlyUnlockedAchievement;
  const Icon = ICON_MAP[iconKey] || Trophy;
  const style = RARITY_STYLES[rarity] || RARITY_STYLES.Common;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Achievement unlocked"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
    >
      <div className="animate-pop-in relative w-full max-w-sm rounded-3xl border border-amber-300/60 bg-white p-6 text-center shadow-2xl dark:border-amber-500/30 dark:bg-slate-900 sm:p-7">
        <button
          type="button"
          onClick={dismissAchievement}
          aria-label="Close achievement celebration"
          className="absolute right-4 top-4 rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Confetti Particles + Badge */}
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          {CONFETTI_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              style={{ '--tx': p.tx, '--ty': p.ty }}
              className={`animate-confetti pointer-events-none absolute h-2.5 w-2.5 rounded-full ${p.color}`}
            />
          ))}
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-3xl border-2 bg-gradient-to-br text-white ${style.medallion} ${style.glow}`}
          >
            <Icon className="h-10 w-10" />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <Sparkles className="h-3 w-3" />
            Unlocked
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${style.pill}`}
          >
            {rarity}
          </span>
        </div>

        <h2 className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white">
          {title}
        </h2>
        <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          {requirement}
        </p>

        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          <Zap className="h-3.5 w-3.5 fill-current" />
          <span>+{xpReward} XP Earned</span>
        </div>

        <button
          type="button"
          onClick={dismissAchievement}
          className="btn-tactile mt-5 w-full rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 py-3 text-sm font-extrabold text-white hover:bg-emerald-500"
        >
          Collect Trophy
        </button>
      </div>
    </div>
  );
}
