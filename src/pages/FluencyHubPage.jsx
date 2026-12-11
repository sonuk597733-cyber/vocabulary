import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  GraduationCap,
  Headphones,
  MessageSquare,
  Mic,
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
  const { stats } = useVocab();
  const { fluency, todayRoutineIds, toggleRoutineSkill, toggleTodayRoutineDone } =
    useFluency();
  const [configuring, setConfiguring] = useState(false);

  const skillMetrics = useMemo(() => {
    const vocabPct = Math.min(
      100,
      Math.round((stats.totalLearned / Math.max(1, stats.totalWords)) * 100)
    );
    const pronPct = Math.min(
      100,
      Math.round(
        (fluency.pronunciationMaster.masteredIds.length / MINIMAL_PAIRS.length) * 100
      )
    );
    const ttPct = Math.min(
      100,
      Math.round((fluency.tongueTwisters.completedIds.length / TONGUE_TWISTERS.length) * 100)
    );
    const speakingPct = Math.min(
      100,
      Math.round((fluency.speaking.completedIds.length / SPEAKING_TOPICS.length) * 100)
    );
    const convPct = Math.min(
      100,
      Math.round(
        (fluency.conversation.completedIds.length / CONVERSATION_SCENARIOS.length) * 100
      )
    );
    const listenPct = Math.min(
      100,
      Math.round((fluency.listening.completedIds.length / LISTENING_EXERCISES.length) * 100)
    );
    const readPct = Math.min(
      100,
      Math.round((fluency.reading.completedIds.length / READING_PASSAGES.length) * 100)
    );
    const grammarPct = Math.min(
      100,
      Math.round((fluency.grammar.completedIds.length / GRAMMAR_TOPICS.length) * 100)
    );

    const list = [
      { id: 'vocab', label: 'Vocabulary', pct: vocabPct, to: '/daily', icon: Compass, detail: `${stats.totalLearned}/${stats.totalWords} words` },
      { id: 'pronunciation', label: 'Pronunciation Master', pct: pronPct, to: '/pronunciation', icon: Volume2, detail: `${fluency.pronunciationMaster.masteredIds.length} sounds/pairs` },
      { id: 'tongueTwister', label: 'Tongue Twisters', pct: ttPct, to: '/tongue-twisters', icon: Flame, detail: `${fluency.tongueTwisters.completedIds.length}/${TONGUE_TWISTERS.length} mastered` },
      { id: 'speaking', label: 'Speaking Academy', pct: speakingPct, to: '/speaking', icon: Mic, detail: `${fluency.speaking.completedIds.length}/${SPEAKING_TOPICS.length} topics` },
      { id: 'conversation', label: 'Conversation', pct: convPct, to: '/conversation', icon: MessageSquare, detail: `${fluency.conversation.completedIds.length}/${CONVERSATION_SCENARIOS.length} dialogues` },
      { id: 'listening', label: 'Listening', pct: listenPct, to: '/listening', icon: Headphones, detail: `${fluency.listening.completedIds.length}/${LISTENING_EXERCISES.length} completed` },
      { id: 'reading', label: 'Reading', pct: readPct, to: '/reading', icon: BookOpen, detail: `${fluency.reading.completedIds.length}/${READING_PASSAGES.length} passages` },
      { id: 'grammar', label: 'Grammar', pct: grammarPct, to: '/grammar', icon: GraduationCap, detail: `${fluency.grammar.completedIds.length}/${GRAMMAR_TOPICS.length} topics` },
    ];

    const weakest = [...list].sort((a, b) => a.pct - b.pct)[0];
    return { list, weakest };
  }, [stats, fluency]);

  const enabledRoutine = DEFAULT_ROUTINE_ITEMS.filter((item) => {
    const cfg = fluency.routineConfig?.find((c) => c.id === item.id);
    return cfg ? cfg.enabled : true;
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      {/* Top Ready-to-Learn Header */}
      <div className="animate-rise-in flex flex-wrap items-center justify-between gap-3 px-1">
        <div>
          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
            <Sparkles className="h-3.5 w-3.5" />
            ShabdSetu Fluency Ecosystem
          </span>
          <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Ready to learn?
          </h1>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Recommended focus: <strong className="text-emerald-600 dark:text-emerald-400">{skillMetrics.weakest.label}</strong> ({skillMetrics.weakest.pct}%)
          </p>
        </div>

        <Link
          to={skillMetrics.weakest.to}
          className="btn-tactile rounded-2xl border-b-4 border-[#15803D] bg-[#22C55E] px-4 py-2.5 text-xs font-extrabold text-white"
        >
          Practice {skillMetrics.weakest.label}
        </Link>
      </div>

      {/* Featured 2 Hero Pastel Cards (Reference Design) */}
      <div className="grid grid-cols-2 gap-3.5">
        <Link
          to="/reading"
          className="btn-tactile card-hover-lift animate-rise-in flex flex-col justify-between rounded-3xl border-b-4 border-orange-600 bg-gradient-to-br from-orange-400 to-orange-500 p-4 text-white shadow-md sm:p-5"
        >
          <div className="flex items-start justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20">
              <BookOpen className="h-6 w-6" />
            </div>
            <span className="tabular-nums rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-extrabold">
              {skillMetrics.list[6].pct}%
            </span>
          </div>
          <div className="mt-5">
            <h2 className="text-lg font-extrabold">Reading</h2>
            <p className="text-[11px] font-semibold text-orange-50">
              {skillMetrics.list[6].detail}
            </p>
          </div>
        </Link>

        <Link
          to="/grammar"
          className="btn-tactile card-hover-lift animate-rise-in flex flex-col justify-between rounded-3xl border-b-4 border-indigo-700 bg-gradient-to-br from-indigo-500 to-violet-600 p-4 text-white shadow-md sm:p-5"
        >
          <div className="flex items-start justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20">
              <GraduationCap className="h-6 w-6" />
            </div>
            <span className="tabular-nums rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-extrabold">
              {skillMetrics.list[7].pct}%
            </span>
          </div>
          <div className="mt-5">
            <h2 className="text-lg font-extrabold">Grammar</h2>
            <p className="text-[11px] font-semibold text-indigo-100">
              {skillMetrics.list[7].detail}
            </p>
          </div>
        </Link>
      </div>

      {/* Practise Academies (Emerald Horizontal Bars matching Reference) */}
      <section className="space-y-3">
        <h2 className="px-1 text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
          Practise Academies
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {skillMetrics.list
            .filter((s) => s.id !== 'reading' && s.id !== 'grammar')
            .map(({ id, label, pct, to, icon: Icon, detail }, i) => (
              <Link
                key={id}
                to={to}
                style={{ animationDelay: `${i * 45}ms` }}
                className="btn-tactile animate-rise-in flex items-center justify-between gap-3 rounded-2xl border-b-4 border-[#15803D] bg-[#22C55E] px-4 py-3.5 text-white shadow-sm transition hover:bg-emerald-500"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold">{label}</p>
                    <p className="truncate text-[11px] font-semibold text-emerald-50">
                      {detail}
                    </p>
                  </div>
                </div>

                <span className="tabular-nums flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-white/60 text-xs font-extrabold">
                  {pct}%
                </span>
              </Link>
            ))}
        </div>
      </section>

      {/* Configurable Daily Fluency Routine */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Daily Fluency Routine
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {todayRoutineIds.length}/{enabledRoutine.length} completed today • Practice at your own pace
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfiguring((c) => !c)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"
          >
            <Settings2 className="h-3.5 w-3.5" />
            <span>{configuring ? 'Done' : 'Customize'}</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {(configuring ? DEFAULT_ROUTINE_ITEMS : enabledRoutine).map((item) => {
            const isEnabled =
              fluency.routineConfig?.find((c) => c.id === item.id)?.enabled ?? true;
            const isDone = todayRoutineIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-[#FAF8F5] px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950"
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
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition ${
                      configuring
                        ? isEnabled
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800'
                        : isDone
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800'
                    }`}
                  >
                    {(configuring ? isEnabled : isDone) && (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                      {item.label}
                    </p>
                    <p className="truncate text-[10px] text-slate-500">{item.target}</p>
                  </div>
                </div>

                {!configuring && (
                  <Link
                    to={item.to}
                    className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300"
                  >
                    Open
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
