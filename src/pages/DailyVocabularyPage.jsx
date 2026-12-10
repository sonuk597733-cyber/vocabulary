import { BookOpen, Mic } from 'lucide-react';
import { useVocab } from '../context/VocabContext';
import LearningPath from '../components/LearningPath';
import CircularGoalRing from '../components/learning/CircularGoalRing';

export default function DailyVocabularyPage() {
  const { journeyDays, activeContinueDay, stats } = useVocab();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Compact Header + Single Daily Goal Ring */}
      <div className="flex items-center justify-between gap-4 px-1">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Your Journey
          </h1>
          <p className="tabular-nums text-xs font-semibold text-slate-500 dark:text-slate-400">
            Day {activeContinueDay?.day || 1} • {stats.totalLearned}/{stats.totalWords}{' '}
            Words
          </p>
        </div>

        <CircularGoalRing current={stats.todayLearned} target={stats.dailyTarget} />
      </div>

      {/* Compact Dual-Mode Progress Strip (No repeated cards) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs font-bold shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
          <BookOpen className="h-4 w-4" />
          <span className="tabular-nums">
            Meaning: {stats.totalLearned}/{stats.totalWords}
          </span>
        </div>

        <div className="flex items-center gap-2 text-teal-700 dark:text-teal-300">
          <Mic className="h-4 w-4" />
          <span className="tabular-nums">
            Speaking: {stats.pronunciationTotalCompleted}/{stats.totalWords}
            {stats.speakingMatchAvg !== null ? ` (${stats.speakingMatchAvg}% avg)` : ''}
          </span>
        </div>
      </div>

      {/* 5-Day Vertical Circular Learning Path */}
      <LearningPath days={journeyDays} />
    </div>
  );
}
