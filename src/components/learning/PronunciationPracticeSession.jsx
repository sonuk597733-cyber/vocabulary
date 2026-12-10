import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  Mic,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { useVocab } from '../../context/VocabContext';
import { useSpeech } from '../../hooks/useSpeech';
import { computeSpeechMatchScore } from '../../utils/speechMatch';
import {
  clampSessionIndex,
  getNextSessionState,
  getPrevSessionState,
} from '../../utils/sessionEngine';

export default function PronunciationPracticeSession({
  dayNum,
  words,
  onExit,
  onDayComplete,
}) {
  const {
    progress,
    settings,
    completePronunciationWord,
    setPronunciationCursor,
  } = useVocab();

  const { supported: ttsSupported, isSpeaking, speak, stop } = useSpeech({
    voiceURI: settings.voiceURI,
    rate: settings.speechRate,
  });

  const totalCount = words.length;
  const [currentIndex, setCurrentIndex] = useState(() =>
    clampSessionIndex(progress.pronunciationCursor?.[dayNum] ?? 0, totalCount)
  );
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [matchResult, setMatchResult] = useState(null);
  const [displayScore, setDisplayScore] = useState(0);
  const [micError, setMicError] = useState('');

  const SpeechRecognition =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);
  const recognitionSupported = Boolean(SpeechRecognition);

  useEffect(() => {
    setCurrentIndex(
      clampSessionIndex(progress.pronunciationCursor?.[dayNum] ?? 0, totalCount)
    );
  }, [dayNum, totalCount]); // eslint-disable-line react-hooks/exhaustive-deps

  const safeIndex = clampSessionIndex(currentIndex, totalCount);
  const activeWord = words[safeIndex] || null;

  useEffect(() => {
    setIsRecording(false);
    setTranscript('');
    setMatchResult(null);
    setDisplayScore(0);
    setMicError('');
    stop();
  }, [activeWord?.id, stop]);

  useEffect(() => {
    if (totalCount > 0) {
      setPronunciationCursor(dayNum, safeIndex);
    }
  }, [dayNum, safeIndex, totalCount, setPronunciationCursor]);

  // Smooth count-up animation when matchResult changes
  useEffect(() => {
    if (!matchResult) {
      setDisplayScore(0);
      return undefined;
    }
    let frame = 0;
    const target = matchResult.score;
    const step = () => {
      frame += 1;
      const next = Math.min(target, Math.round((frame / 14) * target));
      setDisplayScore(next);
      if (frame < 14) {
        requestAnimationFrame(step);
      }
    };
    const id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [matchResult]);

  if (!activeWord) return null;

  const sessionPct =
    totalCount > 0 ? Math.round(((safeIndex + 1) / totalCount) * 100) : 0;

  const handleStartMic = () => {
    if (!SpeechRecognition) {
      setMicError('Speech recognition is not supported in this browser.');
      return;
    }

    setMicError('');
    setTranscript('');
    setMatchResult(null);

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setIsRecording(true);

      recognition.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        setTranscript(spoken);
        setIsRecording(false);
        const computed = computeSpeechMatchScore(activeWord.word, spoken);
        if (computed) {
          setMatchResult(computed);
          completePronunciationWord(activeWord.id, computed.score);
        } else {
          setMicError('No speech detected. Please try again.');
        }
      };

      recognition.onerror = (event) => {
        setIsRecording(false);
        if (event?.error === 'not-allowed') {
          setMicError('Microphone permission denied. Please allow mic access.');
        } else {
          setMicError('Could not recognize speech. Please try again.');
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognition.start();
    } catch {
      setIsRecording(false);
      setMicError('Unable to start microphone recognition.');
    }
  };

  const handleRetry = () => {
    setTranscript('');
    setMatchResult(null);
    setDisplayScore(0);
    setMicError('');
  };

  const handleNext = () => {
    // Allow progressing through pronunciation even if user only listened
    if (!matchResult && ttsSupported) {
      completePronunciationWord(activeWord.id, null);
    }
    const { nextIndex, isCompleted } = getNextSessionState(safeIndex, totalCount);
    if (isCompleted) {
      onDayComplete?.();
    } else {
      setCurrentIndex(nextIndex);
    }
  };

  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = matchResult
    ? ringCircumference - (displayScore / 100) * ringCircumference
    : ringCircumference;

  return (
    <div className="mx-auto flex min-h-[calc(100vh-9.5rem)] max-w-xl flex-col justify-between gap-5">
      {/* Top Bar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          aria-label="Exit pronunciation practice"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-teal-500 transition-all duration-300"
            style={{ width: `${sessionPct}%` }}
          />
        </div>

        <span className="tabular-nums shrink-0 text-xs font-extrabold text-slate-600 dark:text-slate-300">
          {safeIndex + 1}/{totalCount}
        </span>
      </div>

      {/* Main Speaking Card */}
      <div
        key={activeWord.id}
        className="animate-pop-in flex flex-1 flex-col items-center justify-center space-y-6 text-center"
      >
        <div>
          <span className="rounded-full bg-teal-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
            Pronunciation Challenge • {activeWord.difficulty || activeWord.level}
          </span>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {activeWord.word}
          </h1>
          <p className="mt-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400">
            {activeWord.ipa} • {activeWord.pronunciation}
          </p>
          {(activeWord.hindiPronunciation || activeWord.syllables) && (
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-xs">
              {activeWord.hindiPronunciation && (
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  Hindi: {activeWord.hindiPronunciation}
                </span>
              )}
              {activeWord.syllables && (
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  Syllables: {activeWord.syllables}
                </span>
              )}
            </div>
          )}
          {activeWord.pronunciationTip && (
            <p className="mx-auto mt-2.5 max-w-md rounded-xl border border-amber-200/70 bg-amber-50/70 px-3 py-2 text-[11px] font-medium text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
              {activeWord.pronunciationTip}
            </p>
          )}
        </div>

        {/* Listen Button */}
        <button
          type="button"
          disabled={!ttsSupported}
          onClick={() => speak(activeWord.word, 'word')}
          className={`btn-tactile inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold text-white transition disabled:opacity-40 ${
            isSpeaking
              ? 'bg-teal-600 ring-4 ring-teal-500/20'
              : 'bg-[#0B1324] hover:bg-slate-800'
          }`}
        >
          {isSpeaking ? (
            <span className="flex h-4 items-end gap-0.5" aria-hidden="true">
              <span className="wave-bar h-3 w-0.5 rounded-full bg-current" />
              <span className="wave-bar h-4 w-0.5 rounded-full bg-current" />
              <span className="wave-bar h-2.5 w-0.5 rounded-full bg-current" />
            </span>
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
          <span>{isSpeaking ? 'Speaking...' : 'Listen'}</span>
        </button>

        {/* Microphone or Score Visualization */}
        {!matchResult ? (
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              disabled={!recognitionSupported || isRecording}
              onClick={handleStartMic}
              aria-label="Speak word into microphone"
              className={`btn-tactile flex h-24 w-24 items-center justify-center rounded-full border-b-4 text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-45 ${
                isRecording
                  ? 'animate-pulse-ring border-rose-700 bg-rose-500'
                  : 'border-teal-700 bg-teal-500 hover:bg-teal-400'
              }`}
            >
              <Mic className="h-9 w-9" />
            </button>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {!recognitionSupported
                ? 'Speech recognition unavailable in this browser'
                : isRecording
                ? 'Listening... speak clearly'
                : 'Tap microphone & speak'}
            </p>
          </div>
        ) : (
          <div className="animate-pop-in w-full rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col items-center gap-3">
              {/* Circular Score Ring */}
              <div className="relative flex h-24 w-24 items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="7"
                    className="text-slate-100 dark:text-slate-800"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className={`transition-all duration-500 ${
                      matchResult.score >= 80
                        ? 'text-emerald-500'
                        : matchResult.score >= 50
                        ? 'text-amber-500'
                        : 'text-rose-500'
                    }`}
                  />
                </svg>
                <span className="tabular-nums absolute text-xl font-extrabold text-slate-900 dark:text-white">
                  {displayScore}%
                </span>
              </div>

              <div className="grid w-full grid-cols-2 gap-2 text-left text-xs">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <p className="font-bold text-slate-400">Expected</p>
                  <p className="mt-0.5 font-extrabold text-slate-900 dark:text-white">
                    {activeWord.word}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <p className="font-bold text-slate-400">Recognized</p>
                  <p className="mt-0.5 font-extrabold text-teal-600 dark:text-teal-400">
                    {transcript}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-slate-400">
                Speech-recognition match estimate, not a phoneme or accent assessment.
              </p>

              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>
            </div>
          </div>
        )}

        {micError && (
          <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{micError}</span>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="flex items-center gap-2.5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
        <button
          type="button"
          disabled={safeIndex === 0}
          onClick={() => setCurrentIndex((prev) => getPrevSessionState(prev))}
          aria-label="Previous word"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 disabled:opacity-35 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="btn-tactile flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl border-b-4 border-teal-700 bg-teal-600 px-5 py-3 text-sm font-extrabold uppercase tracking-wider text-white transition hover:bg-teal-500"
        >
          <span>{safeIndex < totalCount - 1 ? 'Next Word' : 'Finish'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
