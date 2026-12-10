import { useRef, useState } from 'react';
import { ArrowUp, Lock } from 'lucide-react';
import { CURRICULUM_STAGES } from '../data/vocabulary';
import StageSection from './learning/StageSection';

export default function LearningPath({ days = [] }) {
  const currentNodeRef = useRef(null);
  const currentDay = days.find((d) => d.status === 'current')?.day || 1;
  const initialStage =
    CURRICULUM_STAGES.find(
      (s) => currentDay >= s.startDay && currentDay <= s.endDay
    )?.stage || 1;

  const [selectedStage, setSelectedStage] = useState(initialStage);

  const stageMeta =
    CURRICULUM_STAGES.find((s) => s.stage === selectedStage) ||
    CURRICULUM_STAGES[0];
  const stageDays = days.filter(
    (d) => d.day >= stageMeta.startDay && d.day <= stageMeta.endDay
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative space-y-5 pb-8">
      {/* Compact Horizontal Stage Pills */}
      <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 no-scrollbar">
        {CURRICULUM_STAGES.map((stage) => {
          const hasDays = days.some(
            (d) => d.day >= stage.startDay && d.day <= stage.endDay
          );
          const active = selectedStage === stage.stage;

          return (
            <button
              key={stage.stage}
              type="button"
              onClick={() => setSelectedStage(stage.stage)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition active:scale-95 ${
                active
                  ? 'bg-[#0B1324] text-white shadow-sm dark:bg-emerald-500 dark:text-slate-950'
                  : hasDays
                  ? 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                  : 'border border-slate-200/60 bg-slate-100/70 text-slate-400 dark:border-slate-800/60 dark:bg-slate-900/50 dark:text-slate-500'
              }`}
            >
              <span>Stage {stage.stage}</span>
              {!hasDays && <Lock className="h-3 w-3" />}
            </button>
          );
        })}
      </div>

      {/* Active Stage Winding Map */}
      <StageSection
        stageMeta={stageMeta}
        stageDays={stageDays}
        currentNodeRef={currentNodeRef}
      />

      {/* Floating Scroll-to-Top Action */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll to top"
        className="fixed bottom-24 right-4 z-30 flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sky-500 shadow-lg transition hover:bg-slate-50 active:scale-90 dark:border-slate-700 dark:bg-slate-900 dark:text-sky-400 lg:bottom-8 lg:right-8"
      >
        <ArrowUp className="h-5 w-5 stroke-[2.5]" />
      </button>
    </div>
  );
}
