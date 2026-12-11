import { useEffect, useState } from 'react';
import { Hand, Sparkles } from 'lucide-react';
import emmaPortrait from '../../assets/emma-teacher.jpg';

const MOUTH_RIG = {
  closed: { open: false, ry: 0, rx: 0, jawDrop: 0 },
  smile: { open: false, ry: 0, rx: 0, jawDrop: 0 },
  'slightly-open': { open: true, ry: 1.05, rx: 2.8, jawDrop: 0.35 },
  open: { open: true, ry: 1.85, rx: 3.3, jawDrop: 0.85 },
  wide: { open: true, ry: 1.45, rx: 4.1, jawDrop: 0.65 },
};

const STATE_RING = {
  idle: 'ring-emerald-400/25 shadow-[0_8px_24px_rgba(11,19,36,0.28)]',
  greeting: 'ring-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.45)]',
  speaking: 'ring-emerald-400 shadow-[0_0_26px_rgba(16,185,129,0.48)]',
  talking: 'ring-emerald-400 shadow-[0_0_26px_rgba(16,185,129,0.48)]',
  listening: 'ring-emerald-300 shadow-[0_0_22px_rgba(52,211,153,0.42)]',
  thinking: 'ring-sky-400/60 shadow-[0_0_20px_rgba(56,189,248,0.28)]',
  happy: 'ring-emerald-400 shadow-[0_0_24px_rgba(34,197,94,0.4)]',
  encouraging: 'ring-amber-400/75 shadow-[0_0_22px_rgba(251,191,36,0.3)]',
  correcting: 'ring-amber-400/75 shadow-[0_0_22px_rgba(251,191,36,0.3)]',
  celebrating: 'ring-amber-300 shadow-[0_0_28px_rgba(251,191,36,0.45)]',
};

export default function EmmaTeacher({
  state = 'idle', // idle | greeting | speaking | listening | thinking | happy | encouraging | celebrating
  mouthShape = 'closed', // closed | slightly-open | open | wide | smile
  isVoiceActive = false,
  animationsEnabled = true,
  className = 'w-44 sm:w-52',
}) {
  const [blinking, setBlinking] = useState(false);

  const normalizedState =
    state === 'talking'
      ? 'speaking'
      : state === 'correcting'
      ? 'encouraging'
      : state;

  // Natural irregular human blinking (2.6s - 5.2s)
  useEffect(() => {
    if (!animationsEnabled) {
      setBlinking(false);
      return undefined;
    }
    let timeoutId;
    let blinkOffId;
    const scheduleBlink = () => {
      const delay = 2600 + Math.floor(Math.random() * 2600);
      timeoutId = setTimeout(() => {
        setBlinking(true);
        blinkOffId = setTimeout(() => {
          setBlinking(false);
          scheduleBlink();
        }, 130);
      }, delay);
    };
    scheduleBlink();
    return () => {
      clearTimeout(timeoutId);
      clearTimeout(blinkOffId);
    };
  }, [animationsEnabled]);

  const isActuallySpeaking =
    (normalizedState === 'speaking' || (normalizedState === 'greeting' && isVoiceActive)) &&
    isVoiceActive;

  const rigMouth = isActuallySpeaking
    ? MOUTH_RIG[mouthShape] || MOUTH_RIG['slightly-open']
    : MOUTH_RIG.closed;

  const headTransformClass = !animationsEnabled
    ? ''
    : normalizedState === 'listening'
    ? 'animate-[emmaNod_2.4s_ease-in-out_infinite]'
    : normalizedState === 'speaking' || normalizedState === 'greeting'
    ? 'animate-[emmaSpeakSway_1.7s_ease-in-out_infinite]'
    : normalizedState === 'thinking'
    ? 'rotate-1.5 scale-[1.015]'
    : normalizedState === 'happy' || normalizedState === 'celebrating'
    ? 'scale-[1.025] -translate-y-0.5'
    : normalizedState === 'encouraging'
    ? '-rotate-1 scale-[1.01]'
    : 'animate-[emmaBreathe_4.4s_ease-in-out_infinite]';

  return (
    <div
      className={`relative aspect-square inline-flex shrink-0 items-center justify-center select-none ${className}`}
      role="img"
      aria-label={`Emma English teacher (${normalizedState})`}
      data-teacher-state={normalizedState}
      data-mouth-open={rigMouth.open ? 'true' : 'false'}
    >
      <style>{`
        @keyframes emmaBreathe {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-2px) scale(1.01); }
        }
        @keyframes emmaNod {
          0%, 100% { transform: rotate(-1.2deg) translateY(0px); }
          50% { transform: rotate(-1.2deg) translateY(2.5px); }
        }
        @keyframes emmaSpeakSway {
          0%, 100% { transform: rotate(0deg) translateY(0px); }
          35% { transform: rotate(-0.9deg) translateY(-1.5px); }
          70% { transform: rotate(0.7deg) translateY(-0.5px); }
        }
        @keyframes emmaWave {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(16deg); }
          50% { transform: rotate(-10deg); }
          75% { transform: rotate(14deg); }
        }
      `}</style>

      {/* External Listening Pulse Ring (never covers face/body) */}
      {normalizedState === 'listening' && animationsEnabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 flex items-center justify-center"
        >
          <span className="h-full w-full animate-ping rounded-3xl border-2 border-emerald-400/35" />
        </div>
      )}

      {/* External Greeting Wave Badge */}
      {normalizedState === 'greeting' && animationsEnabled && (
        <div
          aria-hidden="true"
          className="absolute -right-2 -top-2 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-emerald-400/50 bg-[#0B1324]/95 text-emerald-300 shadow-md"
        >
          <Hand className="h-3.5 w-3.5 animate-[emmaWave_1.1s_ease-in-out_infinite]" />
        </div>
      )}

      {/* External Happy / Celebrating Sparkles */}
      {(normalizedState === 'celebrating' || normalizedState === 'happy') && animationsEnabled && (
        <div aria-hidden="true" className="pointer-events-none absolute -inset-1.5 z-20">
          <Sparkles className="absolute -right-1 -top-1 h-4 w-4 animate-bounce text-amber-300 drop-shadow" />
          {normalizedState === 'celebrating' && (
            <Sparkles className="absolute -left-1 top-2 h-3.5 w-3.5 animate-pulse text-emerald-300 drop-shadow" />
          )}
        </div>
      )}

      {/* External Thinking Dots */}
      {normalizedState === 'thinking' && animationsEnabled && (
        <div
          aria-hidden="true"
          className="absolute -right-1.5 -top-1.5 z-20 flex items-center gap-0.5 rounded-full border border-sky-400/40 bg-[#0B1324]/95 px-2 py-1 shadow-md"
        >
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sky-300" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sky-300 [animation-delay:120ms]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sky-300 [animation-delay:240ms]" />
        </div>
      )}

      {/* Main Uncropped Portrait Container (object-contain preserves full head, hair, shoulders & torso) */}
      <div
        className={`relative h-full w-full overflow-hidden rounded-3xl bg-[#0B1324] ring-2 transition-all duration-300 ${
          STATE_RING[normalizedState] || STATE_RING.idle
        }`}
      >
        <div className={`relative h-full w-full transition-transform duration-300 ${headTransformClass}`}>
          <img
            src={emmaPortrait}
            alt="Emma, ShabdSetu English Teacher"
            draggable={false}
            className="h-full w-full object-contain object-center"
          />

          {/* Lockstep SVG Facial Rig (aligned to Emma's 1:1 portrait coordinates) */}
          <svg
            viewBox="0 0 100 100"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <filter id="emmaSkinBlur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="0.45" />
              </filter>
            </defs>

            {/* Natural Irregular Eyelid Blink */}
            {blinking && animationsEnabled && (
              <g>
                <ellipse cx="43.3" cy="29.8" rx="3.4" ry="1.4" fill="#EAC1AA" filter="url(#emmaSkinBlur)" />
                <path
                  d="M 40.0 30.0 Q 43.3 31.0 46.6 30.0"
                  stroke="#2B1B18"
                  strokeWidth="0.6"
                  strokeLinecap="round"
                  fill="none"
                />
                <ellipse cx="56.7" cy="29.8" rx="3.4" ry="1.4" fill="#EAC1AA" filter="url(#emmaSkinBlur)" />
                <path
                  d="M 53.4 30.0 Q 56.7 31.0 60.0 30.0"
                  stroke="#2B1B18"
                  strokeWidth="0.6"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            )}

            {/* Speech-Synchronized Mouth & Jaw Rig (active ONLY during voice playback) */}
            {rigMouth.open && animationsEnabled && (
              <g>
                {/* Soft skin-tone blend over static closed lip seam */}
                <ellipse
                  cx="49.9"
                  cy={40.8 + rigMouth.jawDrop * 0.3}
                  rx={rigMouth.rx + 1.1}
                  ry={rigMouth.ry + 0.9}
                  fill="#E4B8A2"
                  opacity="0.88"
                  filter="url(#emmaSkinBlur)"
                />
                {/* Oral Cavity */}
                <ellipse
                  cx="49.9"
                  cy={40.8 + rigMouth.jawDrop * 0.4}
                  rx={rigMouth.rx}
                  ry={rigMouth.ry}
                  fill="#521A1D"
                />
                {/* Subtle Upper Teeth */}
                <path
                  d={`M ${49.9 - rigMouth.rx * 0.72} ${40.8 + rigMouth.jawDrop * 0.4 - rigMouth.ry * 0.52} Q 49.9 ${
                    40.8 + rigMouth.jawDrop * 0.4 - rigMouth.ry * 0.18
                  } ${49.9 + rigMouth.rx * 0.72} ${40.8 + rigMouth.jawDrop * 0.4 - rigMouth.ry * 0.52}`}
                  stroke="#F8FAFC"
                  strokeWidth="0.55"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.88"
                />
                {/* Lower Lip & Jaw Contour */}
                <path
                  d={`M ${49.9 - rigMouth.rx * 0.85} ${40.8 + rigMouth.jawDrop * 0.45} Q 49.9 ${
                    40.8 + rigMouth.jawDrop * 0.45 + rigMouth.ry * 1.12
                  } ${49.9 + rigMouth.rx * 0.85} ${40.8 + rigMouth.jawDrop * 0.45}`}
                  stroke="#C47C73"
                  strokeWidth="0.65"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
}
