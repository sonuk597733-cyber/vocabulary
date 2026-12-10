import { Zap } from 'lucide-react';
import { useVocab } from '../context/VocabContext';

export default function XPProgress({ compact = false }) {
  const { gamification } = useVocab();

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400">
            <Zap className="h-5 w-5 fill-current" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Level {gamification.level}
            </p>
            <p className="text-base font-bold text-slate-900 dark:text-white">
              {gamification.totalXP} XP
            </p>
          </div>
        </div>
        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          {gamification.currentLevelXP}/{gamification.xpPerLevel} XP
        </span>
      </div>

      {!compact && (
        <div className="mt-3">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
              style={{ width: `${gamification.levelProgressPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {gamification.xpPerLevel - gamification.currentLevelXP} XP to Level{' '}
            {gamification.level + 1}
          </p>
        </div>
      )}
    </div>
  );
}
