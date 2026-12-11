import { useState } from 'react';
import { CheckCircle2, GraduationCap, XCircle } from 'lucide-react';
import { GRAMMAR_TOPICS } from '../data/fluency/grammarData';
import { useFluency } from '../context/FluencyContext';

export default function GrammarAcademyPage() {
  const { fluency, recordGrammar } = useFluency();
  const [selectedId, setSelectedId] = useState(GRAMMAR_TOPICS[0].id);
  const [choice, setChoice] = useState('');
  const [checked, setChecked] = useState(false);

  const topic = GRAMMAR_TOPICS.find((t) => t.id === selectedId) || GRAMMAR_TOPICS[0];

  const handleSelect = (id) => {
    setSelectedId(id);
    setChoice('');
    setChecked(false);
  };

  const handleCheck = () => {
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
              Clear Hindi Rules &amp; Practice
            </h1>
          </div>
          <span className="rounded-2xl bg-white/15 px-3.5 py-2 text-xs font-extrabold">
            {fluency.grammar.completedIds.length}/{GRAMMAR_TOPICS.length} Mastered
          </span>
        </div>
      </section>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar">
        {GRAMMAR_TOPICS.map((t) => {
          const done = fluency.grammar.completedIds.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => handleSelect(t.id)}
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
              onClick={handleCheck}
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
    </div>
  );
}
