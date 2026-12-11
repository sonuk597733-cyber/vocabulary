import { useState } from 'react';
import { CheckCircle2, GraduationCap, Infinity as InfinityIcon, Sparkles, XCircle } from 'lucide-react';
import { GRAMMAR_TOPICS } from '../data/fluency/grammarData';
import { useFluency } from '../context/FluencyContext';
import { generateNextGrammarQuestion } from '../utils/generators/grammarGenerator';
import { DIFFICULTY_TIERS, getWeakestTopic } from '../utils/unlimitedEngine';

export default function GrammarAcademyPage() {
  const {
    fluency,
    recordGrammar,
    getSkillState,
    recordUnlimitedSkillAttempt,
    toggleSkillRevisionMode,
    setSkillDifficulty,
  } = useFluency();

  const skillState = getSkillState('grammar');
  const weakestTopic = getWeakestTopic(skillState);

  const [mode, setMode] = useState('unlimited'); // 'unlimited' | 'topics'
  const [currentQ, setCurrentQ] = useState(() => generateNextGrammarQuestion(skillState));
  const [selectedId, setSelectedId] = useState(GRAMMAR_TOPICS[0].id);
  const [choice, setChoice] = useState('');
  const [checked, setChecked] = useState(false);

  const topic = GRAMMAR_TOPICS.find((t) => t.id === selectedId) || GRAMMAR_TOPICS[0];

  const handleSelectTopic = (id) => {
    setSelectedId(id);
    setChoice('');
    setChecked(false);
  };

  const handleCheckUnlimited = () => {
    if (!choice || !currentQ) return;
    setChecked(true);
    const isCorrect = choice === currentQ.answer;
    recordUnlimitedSkillAttempt('grammar', {
      id: currentQ.id,
      questionText: currentQ.questionText,
      topic: currentQ.topic,
      difficulty: currentQ.difficulty,
      generatorType: currentQ.generatorType,
      isCorrect,
    });
    recordGrammar(currentQ.topic, isCorrect ? 100 : 50);
  };

  const handleNextUnlimited = () => {
    setChoice('');
    setChecked(false);
    setCurrentQ(generateNextGrammarQuestion(getSkillState('grammar')));
  };

  const handleCheckTopic = () => {
    if (!choice) return;
    setChecked(true);
    const isCorrect = choice === topic.quiz.answer;
    recordGrammar(topic.id, isCorrect ? 100 : 50);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      <section className="animate-rise-in rounded-3xl border-b-4 border-emerald-800 bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white shadow-lg sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
              <GraduationCap className="h-3.5 w-3.5" />
              Grammar Academy
            </span>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Continuous Adaptive Grammar
            </h1>
            <p className="mt-0.5 text-xs font-semibold text-emerald-100">
              Practice continues — Keep learning! • Level: {skillState.difficulty} • Attempts: {skillState.totalAttempted}
            </p>
          </div>
          <span className="rounded-2xl bg-white/15 px-3.5 py-2 text-xs font-extrabold">
            {fluency.grammar.completedIds.length} Topics Practiced
          </span>
        </div>
      </section>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => {
            setMode('unlimited');
            setChoice('');
            setChecked(false);
          }}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
            mode === 'unlimited'
              ? 'bg-[#0B1324] text-white dark:bg-emerald-500 dark:text-slate-950'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <InfinityIcon className="h-4 w-4" />
          <span>Continuous Practice</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('topics');
            setChoice('');
            setChecked(false);
          }}
          className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
            mode === 'topics'
              ? 'bg-[#0B1324] text-white dark:bg-emerald-500 dark:text-slate-950'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          Rules &amp; Topics ({GRAMMAR_TOPICS.length})
        </button>
      </div>

      {mode === 'unlimited' && currentQ && (
        <section className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                {currentQ.topic} • {currentQ.difficulty}
              </span>
              <span className="tabular-nums text-xs font-bold text-slate-500">
                Attempt #{skillState.totalAttempted + 1}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={skillState.difficulty}
                onChange={(e) => setSkillDifficulty('grammar', e.target.value)}
                aria-label="Grammar difficulty"
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {DIFFICULTY_TIERS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => toggleSkillRevisionMode('grammar')}
                className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold ${
                  skillState.allowRevisionRepeat
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {skillState.allowRevisionRepeat ? 'Revision: ON' : 'No-Repeat: ON'}
              </button>
            </div>
          </div>

          {weakestTopic && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              Adaptive focus on weak topic: <strong>{weakestTopic}</strong>
            </p>
          )}

          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {currentQ.questionText}
          </h2>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {currentQ.options.map((opt) => (
              <button
                key={opt}
                type="button"
                disabled={checked}
                onClick={() => setChoice(opt)}
                className={`rounded-2xl border px-4 py-3 text-left text-xs font-bold transition sm:text-sm ${
                  checked && opt === currentQ.answer
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200'
                    : choice === opt
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          {!checked ? (
            <button
              type="button"
              disabled={!choice}
              onClick={handleCheckUnlimited}
              className="btn-tactile rounded-2xl border-b-4 border-[#15803D] bg-[#22C55E] px-5 py-2.5 text-xs font-extrabold text-white disabled:opacity-40"
            >
              Check Answer
            </button>
          ) : (
            <div className="animate-pop-in space-y-2.5 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70">
              <p
                className={`flex items-center gap-1.5 text-sm font-extrabold ${
                  choice === currentQ.answer ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {choice === currentQ.answer ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                <span>
                  {choice === currentQ.answer
                    ? 'Excellent! Correct Answer.'
                    : `Good try! Correct: ${currentQ.answer}`}
                </span>
              </p>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {currentQ.explanationHindi}
              </p>
              <button
                type="button"
                onClick={handleNextUnlimited}
                className="btn-tactile rounded-xl bg-[#0B1324] px-4 py-2 text-xs font-extrabold text-white dark:bg-emerald-500 dark:text-slate-950"
              >
                Next Question →
              </button>
            </div>
          )}
        </section>
      )}

      {mode === 'topics' && (
        <>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar">
            {GRAMMAR_TOPICS.map((t) => {
              const done = fluency.grammar.completedIds.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectTopic(t.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                    t.id === topic.id
                      ? 'bg-[#0B1324] text-white dark:bg-emerald-500 dark:text-slate-950'
                      : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <span>{t.title.split('(')[0].trim()}</span>
                  {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                </button>
              );
            })}
          </div>

          <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {topic.title}
            </h2>
            <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              {topic.hindi}
            </p>

            <div className="mt-4 space-y-2 rounded-2xl bg-emerald-50/70 p-4 dark:bg-emerald-500/10">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Examples
              </p>
              {topic.examples.map((ex) => (
                <p key={ex} className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {ex}
                </p>
              ))}
            </div>

            <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5 text-xs font-bold text-rose-900 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-200">
              Common Mistake: {topic.mistake}
            </div>

            <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                Quick Quiz: {topic.quiz.q}
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {topic.quiz.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={checked}
                    onClick={() => setChoice(opt)}
                    className={`rounded-2xl border px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                      choice === opt
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200'
                        : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {!checked ? (
                <button
                  type="button"
                  disabled={!choice}
                  onClick={handleCheckTopic}
                  className="btn-tactile mt-4 rounded-2xl border-b-4 border-[#15803D] bg-[#22C55E] px-5 py-2.5 text-xs font-extrabold text-white disabled:opacity-40"
                >
                  Check Answer
                </button>
              ) : (
                <p
                  className={`mt-3 flex items-center gap-1.5 text-xs font-extrabold ${
                    choice === topic.quiz.answer ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {choice === topic.quiz.answer ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  <span>
                    {choice === topic.quiz.answer
                      ? 'Correct!'
                      : `Correct answer: ${topic.quiz.answer}`}
                  </span>
                </p>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
