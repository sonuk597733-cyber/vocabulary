import { useState } from 'react';
import { BookOpen, CheckCircle2, GraduationCap, Sparkles } from 'lucide-react';
import { GRAMMAR_TOPICS } from '../data/fluency/grammarData';
import { useFluency } from '../context/FluencyContext';
import { generateNextGrammarQuestion } from '../utils/generators/grammarGenerator';
import { DIFFICULTY_TIERS, getWeakestTopic } from '../utils/unlimitedEngine';
import FluencyShell from '../components/fluency/FluencyShell';
import {
  FeedbackBanner,
  PracticeOptionButton,
  SegmentedTabs,
  StudioCard,
} from '../components/fluency/StudioPrimitives';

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

  const [mode, setMode] = useState('unlimited');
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
    <FluencyShell
      title="Grammar Practice"
      subtitle="Clear sentence rules & drills"
      icon={GraduationCap}
      statLabel={`${fluency.grammar.completedIds.length} practiced`}
    >
      <SegmentedTabs
        activeId={mode}
        onChange={(id) => {
          setMode(id);
          setChoice('');
          setChecked(false);
        }}
        tabs={[
          { id: 'unlimited', label: 'Adaptive Practice', icon: Sparkles },
          { id: 'topics', label: `Rules (${GRAMMAR_TOPICS.length})`, icon: BookOpen },
        ]}
      />

      {mode === 'unlimited' && currentQ && (
        <StudioCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                {currentQ.topic} • {currentQ.difficulty}
              </span>
              <span className="tabular-nums text-xs font-bold text-slate-500">
                Attempted: {skillState.totalAttempted}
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
                title="When OFF, avoids repeating previously attempted questions"
                className="rounded-xl bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
              >
                {skillState.allowRevisionRepeat ? 'Repeat questions: ON' : 'Repeat questions: OFF'}
              </button>
            </div>
          </div>

          {weakestTopic && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              Focus area: <strong>{weakestTopic}</strong>
            </p>
          )}

          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {currentQ.questionText}
          </h2>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {currentQ.options.map((opt) => (
              <PracticeOptionButton
                key={opt}
                label={opt}
                disabled={checked}
                selected={choice === opt}
                status={
                  checked
                    ? opt === currentQ.answer
                      ? 'correct'
                      : choice === opt
                      ? 'wrong'
                      : 'default'
                    : 'default'
                }
                onClick={() => setChoice(opt)}
              />
            ))}
          </div>

          {!checked ? (
            <button
              type="button"
              disabled={!choice}
              onClick={handleCheckUnlimited}
              className="btn-tactile rounded-2xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-emerald-500 disabled:opacity-40"
            >
              Check Answer
            </button>
          ) : (
            <FeedbackBanner
              isCorrect={choice === currentQ.answer}
              title={
                choice === currentQ.answer
                  ? 'Correct!'
                  : `Correct: ${currentQ.answer}`
              }
              hindiNote={currentQ.explanationHindi}
              actionLabel="Next Question →"
              onAction={handleNextUnlimited}
            />
          )}
        </StudioCard>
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
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <span>{t.title.split('(')[0].trim()}</span>
                  {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                </button>
              );
            })}
          </div>

          <StudioCard className="space-y-4">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {topic.title}
              </h2>
              <p className="mt-1.5 text-sm font-medium text-slate-600 dark:text-slate-300">
                {topic.hindi}
              </p>
            </div>

            <div className="space-y-2 rounded-2xl border border-emerald-200/70 bg-emerald-50/60 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Examples
              </p>
              {topic.examples.map((ex) => (
                <p key={ex} className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {ex}
                </p>
              ))}
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs font-bold text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
              Common Mistake: {topic.mistake}
            </div>

            <div className="space-y-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                Quick Check: {topic.quiz.q}
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {topic.quiz.options.map((opt) => (
                  <PracticeOptionButton
                    key={opt}
                    label={opt}
                    disabled={checked}
                    selected={choice === opt}
                    status={
                      checked
                        ? opt === topic.quiz.answer
                          ? 'correct'
                          : choice === opt
                          ? 'wrong'
                          : 'default'
                        : 'default'
                    }
                    onClick={() => setChoice(opt)}
                  />
                ))}
              </div>

              {!checked ? (
                <button
                  type="button"
                  disabled={!choice}
                  onClick={handleCheckTopic}
                  className="btn-tactile rounded-2xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-emerald-500 disabled:opacity-40"
                >
                  Check Answer
                </button>
              ) : (
                <FeedbackBanner
                  isCorrect={choice === topic.quiz.answer}
                  title={
                    choice === topic.quiz.answer
                      ? 'Correct!'
                      : `Correct answer: ${topic.quiz.answer}`
                  }
                />
              )}
            </div>
          </StudioCard>
        </>
      )}
    </FluencyShell>
  );
}
