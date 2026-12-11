import { useEffect, useRef, useState } from 'react';
import { Mic, Play, RotateCcw, Square, Timer } from 'lucide-react';
import { SPEAKING_TOPICS } from '../data/fluency/speakingConversationData';
import { useFluency } from '../context/FluencyContext';

export default function SpeakingAcademyPage() {
  const { fluency, recordSpeaking } = useFluency();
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

  const topic = SPEAKING_TOPICS.find((t) => t.id === selectedId) || SPEAKING_TOPICS[0];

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

  const startSpeaking = async () => {
    setMicError('');
    setTranscript('');
    setDurationSec(0);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl('');
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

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
      setMicError('Microphone access denied or unavailable. You can still practice speaking aloud using the prompts.');
    }
  };

  const stopSpeaking = () => {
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
  const matchedKeywords = topic.keywords.filter((k) =>
    lowerTranscript.includes(k.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      <section className="animate-rise-in rounded-3xl border-b-4 border-sky-700 bg-gradient-to-br from-sky-500 to-blue-600 p-5 text-white shadow-lg sm:p-6">
        <span className="inline-block rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
          Speaking Academy
        </span>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
          Real-World Speaking Studio
        </h1>
        <p className="mt-1 text-xs font-semibold text-sky-50">
          {fluency.speaking.completedIds.length}/{SPEAKING_TOPICS.length} topics • {Math.round(fluency.speaking.totalSeconds / 60)} min practiced
        </p>
      </section>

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
              onClick={startSpeaking}
              className="btn-tactile inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#15803D] bg-[#22C55E] px-5 py-2.5 text-xs font-extrabold text-white"
            >
              <Mic className="h-4 w-4" />
              <span>Start Speaking</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopSpeaking}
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
    </div>
  );
}
