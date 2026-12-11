import { useState } from 'react';
import { AudioLines, Eye, EyeOff } from 'lucide-react';
import { LISTENING_EXERCISES } from '../data/fluency/listeningReadingData';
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

export default function ListeningAcademyPage() {
  const { settings } = useVocab();
  const { fluency, recordListening } = useFluency();
  const { supported: ttsSupported, isSpeaking, voices, speak, stop } = useSpeech({
    voiceURI: settings.voiceURI,
    rate: settings.speechRate,
  });

  const [idx, setIdx] = useState(0);
  const [speedMode, setSpeedMode] = useState('normal');
  const [selectedAccent, setSelectedAccent] = useState('');
  const [answerInput, setAnswerInput] = useState('');
  const [chosenOpt, setChosenOpt] = useState('');
  const [showScript, setShowScript] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const item = LISTENING_EXERCISES[idx];
  const englishVoices = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));

  const handlePlay = (rateVal, modeLabel) => {
    setSpeedMode(modeLabel);
    const activeVoice = englishVoices.find((v) => v.voiceURI === selectedAccent);
    speak(item.audioText, 'word', {
      rate: rateVal,
      voiceURI: activeVoice?.voiceURI || settings.voiceURI,
    });
  };

  const checkAnswer = (submitted) => {
    const normalize = (s) => s.trim().toLowerCase().replace(/[.,!?]/g, '');
    const isCorrect = normalize(submitted) === normalize(item.answer);
    setChosenOpt(submitted);
    setFeedback({ isCorrect, submitted });
    recordListening(item.id, isCorrect);
  };

  const nextExercise = () => {
    stop();
    setIdx((prev) => (prev + 1) % LISTENING_EXERCISES.length);
    setAnswerInput('');
    setChosenOpt('');
    setShowScript(false);
    setFeedback(null);
  };

  return (
    <FluencyShell
      title="Listening Practice"
      subtitle="Audio comprehension & dictation"
      icon={AudioLines}
      statLabel={`${fluency.listening.completedIds.length}/${LISTENING_EXERCISES.length} done`}
    >
      <StudioCard className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            {item.level} • {idx + 1}/{LISTENING_EXERCISES.length}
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

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <AudioControlBar
            supported={ttsSupported}
            isSpeaking={isSpeaking}
            activeRate={speedMode}
            onPlaySlow={() => handlePlay(0.72, 'slow')}
            onPlayNormal={() => handlePlay(0.95, 'normal')}
            onPlayFast={() => handlePlay(1.12, 'fast')}
            onStop={stop}
          />

          <button
            type="button"
            onClick={() => setShowScript((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {showScript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{showScript ? 'Hide Text' : 'Show Text'}</span>
          </button>
        </div>

        {showScript && (
          <p className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
            {item.audioText}
          </p>
        )}

        <div>
          {item.type === 'choose' ? (
            <div className="space-y-2.5">
              <p className="text-base font-extrabold text-slate-900 dark:text-white">
                {item.question}
              </p>
              {item.options.map((opt) => (
                <PracticeOptionButton
                  key={opt}
                  label={opt}
                  disabled={Boolean(feedback)}
                  selected={chosenOpt === opt}
                  status={
                    feedback
                      ? opt === item.answer
                        ? 'correct'
                        : chosenOpt === opt
                        ? 'wrong'
                        : 'default'
                      : 'default'
                  }
                  onClick={() => checkAnswer(opt)}
                />
              ))}
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (answerInput.trim() && !feedback) {
                  checkAnswer(answerInput);
                }
              }}
              className="space-y-3"
            >
              {item.maskedText && (
                <p className="rounded-2xl bg-slate-50 p-4 text-sm font-bold text-slate-800 dark:bg-slate-800/80 dark:text-slate-100">
                  {item.maskedText}
                </p>
              )}
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={answerInput}
                  disabled={Boolean(feedback)}
                  onChange={(e) => setAnswerInput(e.target.value)}
                  placeholder={
                    item.type === 'missing'
                      ? 'Type the missing word...'
                      : 'Type what you heard...'
                  }
                  className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                {!feedback && (
                  <button
                    type="submit"
                    disabled={!answerInput.trim()}
                    className="btn-tactile shrink-0 rounded-2xl bg-emerald-600 px-5 py-3 text-xs font-extrabold text-white transition hover:bg-emerald-500 disabled:opacity-40"
                  >
                    Check
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        {feedback && (
          <FeedbackBanner
            isCorrect={feedback.isCorrect}
            title={feedback.isCorrect ? 'Correct!' : `Answer: ${item.answer}`}
            hindiNote={item.explanationHindi}
            actionLabel="Next Exercise →"
            onAction={nextExercise}
          />
        )}
      </StudioCard>
    </FluencyShell>
  );
}
