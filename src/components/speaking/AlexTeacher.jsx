import { useEffect, useState } from 'react';

const MOUTH_PATHS = {
  closed: {
    d: 'M78 103 Q90 105 102 103',
    fill: 'none',
    stroke: '#1E293B',
    strokeWidth: '3',
  },
  'slightly-open': {
    d: 'M79 102 Q90 100 101 102 Q101 109 90 109 Q79 109 79 102 Z',
    fill: '#7F1D1D',
    stroke: '#1E293B',
    strokeWidth: '2',
  },
  open: {
    d: 'M78 100 Q90 98 102 100 Q103 114 90 114 Q77 114 78 100 Z',
    fill: '#7F1D1D',
    stroke: '#1E293B',
    strokeWidth: '2',
  },
  wide: {
    d: 'M75 101 Q90 99 105 101 Q104 111 90 112 Q76 111 75 101 Z',
    fill: '#7F1D1D',
    stroke: '#1E293B',
    strokeWidth: '2',
  },
  smile: {
    d: 'M76 101 Q90 113 104 101',
    fill: 'none',
    stroke: '#0F172A',
    strokeWidth: '3.2',
  },
};

export default function AlexTeacher({
  state = 'idle', // 'idle' | 'talking' | 'listening' | 'thinking' | 'happy' | 'correcting' | 'celebrating'
  mouthShape = 'smile', // 'closed' | 'slightly-open' | 'open' | 'wide' | 'smile'
  animationsEnabled = true,
  className = 'h-48 w-48',
}) {
  const [blinking, setBlinking] = useState(false);

  // Natural blinking in all active states
  useEffect(() => {
    if (!animationsEnabled) {
      setBlinking(false);
      return undefined;
    }
    const interval = setInterval(() => {
      setBlinking(true);
      setTimeout(() => setBlinking(false), 140);
    }, 3600);
    return () => clearInterval(interval);
  }, [animationsEnabled]);

  const activeMouth =
    state === 'talking'
      ? MOUTH_PATHS[mouthShape] || MOUTH_PATHS['slightly-open']
      : state === 'happy' || state === 'celebrating'
      ? MOUTH_PATHS.smile
      : state === 'thinking' || state === 'correcting'
      ? MOUTH_PATHS.closed
      : MOUTH_PATHS.smile;

  const headTransform = !animationsEnabled
    ? ''
    : state === 'listening'
    ? 'rotate(-4deg) translateY(-1px)'
    : state === 'thinking'
    ? 'rotate(4deg) translateY(-2px)'
    : state === 'celebrating'
    ? 'translateY(-4px)'
    : state === 'talking'
    ? 'translateY(-1px)'
    : '';

  const handTransform = !animationsEnabled
    ? ''
    : state === 'happy' || state === 'celebrating'
    ? 'translateY(-10px) rotate(-14deg)'
    : state === 'talking' || state === 'correcting'
    ? 'translateY(-5px) rotate(-6deg)'
    : '';

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {/* Listening Waves */}
      {state === 'listening' && animationsEnabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="h-36 w-36 animate-ping rounded-full border-2 border-emerald-400/35" />
          <span className="absolute h-44 w-44 animate-pulse rounded-full border border-teal-400/25" />
        </div>
      )}

      {/* Celebrating Stars */}
      {state === 'celebrating' && animationsEnabled && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <span className="animate-bounce absolute left-2 top-3 text-lg text-amber-400">★</span>
          <span className="animate-bounce absolute right-2 top-4 text-base text-emerald-400">✦</span>
          <span className="animate-pulse absolute right-6 bottom-10 text-sm text-amber-300">★</span>
        </div>
      )}

      <svg
        viewBox="0 0 180 190"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`h-full w-full ${animationsEnabled && state === 'idle' ? 'animate-float' : ''}`}
        role="img"
        aria-label={`Alex English teacher (${state})`}
      >
        {/* Ground Shadow */}
        <ellipse cx="90" cy="180" rx="52" ry="7" className="fill-slate-900/10 dark:fill-black/35" />

        {/* Torso / Emerald Educator Blazer */}
        <path
          d="M36 176 C36 138 56 124 90 124 C124 124 144 138 144 176 Z"
          fill="#059669"
        />
        {/* Inner Crisp White Collar & Navy Tie/Accent */}
        <path d="M74 124 L90 152 L106 124 Z" fill="#F8FAFC" />
        <path d="M86 136 L90 164 L94 136 L90 130 Z" fill="#0B1324" />
        {/* ShabdSetu Lapel Badge */}
        <circle cx="115" cy="149" r="6.5" fill="#FBBF24" />
        <path d="M111.5 149.5 Q115 145.5 118.5 149.5" stroke="#0B1324" strokeWidth="1.8" strokeLinecap="round" />

        {/* Expressive Hand Gesture */}
        <g
          style={{
            transform: handTransform,
            transformOrigin: '138px 150px',
            transition: 'transform 220ms ease',
          }}
        >
          <circle cx="144" cy="144" r="11" fill="#F1C29B" />
          <path d="M136 150 L146 156" stroke="#047857" strokeWidth="10" strokeLinecap="round" />
        </g>

        {/* Neck */}
        <rect x="80" y="109" width="20" height="20" rx="8" fill="#E5B089" />

        {/* Head Group */}
        <g
          style={{
            transform: headTransform,
            transformOrigin: '90px 82px',
            transition: 'transform 240ms ease',
          }}
        >
          {/* Ears */}
          <circle cx="48" cy="82" r="8" fill="#E5B089" />
          <circle cx="132" cy="82" r="8" fill="#E5B089" />

          {/* Face */}
          <rect x="50" y="34" width="80" height="86" rx="38" fill="#F4C7A1" />

          {/* Hair */}
          <path
            d="M49 68 C47 36 66 20 92 20 C118 20 135 36 131 68 C124 50 112 44 90 44 C68 44 56 50 49 68 Z"
            fill="#0F172A"
          />

          {/* Eyebrows */}
          <path
            d={
              state === 'thinking'
                ? 'M64 62 Q73 56 81 61'
                : state === 'correcting'
                ? 'M64 63 Q73 60 81 63'
                : 'M64 62 Q73 58 81 62'
            }
            stroke="#1E293B"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d={
              state === 'thinking'
                ? 'M99 59 Q107 54 116 59'
                : state === 'correcting'
                ? 'M99 63 Q107 60 116 63'
                : 'M99 62 Q107 58 116 62'
            }
            stroke="#1E293B"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Eyes */}
          {blinking ? (
            <>
              <path d="M66 77 Q73 80 80 77" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
              <path d="M100 77 Q107 80 114 77" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse cx="73" cy="77" rx="5.5" ry="6.2" fill="#0F172A" />
              <ellipse cx="107" cy="77" rx="5.5" ry="6.2" fill="#0F172A" />
              <circle cx="75" cy="75" r="2" fill="#FFFFFF" />
              <circle cx="109" cy="75" r="2" fill="#FFFFFF" />
            </>
          )}

          {/* Subtle Glasses Frame for Educator Look */}
          <rect
            x="60"
            y="67"
            width="25"
            height="19"
            rx="7"
            stroke="#0F172A"
            strokeWidth="2.2"
            fill="rgba(255,255,255,0.08)"
          />
          <rect
            x="95"
            y="67"
            width="25"
            height="19"
            rx="7"
            stroke="#0F172A"
            strokeWidth="2.2"
            fill="rgba(255,255,255,0.08)"
          />
          <line x1="85" y1="76" x2="95" y2="76" stroke="#0F172A" strokeWidth="2.2" />

          {/* Cheek Blush */}
          <circle cx="62" cy="92" r="5" fill="rgba(244, 63, 94, 0.16)" />
          <circle cx="118" cy="92" r="5" fill="rgba(244, 63, 94, 0.16)" />

          {/* Dynamic Lip-Sync Mouth */}
          <path
            d={activeMouth.d}
            fill={activeMouth.fill}
            stroke={activeMouth.stroke}
            strokeWidth={activeMouth.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}
