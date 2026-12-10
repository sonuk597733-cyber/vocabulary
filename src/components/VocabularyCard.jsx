import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Heart,
  Square,
  Volume2,
} from 'lucide-react';
import { useVocab } from '../context/VocabContext';
import { useSpeech } from '../hooks/useSpeech';

const LEVEL_COLORS = {
  A2: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  B1: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  B2: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
};

export default function VocabularyCard({
  item,
  onNext,
  onPrev,
  hasNext = false,
  hasPrev = false,
  indexLabel,
  compact = false,
}) {
  const { learnedSet, favoriteSet, toggleLearned, toggleFavorite, settings } =
    useVocab();
  const { supported, isSpeaking, speakingTarget, audioError, speak, stop, clearAudioError } =
    useSpeech({
      voiceURI: settings.voiceURI,
      rate: settings.speechRate,
    });

  const [showHindi, setShowHindi] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setShowHindi(false);
    clearAudioError();
  }, [item?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!item) return null;

  const isLearned = learnedSet.has(item.id);
  const isFavorite = favoriteSet.has(item.id);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${item.word} (${item.ipa}) - ${item.hindiMeaning}\nExample: ${item.englishExample}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <article className="card-elevated flex h-full flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
      <div>
        {/* Top Meta Row — fixed single-line alignment */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                LEVEL_COLORS[item.level] || LEVEL_COLORS.B1
              }`}
            >
              {item.level}
            </span>
            <span className="truncate rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {item.category}
            </span>
            <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold italic text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
              {item.partOfSpeech}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {indexLabel && (
              <span className="tabular-nums mr-1 text-xs font-bold text-slate-400">
                {indexLabel}
              </span>
            )}
            <button
              type="button"
              onClick={handleCopy}
              title="Copy word"
              aria-label="Copy word"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(item.id)}
              title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              className={`btn-tactile flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                isFavorite
                  ? 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400'
                  : 'border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Main Word & Pronunciation */}
        <div className="mt-4">
          <div className="flex flex-wrap items-baseline gap-3">
            <h2
              className={`font-extrabold tracking-tight text-slate-900 dark:text-white ${
                compact ? 'text-2xl' : 'text-3xl sm:text-4xl'
              }`}
            >
              {item.word}
            </h2>
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              {item.ipa}
            </span>
          </div>
          <p className="mt-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            Pronunciation: {item.pronunciation}
          </p>

          {/* Consolidated Audio Control */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!supported}
              onClick={() => speak(item.word, 'word')}
              className={`btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                isSpeaking && speakingTarget === 'word'
                  ? 'bg-emerald-600 ring-2 ring-emerald-400'
                  : 'bg-[#0B1324] hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white'
              }`}
            >
              {isSpeaking && speakingTarget === 'word' ? (
                <span className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
                  <span className="wave-bar h-3 w-0.5 rounded-full bg-current" />
                  <span className="wave-bar h-3.5 w-0.5 rounded-full bg-current" />
                  <span className="wave-bar h-2.5 w-0.5 rounded-full bg-current" />
                </span>
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
              <span>
                {isSpeaking && speakingTarget === 'word'
                  ? 'Playing...'
                  : 'Play Audio'}
              </span>
            </button>

            {isSpeaking && (
              <button
                type="button"
                onClick={stop}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Stop</span>
              </button>
            )}
          </div>

          {(!supported || audioError) && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                {audioError ||
                  'Browser speech synthesis is unavailable on this device/browser.'}
              </span>
            </div>
          )}
        </div>

        {/* English Example Sentence */}
        <div className="mt-5 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Example Sentence
            </span>
            <button
              type="button"
              disabled={!supported}
              onClick={() => speak(item.englishExample, 'example')}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-700 transition hover:bg-slate-200/70 disabled:opacity-50 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Volume2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>
                {isSpeaking && speakingTarget === 'example'
                  ? 'Speaking...'
                  : 'Listen'}
              </span>
            </button>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200 sm:text-base">
            {item.englishExample}
          </p>
        </div>

        {/* Hindi Reveal Section */}
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShowHindi((prev) => !prev)}
            className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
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
            <div className="animate-pop-in mt-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-500/20 dark:bg-amber-500/10">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Hindi Meaning
                </span>
                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  {item.hindiMeaning}
                </p>
              </div>
              <div className="mt-3 border-t border-amber-200/70 pt-3 dark:border-amber-500/20">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Hindi Translation
                </span>
                <p className="mt-1 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  {item.hindiExample}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => toggleLearned(item.id)}
          className={`btn-tactile inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border-b-4 px-5 py-2.5 text-sm font-extrabold text-white transition ${
            isLearned
              ? 'border-emerald-800 bg-emerald-600 hover:bg-emerald-500'
              : 'border-emerald-700 bg-emerald-500 hover:bg-emerald-600'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{isLearned ? 'Learned ✓' : 'Mark as Learned'}</span>
        </button>

        {(onPrev || onNext) && (
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <button
              type="button"
              onClick={onPrev}
              disabled={!hasPrev}
              className="btn-tactile inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!hasNext}
              className="btn-tactile inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-[#0B1324] px-3.5 py-2 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800"
            >
              <span>Next Word</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
