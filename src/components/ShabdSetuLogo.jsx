export default function ShabdSetuLogo({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="12" className="fill-emerald-600" />
      {/* Bridge arch (Setu) + open book pages */}
      <path
        d="M8 27C11.5 19 28.5 19 32 27"
        stroke="white"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M12 27V22M20 21V27M28 27V22"
        stroke="#A7F3D0"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="20" cy="12.5" r="3" className="fill-amber-300" />
    </svg>
  );
}
