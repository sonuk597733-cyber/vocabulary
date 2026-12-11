import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import alexPortrait from '../../assets/alex-teacher.jpg';

const MOUTH_HEIGHT_CLASS = {
  closed: 'h-1 w-4 opacity-50',
  'slightly-open': 'h-2.5 w-4 opacity-85',
  open: 'h-4 w-5 opacity-95',
  wide: 'h-3 w-6 opacity-90',
  smile: 'h-1.5 w-5 opacity-70',
};

const STATE_RING = {
  idle: 'ring-emerald-400/35 shadow-[0_10px_28px_rgba(16,185,129,0.18)]',
  talking: 'ring-emerald-400 shadow-[0_0_28px_rgba(16,185,129,0.45)]',
  listening: 'ring-emerald-400 shadow-[0_0_28px_rgba(52,211,153,0.45)]',
  thinking: 'ring-sky-400/60 shadow-[0_0_24px_rgba(56,189,248,0.28)]',
  happy: 'ring-emerald-400 shadow-[0_0_26px_rgba(34,197,94,0.4)]',
  correcting: 'ring-amber-400/75 shadow-[0_0_24px_rgba(251,191,36,0.3)]',
  celebrating: 'ring-amber-300 shadow-[0_0_32px_rgba(251,191,36,0.45)]',
};

export default function AlexTeacher({
  state = 'idle', // 'idle' | 'talking' | 'listening' | 'thinking' | 'happy' | 'correcting' | 'celebrating'
  mouthShape = 'smile', // 'closed' | 'slightly-open' | 'open' | 'wide' | 'smile'
  animationsEnabled = true,
  className = 'h-44 w-44',
}) {
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (!animationsEnabled) {
      setBlinking(false);
      return undefined;
    }
    const interval = setInterval(() => {
      setBlinking(true);
      setTimeout(() => setBlinking(false), 140);
    }, 3800);
    return () => clearInterval(interval);
  }, [animationsEnabled]);

  const portraitMotion = !animationsEnabled
    ? ''
    : state === 'listening'
    ? '-rotate-2 scale-[1.03]'
    : state === 'thinking'
    ? 'rotate-2 scale-[1.02]'
    : state === 'talking'
    ? 'scale-[1.03] -translate-y-0.5'
    : state === 'happy' || state === 'celebrating'
    ? 'scale-[1.04] -translate-y-1'
    : state === 'correcting'
    ? '-rotate-1 scale-[1.01]'
    : 'animate-float';

  const voiceWaveHeight =
    state === 'talking'
      ? MOUTH_HEIGHT_CLASS[mouthShape] || MOUTH_HEIGHT_CLASS['slightly-open']
      : 'h-1 w-3 opacity-0';

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
      role="img"
      aria-label={`Alex English teacher (${state})`}
    >
      {/* Listening Sonar Rings */}
      {state === 'listening' && animationsEnabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2 flex items-center justify-center"
        >
          <span className="h-full w-full animate-ping rounded-3xl border-2 border-emerald-400/40" />
          <span className="absolute -inset-1 animate-pulse rounded-3xl border border-emerald-300/30" />
        </div>
      )}

      {/* Celebrating Sparkles */}
      {(state === 'celebrating' || state === 'happy') && animationsEnabled && (
        <div aria-hidden="true" className="pointer-events-none absolute -inset-1 z-20">
          <Sparkles className="absolute -right-1.5 -top-1.5 h-4 w-4 animate-bounce text-amber-300 drop-shadow" />
          {state === 'celebrating' && (
            <Sparkles className="absolute -left-1.5 top-2 h-3.5 w-3.5 animate-pulse text-emerald-300 drop-shadow" />
          )}
        </div>
      )}

      {/* Thinking Dots */}
      {state === 'thinking' && animationsEnabled && (
        <div
          aria-hidden="true"
          className="absolute -right-1 -top-1 z-20 flex items-center gap-0.5 rounded-full border border-sky-400/40 bg-[#0B1324]/95 px-2 py-1 shadow-md"
        >
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sky-300" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sky-300 [animation-delay:120ms]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sky-300 [animation-delay:240ms]" />
        </div>
      )}

      {/* Main Anime Portrait Frame */}
      <div
        className={`relative h-full w-full overflow-hidden rounded-3xl bg-[#0B1324] ring-2 transition-all duration-300 ${
          STATE_RING[state] || STATE_RING.idle
        }`}
      >
        <img
          src={alexPortrait}
          alt="Alex, ShabdSetu English Teacher"
          draggable={false}
          className={`h-full w-full object-cover object-top transition-transform duration-300 ${portraitMotion}`}
        />

        {/* Subtle Eyelid Blink Vignette */}
        {blinking && animationsEnabled && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[34%] h-[8%] bg-gradient-to-b from-transparent via-[#0B1324]/15 to-transparent transition-opacity duration-75"
          />
        )}

        {/* Cinematic Emerald Rim Gradient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1324]/70 via-transparent to-emerald-500/5"
        />

        {/* Synchronized Speech Wave Bar (Speaking State) */}
        {state === 'talking' && animationsEnabled && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 items-end gap-1 rounded-full bg-[#0B1324]/85 px-2.5 py-1 ring-1 ring-emerald-400/40 backdrop-blur-xs"
          >
            <span className="h-2 w-0.5 animate-pulse rounded-full bg-emerald-400" />
            <span className={`rounded-full bg-emerald-300 transition-all duration-75 ${voiceWaveHeight}`} />
            <span className="h-2.5 w-0.5 animate-pulse rounded-full bg-emerald-400 [animation-delay:100ms]" />
          </div>
        )}
      </div>
    </div>
  );
}
