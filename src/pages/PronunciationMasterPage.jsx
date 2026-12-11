import { useState } from 'react';
import { CheckCircle2, Mic, Volume2, XCircle } from 'lucide-react';
import {
  IPA_SOUNDS,
  MINIMAL_PAIRS,
  PRONUNCIATION_GUIDES,
} from '../data/fluency/pronunciationData';
import { useFluency } from '../context/FluencyContext';
import { useVocab } from '../context/VocabContext';
import { useSpeech } from '../hooks/useSpeech';
import { computeSpeechMatchScore } from '../utils/speechMatch';

export default function PronunciationMasterPage() {
  const { settings } = useVocab();
  const { fluency, recordPronunciationMaster } = useFluency();
  const { supported: ttsSupported, speak } = useSpeech({
    voiceURI: settings.voiceURI,
    rate: settings.speechRate,
  });

  const [tab, setTab] = useState('ipa'); // 'ipa' | 'pairs' | 'guides'
  const [pairIdx, setPairIdx] = useState(0);
  const [quizTarget, setQuizTarget] = useState('A'); // 'A' or 'B'
  const [quizFeedback, setQuizFeedback] = useState(null);
  const [spokenResult, setSpokenResult] = useState(null);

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
    setQuizFeedback({ correct, expected: quizTarget === 'A' ? activePair.wordA : activePair.wordB });
    recordPronunciationMaster(activePair.id, { pairScore: correct ? 100 : 40 });
  };

  const handleSpeakTarget = (word) => {
    if (!SpeechRecognition) return;
    const rec = new SpeechRecognition();
    rec.lang = 'en-US';
    rec.onresult = (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript || '';
      const res = computeSpeechMatchScore(word, spoken);
      setSpokenResult({ word, spoken, score: res?.score ?? 0 });
      recordPronunciationMaster(activePair.id, { pairScore: res?.score ?? 0 });
    };
    rec.start();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      <section className="animate-rise-in rounded-3xl border-b-4 border-teal-700 bg-gradient-to-br from-teal-500 to-emerald-600 p-5 text-white shadow-lg sm:p-6">
        <span className="inline-block rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
          Pronunciation Master
        </span>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
          IPA, Minimal Pairs &amp; Stress Lab
        </h1>
        <p className="mt-1 text-xs font-semibold text-teal-50">
          {masteredIds.length} sounds/pairs practiced • {fluency.pronunciationMaster.attempts} total attempts
        </p>
      </section>

      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
        {[
          { id: 'ipa', label: 'IPA Sounds' },
          { id: 'pairs', label: 'Minimal Pairs' },
          { id: 'guides', label: 'Stress & Rules' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
              tab === t.id
                ? 'bg-[#0B1324] text-white dark:bg-emerald-500 dark:text-slate-950'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'ipa' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {IPA_SOUNDS.map((s) => (
            <div
              key={s.id}
              className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                    {s.type}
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
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                {s.hindi}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{s.tip}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'pairs' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {MINIMAL_PAIRS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPairIdx(idx);
                  setQuizFeedback(null);
                  setSpokenResult(null);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                  idx === pairIdx
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {p.wordA} / {p.wordB}
              </button>
            ))}
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                { key: 'A', word: activePair.wordA, ipa: activePair.ipaA, hindi: activePair.hindiA },
                { key: 'B', word: activePair.wordB, ipa: activePair.ipaB, hindi: activePair.hindiB },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-[#FAF8F5] p-4 dark:border-slate-800 dark:bg-slate-950"
                >
                  <div>
                    <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {item.word}
                    </p>
                    <p className="text-xs font-semibold text-slate-500">
                      {item.ipa} • {item.hindi}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      disabled={!ttsSupported}
                      onClick={() => speak(item.word, 'word')}
                      aria-label={`Listen to ${item.word}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-2xs dark:bg-slate-800 dark:text-emerald-300"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    {SpeechRecognition && (
                      <button
                        type="button"
                        onClick={() => handleSpeakTarget(item.word)}
                        aria-label={`Speak ${item.word}`}
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white"
                      >
                        <Mic className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-3 text-xs font-semibold text-amber-700 dark:text-amber-300">
              Tip: {activePair.tip}
            </p>

            {spokenResult && (
              <p className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                Target: {spokenResult.word} • Recognized: &ldquo;{spokenResult.spoken}&rdquo; • Est. Match: {spokenResult.score}%
              </p>
            )}

            <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Listen &amp; Identify Quiz
                </p>
                <button
                  type="button"
                  disabled={!ttsSupported}
                  onClick={playQuizSound}
                  className="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Play Mystery Word</span>
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handlePairAnswer('A')}
                  className="rounded-2xl border border-slate-200 bg-white py-3 text-sm font-extrabold text-slate-800 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {activePair.wordA}
                </button>
                <button
                  type="button"
                  onClick={() => handlePairAnswer('B')}
                  className="rounded-2xl border border-slate-200 bg-white py-3 text-sm font-extrabold text-slate-800 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {activePair.wordB}
                </button>
              </div>

              {quizFeedback && (
                <p
                  className={`mt-3 flex items-center gap-1.5 text-xs font-bold ${
                    quizFeedback.correct ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {quizFeedback.correct ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  <span>
                    {quizFeedback.correct
                      ? `Correct! That was "${quizFeedback.expected}".`
                      : `Incorrect — the word was "${quizFeedback.expected}".`}
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'guides' && (
        <div className="space-y-3">
          {PRONUNCIATION_GUIDES.map((g) => (
            <div
              key={g.id}
              className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                {g.title}
              </h2>
              <p className="mt-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {g.hindi}
              </p>
              <p className="mt-2 rounded-xl bg-slate-50 p-3 text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                {g.example}
              </p>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{g.tip}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
