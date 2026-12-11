import { useState } from 'react';
import { CheckCircle2, Headphones, Volume2, XCircle } from 'lucide-react';
import { LISTENING_EXERCISES } from '../data/fluency/listeningReadingData';
import { useFluency } from '../context/FluencyContext';
import { useVocab } from '../context/VocabContext';
import { useSpeech } from '../hooks/useSpeech';

export default function ListeningAcademyPage() {
  const { settings } = useVocab();
  const { fluency, recordListening } = useFluency();
  const { supported: ttsSupported, voices, speak } = useSpeech({
    voiceURI: settings.voiceURI,
    rate: settings.speechRate,
  });

  const [idx, setIdx] = useState(0);
  const [speed, setSpeed] = useState(0.95);
  const [selectedAccent, setSelectedAccent] = useState('');
  const [answerInput, setAnswerInput] = useState('');
  const [feedback, setFeedback] = useState(null);

  const item = LISTENING_EXERCISES[idx];
  const englishVoices = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));

  const handlePlay = (rateVal) => {
    const activeVoice = englishVoices.find((v) => v.voiceURI === selectedAccent);
    speak(item.audioText, 'word', {
      rate: rateVal ?? speed,
      voiceURI: activeVoice?.voiceURI || settings.voiceURI,
    });
  };

  const checkAnswer = (submitted) => {
    const normalize = (s) => s.trim().toLowerCase().replace(/[.,!?]/g, '');
    const isCorrect = normalize(submitted) === normalize(item.answer);
    setFeedback({ isCorrect, submitted });
    recordListening(item.id, isCorrect);
  };

  const nextExercise = () => {
    setIdx((prev) => (prev + 1) % LISTENING_EXERCISES.length);
    setAnswerInput('');
    setFeedback(null);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      <section className="animate-rise-in rounded-3xl border-b-4 border-indigo-700 bg-gradient-to-br from-indigo-500 to-sky-600 p-5 text-white shadow-lg sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
              <Headphones className="h-3.5 w-3.5" />
              Listening Academy
            </span>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Audio Comprehension &amp; Dictation
            </h1>
          </div>
          <span className="rounded-2xl bg-white/15 px-3.5 py-2 text-xs font-extrabold">
            {fluency.listening.completedIds.length}/{LISTENING_EXERCISES.length} Completed
          </span>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-extrabold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            {item.level} • {item.type.toUpperCase()} ({idx + 1}/{LISTENING_EXERCISES.length})
          </span>

          {englishVoices.length > 0 && (
            <select
              value={selectedAccent}
              onChange={(e) => setSelectedAccent(e.target.value)}
              aria-label="Select English accent"
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="">Default Voice</option>
              {englishVoices.slice(0, 6).map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!ttsSupported}
            onClick={() => {
              setSpeed(0.72);
              handlePlay(0.72);
            }}
            className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl border-b-4 border-indigo-700 bg-indigo-500 px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-40"
          >
            <Volume2 className="h-4 w-4" />
            <span>Slow Audio</span>
          </button>
          <button
            type="button"
            disabled={!ttsSupported}
            onClick={() => {
              setSpeed(0.95);
              handlePlay(0.95);
            }}
            className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl border-b-4 border-[#15803D] bg-[#22C55E] px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-40"
          >
            <Volume2 className="h-4 w-4" />
            <span>Normal Audio</span>
          </button>
        </div>

        <div className="mt-5">
          {item.type === 'choose' ? (
            <div className="space-y-2.5">
              <p className="text-base font-extrabold text-slate-900 dark:text-white">
                {item.question}
              </p>
              {item.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => checkAnswer(opt)}
                  className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-bold text-slate-800 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <span>{opt}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {item.maskedText && (
                <p className="rounded-2xl bg-slate-50 p-4 text-sm font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                  {item.maskedText}
                </p>
              )}
              <input
                type="text"
                value={answerInput}
                disabled={Boolean(feedback)}
                onChange={(e) => setAnswerInput(e.target.value)}
                placeholder={
                  item.type === 'missing'
                    ? 'Type the missing word...'
                    : 'Type the full sentence you heard...'
                }
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              {!feedback && (
                <button
                  type="button"
                  disabled={!answerInput.trim()}
                  onClick={() => checkAnswer(answerInput)}
                  className="btn-tactile rounded-2xl border-b-4 border-[#15803D] bg-[#22C55E] px-5 py-2.5 text-xs font-extrabold text-white disabled:opacity-40"
                >
                  Check Answer
                </button>
              )}
            </div>
          )}
        </div>

        {feedback && (
          <div
            className={`animate-pop-in mt-4 rounded-2xl p-4 text-xs font-semibold ${
              feedback.isCorrect
                ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200'
                : 'bg-rose-50 text-rose-900 dark:bg-rose-500/15 dark:text-rose-200'
            }`}
          >
            <div className="flex items-center gap-1.5 text-sm font-extrabold">
              {feedback.isCorrect ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <XCircle className="h-4 w-4 text-rose-600" />
              )}
              <span>{feedback.isCorrect ? 'Correct!' : `Answer: ${item.answer}`}</span>
            </div>
            <p className="mt-1.5">{item.explanationHindi}</p>
            <button
              type="button"
              onClick={nextExercise}
              className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white dark:bg-emerald-500 dark:text-slate-950"
            >
              Next Exercise
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
