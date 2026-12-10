import { useState } from 'react';
import { ChevronDown, Lock } from 'lucide-react';
import { CURRICULUM_STAGES } from '../data/vocabulary';
import DayNode from './DayNode';

export default function LearningPath({ days = [] }) {
  const currentDay = days.find((d) => d.status === 'current')?.day || 1;
  const initialStage =
    CURRICULUM_STAGES.find(
      (s) => currentDay >= s.startDay && currentDay <= s.endDay
    )?.stage || 1;

  const [openStages, setOpenStages] = useState(() => new Set([initialStage]));

  const toggleStage = (stageNum) => {
    setOpenStages((prev) => {
      const next = new Set(prev);
      if (next.has(stageNum)) next.delete(stageNum);
      else next.add(stageNum);
      return next;
    });
  };

  return (
    <div className="space-y-4 py-2">
      {CURRICULUM_STAGES.map((stageMeta) => {
        const stageDays = days.filter(
          (d) => d.day >= stageMeta.startDay && d.day <= stageMeta.endDay
        );
        const hasDays = stageDays.length > 0;
        const completedInStage = stageDays.filter(
          (d) => d.status === 'completed'
        ).length;
        const isExpanded = openStages.has(stageMeta.stage);
        const pct =
          stageDays.length > 0
            ? Math.round((completedInStage / stageDays.length) * 100)
            : 0;

        return (
          <section
            key={stageMeta.stage}
            className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <button
              type="button"
              disabled={!hasDays}
              onClick={() => toggleStage(stageMeta.stage)}
              className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-slate-50/80 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-slate-800/50"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    Stage {stageMeta.stage} • Days {stageMeta.startDay}–{stageMeta.endDay}
                  </span>
                  {!hasDays && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-400">
                      <Lock className="h-3 w-3" />
                      Coming Soon
                    </span>
                  )}
                </div>
                <h2 className="mt-1 truncate text-base font-extrabold text-slate-900 dark:text-white">
                  {stageMeta.title}
                </h2>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                {hasDays && (
                  <span className="tabular-nums text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                    {completedInStage}/{stageDays.length} ({pct}%)
                  </span>
                )}
                {hasDays && (
                  <ChevronDown
                    className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                )}
              </div>
            </button>

            {hasDays && isExpanded && (
              <div className="border-t border-slate-100 bg-[#FAF8F5]/60 px-4 py-6 dark:border-slate-800 dark:bg-slate-950/40">
                <div className="grid grid-cols-2 gap-y-8 gap-x-4 sm:grid-cols-3 md:grid-cols-5">
                  {stageDays.map((dayInfo, idx) => (
                    <DayNode
                      key={dayInfo.day}
                      dayInfo={dayInfo}
                      index={idx}
                      align="center"
                    />
                  ))}
                </div>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
