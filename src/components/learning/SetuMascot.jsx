export default function SetuMascot({ mood = 'happy', className = 'h-20 w-20' }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`animate-float ${className}`}
      aria-hidden="true"
    >
      {/* Soft shadow */}
      <ellipse cx="48" cy="86" rx="26" ry="5" className="fill-slate-900/10 dark:fill-black/30" />

      {/* Body (Original ShabdSetu geometric scholar sprite) */}
      <rect x="20" y="24" width="56" height="54" rx="26" className="fill-emerald-500" />
      <rect x="28" y="34" width="40" height="36" rx="20" className="fill-teal-50 dark:fill-slate-800" />

      {/* Crown / Bridge Crest */}
      <path
        d="M36 24C39 14 57 14 60 24"
        stroke="#F59E0B"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="48" cy="14" r="4" className="fill-amber-400" />

      {/* Eyes */}
      <circle cx="39" cy="48" r="4.5" className="fill-slate-900 dark:fill-white" />
      <circle cx="57" cy="48" r="4.5" className="fill-slate-900 dark:fill-white" />
      <circle cx="40.5" cy="46.5" r="1.5" className="fill-white dark:fill-slate-900" />
      <circle cx="58.5" cy="46.5" r="1.5" className="fill-white dark:fill-slate-900" />

      {/* Cheek highlights */}
      <circle cx="33" cy="54" r="3" className="fill-rose-300/60" />
      <circle cx="63" cy="54" r="3" className="fill-rose-300/60" />

      {/* Expression */}
      {mood === 'celebrate' ? (
        <path
          d="M42 57C44 62 52 62 54 57"
          stroke="#059669"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ) : mood === 'encouraging' ? (
        <path
          d="M44 58H52"
          stroke="#0F766E"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M43 57C45.5 60 50.5 60 53 57"
          stroke="#059669"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
