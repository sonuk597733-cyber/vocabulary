import { useEffect, useState } from 'react';
import { Sparkles, Zap } from 'lucide-react';

export default function TrophyHero({
  unlockedCount = 0,
  totalCount = 14,
  achievementXP = 0,
  completionPct = 0,
}) {
  const [displayXP, setDisplayXP] = useState(0);

  useEffect(() => {
    let frame = 0;
    const step = () => {
      frame += 1;
      setDisplayXP(Math.min(achievementXP, Math.round((frame / 16) * achievementXP)));
      if (frame < 16) requestAnimationFrame(step);
    };
    const id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [achievementXP]);

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (completionPct / 100) * circumference;

  return (
    <section className="animate-pop-in relative overflow-hidden rounded-3xl bg-[#0B1324] p-6 text-white shadow-xl sm:p-8">
      {/* Ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-emerald-500/15 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 left-10 h-36 w-36 rounded-full bg-amber-400/15 blur-2xl"
      />

      <div className="relative z-10 flex flex-col items-center justify-between gap-6 sm:flex-row">
        {/* Dominant Animated Trophy Illustration */}
        <div className="flex items-center gap-5">
          <div className="animate-float relative flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-300/20 to-emerald-500/10 ring-1 ring-amber-300/30">
            <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden="true">
              <defs>
                <linearGradient id="trophyGold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FDE68A" />
                  <stop offset="55%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#B45309" />
                </linearGradient>
              </defs>
              {/* Cup handles */}
              <path
                d="M20 22H12C12 34 18 39 24 39"
                fill="none"
                stroke="#FBBF24"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M60 22H68C68 34 62 39 56 39"
                fill="none"
                stroke="#FBBF24"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Cup body */}
              <path
                d="M22 16H58V34C58 45 50 53 40 53C30 53 22 45 22 34V16Z"
                fill="url(#trophyGold)"
              />
              {/* Emerald gem */}
              <polygon points="40,24 46,32 40,40 34,32" fill="#10B981" />
              {/* Stem & Base */}
              <rect x="36" y="53" width="8" height="10" rx="2" fill="#F59E0B" />
              <rect x="26" y="63" width="28" height="7" rx="3.5" fill="#FBBF24" />
            </svg>
            <Sparkles className="absolute -right-1.5 -top-1.5 h-5 w-5 text-amber-300" />
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
              Trophy Room
            </p>
            <h1 className="tabular-nums mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Unlocked {unlockedCount} / {totalCount}
            </h1>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-extrabold text-amber-300">
              <Zap className="h-3.5 w-3.5 fill-current" />
              <span className="tabular-nums">+{displayXP} Trophy XP</span>
            </div>
          </div>
        </div>

        {/* Completion Ring */}
        <div className="flex items-center gap-3 rounded-2xl bg-slate-800/70 px-4 py-3 ring-1 ring-white/10">
          <div className="relative flex h-20 w-20 items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                className="text-slate-700"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="text-emerald-400 transition-all duration-500"
              />
            </svg>
            <span className="tabular-nums absolute text-base font-extrabold text-white">
              {completionPct}%
            </span>
          </div>
          <div className="text-left">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Completion
            </p>
            <p className="text-xs font-bold text-slate-200">All Trophies</p>
          </div>
        </div>
      </div>
    </section>
  );
}
