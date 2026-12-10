import { Zap } from 'lucide-react';
import { useVocab } from '../context/VocabContext';

export default function XPToast() {
  const { xpToast } = useVocab();
  if (!xpToast) return null;

  return (
    <div
      key={xpToast.id}
      aria-live="polite"
      className="animate-xp-toast pointer-events-none fixed left-1/2 top-3 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-amber-300 bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-lg"
    >
      <Zap className="h-4 w-4 fill-current" />
      <span>
        +{xpToast.amount} XP • {xpToast.label}
      </span>
    </div>
  );
}
