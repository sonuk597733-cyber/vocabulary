import { BookOpen, Flame, Target, Trophy } from 'lucide-react';
import { useVocab } from '../context/VocabContext';
import XPProgress from './XPProgress';

export default function DayProgressCard() {
  const { stats, journeyDays } = useVocab();

  return (
    <div className="space-y-4">
      <XPProgress />

      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Course Summary
        </h2>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Flame className="h-3.5 w-3.5 text-orange-500" />
              <span>Streak</span>
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
              {stats.streak} day{stats.streak === 1 ? '' : 's'}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
              <span>Learned</span>
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
              {stats.totalLearned}/{stats.totalWords}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Target className="h-3.5 w-3.5 text-amber-500" />
              <span>Daily Goal</span>
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
              {stats.dailyTarget} words
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Trophy className="h-3.5 w-3.5 text-emerald-600" />
              <span>Days Done</span>
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
              {stats.completedDays}/{journeyDays.length}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-600 dark:text-slate-300">
              Overall Course Progress
            </span>
            <span className="text-emerald-600 dark:text-emerald-400">
              {stats.overallCoursePct}%
            </span>
          </div>
          <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${stats.overallCoursePct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
