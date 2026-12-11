import { CheckCircle2, Square, Volume2, XCircle } from 'lucide-react';

export function StudioCard({ children, className = '' }) {
  return (
    <section
      className={`rounded-3xl border border-slate-200/85 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

export function SegmentedTabs({ tabs, activeId, onChange }) {
  return (
    <div
      className="grid gap-1.5 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
      style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-extrabold transition focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
              active
                ? 'bg-[#0B1324] text-white shadow-xs dark:bg-emerald-500 dark:text-slate-950'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
            <span className="truncate">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function AudioControlBar({
  supported,
  isSpeaking = false,
  onPlayNormal,
  onPlaySlow,
  onPlayFast,
  onStop,
  activeRate = null,
}) {
  if (!supported) {
    return (
      <span className="inline-block rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
        Audio playback unavailable in this browser.
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {onPlaySlow && (
        <button
          type="button"
          onClick={onPlaySlow}
          className={`btn-tactile inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
            activeRate === 'slow'
              ? 'bg-[#0B1324] text-white dark:bg-emerald-500 dark:text-slate-950'
              : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          <Volume2 className="h-3.5 w-3.5 text-emerald-500" />
          <span>Slow</span>
        </button>
      )}

      {onPlayNormal && (
        <button
          type="button"
          onClick={onPlayNormal}
          className="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-emerald-500"
        >
          <Volume2 className="h-3.5 w-3.5" />
          <span>{isSpeaking ? 'Speaking...' : 'Listen'}</span>
        </button>
      )}

      {onPlayFast && (
        <button
          type="button"
          onClick={onPlayFast}
          className={`btn-tactile inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
            activeRate === 'fast'
              ? 'bg-[#0B1324] text-white dark:bg-emerald-500 dark:text-slate-950'
              : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          <Volume2 className="h-3.5 w-3.5 text-emerald-500" />
          <span>Fast</span>
        </button>
      )}

      {isSpeaking && onStop && (
        <button
          type="button"
          onClick={onStop}
          className="inline-flex items-center gap-1 rounded-xl bg-rose-500 px-3 py-2 text-xs font-extrabold text-white transition hover:bg-rose-600"
        >
          <Square className="h-3 w-3 fill-current" />
          <span>Stop</span>
        </button>
      )}
    </div>
  );
}

export function PracticeOptionButton({
  label,
  selected = false,
  status = 'default', // 'default' | 'correct' | 'wrong'
  disabled = false,
  onClick,
}) {
  const toneClass =
    status === 'correct'
      ? 'border-emerald-500 bg-emerald-50 text-emerald-950 dark:bg-emerald-500/15 dark:text-emerald-100'
      : status === 'wrong'
      ? 'border-rose-400 bg-rose-50 text-rose-950 dark:bg-rose-500/15 dark:text-rose-100'
      : selected
      ? 'border-emerald-500 bg-emerald-50/70 text-slate-900 dark:bg-emerald-500/10 dark:text-white'
      : 'border-slate-200/90 bg-white text-slate-800 hover:border-emerald-300 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-emerald-400 disabled:cursor-default ${toneClass}`}
    >
      <span className="min-w-0 flex-1">{label}</span>
      {status === 'correct' && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
      {status === 'wrong' && <XCircle className="h-4 w-4 shrink-0 text-rose-500" />}
    </button>
  );
}

export function FeedbackBanner({
  isCorrect,
  title,
  explanation = '',
  hindiNote = '',
  actionLabel = '',
  onAction = null,
}) {
  return (
    <div
      className={`animate-pop-in space-y-2 rounded-2xl border p-4 text-xs ${
        isCorrect
          ? 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-100'
          : 'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-100'
      }`}
    >
      <div className="flex items-center gap-1.5 text-sm font-extrabold">
        {isCorrect ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
        ) : (
          <XCircle className="h-4 w-4 shrink-0 text-amber-600" />
        )}
        <span>{title}</span>
      </div>
      {hindiNote && <p className="font-semibold">{hindiNote}</p>}
      {explanation && <p className="opacity-90">{explanation}</p>}
      {actionLabel && onAction && (
        <div className="pt-1">
          <button
            type="button"
            onClick={onAction}
            className="rounded-xl bg-[#0B1324] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-slate-950"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}
