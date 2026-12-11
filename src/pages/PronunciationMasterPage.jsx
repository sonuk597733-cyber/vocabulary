import { useState } from 'react';
import { BookOpen, Ear, Mic, Volume2 } from 'lucide-react';
import {
  IPA_SOUNDS,
  MINIMAL_PAIRS,
  PRONUNCIATION_GUIDES,
} from '../data/fluency/pronunciationData';
import { useFluency } from '../context/FluencyContext';
import { useVocab } from '../context/VocabContext';
import { useSpeech } from '../hooks/useSpeech';
import { computeSpeechMatchScore } from '../utils/speechMatch';
import FluencyShell from '../components/fluency/FluencyShell';
import {
  AudioControlBar,
  FeedbackBanner,
  PracticeOptionButton,
  SegmentedTabs,
  StudioCard,
} from '../components/fluency/StudioPrimitives';

export default function PronunciationMasterPage() {
  const { settings } = useVocab();
  const { fluency, recordPronunciationMaster } = useFluency();
  const { supported: ttsSupported, isSpeaking, speak, stop } = useSpeech({
    voiceURI: settings.voiceURI,
    rate: settings.speechRate,
  });

  const [tab, setTab] = useState('ipa');
  const [pairIdx, setPairIdx] = useState(0);
  const [quizTarget, setQuizTarget] = useState('A');
  const [quizFeedback, setQuizFeedback] = useState(null);
  const [spokenResult, setSpokenResult] = useState(null);
  const [micError, setMicError] = useState('');

  const activePair = MINIMAL_PAIRS[pairIdx];
  const masteredIds = fluency.pronunciationMaster.masteredIds;

  const SpeechRecognition =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  const playQuizSound = () => {
    const pick = Math.random() < 0.5 ? 'A' : 'B';
    setQuizTarget(pick);
    setQuizFeedback(null);
    speak(pick === 'A' ? activePair.wordA : activePair.wordB, 'word');
  };

  const handlePairAnswer = (choice) => {
    const correct = choice === quizTarget;
    setQuizFeedback({
      choice,
      correct,
      expected: quizTarget === 'A' ? activePair.wordA : activePair.wordB,
    });
    recordPronunciationMaster(activePair.id, { pairScore: correct ? 100 : 40 });
  };

  const handleSpeakTarget = (word) => {
    if (!SpeechRecognition) {
      setMicError('Speech recognition is unavailable in this browser.');
      return;
    }
    setMicError('');
    try {
      const rec = new SpeechRecognition();
      rec.lang = 'en-US';
      rec.onresult = (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript || '';
        const res = computeSpeechMatchScore(word, spoken);
        setSpokenResult({ word, spoken, score: res?.score ?? 0 });
        recordPronunciationMaster(activePair.id, { pairScore: res?.score ?? 0 });
      };
      rec.onerror = () => {
        setMicError('Could not capture audio. Please check microphone permissions.');
      };
      rec.start();
    } catch {
      setMicError('Unable to start microphone.');
    }
  };

  return (
    <FluencyShell
      title="Pronunciation"
      subtitle="Sound clarity & minimal pairs"
      icon={Volume2}
      statLabel={`${masteredIds.length} practiced`}
    >
      <SegmentedTabs
        activeId={tab}
        onChange={setTab}
        tabs={[
          { id: 'ipa', label: 'IPA Sounds', icon: Volume2 },
          { id: 'pairs', label: 'Minimal Pairs', icon: Ear },
          { id: 'guides', label: 'Stress Rules', icon: BookOpen },
        ]}
      />

      {tab === 'ipa' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {IPA_SOUNDS.map((s) => {
            const practiced = masteredIds.includes(s.id);
            return (
              <StudioCard
                key={s.id}
                className="flex flex-col justify-between transition hover:border-emerald-300 dark:hover:border-emerald-500/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      {s.type} {practiced ? '• Practiced' : ''}
                    </span>
                    <div className="mt-1 flex items-baseline gap-2.5">
                      <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                        {s.symbol}
                      </span>
                      <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                        {s.example}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!ttsSupported}
                    onClick={() => {
                      speak(s.example, 'word');
                      recordPronunciationMaster(s.id);
                    }}
                    aria-label={`Listen to ${s.example}`}
                    className="btn-tactile flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 disabled:opacity-40 dark:bg-emerald-500/15 dark:text-emerald-300"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 space-y-1 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {s.hindi}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{s.tip}</p>
                </div>
              </StudioCard>
            );
          })}
        </div>
      )}

      {tab === 'pairs' && (
        <div className="space-y-4">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar">
            {MINIMAL_PAIRS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPairIdx(idx);
                  setQuizFeedback(null);
                  setSpokenResult(null);
                  setMicError('');
                }}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  idx === pairIdx
                    ? 'bg-[#0B1324] text-white dark:bg-emerald-500 dark:text-slate-950'
                    : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {p.wordA} / {p.wordB}
              </button>
            ))}
          </div>

          <StudioCard className="space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                { key: 'A', word: activePair.wordA, ipa: activePair.ipaA, hindi: activePair.hindiA },
                { key: 'B', word: activePair.wordB, ipa: activePair.ipaB, hindi: activePair.hindiB },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="min-w-0">
                    <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {item.word}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {item.ipa} • {item.hindi}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <button
                      type="button"
                      disabled={!ttsSupported}
                      onClick={() => speak(item.word, 'word')}
                      aria-label={`Listen to ${item.word}`}
                      className="btn-tactile flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-emerald-300"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    {SpeechRecognition && (
                      <button
                        type="button"
                        onClick={() => handleSpeakTarget(item.word)}
                        aria-label={`Speak ${item.word}`}
                        className="btn-tactile flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white hover:bg-emerald-500"
                      >
                        <Mic className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <p className="rounded-xl bg-amber-50/80 px-3.5 py-2 text-xs font-semibold text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
              Tip: {activePair.tip}
            </p>

            {micError && (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                {micError}
              </p>
            )}

            {spokenResult && (
              <FeedbackBanner
                isCorrect={spokenResult.score >= 70}
                title={`Recognized "${spokenResult.spoken}" for "${spokenResult.word}"`}
                explanation={`Browser speech similarity: ${spokenResult.score}% (approximate recognition, not phonetic scoring).`}
              />
            )}

            <div className="space-y-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Listen &amp; Identify
                </p>
                <AudioControlBar
                  supported={ttsSupported}
                  isSpeaking={isSpeaking}
                  onPlayNormal={playQuizSound}
                  onStop={stop}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <PracticeOptionButton
                  label={activePair.wordA}
                  selected={quizFeedback?.choice === 'A'}
                  status={
                    quizFeedback
                      ? quizTarget === 'A'
                        ? 'correct'
                        : quizFeedback.choice === 'A'
                        ? 'wrong'
                        : 'default'
                      : 'default'
                  }
                  onClick={() => handlePairAnswer('A')}
                />
                <PracticeOptionButton
                  label={activePair.wordB}
                  selected={quizFeedback?.choice === 'B'}
                  status={
                    quizFeedback
                      ? quizTarget === 'B'
                        ? 'correct'
                        : quizFeedback.choice === 'B'
                        ? 'wrong'
                        : 'default'
                      : 'default'
                  }
                  onClick={() => handlePairAnswer('B')}
                />
              </div>

              {quizFeedback && (
                <FeedbackBanner
                  isCorrect={quizFeedback.correct}
                  title={
                    quizFeedback.correct
                      ? `Correct! That was "${quizFeedback.expected}".`
                      : `Not quite — that was "${quizFeedback.expected}".`
                  }
                />
              )}
            </div>
          </StudioCard>
        </div>
      )}

      {tab === 'guides' && (
        <div className="space-y-3">
          {PRONUNCIATION_GUIDES.map((g) => (
            <StudioCard key={g.id} className="space-y-2">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                {g.title}
              </h2>
              <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {g.hindi}
              </p>
              <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:bg-slate-800/80 dark:text-slate-200">
                {g.example}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">{g.tip}</p>
            </StudioCard>
          ))}
        </div>
      )}
    </FluencyShell>
  );
}
