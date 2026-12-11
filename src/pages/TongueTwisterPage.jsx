import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Flame,
  Mic,
  Shuffle,
  Sparkles,
  Timer,
  Volume2,
} from 'lucide-react';
import {
  TONGUE_TWISTERS,
  TONGUE_TWISTER_CATEGORIES,
  TONGUE_TWISTER_LEVELS,
  getDailyTongueTwister,
} from '../data/fluency/tongueTwistersData';
import { useFluency } from '../context/FluencyContext';
import { useVocab } from '../context/VocabContext';
import { useSpeech } from '../hooks/useSpeech';
import { computeSpeechMatchScore } from '../utils/speechMatch';
import { getTodayDateString } from '../utils/vocabularyUtils';
import { generateNextTongueTwister } from '../utils/generators/tongueTwisterGenerator';

const CHALLENGE_MODES = [
  { id: 'accuracy', label: 'Accuracy', desc: 'Slow & clear' },
  { id: 'speed', label: 'Speed', desc: 'Beat your clock' },
  { id: 'three', label: '3-Time', desc: '3 clean reps' },
  { id: 'breath', label: 'One-Breath', desc: 'Single breath' },
  { id: 'daily', label: 'Daily', desc: 'Today’s pick' },
  { id: 'random', label: 'Random', desc: 'Surprise me' },
  { id: 'extreme', label: 'Extreme', desc: 'Expert+' },
];

export default function TongueTwisterPage() {
  const { settings } = useVocab();
  const { fluency, recordTongueTwister, getSkillState, recordUnlimitedSkillAttempt } = useFluency();
  const ttSkillState = getSkillState('tongueTwister');
  const [generatedItem, setGeneratedItem] = useState(null);
  const { supported: ttsSupported, isSpeaking, speak, stop } = useSpeech({
    voiceURI: settings.voiceURI,
    rate: settings.speechRate,
  });

  const [mode, setMode] = useState('accuracy');
  const [levelFilter, setLevelFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(() => getDailyTongueTwister(getTodayDateString()).id);

  const [speedRate, setSpeedRate] = useState(0.92);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [matchScore, setMatchScore] = useState(null);
  const [elapsedMs, setElapsedMs] = useState(null);
  const [repCount, setRepCount] = useState(0);
  const [micError, setMicError] = useState('');
  const startTimeRef = useRef(null);

  const SpeechRecognition =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);
  const recognitionSupported = Boolean(SpeechRecognition);

  const filteredList = useMemo(() => {
    return TONGUE_TWISTERS.filter((item) => {
      if (mode === 'extreme' && item.level !== 'Expert' && item.level !== 'Extreme Challenge') {
        return false;
      }
      if (levelFilter !== 'All' && item.level !== levelFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      return true;
    });
  }, [mode, levelFilter, categoryFilter]);

  const activeItem = useMemo(() => {
    if (generatedItem) return generatedItem;
    if (mode === 'daily') return getDailyTongueTwister(getTodayDateString());
    return (
      filteredList.find((t) => t.id === selectedId) ||
      filteredList[0] ||
      TONGUE_TWISTERS[0]
    );
  }, [generatedItem, mode, filteredList, selectedId]);

  const ttStats = fluency.tongueTwisters;
  const bestScore = ttStats.bestScores?.[activeItem.id] ?? null;
  const bestTime = ttStats.bestTimesMs?.[activeItem.id] ?? null;
  const isCompleted = ttStats.completedIds.includes(activeItem.id);

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setGeneratedItem(null);
    setTranscript('');
    setMatchScore(null);
    setElapsedMs(null);
    setRepCount(0);
    setMicError('');
    if (nextMode === 'accuracy') setSpeedRate(0.72);
    else if (nextMode === 'speed') setSpeedRate(1.18);
    else setSpeedRate(0.92);

    if (nextMode === 'random') {
      const nextGenerated = generateNextTongueTwister(ttSkillState);
      if (nextGenerated) {
        setGeneratedItem(nextGenerated);
        recordUnlimitedSkillAttempt('tongueTwister', {
          id: nextGenerated.id,
          questionText: nextGenerated.text,
          topic: nextGenerated.category,
          difficulty: nextGenerated.level,
          generatorType: nextGenerated.generatorType,
          isCorrect: true,
        });
      }
    }
  };

  const handleListen = (rateOverride) => {
    if (!ttsSupported) return;
    stop();
    speak(activeItem.text, 'word', { rate: rateOverride ?? speedRate });
  };

  const handleSpeak = () => {
    if (!SpeechRecognition) {
      setMicError('Speech recognition is unavailable in this browser. Use audio practice above.');
      return;
    }
    setMicError('');
    setTranscript('');
    setMatchScore(null);
    startTimeRef.current = performance.now();

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      setIsRecording(true);

      recognition.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        const duration = Math.round(performance.now() - (startTimeRef.current || performance.now()));
        setElapsedMs(duration);
        setTranscript(spoken);
        setIsRecording(false);

        const res = computeSpeechMatchScore(activeItem.text, spoken);
        const score = res ? res.score : 0;
        setMatchScore(score);

        const nextRep = score >= 75 ? repCount + 1 : 0;
        if (mode === 'three') setRepCount(nextRep);

        const completed = score >= 75 && (mode !== 'three' || nextRep >= 3);
        recordTongueTwister(activeItem.id, {
          score,
          timeMs: duration,
          completed,
          threeTime: mode === 'three' && nextRep >= 3,
        });
      };

      recognition.onerror = (ev) => {
        setIsRecording(false);
        setMicError(
          ev?.error === 'not-allowed'
            ? 'Microphone permission denied. Please allow mic access.'
            : 'Could not recognize speech. Please try again.'
        );
      };

      recognition.onend = () => setIsRecording(false);
      recognition.start();
    } catch {
      setIsRecording(false);
      setMicError('Unable to start microphone.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      {/* Header Banner */}
      <section className="animate-rise-in rounded-3xl border-b-4 border-[#15803D] bg-gradient-to-br from-[#22C55E] to-[#16A34A] p-5 text-white shadow-lg sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
              <Flame className="h-3.5 w-3.5" />
              Tongue Twister Academy
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Articulation &amp; Speed Lab
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white/15 px-3.5 py-2 text-center">
              <p className="tabular-nums text-lg font-extrabold">{ttStats.completedIds.length}/{TONGUE_TWISTERS.length}</p>
              <p className="text-[10px] font-bold uppercase opacity-90">Mastered</p>
            </div>
            <div className="rounded-2xl bg-white/15 px-3.5 py-2 text-center">
              <p className="tabular-nums text-lg font-extrabold">{ttStats.attempts}</p>
              <p className="text-[10px] font-bold uppercase opacity-90">Attempts</p>
            </div>
          </div>
        </div>
      </section>

      {/* 7 Challenge Mode Pills */}
      <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 no-scrollbar">
        {CHALLENGE_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => handleModeSwitch(m.id)}
            className={`shrink-0 rounded-2xl px-3.5 py-2 text-left transition active:scale-95 ${
              mode === m.id
                ? 'bg-[#0B1324] text-white shadow-sm dark:bg-emerald-500 dark:text-slate-950'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            <p className="text-xs font-extrabold">{m.label}</p>
            <p className="text-[10px] opacity-75">{m.desc}</p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          aria-label="Filter by difficulty"
          className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="All">All Difficulty Levels</option>
          {TONGUE_TWISTER_LEVELS.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by sound category"
          className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="All">All 12 Sound Categories</option>
          {TONGUE_TWISTER_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Active Tongue Twister Practice Card */}
      <section className="animate-rise-in rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              {activeItem.level}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {activeItem.category}
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                <CheckCircle2 className="h-3 w-3" />
                Mastered
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleModeSwitch('random')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Next Random</span>
          </button>
        </div>

        {/* Highlighted Tongue Twister Text */}
        <p className="mt-4 text-xl font-extrabold leading-snug text-slate-900 dark:text-white sm:text-2xl">
          {activeItem.text.split(' ').map((token, idx) => {
            const clean = token.replace(/[^a-zA-Z’']/g, '').toLowerCase();
            const isHighlighted = activeItem.highlight.some(
              (h) => h.replace(/[^a-zA-Z’']/g, '').toLowerCase() === clean
            );
            return (
              <span
                key={`${activeItem.id}-tok-${idx}`}
                className={
                  isHighlighted
                    ? 'text-emerald-600 underline decoration-emerald-300 decoration-2 underline-offset-4 dark:text-emerald-400'
                    : ''
                }
              >
                {token}{' '}
              </span>
            );
          })}
        </p>

        <p className="mt-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
          {activeItem.hindiMeaning}
        </p>

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            IPA: {activeItem.ipa}
          </span>
          <span className="rounded-lg bg-teal-50 px-2.5 py-1 font-bold text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
            Hindi Guide: {activeItem.hindiPronunciation}
          </span>
        </div>

        {activeItem.difficultWords?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {activeItem.difficultWords.map((dw) => (
              <span
                key={dw.word}
                className="rounded-xl border border-amber-200 bg-amber-50/70 px-2.5 py-1 text-xs font-semibold text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200"
              >
                <strong>{dw.word}</strong>: {dw.meaning}
              </span>
            ))}
          </div>
        )}

        {/* Speed Audio Controls */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {[
            { label: 'Slow (0.7x)', rate: 0.72 },
            { label: 'Normal (0.9x)', rate: 0.92 },
            { label: 'Fast (1.2x)', rate: 1.18 },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              disabled={!ttsSupported}
              onClick={() => {
                setSpeedRate(btn.rate);
                handleListen(btn.rate);
              }}
              className={`btn-tactile inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition disabled:opacity-40 ${
                speedRate === btn.rate && isSpeaking
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>{btn.label}</span>
            </button>
          ))}
        </div>

        {/* Mic Practice & 3-Time / Personal Best */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-[#FAF8F5] p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={!recognitionSupported || isRecording}
              onClick={handleSpeak}
              className={`btn-tactile flex h-14 w-14 items-center justify-center rounded-full border-b-4 text-white transition disabled:opacity-45 ${
                isRecording
                  ? 'animate-pulse-ring border-rose-700 bg-rose-500'
                  : 'border-[#15803D] bg-[#22C55E] hover:bg-emerald-400'
              }`}
              aria-label="Record tongue twister"
            >
              <Mic className="h-6 w-6" />
            </button>

            <div>
              <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                {!recognitionSupported
                  ? 'Speech recognition unsupported in this browser'
                  : isRecording
                  ? 'Listening... speak clearly!'
                  : mode === 'three'
                  ? `3-Time Streak: ${repCount}/3`
                  : 'Tap mic & speak'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {bestScore !== null ? `Personal Best: ${bestScore}% match` : 'No attempts yet'}
                {bestTime !== null ? ` • ${(bestTime / 1000).toFixed(1)}s` : ''}
              </p>
            </div>
          </div>

          {matchScore !== null && (
            <div className="text-right">
              <p className="tabular-nums text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {matchScore}%
              </p>
              <p className="text-[10px] font-bold text-slate-500">
                Est. Speech Match {elapsedMs ? `• ${(elapsedMs / 1000).toFixed(1)}s` : ''}
              </p>
            </div>
          )}
        </div>

        {transcript && (
          <p className="mt-3 text-xs text-slate-600 dark:text-slate-300">
            Recognized: <span className="font-bold">&ldquo;{transcript}&rdquo;</span>
          </p>
        )}

        {micError && (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{micError}</span>
          </p>
        )}

        <p className="mt-3 text-[11px] text-slate-400">
          Note: Score reflects estimated browser speech-recognition word match, not a phoneme-level accent assessment.
        </p>
      </section>

      {/* Browse Collection */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            Collection ({filteredList.length})
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filteredList.map((item) => {
            const done = ttStats.completedIds.includes(item.id);
            const selected = activeItem.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setTranscript('');
                  setMatchScore(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`rounded-2xl border p-4 text-left transition ${
                  selected
                    ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/10'
                    : 'border-slate-200/80 bg-white hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {item.level} • {item.category}
                  </span>
                  {done && <Award className="h-4 w-4 text-amber-500" />}
                </div>
                <p className="mt-1.5 line-clamp-2 text-sm font-bold text-slate-900 dark:text-white">
                  {item.text}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
