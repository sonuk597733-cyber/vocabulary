import { Volume2 } from 'lucide-react';

export default function SpeechBubble({
  children,
  onListen,
  isSpeaking = false,
  audioSupported = true,
}) {
  return (
    <div className="relative flex-1 rounded-3xl border-2 border-slate-200 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-900 sm:p-5">
      {/* Left speech tail */}
      <div
        aria-hidden="true"
        className="absolute -left-2.5 top-7 h-4 w-4 rotate-45 border-b-2 border-l-2 border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">{children}</div>

        {onListen && (
          <button
            type="button"
            disabled={!audioSupported}
            onClick={onListen}
            aria-label="Play audio pronunciation"
            className={`btn-tactile flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition disabled:opacity-40 ${
              isSpeaking
                ? 'bg-emerald-600 text-white ring-4 ring-emerald-500/20'
                : 'bg-teal-50 text-teal-700 hover:bg-teal-100 dark:bg-teal-500/15 dark:text-teal-300'
            }`}
          >
            {isSpeaking ? (
              <span className="flex h-4 items-end gap-0.5" aria-hidden="true">
                <span className="wave-bar h-3 w-0.5 rounded-full bg-current" />
                <span className="wave-bar h-4 w-0.5 rounded-full bg-current" />
                <span className="wave-bar h-2.5 w-0.5 rounded-full bg-current" />
              </span>
            ) : (
              <Volume2 className="h-5 w-5" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}
