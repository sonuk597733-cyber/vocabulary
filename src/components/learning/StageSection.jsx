import { Link } from 'react-router-dom';
import { BookOpenText, Lock, Star } from 'lucide-react';
import DayNode from '../DayNode';
import SetuMascot from './SetuMascot';
import TreasureChest from './TreasureChest';

// Smooth S-curve horizontal offsets (safe for 360px+ mobile screens)
const S_CURVE_OFFSETS = [0, 46, 68, 46, 0, -46, -68, -46, 0, 46];

function ThreeStarCluster({ filled = 0 }) {
  return (
    <div className="mt-1 flex items-center justify-center gap-1" aria-hidden="true">
      {[1, 2, 3].map((i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i <= filled
              ? 'fill-amber-400 text-amber-400'
              : 'fill-slate-200 text-slate-200 dark:fill-slate-800 dark:text-slate-800'
          }`}
        />
      ))}
    </div>
  );
}

export default function StageSection({ stageMeta, stageDays = [], currentNodeRef }) {
  const hasDays = stageDays.length > 0;
  const completedCount = stageDays.filter(
    (d) => d.status === 'completed' || d.status === 'perfect'
  ).length;
  const stageStars =
    completedCount >= 10 ? 3 : completedCount >= 5 ? 2 : completedCount >= 1 ? 1 : 0;

  return (
    <section className="space-y-4">
      {/* Vibrant Emerald Stage Banner */}
      <div
        className={`flex items-stretch justify-between overflow-hidden rounded-2xl border-b-4 shadow-sm ${
          hasDays
            ? 'border-[#15803D] bg-[#22C55E] text-white'
            : 'border-slate-300 bg-slate-200 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
        }`}
      >
        <div className="min-w-0 flex-1 px-4 py-3.5 sm:px-5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider opacity-90">
            Stage {stageMeta.stage} • Days {stageMeta.startDay}–{stageMeta.endDay}
          </p>
          <h2 className="mt-0.5 truncate text-base font-extrabold tracking-tight sm:text-lg">
            {stageMeta.title}
          </h2>
        </div>

        <Link
          to={hasDays ? '/words' : '#'}
          aria-label="Open Word Guidebook"
          onClick={(e) => {
            if (!hasDays) e.preventDefault();
          }}
          className="flex shrink-0 items-center justify-center border-l border-black/10 px-4 transition hover:bg-black/10"
        >
          {hasDays ? (
            <BookOpenText className="h-5 w-5" />
          ) : (
            <Lock className="h-5 w-5 opacity-70" />
          )}
        </Link>
      </div>

      {/* Winding S-Curve Learning Path */}
      {hasDays ? (
        <div className="relative flex flex-col items-center gap-5 overflow-hidden py-5">
          {/* Mascot 1 floating on left beside early nodes */}
          <div className="pointer-events-none absolute left-2 top-24 flex flex-col items-center sm:left-10">
            <SetuMascot mood="happy" className="h-20 w-20 sm:h-24 sm:w-24" />
            <ThreeStarCluster filled={stageStars} />
          </div>

          {/* Mascot 2 floating on right beside lower nodes */}
          {stageDays.length >= 7 && (
            <div className="pointer-events-none absolute bottom-24 right-2 flex flex-col items-center sm:right-10">
              <SetuMascot mood="celebrate" className="h-20 w-20 sm:h-24 sm:w-24" />
              <ThreeStarCluster filled={stageStars} />
            </div>
          )}

          {stageDays.map((dayInfo, idx) => {
            const isCurrent = dayInfo.status === 'current';
            const offset = S_CURVE_OFFSETS[idx % S_CURVE_OFFSETS.length];
            const showMidChest = idx === 4;
            const midChestUnlocked =
              dayInfo.status === 'completed' || dayInfo.status === 'perfect';

            return (
              <div key={dayInfo.day} className="flex flex-col items-center gap-5">
                <DayNode
                  dayInfo={dayInfo}
                  index={idx}
                  offsetPx={offset}
                  nodeRef={isCurrent ? currentNodeRef : undefined}
                />

                {showMidChest && (
                  <div className="py-1">
                    <TreasureChest
                      unlocked={midChestUnlocked}
                      className="h-16 w-16"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white/60 px-6 py-10 text-center dark:border-slate-800 dark:bg-slate-900/40">
          <TreasureChest unlocked={false} className="h-16 w-16" />
          <p className="mt-3 text-sm font-extrabold text-slate-700 dark:text-slate-200">
            Stage {stageMeta.stage} Unlocks Next
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Days {stageMeta.startDay}–{stageMeta.endDay} • 1,000 words coming in the next batch
          </p>
        </div>
      )}
    </section>
  );
}
