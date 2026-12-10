import { Link } from 'react-router-dom';
import { Award, BookOpen, Calendar, CheckCircle2, Flame, Layers, TrendingUp, Trophy, Zap } from 'lucide-react';
import { useVocab } from '../context/VocabContext';
import StatCard from '../components/StatCard';
import XPProgress from '../components/XPProgress';
import TrophyRoomSection from '../components/gamification/TrophyRoomSection';
import { CEFR_LEVELS, VOCABULARY_CATEGORIES } from '../data/vocabulary';

export default function StatisticsPage() {
  const { allWords, learnedSet, progress, stats, gamification } = useVocab();

  const levelBreakdown = CEFR_LEVELS.map((lvl) => {
    const inLevel = allWords.filter((w) => w.level === lvl);
    const learnedInLevel = inLevel.filter((w) => learnedSet.has(w.id)).length;
    const pct = inLevel.length > 0 ? Math.round((learnedInLevel / inLevel.length) * 100) : 0;
    return { level: lvl, total: inLevel.length, learned: learnedInLevel, pct };
  });

  const categoryBreakdown = VOCABULARY_CATEGORIES.map((cat) => {
    const inCat = allWords.filter((w) => w.category === cat);
    const learnedInCat = inCat.filter((w) => learnedSet.has(w.id)).length;
    const pct = inCat.length > 0 ? Math.round((learnedInCat / inCat.length) * 100) : 0;
    return { category: cat, total: inCat.length, learned: learnedInCat, pct };
  });

  const monthlySeries = (() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const arr = [];
    for (let i = 29; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        '0'
      )}-${String(d.getDate()).padStart(2, '0')}`;
      arr.push({
        date: key,
        dayNum: d.getDate(),
        count: progress.dailyActivity[key] || 0,
      });
    }
    return arr;
  })();

  const historyDays = Object.entries(progress.dailyActivity)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 12);

  const maxWeekly = Math.max(10, ...stats.weeklyProgress.map((d) => d.count));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Progress
        </h1>
        <span className="tabular-nums rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          {stats.overallCoursePct}% Course Complete
        </span>
      </div>

      <XPProgress />

      {/* Uniform-height KPI grid */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <StatCard
          label="Total Available"
          value={stats.totalWords}
          subtext={`${stats.totalLearned} learned`}
          icon={BookOpen}
          accent="navy"
        />
        <StatCard
          label="Daily Goal"
          value={`${stats.todayCompletionPct}%`}
          subtext={`${stats.todayLearned}/${stats.todayTotal} today`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          label="30-Day Words"
          value={stats.monthlyProgress.totalWords}
          subtext={`${stats.monthlyProgress.activeDays} active days`}
          icon={Calendar}
          accent="blue"
        />
        <StatCard
          label="Quiz Accuracy"
          value={`${stats.avgQuizAccuracy}%`}
          subtext={`${stats.quizCount} quiz${stats.quizCount === 1 ? '' : 'zes'}`}
          icon={Award}
          accent="orange"
        />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Weekly Chart */}
        <section className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-600" />
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Weekly Progress (Last 7 Days)
            </h2>
          </div>

          <div className="mt-6 flex h-40 items-end justify-between gap-2 sm:gap-4">
            {stats.weeklyProgress.map((d) => {
              const hPct = Math.round((d.count / maxWeekly) * 100);
              return (
                <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="tabular-nums text-xs font-bold text-slate-600 dark:text-slate-300">
                    {d.count}
                  </span>
                  <div className="flex h-24 w-full max-w-[40px] items-end rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                    <div
                      className="w-full rounded-lg bg-emerald-500 transition-all duration-300"
                      style={{ height: `${Math.max(d.count > 0 ? 12 : 4, hPct)}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 30-Day Streak Calendar Heatmap (Zero wasted whitespace) */}
        <section className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-amber-500" />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                30-Day Streak Calendar
              </h2>
            </div>
            <span className="tabular-nums text-xs font-bold text-emerald-600 dark:text-emerald-400">
              {stats.monthlyProgress.activeDays}/30 Active
            </span>
          </div>

          <div className="mt-5 grid grid-cols-6 gap-2 sm:grid-cols-10">
            {monthlySeries.map((d) => {
              const intensity =
                d.count >= 20
                  ? 'bg-emerald-600 text-white'
                  : d.count >= 5
                  ? 'bg-emerald-400 text-slate-950'
                  : d.count > 0
                  ? 'bg-emerald-200 text-emerald-950 dark:bg-emerald-500/40 dark:text-emerald-100'
                  : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500';

              return (
                <div
                  key={d.date}
                  title={`${d.date}: ${d.count} words`}
                  className={`tabular-nums flex h-9 items-center justify-center rounded-xl text-xs font-bold transition ${intensity}`}
                >
                  {d.dayNum}
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-slate-400">
            Darker green tiles indicate higher daily vocabulary completion.
          </p>
        </section>
      </div>

      {/* CEFR Level & Category Progress */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-orange-500" />
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              CEFR Level Distribution
            </h2>
          </div>

          <div className="mt-5 space-y-4">
            {levelBreakdown.map((item) => (
              <div key={item.level}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    Level {item.level}
                  </span>
                  <span className="tabular-nums text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {item.learned} / {item.total} ({item.pct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-emerald-600" />
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Category Progress
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {categoryBreakdown.map((c) => (
              <div key={c.category}>
                <div className="flex items-center justify-between text-xs">
                  <span className="truncate font-semibold text-slate-700 dark:text-slate-300">
                    {c.category}
                  </span>
                  <span className="tabular-nums ml-2 shrink-0 font-bold text-slate-500 dark:text-slate-400">
                    {c.learned}/{c.total}
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-slate-800 dark:bg-emerald-500"
                    style={{ width: `${c.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Trophies */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
            <Trophy className="h-4 w-4 text-amber-500" />
            <span>
              Trophies ({gamification.unlockedCount}/{gamification.achievements.length})
            </span>
          </h2>
          <Link
            to="/achievements"
            className="text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Open Trophy Room →
          </Link>
        </div>
        <TrophyRoomSection achievements={gamification.achievements} />
      </section>

      {/* XP History & Learning History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-amber-500" />
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Recent XP History
            </h2>
          </div>
          {(progress.xpHistory || []).length === 0 ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Earn XP by learning words and completing quizzes.
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {progress.xpHistory.slice(0, 6).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs dark:bg-slate-800/60"
                >
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {entry.label}
                  </span>
                  <span className="tabular-nums font-extrabold text-amber-600 dark:text-amber-400">
                    +{entry.xp} XP
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Daily Activity Log
          </h2>
          {historyDays.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              No learning history recorded yet.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {historyDays.map(([date, count]) => (
                <div
                  key={date}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {date}
                  </span>
                  <span className="tabular-nums font-extrabold text-emerald-600 dark:text-emerald-400">
                    {count} word{count === 1 ? '' : 's'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
