import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Mic,
  RotateCcw,
  Send,
  Settings,
  SlidersHorizontal,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ENCOURAGING_REACTIONS,
  POSITIVE_REACTIONS,
} from '../data/fluency/teacherLessonsData';
import { useFluency } from '../context/FluencyContext';
import { useTeacherSpeech } from '../hooks/useTeacherSpeech';
import { computeSpeechMatchScore } from '../utils/speechMatch';
import { generateNextSpeakingExercise } from '../utils/generators/speakingGenerator';
import { DIFFICULTY_TIERS } from '../utils/unlimitedEngine';
import { isValidSpeakingExercise, safeText } from '../utils/exerciseContract';
import {
  generateFreeSpeakingTurn,
  WELCOME_MESSAGE_TEXT,
} from '../utils/freeSpeakingEngine';
import EmmaTeacher from '../components/speaking/EmmaTeacher';

const TEACHER_SETTINGS_KEY = 'shabdsetu_teacher_settings_v2';

const DEFAULT_TEACHER_SETTINGS = {
  englishVoiceURI: '',
  hindiVoiceURI: '',
  speed: 0.95,
  soundEnabled: true,
  autoSpeak: false,
  animationsEnabled: true,
  gender: 'female',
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

  const [searchParams, setSearchParams] = useSearchParams();
  const speakingSkill = getSkillState('speaking');
  const [tab, setTab] = useState(() =>
    searchParams.get('tab') === 'studio' ? 'studio' : 'alex'
  ); // 'alex' | 'studio'

  useEffect(() => {
    const qp = searchParams.get('tab');
    if (qp === 'studio' && tab !== 'studio') {
      setTab('studio');
    } else if (qp === 'guided' && tab !== 'alex') {
      setTab('alex');
    }
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps
  const [teacherSettings, setTeacherSettings] = useState(loadTeacherSettings);
  const [showSettings, setShowSettings] = useState(false);

  // Teacher Alex unlimited guided state
  const [lessonIdx, setLessonIdx] = useState(0);
  const [activeLesson, setActiveLesson] = useState(() => {
    try {
      const saved = window.sessionStorage.getItem('shabdsetu_active_speaking_ex_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (isValidSpeakingExercise(parsed) && !parsed.hindi.includes('/')) return parsed;
      }
    } catch {
      // ignore
    }
    return generateNextSpeakingExercise(getSkillState('speaking'));
  });
  const [alexState, setAlexState] = useState('idle'); // idle | greeting | speaking | listening | thinking | happy | encouraging | celebrating
  const [greetingBanner, setGreetingBanner] = useState('');
  const [learnerInput, setLearnerInput] = useState('');
  const [isMicActive, setIsMicActive] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [feedback, setFeedback] = useState(null); // { isCorrect, reaction }
  const [alexMicError, setAlexMicError] = useState('');
  const [sessionStats, setSessionStats] = useState({ attempted: 0, correct: 0 });
  const [sessionSeconds, setSessionSeconds] = useState(0);

  const alexRecRef = useRef(null);

  // Free Speaking Studio state (persisted locally)
  const FREE_SESSION_KEY = 'shabdsetu_free_speaking_session_v1';
  const createWelcomeSession = () => ({
    messages: [
      {
        id: 'welcome-1',
        role: 'alex',
        text: WELCOME_MESSAGE_TEXT,
        feedback: null,
      },
    ],
    usedFollowUps: [],
  });

  const [studioSession, setStudioSession] = useState(() => {
    try {
      const saved = window.localStorage.getItem(FREE_SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.messages) && parsed.messages.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return createWelcomeSession();
  });
  const [studioInput, setStudioInput] = useState('');
  const [studioListening, setStudioListening] = useState(false);
  const [studioMicError, setStudioMicError] = useState('');

  const studioRecRef = useRef(null);
  const chatEndRef = useRef(null);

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

  const updateTeacherSetting = (patch) => {
    setTeacherSettings((prev) => ({ ...prev, ...patch }));
  };

  // Track active session duration in seconds
  useEffect(() => {
    const id = setInterval(() => {
      setSessionSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const formatSessionTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  // One-time natural human greeting when opening Speaking Academy
  useEffect(() => {
    const GREETING_KEY = 'shabdsetu_emma_greeted_v1';
    const GREETING_TEXT =
      "Hi! I'm Emma. It's great to see you. Let's practice English together!";
    let alreadyGreeted = false;
    try {
      alreadyGreeted = window.sessionStorage.getItem(GREETING_KEY) === '1';
    } catch {
      // ignore
    }
    if (alreadyGreeted) return undefined;

    try {
      window.sessionStorage.setItem(GREETING_KEY, '1');
    } catch {
      // ignore
    }

    let cancelled = false;
    const runGreeting = async () => {
      setAlexState('greeting');
      setGreetingBanner(GREETING_TEXT);
      if (ttsSupported && teacherSettings.soundEnabled) {
        await speakSequence([{ text: GREETING_TEXT, lang: 'en-US' }]);
      }
      if (!cancelled) {
        setTimeout(() => {
          if (!cancelled) {
            setAlexState((prev) => (prev === 'greeting' ? 'idle' : prev));
            setGreetingBanner('');
          }
        }, 1600);
      }
    };
    runGreeting();

    return () => {
      cancelled = true;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Speak only the Hindi prompt cleanly (no repetitive teacher intro)
  const playLessonPrompt = async () => {
    if (!ttsSupported || !teacherSettings.soundEnabled || !isValidSpeakingExercise(activeLesson)) {
      return;
    }
    const hindiPrompt = safeText(activeLesson.hindi);
    if (!hindiPrompt) return;
    setGreetingBanner('');
    setAlexState('speaking');
    await speakSequence([{ text: hindiPrompt, lang: 'hi-IN' }]);
    setAlexState((prev) => (prev === 'speaking' ? 'idle' : prev));
  };

  useEffect(() => {
    try {
      if (isValidSpeakingExercise(activeLesson)) {
        window.sessionStorage.setItem(
          'shabdsetu_active_speaking_ex_v2',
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
    setIsChecking(false);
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
    setGreetingBanner('');
    setAlexMicError('');
    setFeedback(null);

    try {
      const rec = new SpeechRecognition();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      alexRecRef.current = rec;
      setIsMicActive(true);
      setAlexState('listening');

      rec.onresult = (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript || '';
        setIsMicActive(false);
        setLearnerInput(spoken);
        if (spoken) {
          setAlexState('thinking');
          setTimeout(() => evaluateAnswer(spoken), 180);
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
    if (!clean || isChecking) return;
    setGreetingBanner('');
    setIsChecking(true);
    setAlexState('thinking');

    const normalized = clean.toLowerCase().replace(/[.,!?']/g, '').trim();
    const variantMatch = activeLesson.acceptedVariants.some(
      (v) => v.replace(/[.,!?']/g, '') === normalized
    );
    const matchObj = computeSpeechMatchScore(activeLesson.expectedEnglish, clean);
    const score = variantMatch ? 100 : matchObj?.score ?? 0;
    const isCorrect = variantMatch || score >= 82;

    setSessionStats((prev) => ({
      attempted: prev.attempted + 1,
      correct: prev.correct + (isCorrect ? 1 : 0),
    }));

    if (isCorrect) {
      const reaction =
        POSITIVE_REACTIONS[(lessonIdx + clean.length) % POSITIVE_REACTIONS.length];
      setFeedback({ isCorrect: true, reaction });
      setAlexState('happy');
      setIsChecking(false);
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
        setAlexState('speaking');
        await speakSequence([{ text: reaction, lang: 'en-US' }]);
        setAlexState('happy');
      }
    } else {
      const reaction =
        ENCOURAGING_REACTIONS[(lessonIdx + clean.length) % ENCOURAGING_REACTIONS.length];
      setFeedback({ isCorrect: false, reaction });
      setAlexState('encouraging');
      setIsChecking(false);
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
        setAlexState('speaking');
        await speakSequence([
          { text: activeLesson.expectedEnglish, lang: 'en-US' },
        ]);
        setAlexState('encouraging');
      }
    }
  };

  // Persist Free Speaking Studio conversation locally
  useEffect(() => {
    try {
      window.localStorage.setItem(FREE_SESSION_KEY, JSON.stringify(studioSession));
    } catch {
      // ignore
    }
  }, [studioSession]);

  useEffect(() => {
    if (tab === 'studio') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [studioSession.messages.length, tab]);

  useEffect(() => {
    return () => {
      stopTeacherSpeech();
      if (alexRecRef.current) {
        try {
          alexRecRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (studioRecRef.current) {
        try {
          studioRecRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const submitStudioMessage = async (rawText, speechConfidence = null) => {
    const clean = safeText(rawText ?? studioInput);
    if (!clean) return;

    stopTeacherSpeech();
    setStudioMicError('');
    setStudioInput('');
    setAlexState('thinking');

    const turnIndex = studioSession.messages.filter((m) => m.role === 'user').length;
    const reply = generateFreeSpeakingTurn({
      userText: clean,
      usedFollowUps: studioSession.usedFollowUps || [],
      turnIndex,
    });

    if (!reply) {
      setAlexState('idle');
      return;
    }

    const userMsg = {
      id: `fs-user-${Date.now()}`,
      role: 'user',
      text: clean,
    };

    const alexMsg = {
      id: reply.id,
      role: 'alex',
      text: reply.alexReplyText,
      feedback: reply.hasMistake
        ? {
            hasMistake: true,
            correctedSentence: reply.correctedSentence,
            hindiTip: reply.hindiTip,
          }
        : null,
    };

    setStudioSession((prev) => ({
      messages: [...prev.messages, userMsg, alexMsg],
      usedFollowUps: [...(prev.usedFollowUps || []), reply.followUp].slice(-40),
    }));

    const wordCount = clean.split(/\s+/).filter(Boolean).length;
    recordSpeaking('free-speaking', Math.max(6, wordCount * 2));

    const endState = reply.hasMistake ? 'encouraging' : 'happy';
    if (teacherSettings.soundEnabled && ttsSupported) {
      setAlexState('speaking');
      const speechQueue = reply.hasMistake
        ? [
            { text: reply.correctedSentence, lang: 'en-US' },
            { text: reply.followUp, lang: 'en-US' },
          ]
        : [{ text: reply.alexReplyText, lang: 'en-US' }];
      await speakSequence(speechQueue);
      setAlexState(endState);
      setTimeout(() => {
        setAlexState((prev) => (prev === endState ? 'idle' : prev));
      }, 1800);
    } else {
      setAlexState(endState);
      setTimeout(() => {
        setAlexState((prev) => (prev === endState ? 'idle' : prev));
      }, 1800);
    }
  };

  const toggleStudioMic = () => {
    if (studioListening) {
      try {
        studioRecRef.current?.stop();
      } catch {
        // ignore
      }
      setStudioListening(false);
      setAlexState('idle');
      return;
    }

    if (!SpeechRecognition) {
      setStudioMicError('Speech recognition is unavailable in this browser. Type your message below.');
      return;
    }

    stopTeacherSpeech();
    setStudioMicError('');

    try {
      const rec = new SpeechRecognition();
      rec.lang = 'en-US';
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      studioRecRef.current = rec;
      setStudioListening(true);
      setAlexState('listening');

      let finalTranscript = '';
      let finalConfidence = null;

      rec.onresult = (ev) => {
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
          const piece = ev.results[i]?.[0]?.transcript || '';
          if (ev.results[i].isFinal) {
            finalTranscript += `${piece} `;
            const conf = ev.results[i]?.[0]?.confidence;
            if (typeof conf === 'number' && conf > 0) {
              finalConfidence = conf;
            }
          } else {
            interim += piece;
          }
        }
        const combined = `${finalTranscript}${interim}`.trim();
        if (combined) setStudioInput(combined);
      };

      rec.onerror = (ev) => {
        setStudioListening(false);
        setAlexState('idle');
        setStudioMicError(
          ev?.error === 'not-allowed'
            ? 'Microphone permission denied. Please allow mic access or type your message below.'
            : 'Could not hear clearly. Please try again or type below.'
        );
      };

      rec.onend = () => {
        setStudioListening(false);
        const textToSubmit = finalTranscript.trim();
        if (textToSubmit) {
          submitStudioMessage(textToSubmit, finalConfidence);
        } else {
          setAlexState('idle');
        }
      };

      rec.start();
    } catch {
      setStudioListening(false);
      setAlexState('idle');
      setStudioMicError('Unable to start microphone. You can type your message below.');
    }
  };

  const resetStudioConversation = () => {
    stopTeacherSpeech();
    setStudioListening(false);
    setStudioMicError('');
    setStudioInput('');
    setAlexState('idle');
    setStudioSession(createWelcomeSession());
  };

  const effectiveAlexState =
    isMicActive || studioListening
      ? 'listening'
      : isSpeaking
      ? alexState === 'greeting'
        ? 'greeting'
        : 'speaking'
      : alexState;

  return (
    <div className="mx-auto max-w-4xl space-y-3.5 pb-24 sm:space-y-4 sm:pb-8">
      {/* Compact Top Header */}
      <section className="animate-rise-in rounded-3xl border border-slate-800/80 bg-gradient-to-r from-[#0B1324] via-[#101C36] to-[#0D2129] px-4 py-3.5 text-white shadow-lg sm:px-5 sm:py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-extrabold tracking-tight sm:text-xl">
              Speaking Academy
            </h1>
            <p className="text-[11px] font-medium text-emerald-300/90">
              {fluency.speaking.completedIds.length} completed • {Math.round(fluency.speaking.totalSeconds / 60)} min practiced
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => updateTeacherSetting({ soundEnabled: !teacherSettings.soundEnabled })}
              aria-label="Toggle teacher sound"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
            >
              {teacherSettings.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-300" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowSettings((s) => !s)}
              aria-label="Teacher voice and animation settings"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-2.5 text-xs font-extrabold text-white hover:bg-white/20"
            >
              <Settings className="h-4 w-4 text-emerald-400" />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>
        </div>
      </section>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => {
            stopTeacherSpeech();
            setTab('alex');
            setSearchParams({}, { replace: true });
          }}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold transition ${
            tab === 'alex'
              ? 'bg-[#0B1324] text-white shadow-sm dark:bg-emerald-500 dark:text-slate-950'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Mic className="h-4 w-4" />
          <span>Teacher Emma (Guided)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            stopTeacherSpeech();
            setTab('studio');
            setSearchParams({ tab: 'studio' }, { replace: true });
          }}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold transition ${
            tab === 'studio'
              ? 'bg-[#0B1324] text-white shadow-sm dark:bg-emerald-500 dark:text-slate-950'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <MessageCircle className="h-4 w-4" />
          <span>Free Speaking Studio</span>
        </button>
      </div>

      {/* Teacher Settings Panel */}
      {showSettings && (
        <section className="animate-pop-in space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
              <SlidersHorizontal className="h-4 w-4 text-emerald-500" />
              Emma Voice &amp; Character Settings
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
        <section className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
          {/* Session Stats & Settings Bar (No grammar topic/tense label leaked before answering) */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
              <span className="tabular-nums rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                Attempted: {sessionStats.attempted}
              </span>
              <span className="tabular-nums rounded-lg bg-emerald-50 px-2 py-1 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                Correct: {sessionStats.correct}
              </span>
              <span className="tabular-nums rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                {formatSessionTime(sessionSeconds)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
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
                title="When OFF, avoids repeating questions already attempted in your practice history"
                className="rounded-xl bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {speakingSkill.allowRevisionRepeat
                  ? 'Repeat questions: ON'
                  : 'Repeat questions: OFF'}
              </button>
            </div>
          </div>

          {/* Teacher Emma + Single Hindi Prompt (uncropped object-contain portrait) */}
          <div className="flex flex-col items-center gap-4 rounded-2xl bg-[#FAF8F5] p-4 dark:bg-slate-950/70 sm:flex-row sm:items-center sm:p-5">
            <EmmaTeacher
              state={effectiveAlexState}
              mouthShape={mouthShape}
              isVoiceActive={isSpeaking}
              animationsEnabled={teacherSettings.animationsEnabled}
              className="w-40 sm:w-48"
            />

            <div className="flex-1 space-y-3 text-center sm:text-left">
              {greetingBanner && (
                <p className="animate-pop-in rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200">
                  {greetingBanner}
                </p>
              )}
              <p className="text-lg font-extrabold leading-snug text-slate-900 dark:text-white sm:text-xl">
                {safeText(activeLesson?.hindi, 'कृपया नया प्रश्न लोड करें।')}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <button
                  type="button"
                  disabled={!ttsSupported || !teacherSettings.soundEnabled}
                  onClick={playLessonPrompt}
                  className="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-40"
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

          {/* Microphone + Enter-Submittable Input */}
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200/80 p-3.5 dark:border-slate-800 sm:p-4">
            <button
              type="button"
              disabled={!recognitionSupported || isMicActive}
              onClick={handleAlexMic}
              aria-label="Speak your English answer"
              className={`btn-tactile flex h-14 w-14 items-center justify-center rounded-full border-b-4 text-white shadow-md transition disabled:opacity-45 sm:h-16 sm:w-16 ${
                isMicActive
                  ? 'animate-pulse-ring border-rose-700 bg-rose-500'
                  : 'border-[#15803D] bg-[#22C55E] hover:bg-emerald-400'
              }`}
            >
              <Mic className="h-6 w-6 sm:h-7 sm:w-7" />
            </button>

            <p className="text-center text-xs font-bold text-slate-600 dark:text-slate-300">
              {!recognitionSupported
                ? 'Speech recognition unavailable — type your English answer below'
                : isMicActive
                ? 'Emma is listening... speak in English'
                : 'Tap mic or type your English response'}
            </p>

            {alexMicError && (
              <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{alexMicError}</span>
              </p>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!isChecking && learnerInput.trim()) {
                  evaluateAnswer();
                }
              }}
              className="flex w-full min-w-0 gap-2"
            >
              <input
                type="text"
                value={learnerInput}
                onChange={(e) => setLearnerInput(e.target.value)}
                placeholder="Say or type in English..."
                aria-label="Your English answer"
                className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                disabled={!learnerInput.trim() || isChecking}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                  !learnerInput.trim() || isChecking
                    ? 'cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                    : 'btn-tactile border-b-2 border-[#15803D] bg-[#22C55E] text-white shadow-sm hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-400'
                }`}
              >
                {isChecking ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Checking...</span>
                  </>
                ) : (
                  <span>Check</span>
                )}
              </button>
            </form>
          </div>

          {/* Concise Honest Feedback Area */}
          {feedback && (
            <div
              className={`animate-pop-in space-y-2.5 rounded-2xl border p-4 ${
                feedback.isCorrect
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-100'
                  : 'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100'
              }`}
            >
              <p className="flex items-center gap-1.5 text-sm font-extrabold">
                <CheckCircle2
                  className={`h-4 w-4 ${
                    feedback.isCorrect ? 'text-emerald-600' : 'text-amber-600'
                  }`}
                />
                <span>{feedback.isCorrect ? feedback.reaction : 'Let’s refine that:'}</span>
              </p>

              {!feedback.isCorrect && (
                <>
                  <p className="text-xs font-semibold">
                    Correct English:{' '}
                    <strong className="text-sm">{activeLesson.expectedEnglish}</strong>
                  </p>
                  <p className="text-xs">
                    <span className="font-bold">Hindi Tip: </span>
                    {activeLesson.explanationHindi}
                  </p>
                </>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                {!feedback.isCorrect && (
                  <>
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
                  </>
                )}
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

      {/* TAB B — FREE SPEAKING STUDIO */}
      {tab === 'studio' && (
        <section className="overflow-hidden rounded-3xl border border-emerald-500/20 bg-[#0B1324] text-white shadow-xl">
          {/* Studio Header with Animated Alex */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-[#0F1B33] to-[#0B1324] px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <EmmaTeacher
                state={effectiveAlexState}
                mouthShape={mouthShape}
                isVoiceActive={isSpeaking}
                animationsEnabled={teacherSettings.animationsEnabled}
                className="w-16 sm:w-20"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-extrabold text-white sm:text-base">
                    Emma — Free Speaking Studio
                  </h2>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      studioListening
                        ? 'animate-ping bg-rose-400'
                        : isSpeaking
                        ? 'animate-pulse bg-emerald-400'
                        : 'bg-emerald-400'
                    }`}
                  />
                </div>
                <p className="text-[11px] font-medium text-slate-300">
                  {studioListening
                    ? 'Listening to your English...'
                    : 'Talk naturally on any topic — voice or text'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={resetStudioConversation}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5 text-emerald-400" />
              <span>New Topic</span>
            </button>
          </div>

          {/* Conversation Thread */}
          <div className="max-h-[460px] space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
            {studioSession.messages.map((msg) =>
              msg.role === 'user' ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-gradient-to-br from-emerald-500 to-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md sm:max-w-[75%]">
                    {safeText(msg.text)}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex flex-col items-start gap-2.5">
                  <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-white/10 bg-slate-900/90 px-4 py-3 shadow-md sm:max-w-[82%]">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 text-sm leading-relaxed text-slate-100">
                        {msg.feedback?.hasMistake && (
                          <>
                            <p className="font-semibold text-emerald-300">
                              <span className="text-xs font-bold text-slate-400">Correct sentence: </span>
                              {msg.feedback.correctedSentence}
                            </p>
                            <p className="text-xs font-medium text-amber-200">
                              <span className="font-bold text-amber-300">Hindi Tip: </span>
                              {msg.feedback.hindiTip}
                            </p>
                          </>
                        )}
                        <p className="font-semibold text-white">
                          {safeText(msg.text, WELCOME_MESSAGE_TEXT)}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!ttsSupported || !teacherSettings.soundEnabled}
                        onClick={async () => {
                          stopTeacherSpeech();
                          setAlexState('talking');
                          await speakSequence([{ text: msg.text, lang: 'en-US' }]);
                          setAlexState('idle');
                        }}
                        aria-label="Play Emma response"
                        className="shrink-0 rounded-lg bg-white/10 p-1.5 text-emerald-300 transition hover:bg-white/20 disabled:opacity-40"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Bottom Voice + Text Input Bar */}
          <div className="border-t border-white/10 bg-[#080F1D] px-4 py-3.5 sm:px-6">
            {studioListening && (
              <div className="mb-2.5 flex items-center justify-center gap-2 text-xs font-bold text-emerald-300">
                <span className="flex items-end gap-0.5">
                  <span className="h-2.5 w-1 animate-bounce rounded-full bg-emerald-400" />
                  <span className="h-4 w-1 animate-bounce rounded-full bg-emerald-400 [animation-delay:120ms]" />
                  <span className="h-3 w-1 animate-bounce rounded-full bg-emerald-400 [animation-delay:240ms]" />
                </span>
                <span>Listening... speak naturally in English</span>
              </div>
            )}

            {studioMicError && (
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{studioMicError}</span>
              </p>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitStudioMessage(studioInput, null);
              }}
              className="flex items-center gap-2"
            >
              <button
                type="button"
                onClick={toggleStudioMic}
                aria-label={studioListening ? 'Stop listening' : 'Speak with microphone'}
                className={`btn-tactile flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-b-2 text-white transition ${
                  studioListening
                    ? 'animate-pulse-ring border-rose-700 bg-rose-500'
                    : 'border-[#15803D] bg-[#22C55E] hover:bg-emerald-400'
                }`}
              >
                {studioListening ? (
                  <Square className="h-4 w-4 fill-current" />
                ) : (
                  <Mic className="h-5 w-5" />
                )}
              </button>

              <input
                type="text"
                value={studioInput}
                onChange={(e) => setStudioInput(e.target.value)}
                placeholder={
                  recognitionSupported
                    ? 'Speak or type in English...'
                    : 'Type in English...'
                }
                className="min-w-0 flex-1 rounded-2xl border border-white/15 bg-slate-900 px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
              />

              <button
                type="submit"
                disabled={!studioInput.trim()}
                aria-label="Send message"
                className="btn-tactile flex h-11 shrink-0 items-center gap-1.5 rounded-2xl border-b-2 border-[#15803D] bg-[#22C55E] px-4 text-xs font-extrabold text-white transition hover:bg-emerald-400 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </section>
      )}
    </div>
  );
}
