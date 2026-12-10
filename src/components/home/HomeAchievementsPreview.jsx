import { Link } from 'react-router-dom';
import { Award, Trophy } from 'lucide-react';
import { ICON_MAP, RARITY_STYLES } from '../gamification/achievementIcons';

export default function HomeAchievementsPreview({ gamification }) {
  const { achievements = [], unlockedCount = 0 } = gamification;

  const unlockedList = achievements.filter((a) => a.unlocked);
  const latestUnlocked = unlockedList[unlockedList.length - 1] || null;
  const nextTarget = achievements.find((a) => !a.unlocked) || null;
  const featured = latestUnlocked || nextTarget;

  const Icon = featured ? ICON_MAP[featured.iconKey] || Trophy : Trophy;
  const style = featured
    ? RARITY_STYLES[featured.rarity] || RARITY_STYLES.Common
    : RARITY_STYLES.Common;

  const pct =
    achievements.length > 0
      ? Math.round((unlockedCount / achievements.length) * 100)
      : 0;

  return (
    <section
      style={{ animationDelay: '190ms' }}
      className="animate-pop-in card-elevated flex flex-col justify-between rounded-3xl border border-amber-200/70 bg-white p-5 dark:border-amber-500/20 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          <Award className="h-4 w-4" />
          <span>Trophies</span>
        </span>
        <Link
          to="/achievements"
          className="text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
        >
          View All →
        </Link>
      </div>

      {featured && (
        <div className="mt-4 flex items-center gap-3.5">
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 ${
              featured.unlocked
                ? `bg-gradient-to-br ${style.medallion} text-white ${style.glow}`
                : 'border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800'
            }`}
          >
            <Icon className="h-7 w-7" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              {latestUnlocked ? 'Latest Unlocked' : 'Next Trophy'}
            </p>
            <h3 className="truncate text-base font-extrabold text-slate-900 dark:text-white">
              {featured.title}
            </h3>
            <p className="tabular-nums text-xs font-semibold text-slate-500 dark:text-slate-400">
              {featured.unlocked
                ? `+${featured.xpReward} XP • ${featured.rarity}`
                : `${featured.progress}/${featured.target} • +${featured.xpReward} XP`}
            </p>
          </div>
        </div>
      )}

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">
            Unlocked {unlockedCount} / {achievements.length}
          </span>
          <span className="tabular-nums text-amber-600 dark:text-amber-400">
            {pct}%
          </span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-amber-400 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </section>
  );
}
