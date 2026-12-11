import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Mic,
  Play,
  RotateCcw,
  Settings,
  SlidersHorizontal,
  Square,
  Timer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SPEAKING_TOPICS } from '../data/fluency/speakingConversationData';
import {
  ENCOURAGING_REACTIONS,
  POSITIVE_REACTIONS,
  TEACHER_GREETINGS,
} from '../data/fluency/teacherLessonsData';
import { useFluency } from '../context/FluencyContext';
import { useTeacherSpeech } from '../hooks/useTeacherSpeech';
import { computeSpeechMatchScore } from '../utils/speechMatch';
import { generateNextSpeakingExercise } from '../utils/generators/speakingGenerator';
import { DIFFICULTY_TIERS } from '../utils/unlimitedEngine';
import { isValidSpeakingExercise, safeText } from '../utils/exerciseContract';
import AlexTeacher from '../components/speaking/AlexTeacher';

const TEACHER_SETTINGS_KEY = 'shabdsetu_teacher_settings_v1';

const DEFAULT_TEACHER_SETTINGS = {
  englishVoiceURI: '',
  hindiVoiceURI: '',
  speed: 0.95,
  soundEnabled: true,
  autoSpeak: false,
  animationsEnabled: true,
  gender: 'all',
};

function loadTeacherSettings() {
  try {
    const raw = window.localStorage.getItem(TEACHER_SETTINGS_KEY);
    return raw ? { ...DEFAULT_TEACHER_SETTINGS, ...JSON.parse(raw) } : DEFAULT_TEACHER_SETTINGS;
  } catch {
    return DEFAULT_TEACHER_SETTINGS;
  }
}

export default function SpeakingAcademyPage() {
  const {
    fluency,
    recordSpeaking,
    getSkillState,
    recordUnlimitedSkillAttempt,
    toggleSkillRevisionMode,
    setSkillDifficulty,
  } = useFluency();

  const speakingSkill = getSkillState('speaking');
  const [tab, setTab] = useState('alex'); // 'alex' | 'studio'
  const [teacherSettings, setTeacherSettings] = useState(loadTeacherSettings);
  const [showSettings, setShowSettings] = useState(false);

  // Teacher Alex unlimited guided state
  const [lessonIdx, setLessonIdx] = useState(0);
  const [activeLesson, setActiveLesson] = useState(() => {
    try {
      const saved = window.sessionStorage.getItem('shabdsetu_active_speaking_ex_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (isValidSpeakingExercise(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return generateNextSpeakingExercise(getSkillState('speaking'));
  });
  const [alexState, setAlexState] = useState('idle'); // idle | talking | listening | thinking | happy | correcting | celebrating
  const [alexSpeechText, setAlexSpeechText] = useState('');
  const [learnerInput, setLearnerInput] = useState('');
  const [isMicActive, setIsMicActive] = useState(false);
  const [feedback, setFeedback] = useState(null); // { isCorrect, score, reaction }
  const [alexMicError, setAlexMicError] = useState('');

  // Free Speaking Studio state
  const [selectedId, setSelectedId] = useState(SPEAKING_TOPICS[0].id);
  const [showHindi, setShowHindi] = useState(true);
  const [prepSeconds, setPrepSeconds] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [durationSec, setDurationSec] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [micError, setMicError] = useState('');

  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        TEACHER_SETTINGS_KEY,
        JSON.stringify(teacherSettings)
      );
    } catch {
      // ignore
    }
  }, [teacherSettings]);

  const {
    supported: ttsSupported,
    isSpeaking,
    mouthShape,
    englishVoices,
    hindiVoices,
    hasHindiVoice,
    speakSequence,
    stop: stopTeacherSpeech,
  } = useTeacherSpeech({
    englishVoiceURI: teacherSettings.englishVoiceURI,
    hindiVoiceURI: teacherSettings.hindiVoiceURI,
    rate: teacherSettings.speed,
    soundEnabled: teacherSettings.soundEnabled,
    gender: teacherSettings.gender,
  });

  const SpeechRecognition =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);
  const recognitionSupported = Boolean(SpeechRecognition);

  const topic = SPEAKING_TOPICS.find((t) => t.id === selectedId) || SPEAKING_TOPICS[0];

  const updateTeacherSetting = (patch) => {
    setTeacherSettings((prev) => ({ ...prev, ...patch }));
  };

  // Speak lesson prompt when requested or autoSpeak enabled
  const playLessonPrompt = async () => {
    if (!ttsSupported || !teacherSettings.soundEnabled || !isValidSpeakingExercise(activeLesson)) {
      return;
    }
    const intro = safeText(activeLesson.introHindi);
    const hindiPrompt = safeText(activeLesson.hindi);
    setAlexSpeechText(`${intro} "${hindiPrompt}"`.trim());
    setAlexState('talking');
    await speakSequence([
      { text: intro, lang: 'hi-IN' },
      { text: hindiPrompt, lang: 'hi-IN' },
    ]);
    setAlexState((prev) => (prev === 'talking' ? 'idle' : prev));
  };

  useEffect(() => {
    try {
      if (isValidSpeakingExercise(activeLesson)) {
        window.sessionStorage.setItem(
          'shabdsetu_active_speaking_ex_v1',
          JSON.stringify(activeLesson)
        );
      }
    } catch {
      // ignore
    }
  }, [activeLesson]);

  useEffect(() => {
    setFeedback(null);
    setLearnerInput('');
    setAlexMicError('');
    const hindiPrompt = safeText(activeLesson?.hindi);
    const greeting = TEACHER_GREETINGS[lessonIdx % TEACHER_GREETINGS.length];
    setAlexSpeechText(hindiPrompt ? `${greeting} "${hindiPrompt}"` : greeting);
    if (teacherSettings.autoSpeak && teacherSettings.soundEnabled && tab === 'alex') {
      playLessonPrompt();
    } else {
      stopTeacherSpeech();
      setAlexState('idle');
    }
    return () => {
      stopTeacherSpeech();
    };
  }, [activeLesson?.id, lessonIdx, tab]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAlexMic = () => {
    if (!SpeechRecognition) {
      setAlexMicError('Speech recognition is unavailable in this browser. Type your English answer below.');
      return;
    }
    stopTeacherSpeech();
    setAlexMicError('');
    setFeedback(null);

    try {
      const rec = new SpeechRecognition();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setIsMicActive(true);
      setAlexState('listening');

      rec.onresult = (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript || '';
        setIsMicActive(false);
        setLearnerInput(spoken);
        if (spoken) {
          evaluateAnswer(spoken);
        } else {
          setAlexState('idle');
          setAlexMicError('No speech detected. Please try again.');
        }
      };

      rec.onerror = (ev) => {
        setIsMicActive(false);
        setAlexState('idle');
        setAlexMicError(
          ev?.error === 'not-allowed'
            ? 'Microphone permission denied. Please allow mic access or type below.'
            : 'Could not recognize speech. Please try again.'
        );
      };

      rec.onend = () => {
        setIsMicActive(false);
      };

      rec.start();
    } catch {
      setIsMicActive(false);
      setAlexState('idle');
      setAlexMicError('Unable to start microphone.');
    }
  };

  const evaluateAnswer = async (rawText) => {
    const clean = (rawText ?? learnerInput).trim();
    if (!clean) return;
    setAlexState('thinking');

    const normalized = clean.toLowerCase().replace(/[.,!?']/g, '').trim();
    const variantMatch = activeLesson.acceptedVariants.some(
      (v) => v.replace(/[.,!?']/g, '') === normalized
    );
    const matchObj = computeSpeechMatchScore(activeLesson.expectedEnglish, clean);
    const score = variantMatch ? 100 : matchObj?.score ?? 0;
    const isCorrect = variantMatch || score >= 82;

    if (isCorrect) {
      const reaction =
        POSITIVE_REACTIONS[(lessonIdx + clean.length) % POSITIVE_REACTIONS.length];
      setFeedback({ isCorrect: true, score, reaction });
      setAlexSpeechText(reaction);
      setAlexState('celebrating');
      recordSpeaking(activeLesson.id, 12);
      recordUnlimitedSkillAttempt('speaking', {
        id: activeLesson.id,
        questionText: activeLesson.questionText,
        topic: activeLesson.topic,
        difficulty: activeLesson.difficulty,
        generatorType: activeLesson.generatorType,
        isCorrect: true,
      });

      if (teacherSettings.soundEnabled && ttsSupported) {
        setAlexState('talking');
        await speakSequence([{ text: reaction, lang: 'en-US' }]);
        setAlexState('celebrating');
      }
    } else {
      const reaction =
        ENCOURAGING_REACTIONS[(lessonIdx + clean.length) % ENCOURAGING_REACTIONS.length];
      setFeedback({ isCorrect: false, score, reaction });
      setAlexSpeechText(`${reaction} ${activeLesson.explanationHindi}`);
      setAlexState('correcting');
      recordSpeaking(activeLesson.id, 8);
      recordUnlimitedSkillAttempt('speaking', {
        id: activeLesson.id,
        questionText: activeLesson.questionText,
        topic: activeLesson.topic,
        difficulty: activeLesson.difficulty,
        generatorType: activeLesson.generatorType,
        isCorrect: false,
      });

      if (teacherSettings.soundEnabled && ttsSupported) {
        setAlexState('talking');
        await speakSequence([
          { text: reaction, lang: 'en-US' },
          { text: activeLesson.explanationHindi, lang: 'hi-IN' },
          { text: activeLesson.expectedEnglish, lang: 'en-US' },
        ]);
        setAlexState('correcting');
      }
    }
  };

  // Free Speaking Studio handlers
  useEffect(() => {
    if (prepSeconds <= 0) return undefined;
    const t = setTimeout(() => setPrepSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [prepSeconds]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const startStudioSpeaking = async () => {
    setMicError('');
    setTranscript('');
    setDurationSec(0);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl('');
    }

    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        const recorder = new MediaRecorder(stream);
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.push(e.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: 'audio/webm' });
          setAudioUrl(URL.createObjectURL(blob));
          stream.getTracks().forEach((tr) => tr.stop());
        };
        mediaRecorderRef.current = recorder;
        recorder.start();
      }

      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.lang = 'en-US';
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = (ev) => {
          const text = Array.from(ev.results)
            .map((r) => r[0]?.transcript || '')
            .join(' ');
          setTranscript(text);
        };
        recognitionRef.current = rec;
        rec.start();
      }

      setIsRecording(true);
      timerRef.current = setInterval(() => {
        setDurationSec((d) => d + 1);
      }, 1000);
    } catch {
      setMicError('Microphone access denied or unavailable. You can still practice speaking aloud.');
    }
  };

  const stopStudioSpeaking = () => {
    setIsRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    recordSpeaking(topic.id, durationSec || 5);
  };

  const lowerTranscript = transcript.toLowerCase();
  const matchedKeywords = useMemo(
    () => topic.keywords.filter((k) => lowerTranscript.includes(k.toLowerCase())),
    [topic.keywords, lowerTranscript]
  );

  const effectiveAlexState = isSpeaking ? 'talking' : alexState;

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-8">
      {/* Top Header */}
      <section className="animate-rise-in rounded-3xl border-b-4 border-[#15803D] bg-gradient-to-br from-[#22C55E] to-[#16A34A] p-5 text-white shadow-lg sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
              Speaking Academy • Teacher Alex
            </span>
            <h1 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
              Speak English With Alex
            </h1>
            <p className="mt-0.5 text-xs font-semibold text-emerald-50">
              {fluency.speaking.completedIds.length} exercises • {Math.round(fluency.speaking.totalSeconds / 60)} min practiced
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateTeacherSetting({ soundEnabled: !teacherSettings.soundEnabled })}
              aria-label="Toggle teacher sound"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white hover:bg-white/30"
            >
              {teacherSettings.soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowSettings((s) => !s)}
              aria-label="Teacher voice and animation settings"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white/20 px-3 text-xs font-extrabold text-white hover:bg-white/30"
            >
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </section>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setTab('alex')}
          className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
            tab === 'alex'
              ? 'bg-[#0B1324] text-white dark:bg-emerald-500 dark:text-slate-950'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          Teacher Alex (Guided)
        </button>
        <button
          type="button"
          onClick={() => setTab('studio')}
          className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
            tab === 'studio'
              ? 'bg-[#0B1324] text-white dark:bg-emerald-500 dark:text-slate-950'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          Free Speaking Studio ({SPEAKING_TOPICS.length})
        </button>
      </div>

      {/* Teacher Settings Panel */}
      {showSettings && (
        <section className="animate-pop-in space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
              <SlidersHorizontal className="h-4 w-4 text-emerald-500" />
              Alex Voice &amp; Character Settings
            </h2>
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              aria-label="Close settings"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                English Voice ({englishVoices.length} available)
              </label>
              <select
                value={teacherSettings.englishVoiceURI}
                onChange={(e) => updateTeacherSetting({ englishVoiceURI: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">Auto (Prefer en-US)</option>
                {englishVoices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Hindi Voice ({hindiVoices.length} available)
              </label>
              <select
                value={teacherSettings.hindiVoiceURI}
                onChange={(e) => updateTeacherSetting({ hindiVoiceURI: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">
                  {hasHindiVoice ? 'Auto Hindi Voice' : 'No system Hindi voice found'}
                </option>
                {hindiVoices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Playback Speed
              </label>
              <div className="mt-1 flex gap-2">
                {[
                  { label: 'Slow', val: 0.72 },
                  { label: 'Normal', val: 0.95 },
                  { label: 'Fast', val: 1.15 },
                ].map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => updateTeacherSetting({ speed: s.val })}
                    className={`flex-1 rounded-xl py-2 text-xs font-bold ${
                      teacherSettings.speed === s.val
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Voice Gender Filter
              </label>
              <div className="mt-1 flex gap-2">
                {['all', 'female', 'male'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => updateTeacherSetting({ gender: g })}
                    className={`flex-1 rounded-xl py-2 text-xs font-bold capitalize ${
                      teacherSettings.gender === g
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            {[
              { key: 'soundEnabled', label: 'Teacher Sound' },
              { key: 'autoSpeak', label: 'Auto-Speak Lessons' },
              { key: 'animationsEnabled', label: 'Character Animations' },
            ].map((tog) => (
              <button
                key={tog.key}
                type="button"
                onClick={() => updateTeacherSetting({ [tog.key]: !teacherSettings[tog.key] })}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                  teacherSettings[tog.key]
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {tog.label}: {teacherSettings[tog.key] ? 'ON' : 'OFF'}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* TAB A — TEACHER ALEX GUIDED SPEAKING */}
      {tab === 'alex' && (
        <section className="space-y-5 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          {/* Exercise Progress & Topic */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                {activeLesson.topic} • {activeLesson.difficulty}
              </span>
              <span className="tabular-nums text-xs font-extrabold text-slate-500">
                Attempt #{speakingSkill.totalAttempted + 1} • Practice continues!
              </span>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={speakingSkill.difficulty}
                onChange={(e) => setSkillDifficulty('speaking', e.target.value)}
                aria-label="Speaking difficulty"
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {DIFFICULTY_TIERS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => toggleSkillRevisionMode('speaking')}
                className="rounded-xl bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {speakingSkill.allowRevisionRepeat ? 'Revision: ON' : 'No-Repeat: ON'}
              </button>
            </div>
          </div>

          {/* Center Character + Speech Bubble */}
          <div className="flex flex-col items-center gap-4 rounded-3xl bg-[#FAF8F5] p-5 dark:bg-slate-950/70 sm:flex-row sm:items-center">
            <AlexTeacher
              state={effectiveAlexState}
              mouthShape={mouthShape}
              animationsEnabled={teacherSettings.animationsEnabled}
              className="h-44 w-44 shrink-0"
            />

            <div className="flex-1 space-y-3 text-center sm:text-left">
              <div className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  Alex says:
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {safeText(alexSpeechText, safeText(activeLesson?.introHindi))}
                </p>
                <p className="mt-2.5 text-lg font-extrabold text-slate-900 dark:text-white">
                  &ldquo;{safeText(activeLesson?.hindi, 'कृपया नया प्रश्न लोड करें।')}&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <button
                  type="button"
                  disabled={!ttsSupported || !teacherSettings.soundEnabled}
                  onClick={playLessonPrompt}
                  className="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-40"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>{isSpeaking ? 'Speaking...' : 'Listen / Replay'}</span>
                </button>

                {isSpeaking && (
                  <button
                    type="button"
                    onClick={stopTeacherSpeech}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-500 px-3 py-2 text-xs font-bold text-white"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span>Stop</span>
                  </button>
                )}

                {!ttsSupported && (
                  <span className="text-[11px] font-semibold text-amber-600">
                    Speech synthesis unavailable in this browser.
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Microphone + Recognized Sentence Input */}
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200/80 p-4 dark:border-slate-800">
            <button
              type="button"
              disabled={!recognitionSupported || isMicActive}
              onClick={handleAlexMic}
              aria-label="Speak your English answer"
              className={`btn-tactile flex h-16 w-16 items-center justify-center rounded-full border-b-4 text-white shadow-md transition disabled:opacity-45 ${
                isMicActive
                  ? 'animate-pulse-ring border-rose-700 bg-rose-500'
                  : 'border-[#15803D] bg-[#22C55E] hover:bg-emerald-400'
              }`}
            >
              <Mic className="h-7 w-7" />
            </button>

            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {!recognitionSupported
                ? 'Speech recognition unavailable — type your English translation below'
                : isMicActive
                ? 'Alex is listening... speak in English'
                : 'Tap mic & speak the English sentence'}
            </p>

            {alexMicError && (
              <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{alexMicError}</span>
              </p>
            )}

            <div className="flex w-full min-w-0 gap-2">
              <input
                type="text"
                value={learnerInput}
                onChange={(e) => setLearnerInput(e.target.value)}
                placeholder="Your English sentence..."
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="button"
                disabled={!learnerInput.trim()}
                onClick={() => evaluateAnswer()}
                className="btn-tactile shrink-0 rounded-xl border-b-4 border-[#15803D] bg-[#22C55E] px-4 py-2 text-xs font-extrabold text-white disabled:opacity-40"
              >
                Check
              </button>
            </div>
          </div>

          {/* Feedback Area */}
          {feedback && (
            <div
              className={`animate-pop-in space-y-2.5 rounded-2xl border p-4 ${
                feedback.isCorrect
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-100'
                  : 'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-extrabold">
                  <CheckCircle2
                    className={`h-4 w-4 ${
                      feedback.isCorrect ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                  />
                  <span>{feedback.reaction}</span>
                </p>
                <span className="tabular-nums rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-extrabold text-slate-800">
                  {feedback.score}% match
                </span>
              </div>

              <p className="text-xs font-semibold">
                Correct English:{' '}
                <strong className="text-sm">{activeLesson.expectedEnglish}</strong>
              </p>
              <p className="text-xs">{activeLesson.explanationHindi}</p>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={!ttsSupported}
                  onClick={() =>
                    speakSequence([{ text: activeLesson.expectedEnglish, lang: 'en-US' }])
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-2xs"
                >
                  <Volume2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Hear Correct English</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFeedback(null);
                    setLearnerInput('');
                    setAlexState('idle');
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-2xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Repeat</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopTeacherSpeech();
                    const nextEx = generateNextSpeakingExercise(getSkillState('speaking'));
                    if (isValidSpeakingExercise(nextEx)) {
                      setActiveLesson(nextEx);
                      setLessonIdx((prev) => prev + 1);
                    }
                  }}
                  className="rounded-xl bg-[#0B1324] px-4 py-1.5 text-xs font-extrabold text-white dark:bg-emerald-500 dark:text-slate-950"
                >
                  Next Question →
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB B — FREE SPEAKING STUDIO (Preserved) */}
      {tab === 'studio' && (
        <>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar">
            {SPEAKING_TOPICS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedId(t.id);
                  setTranscript('');
                  setMicError('');
                }}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                  t.id === topic.id
                    ? 'bg-[#0B1324] text-white dark:bg-emerald-500 dark:text-slate-950'
                    : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {t.category}
              </button>
            ))}
          </div>

          <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-sky-50 px-3 py-1 text-[11px] font-extrabold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                {topic.category}
              </span>
              <button
                type="button"
                onClick={() => setShowHindi((p) => !p)}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400"
              >
                {showHindi ? 'Hide Hindi' : 'Show Hindi'}
              </button>
            </div>

            <h2 className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white">
              {topic.title}
            </h2>
            {showHindi && (
              <p className="mt-1.5 text-sm font-medium text-slate-600 dark:text-slate-300">
                {topic.hindiExplanation}
              </p>
            )}

            <div className="mt-4 space-y-2 rounded-2xl bg-[#FAF8F5] p-4 dark:bg-slate-950">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                Helpful Starters
              </p>
              {topic.prompts.map((p) => (
                <p key={p} className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  • {p}
                </p>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setPrepSeconds(30)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Timer className="h-4 w-4 text-amber-500" />
                <span>{prepSeconds > 0 ? `Prep: ${prepSeconds}s` : '30s Prep Timer'}</span>
              </button>

              {!isRecording ? (
                <button
                  type="button"
                  onClick={startStudioSpeaking}
                  className="btn-tactile inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#15803D] bg-[#22C55E] px-5 py-2.5 text-xs font-extrabold text-white"
                >
                  <Mic className="h-4 w-4" />
                  <span>Start Speaking</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopStudioSpeaking}
                  className="btn-tactile inline-flex items-center gap-2 rounded-2xl border-b-4 border-rose-700 bg-rose-500 px-5 py-2.5 text-xs font-extrabold text-white"
                >
                  <Square className="h-4 w-4 fill-current" />
                  <span>Stop ({durationSec}s)</span>
                </button>
              )}

              {transcript && (
                <button
                  type="button"
                  onClick={() => {
                    setTranscript('');
                    setDurationSec(0);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-500"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {micError && (
              <p className="mt-3 text-xs font-semibold text-rose-600 dark:text-rose-400">
                {micError}
              </p>
            )}

            {audioUrl && (
              <div className="mt-4 rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <Play className="h-3.5 w-3.5 text-emerald-500" />
                  Replay Your Recording
                </p>
                <audio controls src={audioUrl} className="w-full" />
              </div>
            )}

            {transcript && (
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  Transcript • Matched {matchedKeywords.length}/{topic.keywords.length} target words
                </p>
                <p className="mt-1.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                  {transcript}
                </p>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
