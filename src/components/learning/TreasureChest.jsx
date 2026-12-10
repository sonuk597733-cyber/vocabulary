export default function TreasureChest({ unlocked = false, className = 'h-16 w-16' }) {
  return (
    <div
      className={`relative flex items-center justify-center transition-transform duration-300 ${
        unlocked ? 'animate-float scale-105' : 'hover:scale-105'
      }`}
    >
      {unlocked && (
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-amber-400/25 blur-xl"
        />
      )}
      <svg
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`relative z-10 ${className}`}
        aria-hidden="true"
      >
        {/* Ground shadow */}
        <ellipse cx="40" cy="70" rx="26" ry="5" className="fill-slate-900/12 dark:fill-black/35" />

        {/* Chest base */}
        <rect x="14" y="34" width="52" height="32" rx="8" fill="#D97706" />
        <rect x="14" y="34" width="52" height="27" rx="8" fill="#F59E0B" />

        {/* Chest lid */}
        <path d="M14 34C14 23 22 18 40 18C58 18 66 23 66 34H14Z" fill="#FBBF24" />
        <path d="M14 34H66V38H14V34Z" fill="#B45309" />

        {/* Vertical gold straps */}
        <rect x="22" y="20" width="6" height="43" rx="2" fill="#FDE68A" />
        <rect x="52" y="20" width="6" height="43" rx="2" fill="#FDE68A" />

        {/* Center lock */}
        <rect
          x="33"
          y="31"
          width="14"
          height="16"
          rx="4"
          fill="#FEF08A"
          stroke="#B45309"
          strokeWidth="2.5"
        />
        <circle cx="40" cy="38" r="2.2" fill="#92400E" />
      </svg>
    </div>
  );
}
