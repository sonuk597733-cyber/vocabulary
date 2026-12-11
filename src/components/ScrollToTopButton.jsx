import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 320);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll back to top"
      className="animate-rise-in fixed bottom-24 right-4 z-30 flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200/90 bg-white/95 text-emerald-600 shadow-lg backdrop-blur-xs transition hover:bg-emerald-50 active:scale-90 dark:border-slate-700 dark:bg-slate-900/95 dark:text-emerald-400 lg:bottom-8 lg:right-8"
    >
      <ArrowUp className="h-5 w-5 stroke-[2.5]" />
    </button>
  );
}
