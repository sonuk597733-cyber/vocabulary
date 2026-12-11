import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Flame,
  HelpCircle,
  History,
  Play,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useVocab } from '../context/VocabContext';
import { useFluency } from '../context/FluencyContext';
import { useSpeech } from '../hooks/useSpeech';
import { soundService } from '../services/soundService';
import { QUIZ_MODES, generateQuizQuestions } from '../utils/vocabularyUtils';
import { generateNextVocabExercise } from '../utils/generators/vocabExerciseGenerator';

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

export default function PracticeQuizPage() {
  const {
    allWords,
    todayWords,
    learnedSet,
    favoriteSet,
    mistakeSet,
    progress,
    settings,
    recordQuizResult,
    recordMistakes,
    clearMistake,
  } = useVocab();
  const { getSkillState, recordUnlimitedSkillAttempt } = useFluency();
  const vocabSkill = getSkillState('vocabulary');
  const [unlimitedQ, setUnlimitedQ] = useState(null);
  const { supported, speak } = useSpeech({
    voiceURI: settings.voiceURI,
    rate: settings.speechRate,
  });

  const [selectedMode, setSelectedMode] = useState('A');
  const [poolType, setPoolType] = useState('all'); // 'all' | 'today' | 'learned' | 'favorites' | 'mistakes'
  const [questionCount, setQuestionCount] = useState(10);

  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [combo, setCombo] = useState(0);
  const [quizState, setQuizState] = useState('setup'); // 'setup' | 'active' | 'finished'

  const pool = useMemo(() => {
    if (poolType === 'today') return todayWords;
    if (poolType === 'learned') return allWords.filter((w) => learnedSet.has(w.id));
    if (poolType === 'favorites') return allWords.filter((w) => favoriteSet.has(w.id));
    if (poolType === 'mistakes') return allWords.filter((w) => mistakeSet.has(w.id));
    return allWords;
  }, [poolType, allWords, todayWords, learnedSet, favoriteSet, mistakeSet]);

  const startUnlimitedPractice = () => {
    const first = generateNextVocabExercise(pool, getSkillState('vocabulary'));
    if (!first) return;
    setUnlimitedQ(first);
    setSelectedOption(null);
    setCombo(0);
    setQuizState('unlimited');
  };

  if (quizState === 'unlimited' && unlimitedQ) {
    const isAnswered = selectedOption !== null;
    const isCorrect = selectedOption === unlimitedQ.answer;
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Unlimited Practice • {unlimitedQ.difficulty}
            </span>
            <p className="text-xs font-semibold text-slate-500">
              Attempt #{vocabSkill.totalAttempted + 1} • Practice continues — Keep learning!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setQuizState('setup')}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            Exit
          </button>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {unlimitedQ.questionText}
            </h2>
            {supported && (
              <button
                type="button"
                onClick={() => speak(unlimitedQ.wordObj.word, 'word')}
                aria-label="Listen"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="mt-4 space-y-2.5">
            {unlimitedQ.options.map((opt, idx) => (
              <button
                key={`${unlimitedQ.id}-${idx}`}
                type="button"
                disabled={isAnswered}
                onClick={() => {
                  setSelectedOption(opt);
                  const ok = opt === unlimitedQ.answer;
                  if (ok) {
                    soundService.playCorrect(settings.soundEffects !== false);
                    setCombo((c) => c + 1);
                  } else {
                    soundService.playIncorrect(settings.soundEffects !== false);
                    setCombo(0);
                    recordMistakes([unlimitedQ.wordObj.id]);
                  }
                  recordUnlimitedSkillAttempt('vocabulary', {
                    id: unlimitedQ.id,
                    questionText: unlimitedQ.questionText,
                    topic: unlimitedQ.topic,
                    difficulty: unlimitedQ.difficulty,
                    generatorType: unlimitedQ.generatorType,
                    isCorrect: ok,
                  });
                }}
                className={`flex min-h-[50px] w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm font-bold transition ${
                  isAnswered && opt === unlimitedQ.answer
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200'
                    : isAnswered && opt === selectedOption
                    ? 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-500/20 dark:text-rose-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                }`}
              >
                <span>{opt}</span>
              </button>
            ))}
          </div>

          {isAnswered && (
            <div className="animate-pop-in mt-4 space-y-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70">
              <p className={`text-sm font-extrabold ${isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                {isCorrect ? 'Excellent!' : `Correct answer: ${unlimitedQ.answer}`}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {unlimitedQ.explanationHindi}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedOption(null);
                  setUnlimitedQ(generateNextVocabExercise(pool, getSkillState('vocabulary')));
                }}
                className="btn-tactile rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white"
              >
                Next Question →
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const startQuiz = () => {
    const generated = generateQuizQuestions(pool, selectedMode, questionCount);
    if (generated.length === 0) return;
    setQuestions(generated);
    setCurrentIdx(0);
    setSelectedOption(null);
    setAnswers([]);
    setCombo(0);
    setQuizState('active');
  };

  const handleSelectOption = (option) => {
    if (selectedOption !== null) return;
    setSelectedOption(option);
    const currentQ = questions[currentIdx];
    const isCorrect = option === currentQ.correctValue;

    if (isCorrect) {
      setCombo((c) => c + 1);
      soundService.playCorrect(settings.soundEffects !== false);
      if (mistakeSet.has(currentQ.wordObj.id)) {
        clearMistake(currentQ.wordObj.id);
      }
    } else {
      setCombo(0);
      soundService.playIncorrect(settings.soundEffects !== false);
    }

    setAnswers((prev) => [
      ...prev,
      {
        questionId: currentQ.id,
        wordId: currentQ.wordObj.id,
        word: currentQ.wordObj.word,
        hindiMeaning: currentQ.wordObj.hindiMeaning,
        selected: option,
        correct: currentQ.correctValue,
        isCorrect,
      },
    ]);
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
    } else {
      const correctCount = answers.filter((a) => a.isCorrect).length;
      const wrongIds = answers.filter((a) => !a.isCorrect).map((a) => a.wordId);
      if (wrongIds.length > 0) {
        recordMistakes(wrongIds);
      }
      const total = questions.length;
      const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;
      const modeTitle =
        QUIZ_MODES.find((m) => m.id === selectedMode)?.title || selectedMode;
      recordQuizResult({
        mode: modeTitle,
        score: correctCount,
        total,
        accuracy,
      });
      setQuizState('finished');
    }
  };

  if (quizState === 'active' && questions[currentIdx]) {
    const q = questions[currentIdx];
    const isAnswered = selectedOption !== null;
    const isCorrect = selectedOption === q.correctValue;

    return (
      <div className="mx-auto max-w-2xl space-y-4 pb-24">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">
            Question {currentIdx + 1} of {questions.length}
          </span>
          <div className="flex items-center gap-2">
            {combo >= 2 && (
              <span className="animate-pop-in inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                <Flame className="h-3.5 w-3.5 text-orange-500" />
                {combo}x Combo
              </span>
            )}
            <span className="tabular-nums rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              Score: {answers.filter((a) => a.isCorrect).length}/{questions.length}
            </span>
          </div>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-all duration-300"
            style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
          />
        </div>

        <div
          key={q.id}
          className="animate-pop-in card-elevated rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
        >
          <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            {q.promptLabel}
          </p>
          <div className="mt-3 flex items-start justify-between gap-3">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              {q.promptMain}
            </h2>
            {supported && (selectedMode === 'A' || selectedMode === 'C') && (
              <button
                type="button"
                onClick={() => speak(q.wordObj.word, 'word')}
                aria-label="Listen to word pronunciation"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            )}
          </div>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{q.promptSub}</p>

          <div className="mt-6 space-y-3">
            {q.options.map((opt, idx) => {
              let optionStyle =
                'border-slate-200 border-b-4 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/40 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100';

              if (isAnswered) {
                if (opt === q.correctValue) {
                  optionStyle =
                    'border-emerald-500 border-b-4 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200';
                } else if (opt === selectedOption) {
                  optionStyle =
                    'animate-shake border-rose-500 border-b-4 bg-rose-50 text-rose-900 dark:bg-rose-500/20 dark:text-rose-200';
                } else {
                  optionStyle =
                    'border-slate-200 bg-slate-50 text-slate-400 opacity-65 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500';
                }
              }

              return (
                <button
                  key={`${q.id}-${idx}`}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(opt)}
                  className={`btn-tactile flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-bold transition sm:text-base ${optionStyle}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-extrabold text-slate-600 dark:bg-slate-700 dark:text-slate-200">
                      {OPTION_KEYS[idx]}
                    </span>
                    <span>{opt}</span>
                  </span>
                  {isAnswered && opt === q.correctValue && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  )}
                  {isAnswered &&
                    opt === selectedOption &&
                    opt !== q.correctValue && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                    )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sticky Bottom Feedback Drawer (Never pushed off-screen or hidden behind bottom nav) */}
        {isAnswered && (
          <div className="animate-pop-in sticky bottom-20 z-30 flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95 sm:flex-row sm:items-center lg:bottom-4">
            <div className="text-sm">
              <p
                className={`font-extrabold ${
                  isCorrect
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {isCorrect ? 'Correct! +2 XP' : 'Incorrect — Saved for Revision'}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                {q.wordObj.word} — {q.wordObj.hindiMeaning}
              </p>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="btn-tactile min-h-[46px] shrink-0 rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 px-6 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-500"
            >
              {currentIdx + 1 < questions.length ? 'Next Question' : 'Finish Quiz'}
            </button>
          </div>
        )}
      </div>
    );
  }

  if (quizState === 'finished') {
    const score = answers.filter((a) => a.isCorrect).length;
    const total = questions.length;
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="animate-pop-in card-elevated rounded-3xl border border-slate-200 bg-white p-7 text-center dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <Award className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
            Quiz Complete!
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            You scored <span className="font-extrabold text-slate-900 dark:text-white">{score}</span>{' '}
            out of {total} ({accuracy}% accuracy) • +{20 + score * 2} XP
          </p>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={startQuiz}
              className="btn-tactile inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-500"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Retry Quiz</span>
            </button>
            <button
              type="button"
              onClick={() => setQuizState('setup')}
              className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Change Quiz Mode
            </button>
          </div>
        </div>

        <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Answer Review
          </h2>
          <div className="mt-4 space-y-2.5">
            {answers.map((ans, idx) => (
              <div
                key={`${ans.questionId}-${idx}`}
                className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    {ans.word}
                  </span>
                  <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                    ({ans.hindiMeaning})
                  </span>
                  {!ans.isCorrect && (
                    <p className="mt-0.5 text-xs text-rose-600 dark:text-rose-400">
                      Your answer: {ans.selected} • Correct: {ans.correct}
                    </p>
                  )}
                </div>
                {ans.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                ) : (
                  <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Practice
        </h1>
        <span className="tabular-nums rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          {progress.quizHistory.length} Completed
        </span>
      </div>

      {/* Compact 6-Card Game Hub */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {QUIZ_MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => setSelectedMode(mode.id)}
            className={`btn-tactile card-hover-lift rounded-2xl border p-4 text-left transition ${
              selectedMode === mode.id
                ? 'border-emerald-500 bg-emerald-50/70 shadow-xs dark:border-emerald-500 dark:bg-emerald-500/10'
                : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-xl text-xs font-extrabold text-white ${
                  selectedMode === mode.id ? 'bg-emerald-600' : 'bg-[#0B1324] dark:bg-slate-700'
                }`}
              >
                {mode.id}
              </span>
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                +20 XP
              </span>
            </div>
            <h2 className="mt-3 text-sm font-extrabold text-slate-900 dark:text-white sm:text-base">
              {mode.title}
            </h2>
          </button>
        ))}

        {/* 6th Card: Revision of Mistakes */}
        <Link
          to="/revision"
          className="btn-tactile card-hover-lift flex flex-col justify-between rounded-2xl border border-amber-200 bg-amber-50/50 p-4 text-left dark:border-amber-500/30 dark:bg-amber-500/10"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 text-slate-950">
              <RotateCcw className="h-4 w-4" />
            </span>
            <span className="tabular-nums rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-slate-900 dark:text-amber-300">
              {progress.mistakeIds?.length || 0}
            </span>
          </div>
          <h2 className="mt-3 text-sm font-extrabold text-slate-900 dark:text-white sm:text-base">
            Revise Mistakes
          </h2>
        </Link>
      </div>

      <div className="card-elevated flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400">
              Word Pool
            </label>
            <select
              value={poolType}
              onChange={(e) => setPoolType(e.target.value)}
              className="mt-1 min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="all">All Words ({allWords.length})</option>
              <option value="today">Today&apos;s Set ({todayWords.length})</option>
              <option value="learned">
                Learned ({allWords.filter((w) => learnedSet.has(w.id)).length})
              </option>
              <option value="favorites">
                Favorites ({allWords.filter((w) => favoriteSet.has(w.id)).length})
              </option>
              <option value="mistakes">
                Quiz Mistakes ({allWords.filter((w) => mistakeSet.has(w.id)).length})
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400">
              Questions
            </label>
            <select
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="mt-1 min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value={5}>5 Questions</option>
              <option value={10}>10 Questions</option>
              <option value={20}>20 Questions</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {pool.length < 4 && (
            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
              Need at least 4 words in this pool.
            </span>
          )}
          <button
            type="button"
            disabled={pool.length < 4}
            onClick={startQuiz}
            className="btn-tactile inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Start Quiz</span>
          </button>

          <button
            type="button"
            disabled={pool.length < 4}
            onClick={startUnlimitedPractice}
            className="btn-tactile inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-slate-900 bg-[#0B1324] px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto dark:border-emerald-700 dark:bg-emerald-500 dark:text-slate-950"
          >
            <span>Continuous Unlimited Mode</span>
          </button>
        </div>
      </div>

      <section className="card-elevated rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-emerald-600" />
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Recent Quiz History
          </h2>
        </div>

        {progress.quizHistory.length === 0 ? (
          <div className="mt-4 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <HelpCircle className="h-4 w-4" />
            <span>No quizzes completed yet. Start your first quiz above!</span>
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {progress.quizHistory.slice(0, 8).map((q) => (
              <div
                key={q.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {q.mode}
                  </span>
                  <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                    {q.date}
                  </span>
                </div>
                <div className="tabular-nums flex items-center gap-3 text-xs font-bold">
                  <span className="text-slate-700 dark:text-slate-200">
                    {q.score}/{q.total}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                    {q.accuracy}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
