import { useVocab } from '../context/VocabContext';
import LearningPath from '../components/LearningPath';
import CircularGoalRing from '../components/learning/CircularGoalRing';

export default function DailyVocabularyPage() {
  const { journeyDays, activeContinueDay, stats } = useVocab();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Ultra-Clean Top Strip + Daily Goal Ring */}
      <div className="flex items-center justify-between gap-4 px-1">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Learning Path
          </h1>
          <p className="tabular-nums text-xs font-bold text-slate-500 dark:text-slate-400">
            Day {activeContinueDay?.day || 1} • {stats.totalLearned}/{stats.totalWords} Words
          </p>
        </div>

        <CircularGoalRing current={stats.todayLearned} target={stats.dailyTarget} />
      </div>

      {/* Winding S-Curve Stage Map */}
      <LearningPath days={journeyDays} />
    </div>
  );
}
