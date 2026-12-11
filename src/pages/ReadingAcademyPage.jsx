import { useEffect, useRef, useState } from 'react';
import { BookOpen, Timer } from 'lucide-react';
import { READING_PASSAGES } from '../data/fluency/listeningReadingData';
import { useFluency } from '../context/FluencyContext';
import { useVocab } from '../context/VocabContext';
import { useSpeech } from '../hooks/useSpeech';
import FluencyShell from '../components/fluency/FluencyShell';
import {
  AudioControlBar,
  FeedbackBanner,
  PracticeOptionButton,
  StudioCard,
} from '../components/fluency/StudioPrimitives';

export default function ReadingAcademyPage() {
  const { settings } = useVocab();
  const { fluency, recordReading } = useFluency();
  const { supported: ttsSupported, isSpeaking, speak, stop } = useSpeech({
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
      meaning: meaning || 'Tap highlighted emerald words for Hindi meaning.',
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
    <FluencyShell
      title="Reading Practice"
      subtitle="Short passages & tap-to-translate"
      icon={BookOpen}
      statLabel={`${fluency.reading.completedIds.length}/${READING_PASSAGES.length} read`}
    >
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar">
        {READING_PASSAGES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPassageId(p.id)}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              p.id === passage.id
                ? 'bg-[#0B1324] text-white dark:bg-emerald-500 dark:text-slate-950'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {p.level}: {p.category}
          </button>
        ))}
      </div>

      <StudioCard className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              {passage.level} • {passage.category} • {wordCount} words
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
              {passage.title}
            </h2>
          </div>

          <AudioControlBar
            supported={ttsSupported}
            isSpeaking={isSpeaking}
            onPlayNormal={() => speak(passage.text, 'example')}
            onPlaySlow={() => speak(passage.text, 'example', { rate: 0.78 })}
            onStop={stop}
          />
        </div>

        <p className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-base leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200">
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
                    : 'hover:bg-slate-200/60 dark:hover:bg-slate-800'
                }`}
              >
                {tok}
              </button>
            );
          })}
        </p>

        {tappedWord && (
          <div className="animate-pop-in rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs dark:border-emerald-500/25 dark:bg-emerald-500/10">
            <strong className="uppercase text-emerald-800 dark:text-emerald-300">
              {tappedWord.word}:
            </strong>{' '}
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {tappedWord.meaning}
            </span>
          </div>
        )}

        <div className="space-y-3 border-t border-slate-200/80 pt-5 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">
              {passage.quiz.question}
            </p>
            {wpm && (
              <span className="tabular-nums inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                <Timer className="h-3 w-3 text-emerald-500" />
                {wpm} WPM
              </span>
            )}
          </div>

          <div className="space-y-2">
            {passage.quiz.options.map((opt) => (
              <PracticeOptionButton
                key={opt}
                label={opt}
                disabled={quizDone}
                selected={selectedOpt === opt}
                status={
                  quizDone
                    ? opt === passage.quiz.answer
                      ? 'correct'
                      : selectedOpt === opt
                      ? 'wrong'
                      : 'default'
                    : 'default'
                }
                onClick={() => setSelectedOpt(opt)}
              />
            ))}
          </div>

          {!quizDone ? (
            <button
              type="button"
              disabled={!selectedOpt}
              onClick={handleSubmitQuiz}
              className="btn-tactile rounded-2xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-emerald-500 disabled:opacity-40"
            >
              Submit Answer
            </button>
          ) : (
            <FeedbackBanner
              isCorrect={selectedOpt === passage.quiz.answer}
              title={
                selectedOpt === passage.quiz.answer
                  ? 'Correct! Great reading comprehension.'
                  : `Correct answer: ${passage.quiz.answer}`
              }
            />
          )}
        </div>
      </StudioCard>
    </FluencyShell>
  );
}
