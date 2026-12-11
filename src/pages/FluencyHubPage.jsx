import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AudioLines,
  BookOpen,
  ChartNoAxesCombined,
  Check,
  ChevronRight,
  Clock,
  Flame,
  GraduationCap,
  Languages,
  MessageCircle,
  Mic2,
  Settings2,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  DEFAULT_ROUTINE_ITEMS,
  useFluency,
} from '../context/FluencyContext';
import { useVocab } from '../context/VocabContext';
import { TONGUE_TWISTERS } from '../data/fluency/tongueTwistersData';
import { MINIMAL_PAIRS } from '../data/fluency/pronunciationData';
import {
  CONVERSATION_SCENARIOS,
  SPEAKING_TOPICS,
} from '../data/fluency/speakingConversationData';
import {
  LISTENING_EXERCISES,
  READING_PASSAGES,
} from '../data/fluency/listeningReadingData';
import { GRAMMAR_TOPICS } from '../data/fluency/grammarData';

export default function FluencyHubPage() {
  const { stats, gamification } = useVocab();
  const {
    fluency,
    todayRoutineIds,
    toggleRoutineSkill,
    toggleTodayRoutineDone,
    getSkillState,
  } = useFluency();
  const [configuring, setConfiguring] = useState(false);

  const speakingSkill = getSkillState('speaking');
  const practiceMinutes = Math.round((fluency.speaking?.totalSeconds || 0) / 60);
  const completedSessions =
    (fluency.speaking?.completedIds?.length || 0) +
    (fluency.conversation?.completedIds?.length || 0);

  const enabledRoutine = useMemo(
    () =>
      DEFAULT_ROUTINE_ITEMS.filter((item) => {
        const cfg = fluency.routineConfig?.find((c) => c.id === item.id);
        return cfg ? cfg.enabled : true;
      }),
    [fluency.routineConfig]
  );

  const dailyPct = useMemo(() => {
    if (enabledRoutine.length === 0) return 0;
    return Math.min(
      100,
      Math.round((todayRoutineIds.length / enabledRoutine.length) * 100)
    );
  }, [todayRoutineIds.length, enabledRoutine.length]);

  const experiences = useMemo(
    () => [
      {
        id: 'speaking',
        title: 'Speaking Academy',
        subtitle: 'Guided practice with Emma',
        to: '/speaking',
        icon: Mic2,
        pct: Math.min(
          100,
          Math.round(
            ((fluency.speaking?.completedIds?.length || 0) /
              Math.max(1, SPEAKING_TOPICS.length)) *
              100
          )
        ),
        accent: 'text-emerald-600 dark:text-emerald-400',
      },
      {
        id: 'free-speaking',
        title: 'Free Speaking',
        subtitle: 'Natural open conversation',
        to: '/speaking?tab=studio',
        icon: Sparkles,
        pct: fluency.speaking?.completedIds?.includes('free-speaking') ? 100 : 0,
        accent: 'text-emerald-600 dark:text-emerald-400',
      },
      {
        id: 'conversation',
        title: 'Daily Conversations',
        subtitle: 'Real-life dialogues',
        to: '/conversation',
        icon: MessageCircle,
        pct: Math.min(
          100,
          Math.round(
            ((fluency.conversation?.completedIds?.length || 0) /
              Math.max(1, CONVERSATION_SCENARIOS.length)) *
              100
          )
        ),
        accent: 'text-sky-600 dark:text-sky-400',
      },
      {
        id: 'pronunciation',
        title: 'Pronunciation',
        subtitle: 'Sound & clarity drills',
        to: '/pronunciation',
        icon: Volume2,
        pct: Math.min(
          100,
          Math.round(
            ((fluency.pronunciationMaster?.masteredIds?.length || 0) /
              Math.max(1, MINIMAL_PAIRS.length)) *
              100
          )
        ),
        accent: 'text-teal-600 dark:text-teal-400',
      },
      {
        id: 'listening',
        title: 'Listening Practice',
        subtitle: 'Audio comprehension',
        to: '/listening',
        icon: AudioLines,
        pct: Math.min(
          100,
          Math.round(
            ((fluency.listening?.completedIds?.length || 0) /
              Math.max(1, LISTENING_EXERCISES.length)) *
              100
          )
        ),
        accent: 'text-indigo-600 dark:text-indigo-400',
      },
      {
        id: 'reading',
        title: 'Reading Practice',
        subtitle: 'Short fluent passages',
        to: '/reading',
        icon: BookOpen,
        pct: Math.min(
          100,
          Math.round(
            ((fluency.reading?.completedIds?.length || 0) /
              Math.max(1, READING_PASSAGES.length)) *
              100
          )
        ),
        accent: 'text-amber-600 dark:text-amber-400',
      },
      {
        id: 'grammar',
        title: 'Grammar Practice',
        subtitle: 'Clear sentence rules',
        to: '/grammar',
        icon: GraduationCap,
        pct: Math.min(
          100,
          Math.round(
            ((fluency.grammar?.completedIds?.length || 0) /
              Math.max(1, GRAMMAR_TOPICS.length)) *
              100
          )
        ),
        accent: 'text-slate-700 dark:text-slate-300',
      },
      {
        id: 'vocab',
        title: 'Vocabulary in Context',
        subtitle: 'Daily word mastery',
        to: '/daily',
        icon: Languages,
        pct: Math.min(
          100,
          Math.round(
            ((stats.totalLearned || 0) / Math.max(1, stats.totalWords || 1)) * 100
          )
        ),
        accent: 'text-emerald-600 dark:text-emerald-400',
      },
      {
        id: 'tongue-twisters',
        title: 'Tongue Twisters',
        subtitle: 'Speed & articulation',
        to: '/tongue-twisters',
        icon: Flame,
        pct: Math.min(
          100,
          Math.round(
            ((fluency.tongueTwisters?.completedIds?.length || 0) /
              Math.max(1, TONGUE_TWISTERS.length)) *
              100
          )
        ),
        accent: 'text-rose-600 dark:text-rose-400',
      },
    ],
    [fluency, stats.totalLearned, stats.totalWords]
  );

  const weeklyBars = stats.weeklyProgress || [];
  const totalWeeklyActivity = weeklyBars.reduce((acc, d) => acc + (d.count || 0), 0);
  const maxWeekly = Math.max(5, ...weeklyBars.map((d) => d.count || 0));

  const ringRadius = 32;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - dailyPct / 100);

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-24 sm:space-y-6 sm:pb-10">
      {/* Top Minimal Header */}
      <header className="animate-rise-in flex items-center justify-between gap-3 px-0.5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Fluency
          </h1>
          <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
            Build confidence. Speak naturally.
          </p>
        </div>

        <Link
          to="/progress"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span>Lv. {gamification?.level || 1}</span>
        </Link>
      </header>

      {/* Featured Speaking Journey Hero Card */}
      <section className="animate-rise-in relative overflow-hidden rounded-3xl border border-slate-800/80 bg-gradient-to-br from-[#0B1324] via-[#101C36] to-[#0D2129] p-5 text-white shadow-xl sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-emerald-500/15 blur-2xl"
        />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Mic2 className="h-4 w-4" />
              <span>Speaking Journey</span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-5">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <p className="tabular-nums text-base font-extrabold leading-none">
                    {stats.streak || 0}d
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">Streak</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <p className="tabular-nums text-base font-extrabold leading-none">
                    {practiceMinutes}m
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">Practiced</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 shrink-0 text-sky-400" />
                <div>
                  <p className="tabular-nums text-base font-extrabold leading-none">
                    {completedSessions}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">Sessions</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 shrink-0 text-emerald-300" />
                <div>
                  <p className="text-base font-extrabold leading-none">
                    {speakingSkill.difficulty}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">Level</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                to="/speaking"
                className="btn-tactile inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.35)] transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
              >
                <Mic2 className="h-4 w-4" />
                <span>Start Speaking</span>
                <ChevronRight className="h-4 w-4" />
              </Link>

              <Link
                to="/speaking?tab=studio"
                className="inline-flex items-center gap-1.5 rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-slate-200 transition hover:bg-white/10"
              >
                <span>Free Speaking</span>
              </Link>
            </div>
          </div>

          {/* Daily Goal Progress Ring */}
          <div className="flex items-center gap-3 self-start rounded-2xl border border-white/10 bg-white/5 px-4 py-3 sm:flex-col sm:self-center sm:px-5 sm:py-4">
            <div className="relative flex h-20 w-20 items-center justify-center">
              <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                <circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="6"
                  fill="none"
                />
                <circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  stroke="#10B981"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-700"
                />
              </svg>
              <span className="tabular-nums absolute text-sm font-extrabold text-white">
                {dailyPct}%
              </span>
            </div>
            <div className="sm:text-center">
              <p className="text-xs font-bold text-white">Daily Goal</p>
              <p className="tabular-nums text-[11px] text-slate-400">
                {todayRoutineIds.length}/{enabledRoutine.length} done
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Practice Experiences Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Practice Studios
          </h2>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Choose a focus
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {experiences.map(({ id, title, subtitle, to, icon: Icon, pct, accent }, idx) => (
            <Link
              key={id}
              to={to}
              style={{ animationDelay: `${idx * 35}ms` }}
              className="group animate-rise-in flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-emerald-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500/40"
            >
              <div className="flex items-start justify-between gap-3">
                <Icon className={`h-5 w-5 shrink-0 ${accent}`} strokeWidth={2} />
                <ChevronRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-500 dark:text-slate-600" />
              </div>

              <div className="mt-3.5">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {subtitle}
                </p>
              </div>

              <div className="mt-3.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="tabular-nums text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {pct}%
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Progress Visualization + Daily Routine */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Weekly Practice Chart */}
        <section className="rounded-3xl border border-slate-200/85 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ChartNoAxesCombined className="h-4 w-4 text-emerald-500" />
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Your Progress
              </h2>
            </div>
            <Link
              to="/progress"
              className="text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              Details
            </Link>
          </div>

          {totalWeeklyActivity === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center dark:border-slate-800 dark:bg-slate-950/60">
              <Mic2 className="h-6 w-6 text-emerald-500" />
              <p className="mt-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                No activity recorded this week yet
              </p>
              <Link
                to="/speaking"
                className="mt-3 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-500"
              >
                Practice Today
              </Link>
            </div>
          ) : (
            <div className="mt-5 flex h-32 items-end justify-between gap-2 pt-2">
              {weeklyBars.map((day) => {
                const heightPct = Math.max(8, Math.round(((day.count || 0) / maxWeekly) * 100));
                return (
                  <div key={day.date} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="tabular-nums text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {day.count || 0}
                    </span>
                    <div className="flex h-20 w-full items-end justify-center">
                      <div
                        className={`w-full max-w-[26px] rounded-t-lg transition-all duration-500 ${
                          day.count > 0
                            ? 'bg-emerald-500'
                            : 'bg-slate-100 dark:bg-slate-800'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Daily Routine Checklist */}
        <section className="rounded-3xl border border-slate-200/85 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Daily Goal
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {todayRoutineIds.length}/{enabledRoutine.length} completed today
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfiguring((c) => !c)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>{configuring ? 'Done' : 'Customize'}</span>
            </button>
          </div>

          <div className="mt-3.5 space-y-2">
            {(configuring ? DEFAULT_ROUTINE_ITEMS : enabledRoutine).map((item) => {
              const isEnabled =
                fluency.routineConfig?.find((c) => c.id === item.id)?.enabled ?? true;
              const isDone = todayRoutineIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/75 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        configuring
                          ? toggleRoutineSkill(item.id)
                          : toggleTodayRoutineDone(item.id)
                      }
                      aria-label={`Toggle ${item.label}`}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                        configuring
                          ? isEnabled
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800'
                          : isDone
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800'
                      }`}
                    >
                      {((configuring && isEnabled) || (!configuring && isDone)) && (
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      )}
                    </button>
                    <span className="truncate text-xs font-bold text-slate-800 dark:text-slate-200">
                      {item.label}
                    </span>
                  </div>

                  <Link
                    to={item.to}
                    className="inline-flex shrink-0 items-center gap-0.5 text-xs font-bold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400"
                  >
                    <span>Practice</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
