import { useEffect, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, Timer, Volume2 } from 'lucide-react';
import { READING_PASSAGES } from '../data/fluency/listeningReadingData';
import { useFluency } from '../context/FluencyContext';
import { useVocab } from '../context/VocabContext';
import { useSpeech } from '../hooks/useSpeech';

export default function ReadingAcademyPage() {
  const { settings } = useVocab();
  const { fluency, recordReading } = useFluency();
  const { supported: ttsSupported, speak, stop } = useSpeech({
    voiceURI: settings.voiceURI,
    rate: settings.speechRate,
  });

  const [passageId, setPassageId] = useState(READING_PASSAGES[0].id);
  const [tappedWord, setTappedWord] = useState(null);
  const [selectedOpt, setSelectedOpt] = useState('');
  const [quizDone, setQuizDone] = useState(false);
  const [wpm, setWpm] = useState(null);
  const startRef = useRef(Date.now());

  const passage =
    READING_PASSAGES.find((p) => p.id === passageId) || READING_PASSAGES[0];
  const wordCount = passage.text.split(/\s+/).length;

  useEffect(() => {
    startRef.current = Date.now();
    setTappedWord(null);
    setSelectedOpt('');
    setQuizDone(false);
    setWpm(null);
    stop();
  }, [passageId, stop]);

  const handleTapToken = (rawToken) => {
    const clean = rawToken.replace(/[^a-zA-Z’']/g, '').toLowerCase();
    const meaning = passage.wordGlossary?.[clean];
    setTappedWord({
      word: clean,
      meaning: meaning || 'Tap highlighted emerald words for instant Hindi meaning.',
    });
    if (meaning) {
      recordReading(passage.id, { savedWord: { word: clean, meaning } });
    }
  };

  const handleSubmitQuiz = () => {
    if (!selectedOpt) return;
    const elapsedMin = Math.max(0.15, (Date.now() - startRef.current) / 60000);
    const computedWpm = Math.round(wordCount / elapsedMin);
    setWpm(computedWpm);
    setQuizDone(true);
    const score = selectedOpt === passage.quiz.answer ? 100 : 50;
    recordReading(passage.id, { score, wpm: computedWpm });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      <section className="animate-rise-in rounded-3xl border-b-4 border-orange-600 bg-gradient-to-br from-amber-500 to-orange-500 p-5 text-white shadow-lg sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
              <BookOpen className="h-3.5 w-3.5" />
              Reading Academy
            </span>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Graded Stories &amp; Tap-to-Translate
            </h1>
          </div>
          <span className="rounded-2xl bg-white/15 px-3.5 py-2 text-xs font-extrabold">
            {fluency.reading.completedIds.length}/{READING_PASSAGES.length} Read
            {fluency.reading.bestWpm > 0 ? ` • ${fluency.reading.bestWpm} WPM` : ''}
          </span>
        </div>
      </section>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar">
        {READING_PASSAGES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPassageId(p.id)}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              p.id === passage.id
                ? 'bg-[#0B1324] text-white dark:bg-emerald-500 dark:text-slate-950'
                : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {p.level}: {p.category}
          </button>
        ))}
      </div>

      <article className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              {passage.level} • {passage.category} • {wordCount} words
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
              {passage.title}
            </h2>
          </div>
          <button
            type="button"
            disabled={!ttsSupported}
            onClick={() => speak(passage.text, 'example')}
            className="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-40"
          >
            <Volume2 className="h-4 w-4" />
            <span>Read Aloud</span>
          </button>
        </div>

        <p className="mt-4 text-base leading-relaxed text-slate-800 dark:text-slate-200">
          {passage.text.split(' ').map((tok, i) => {
            const clean = tok.replace(/[^a-zA-Z’']/g, '').toLowerCase();
            const hasGlossary = Boolean(passage.wordGlossary?.[clean]);
            return (
              <button
                key={`${passage.id}-${i}`}
                type="button"
                onClick={() => handleTapToken(tok)}
                className={`mr-1.5 inline rounded px-0.5 text-left transition ${
                  hasGlossary
                    ? 'bg-emerald-50 font-bold text-emerald-800 underline decoration-emerald-400 decoration-dotted underline-offset-4 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tok}
              </button>
            );
          })}
        </p>

        {tappedWord && (
          <div className="animate-pop-in mt-4 rounded-2xl border border-amber-200 bg-amber-50/80 p-3 text-xs dark:border-amber-500/20 dark:bg-amber-500/10">
            <strong className="uppercase text-amber-900 dark:text-amber-200">
              {tappedWord.word}:
            </strong>{' '}
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {tappedWord.meaning}
            </span>
          </div>
        )}

        {/* Comprehension Quiz */}
        <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
            Comprehension Check: {passage.quiz.question}
          </p>
          <div className="mt-3 space-y-2">
            {passage.quiz.options.map((opt) => (
              <button
                key={opt}
                type="button"
                disabled={quizDone}
                onClick={() => setSelectedOpt(opt)}
                className={`flex w-full rounded-2xl border px-4 py-2.5 text-left text-xs font-bold transition sm:text-sm ${
                  selectedOpt === opt
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          {!quizDone ? (
            <button
              type="button"
              disabled={!selectedOpt}
              onClick={handleSubmitQuiz}
              className="btn-tactile mt-4 rounded-2xl border-b-4 border-[#15803D] bg-[#22C55E] px-5 py-2.5 text-xs font-extrabold text-white disabled:opacity-40"
            >
              Submit Answer
            </button>
          ) : (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-emerald-50 p-3.5 text-xs font-bold text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>
                {selectedOpt === passage.quiz.answer
                  ? 'Correct!'
                  : `Correct answer: ${passage.quiz.answer}`}
              </span>
              {wpm && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-slate-700">
                  <Timer className="h-3 w-3" /> {wpm} WPM
                </span>
              )}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
