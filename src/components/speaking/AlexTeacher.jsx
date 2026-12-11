import { useEffect, useState } from 'react';
import { Hand, Sparkles } from 'lucide-react';
import alexPortrait from '../../assets/alex-teacher.jpg';

const MOUTH_RIG = {
  closed: { open: false, ry: 0, rx: 0, jawDrop: 0 },
  smile: { open: false, ry: 0, rx: 0, jawDrop: 0 },
  'slightly-open': { open: true, ry: 1.3, rx: 3.4, jawDrop: 0.4 },
  open: { open: true, ry: 2.3, rx: 3.9, jawDrop: 1.0 },
  wide: { open: true, ry: 1.8, rx: 4.8, jawDrop: 0.8 },
};

const STATE_RING = {
  idle: 'ring-emerald-400/35 shadow-[0_10px_28px_rgba(16,185,129,0.18)]',
  greeting: 'ring-emerald-400 shadow-[0_0_28px_rgba(16,185,129,0.42)]',
  speaking: 'ring-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.48)]',
  talking: 'ring-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.48)]',
  listening: 'ring-emerald-400 shadow-[0_0_28px_rgba(52,211,153,0.48)]',
  thinking: 'ring-sky-400/60 shadow-[0_0_24px_rgba(56,189,248,0.28)]',
  happy: 'ring-emerald-400 shadow-[0_0_26px_rgba(34,197,94,0.42)]',
  encouraging: 'ring-amber-400/75 shadow-[0_0_24px_rgba(251,191,36,0.32)]',
  correcting: 'ring-amber-400/75 shadow-[0_0_24px_rgba(251,191,36,0.32)]',
  celebrating: 'ring-amber-300 shadow-[0_0_32px_rgba(251,191,36,0.48)]',
};

const VOICE_BAR_HEIGHT = {
  closed: 'h-1 opacity-40',
  smile: 'h-1.5 opacity-60',
  'slightly-open': 'h-2.5 opacity-85',
  open: 'h-4 opacity-95',
  wide: 'h-3 opacity-90',
};

export default function AlexTeacher({
  state = 'idle', // idle | greeting | speaking | listening | thinking | happy | encouraging | celebrating
  mouthShape = 'closed', // closed | slightly-open | open | wide | smile
  isVoiceActive = false,
  animationsEnabled = true,
  className = 'h-40 w-40',
}) {
  const [blinking, setBlinking] = useState(false);

  // Normalize legacy state aliases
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
    ? 'animate-[alexNod_2.4s_ease-in-out_infinite]'
    : normalizedState === 'speaking' || normalizedState === 'greeting'
    ? 'animate-[alexSpeakSway_1.6s_ease-in-out_infinite]'
    : normalizedState === 'thinking'
    ? 'rotate-2 scale-[1.02]'
    : normalizedState === 'happy' || normalizedState === 'celebrating'
    ? 'scale-[1.04] -translate-y-0.5'
    : normalizedState === 'encouraging'
    ? '-rotate-1 scale-[1.01]'
    : 'animate-[alexBreathe_4.2s_ease-in-out_infinite]';

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
      role="img"
      aria-label={`Alex English teacher (${normalizedState})`}
      data-alex-state={normalizedState}
      data-mouth-open={rigMouth.open ? 'true' : 'false'}
    >
      <style>{`
        @keyframes alexBreathe {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-2px) scale(1.012); }
        }
        @keyframes alexNod {
          0%, 100% { transform: rotate(-1.5deg) translateY(0px) scale(1.025); }
          50% { transform: rotate(-1.5deg) translateY(2.5px) scale(1.03); }
        }
        @keyframes alexSpeakSway {
          0%, 100% { transform: rotate(0deg) translateY(0px) scale(1.025); }
          35% { transform: rotate(-1deg) translateY(-1.5px) scale(1.03); }
          70% { transform: rotate(0.8deg) translateY(-0.5px) scale(1.028); }
        }
        @keyframes alexWave {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(16deg); }
          50% { transform: rotate(-10deg); }
          75% { transform: rotate(14deg); }
        }
      `}</style>

      {/* Listening Sonar Rings */}
      {normalizedState === 'listening' && animationsEnabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2 flex items-center justify-center"
        >
          <span className="h-full w-full animate-ping rounded-3xl border-2 border-emerald-400/40" />
          <span className="absolute -inset-1 animate-pulse rounded-3xl border border-emerald-300/30" />
        </div>
      )}

      {/* Greeting Wave Badge */}
      {normalizedState === 'greeting' && animationsEnabled && (
        <div
          aria-hidden="true"
          className="absolute -right-1.5 -top-1.5 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-emerald-400/50 bg-[#0B1324]/95 text-emerald-300 shadow-md"
        >
          <Hand className="h-3.5 w-3.5 animate-[alexWave_1.1s_ease-in-out_infinite]" />
        </div>
      )}

      {/* Happy / Celebrating Sparkles */}
      {(normalizedState === 'celebrating' || normalizedState === 'happy') && animationsEnabled && (
        <div aria-hidden="true" className="pointer-events-none absolute -inset-1 z-20">
          <Sparkles className="absolute -right-1.5 -top-1.5 h-4 w-4 animate-bounce text-amber-300 drop-shadow" />
          {normalizedState === 'celebrating' && (
            <Sparkles className="absolute -left-1.5 top-2 h-3.5 w-3.5 animate-pulse text-emerald-300 drop-shadow" />
          )}
        </div>
      )}

      {/* Thinking Dots */}
      {normalizedState === 'thinking' && animationsEnabled && (
        <div
          aria-hidden="true"
          className="absolute -right-1 -top-1 z-20 flex items-center gap-0.5 rounded-full border border-sky-400/40 bg-[#0B1324]/95 px-2 py-1 shadow-md"
        >
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sky-300" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sky-300 [animation-delay:120ms]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sky-300 [animation-delay:240ms]" />
        </div>
      )}

      {/* Main Portrait + Lockstep Facial Rig */}
      <div
        className={`relative h-full w-full overflow-hidden rounded-3xl bg-[#0B1324] ring-2 transition-all duration-300 ${
          STATE_RING[normalizedState] || STATE_RING.idle
        }`}
      >
        <div className={`relative h-full w-full transition-transform duration-300 ${headTransformClass}`}>
          <img
            src={alexPortrait}
            alt="Alex, ShabdSetu English Teacher"
            draggable={false}
            className="h-full w-full object-cover object-top"
          />

          {/* Lockstep SVG Facial Rig (blinking eyelids + lip-sync mouth & jaw shading) */}
          <svg
            viewBox="0 0 100 100"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <filter id="alexSkinBlur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="0.55" />
              </filter>
            </defs>

            {/* Irregular Natural Eyelid Blink */}
            {blinking && animationsEnabled && (
              <g>
                <ellipse cx="41.5" cy="35.6" rx="4.2" ry="1.8" fill="#DFB298" filter="url(#alexSkinBlur)" />
                <path
                  d="M 37.5 35.8 Q 41.5 36.9 45.5 35.8"
                  stroke="#2B1D19"
                  strokeWidth="0.65"
                  strokeLinecap="round"
                  fill="none"
                />
                <ellipse cx="57.5" cy="35.6" rx="4.2" ry="1.8" fill="#DFB298" filter="url(#alexSkinBlur)" />
                <path
                  d="M 53.5 35.8 Q 57.5 36.9 61.5 35.8"
                  stroke="#2B1D19"
                  strokeWidth="0.65"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            )}

            {/* Speech-Driven Mouth & Jaw Rig (active ONLY when Alex is speaking) */}
            {rigMouth.open && animationsEnabled && (
              <g>
                {/* Soft skin-tone blend over static resting lip seam */}
                <ellipse
                  cx="49.5"
                  cy={54.5 + rigMouth.jawDrop * 0.35}
                  rx={rigMouth.rx + 1.4}
                  ry={rigMouth.ry + 1.2}
                  fill="#DBA88E"
                  opacity="0.88"
                  filter="url(#alexSkinBlur)"
                />
                {/* Oral Cavity */}
                <ellipse
                  cx="49.5"
                  cy={54.5 + rigMouth.jawDrop * 0.45}
                  rx={rigMouth.rx}
                  ry={rigMouth.ry}
                  fill="#4A1717"
                />
                {/* Subtle Upper Teeth */}
                <path
                  d={`M ${49.5 - rigMouth.rx * 0.72} ${54.5 + rigMouth.jawDrop * 0.45 - rigMouth.ry * 0.55} Q 49.5 ${
                    54.5 + rigMouth.jawDrop * 0.45 - rigMouth.ry * 0.2
                  } ${49.5 + rigMouth.rx * 0.72} ${54.5 + rigMouth.jawDrop * 0.45 - rigMouth.ry * 0.55}`}
                  stroke="#F8FAFC"
                  strokeWidth="0.65"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.85"
                />
                {/* Lower Lip & Jaw Contour */}
                <path
                  d={`M ${49.5 - rigMouth.rx * 0.85} ${54.5 + rigMouth.jawDrop * 0.5} Q 49.5 ${
                    54.5 + rigMouth.jawDrop * 0.5 + rigMouth.ry * 1.15
                  } ${49.5 + rigMouth.rx * 0.85} ${54.5 + rigMouth.jawDrop * 0.5}`}
                  stroke="#B67665"
                  strokeWidth="0.75"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Subtle Chin Shadow Motion */}
                <ellipse
                  cx="49.5"
                  cy={61.2 + rigMouth.jawDrop * 0.8}
                  rx="4.5"
                  ry="0.9"
                  fill="#C48F76"
                  opacity="0.32"
                  filter="url(#alexSkinBlur)"
                />
              </g>
            )}
          </svg>
        </div>

        {/* Cinematic Rim Gradient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1324]/65 via-transparent to-emerald-500/5"
        />

        {/* Voice Activity Indicator (ONLY when actively speaking) */}
        {isActuallySpeaking && animationsEnabled && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 items-end gap-1 rounded-full bg-[#0B1324]/85 px-2.5 py-1 ring-1 ring-emerald-400/40"
          >
            <span className="h-2 w-0.5 animate-pulse rounded-full bg-emerald-400" />
            <span className={`w-1 rounded-full bg-emerald-300 transition-all duration-75 ${VOICE_BAR_HEIGHT[mouthShape] || 'h-2.5'}`} />
            <span className="h-2.5 w-0.5 animate-pulse rounded-full bg-emerald-400 [animation-delay:100ms]" />
          </div>
        )}
      </div>
    </div>
  );
}
