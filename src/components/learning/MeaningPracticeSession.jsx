import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  Eye,
  EyeOff,
  Heart,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { useVocab } from '../../context/VocabContext';
import { useSpeech } from '../../hooks/useSpeech';
import { soundService } from '../../services/soundService';
import { maskWordInSentence } from '../../utils/vocabularyUtils';
import {
  MEANING_EXERCISE_TITLES,
  buildDeterministicOptions,
  clampSessionIndex,
  getMeaningExerciseType,
  getNextSessionState,
  getPrevSessionState,
} from '../../utils/sessionEngine';
import SetuMascot from './SetuMascot';
import SpeechBubble from './SpeechBubble';

export default function MeaningPracticeSession({
  dayNum,
  cursorKey,
  words,
  onExit,
  onDayComplete,
}) {
  const effectiveCursorKey = cursorKey ?? dayNum;
  const {
    allWords,
    learnedSet,
    favoriteSet,
    progress,
    settings,
    toggleLearned,
    toggleFavorite,
    setDayCursor,
  } = useVocab();

  const { supported, isSpeaking, speak, stop } = useSpeech({
    voiceURI: settings.voiceURI,
    rate: settings.speechRate,
  });

  const totalCount = words.length;
  const [currentIndex, setCurrentIndex] = useState(() =>
    clampSessionIndex(progress.dayCursor?.[effectiveCursorKey] ?? 0, totalCount)
  );
  const [showHindi, setShowHindi] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [checked, setChecked] = useState(false);

  // Sync if dayNum or lesson changes
  useEffect(() => {
    setCurrentIndex(
      clampSessionIndex(progress.dayCursor?.[effectiveCursorKey] ?? 0, totalCount)
    );
  }, [effectiveCursorKey, totalCount]); // eslint-disable-line react-hooks/exhaustive-deps

  const safeIndex = clampSessionIndex(currentIndex, totalCount);
  const activeWord = words[safeIndex] || null;
  const exerciseType = getMeaningExerciseType(safeIndex);

  useEffect(() => {
    setShowHindi(false);
    setSelectedOption(null);
    setChecked(false);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    stop();
  }, [activeWord?.id, stop]);

  useEffect(() => {
    if (totalCount > 0) {
      setDayCursor(effectiveCursorKey, safeIndex);
    }
  }, [effectiveCursorKey, safeIndex, totalCount, setDayCursor]);

  const options = useMemo(() => {
    if (!activeWord) return [];
    const pool = words.length >= 4 ? words : allWords;
    if (exerciseType === 'meaning' || exerciseType === 'match') {
      return buildDeterministicOptions(activeWord, pool, 'hindiMeaning');
    }
    if (exerciseType === 'listen' || exerciseType === 'complete') {
      return buildDeterministicOptions(activeWord, pool, 'word');
    }
    return [];
  }, [activeWord, exerciseType, words, allWords]);

  if (!activeWord) return null;

  const isLearned = learnedSet.has(activeWord.id);
  const isFavorite = favoriteSet.has(activeWord.id);
  const isChoiceExercise =
    exerciseType === 'meaning' ||
    exerciseType === 'match' ||
    exerciseType === 'listen' ||
    exerciseType === 'complete';

  const correctValue =
    exerciseType === 'meaning' || exerciseType === 'match'
      ? activeWord.hindiMeaning
      : activeWord.word;

  const isAnswerCorrect = checked && selectedOption === correctValue;
  const sessionPct =
    totalCount > 0 ? Math.round(((safeIndex + 1) / totalCount) * 100) : 0;

  const handlePrimaryAction = () => {
    if (isChoiceExercise && !checked) {
      if (!selectedOption) return;
      setChecked(true);
      if (selectedOption === correctValue) {
        soundService.playCorrect(settings.soundEffects !== false);
        if (!isLearned) toggleLearned(activeWord.id);
      } else {
        soundService.playIncorrect(settings.soundEffects !== false);
      }
      return;
    }

    // Discover / Reveal mode marks word as learned on Continue
    if (!isChoiceExercise && !isLearned) {
      toggleLearned(activeWord.id);
    }

    const { nextIndex, isCompleted } = getNextSessionState(safeIndex, totalCount);
    if (isCompleted) {
      onDayComplete?.();
    } else {
      setCurrentIndex(nextIndex);
    }
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => getPrevSessionState(prev));
  };

  const mascotMood = checked
    ? isAnswerCorrect
      ? 'celebrate'
      : 'encouraging'
    : 'happy';

  return (
    <div className="mx-auto flex min-h-[calc(100vh-9.5rem)] max-w-xl flex-col justify-between gap-4 pb-2">
      {/* Curved Vibrant Green Header + Overlapping Prompt Card */}
      <div>
        <div className="rounded-3xl rounded-b-[30px] bg-gradient-to-b from-[#22C55E] to-[#16A34A] px-4 pb-12 pt-4 text-white shadow-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              aria-label="Exit meaning practice"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-white transition-all duration-300"
                style={{ width: `${sessionPct}%` }}
              />
            </div>

            <span className="tabular-nums shrink-0 text-xs font-extrabold text-white">
              {safeIndex + 1}/{totalCount}
            </span>
          </div>

          <h1 className="mt-4 text-lg font-extrabold tracking-tight text-white sm:text-xl">
            {MEANING_EXERCISE_TITLES[exerciseType]}
          </h1>
        </div>

        {/* Overlapping White Prompt Card */}
        <div
          key={activeWord.id}
          className="animate-pop-in relative z-10 mx-2 -mt-8 space-y-4 sm:mx-3"
        >
          <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-lg shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
            <div className="flex items-center gap-3">
              <SetuMascot
                mood={mascotMood}
                className="h-16 w-16 shrink-0 sm:h-20 sm:w-20"
              />

              <div className="min-w-0 flex-1">
                {exerciseType === 'listen' ? (
                  <div>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                      Tap the speaker to hear the word.
                    </p>
                    <p className="mt-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      Meaning: {activeWord.hindiMeaning}
                    </p>
                  </div>
                ) : exerciseType === 'complete' ? (
                  <div>
                    <p className="text-base font-bold leading-snug text-slate-900 dark:text-white sm:text-lg">
                      {maskWordInSentence(activeWord.englishExample, activeWord.word)}
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                      {activeWord.hindiExample}
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                        {activeWord.word}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">
                        {activeWord.ipa}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {activeWord.partOfSpeech} • {activeWord.pronunciation}
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={!supported}
                onClick={() =>
                  speak(
                    exerciseType === 'complete'
                      ? activeWord.englishExample
                      : activeWord.word,
                    'word'
                  )
                }
                aria-label="Listen to pronunciation"
                className={`btn-tactile flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-b-2 transition disabled:opacity-40 ${
                  isSpeaking
                    ? 'border-emerald-700 bg-emerald-500 text-white'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                }`}
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Discover / Reveal Mode */}
          {!isChoiceExercise && (
            <div className="space-y-3.5">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200 sm:text-base">
                    &ldquo;{activeWord.englishExample}&rdquo;
                  </p>
                  <button
                    type="button"
                    disabled={!supported}
                    onClick={() => speak(activeWord.englishExample, 'example')}
                    aria-label="Listen to example sentence"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowHindi((prev) => !prev)}
                  className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
                >
                  {showHindi ? (
                    <>
                      <EyeOff className="h-4 w-4" />
                      <span>Hide Hindi</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4" />
                      <span>Show Hindi</span>
                    </>
                  )}
                </button>

                {showHindi && (
                  <div className="animate-pop-in mt-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-500/20 dark:bg-amber-500/10">
                    <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {activeWord.hindiMeaning}
                    </p>
                    <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {activeWord.hindiExample}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Multiple Choice Mode */}
          {isChoiceExercise && (
            <div className="space-y-2.5">
              {options.map((opt, idx) => {
                const isSelected = selectedOption === opt;
                let btnStyle =
                  'border-slate-200 border-b-4 bg-white text-slate-800 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

                if (checked) {
                  if (opt === correctValue) {
                    btnStyle =
                      'border-emerald-500 border-b-4 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200';
                  } else if (isSelected) {
                    btnStyle =
                      'animate-shake border-rose-500 border-b-4 bg-rose-50 text-rose-900 dark:bg-rose-500/20 dark:text-rose-200';
                  } else {
                    btnStyle =
                      'border-slate-200 bg-slate-50 text-slate-400 opacity-60 dark:border-slate-800 dark:bg-slate-900';
                  }
                } else if (isSelected) {
                  btnStyle =
                    'border-emerald-500 border-b-4 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200';
                }

                return (
                  <button
                    key={`${activeWord.id}-opt-${idx}`}
                    type="button"
                    disabled={checked}
                    onClick={() => setSelectedOption(opt)}
                    className={`btn-tactile flex min-h-[52px] w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm font-bold transition sm:text-base ${btnStyle}`}
                  >
                    <span>{opt}</span>
                    {checked && opt === correctValue && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                    {checked && isSelected && opt !== correctValue && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                    )}
                  </button>
                );
              })}

              {checked && (
                <div
                  className={`animate-pop-in rounded-2xl p-3.5 text-xs font-semibold ${
                    isAnswerCorrect
                      ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200'
                      : 'bg-rose-50 text-rose-900 dark:bg-rose-500/15 dark:text-rose-200'
                  }`}
                >
                  <span className="font-extrabold">
                    {isAnswerCorrect ? 'Correct! ' : 'Correct answer: '}
                  </span>
                  {activeWord.word} — {activeWord.hindiMeaning}. &ldquo;
                  {activeWord.englishExample}&rdquo;
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="flex items-center gap-2.5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
        <button
          type="button"
          disabled={safeIndex === 0}
          onClick={handlePrevious}
          aria-label="Previous word"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 disabled:opacity-35 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => toggleFavorite(activeWord.id)}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition ${
            isFavorite
              ? 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400'
              : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
          }`}
        >
          <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        <button
          type="button"
          disabled={isChoiceExercise && !checked && !selectedOption}
          onClick={handlePrimaryAction}
          className="btn-tactile min-h-[48px] flex-1 rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-5 py-3 text-sm font-extrabold uppercase tracking-wider text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:border-slate-700 dark:disabled:bg-slate-800"
        >
          {isChoiceExercise && !checked
            ? 'Check'
            : safeIndex < totalCount - 1
            ? 'Continue'
            : 'Finish Day'}
        </button>
      </div>
    </div>
  );
}
