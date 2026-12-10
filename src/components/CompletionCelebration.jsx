import { useNavigate } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import SetuMascot from './learning/SetuMascot';

export default function CompletionCelebration({
  dayNumber,
  dayTitle,
  totalWords,
  nextDay,
  onClose,
}) {
  const navigate = useNavigate();

  const handleContinue = () => {
    onClose?.();
    if (nextDay && nextDay.status !== 'locked') {
      navigate(`/daily/${nextDay.day}`);
    } else {
      navigate('/daily');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Day ${dayNumber} completed`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
    >
      <div className="animate-pop-in w-full max-w-sm rounded-3xl border border-emerald-200 bg-white p-6 text-center shadow-2xl dark:border-emerald-500/30 dark:bg-slate-900 sm:p-8">
        <div className="mx-auto flex justify-center">
          <SetuMascot mood="celebrate" className="h-24 w-24" />
        </div>

        <div className="mt-2 flex items-center justify-center gap-1.5 text-amber-400">
          <Star className="h-6 w-6 fill-current" />
          <Star className="h-8 w-8 fill-current" />
          <Star className="h-6 w-6 fill-current" />
        </div>

        <h2 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
          Day {dayNumber} Complete!
        </h2>
        <p className="mt-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          {dayTitle} • {totalWords}/{totalWords} Words • +100 XP
        </p>

        {nextDay && (
          <div className="mt-4 rounded-2xl bg-slate-50 p-3 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Next Stage Unlocked: Day {nextDay.day} — {nextDay.title}
          </div>
        )}

        <button
          type="button"
          onClick={handleContinue}
          className="btn-tactile mt-6 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-5 py-3 text-sm font-extrabold text-white hover:bg-emerald-400"
        >
          <span>Continue</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onClose}
          className="mt-3 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        >
          Stay on Day {dayNumber}
        </button>
      </div>
    </div>
  );
}
