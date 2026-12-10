import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpenText, Mic, Star } from 'lucide-react';
import SetuMascot from './SetuMascot';
import CircularGoalRing from './CircularGoalRing';
import LessonNode from './LessonNode';
import TreasureChest from './TreasureChest';

const LESSON_OFFSETS = [0, 48, -48, 48, 0];

function ThreeStars({ filled = 0 }) {
  return (
    <div className="mt-1 flex items-center justify-center gap-1" aria-hidden="true">
      {[1, 2, 3].map((i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i <= filled
              ? 'fill-amber-400 text-amber-400'
              : 'fill-slate-200 text-slate-200 dark:fill-slate-800 dark:text-slate-800'
          }`}
        />
      ))}
    </div>
  );
}

export default function DayOverview({
  dayMeta,
  todayLearned,
  dailyTarget,
  onStartMeaning,
  onStartPronunciation,
  onStartLesson,
}) {
  const {
    day,
    title,
    total,
    learned,
    pronChallengeTotal = 30,
    pronChallengeCompleted = 0,
    lessons = [],
    speakingAvg,
  } = dayMeta;

  const pronPct =
    pronChallengeTotal > 0
      ? Math.round((pronChallengeCompleted / pronChallengeTotal) * 100)
      : 0;

  const pronRadius = 44;
  const pronCircumference = 2 * Math.PI * pronRadius;
  const pronOffset = pronCircumference - (pronPct / 100) * pronCircumference;

  const firstActiveLesson =
    lessons.find((l) => l.status !== 'completed')?.lessonNumber || 1;
  const completedLessonsCount = lessons.filter((l) => l.status === 'completed').length;
  const stars =
    completedLessonsCount >= 5 ? 3 : completedLessonsCount >= 3 ? 2 : completedLessonsCount >= 1 ? 1 : 0;

  return (
    <div className="mx-auto max-w-xl space-y-5 pb-10">
      {/* Compact Back + Daily Goal Ring */}
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/daily"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Journey</span>
        </Link>

        <CircularGoalRing current={todayLearned} target={dailyTarget} />
      </div>

      {/* Vibrant Emerald Day Banner */}
      <div className="flex items-stretch justify-between overflow-hidden rounded-2xl border-b-4 border-[#15803D] bg-[#22C55E] text-white shadow-sm">
        <div className="min-w-0 flex-1 px-4 py-3.5 sm:px-5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider opacity-90">
            Day {String(day).padStart(2, '0')} • {learned}/{total} Words
          </p>
          <h1 className="mt-0.5 truncate text-lg font-extrabold tracking-tight sm:text-xl">
            {title}
          </h1>
        </div>

        <button
          type="button"
          onClick={onStartMeaning}
          aria-label="Practice all 100 words"
          title="Practice all 100 words"
          className="flex shrink-0 items-center justify-center border-l border-black/10 px-4 transition hover:bg-black/10"
        >
          <BookOpenText className="h-5 w-5" />
        </button>
      </div>

      {/* Winding S-Curve of 5 Lessons + Chest + 30-Word Pronunciation Challenge */}
      <div className="relative flex flex-col items-center gap-5 overflow-hidden py-4">
        {/* Left floating SetuMascot */}
        <div className="pointer-events-none absolute left-2 top-20 flex flex-col items-center sm:left-8">
          <SetuMascot mood="happy" className="h-20 w-20 sm:h-24 sm:w-24" />
          <ThreeStars filled={stars} />
        </div>

        {/* Right floating SetuMascot */}
        <div className="pointer-events-none absolute bottom-20 right-2 flex flex-col items-center sm:right-8">
          <SetuMascot mood="celebrate" className="h-20 w-20 sm:h-24 sm:w-24" />
          <ThreeStars filled={stars} />
        </div>

        {lessons.slice(0, 2).map((lesson, idx) => (
          <LessonNode
            key={lesson.lessonNumber}
            lesson={lesson}
            index={idx}
            offsetPx={LESSON_OFFSETS[idx]}
            isCurrent={lesson.lessonNumber === firstActiveLesson}
            onSelect={(num) => (onStartLesson ? onStartLesson(num) : onStartMeaning())}
          />
        ))}

        {/* Golden Milestone Chest */}
        <div className="py-1">
          <TreasureChest unlocked={completedLessonsCount >= 2} className="h-16 w-16" />
        </div>

        {/* Lesson 3 */}
        {lessons[2] && (
          <LessonNode
            lesson={lessons[2]}
            index={2}
            offsetPx={LESSON_OFFSETS[2]}
            isCurrent={lessons[2].lessonNumber === firstActiveLesson}
            onSelect={(num) => (onStartLesson ? onStartLesson(num) : onStartMeaning())}
          />
        )}

        {/* Special 30-Word Daily Pronunciation Challenge Node */}
        <div
          style={{ transform: 'translateX(48px)' }}
          className="relative flex flex-col items-center"
        >
          <div className="animate-pop-in flex flex-col items-center">
          <div className="relative flex h-[96px] w-[96px] items-center justify-center">
            <svg
              className="pointer-events-none absolute inset-0 h-[96px] w-[96px] -rotate-90"
              viewBox="0 0 96 96"
            >
              <circle
                cx="48"
                cy="48"
                r={pronRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                className="text-slate-200/80 dark:text-slate-800"
              />
              {pronPct > 0 && (
                <circle
                  cx="48"
                  cy="48"
                  r={pronRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={pronCircumference}
                  strokeDashoffset={pronOffset}
                  className="text-teal-500 transition-all duration-500"
                />
              )}
            </svg>

            <button
              type="button"
              onClick={onStartPronunciation}
              aria-label={`30-Word Pronunciation Challenge: ${pronChallengeCompleted} of ${pronChallengeTotal}`}
              className="relative flex h-[74px] w-[74px] cursor-pointer items-center justify-center rounded-full border-b-[6px] border-teal-700 bg-teal-500 text-white shadow-lg shadow-teal-500/25 transition-all duration-150 hover:bg-teal-400 active:translate-y-[4px] active:border-b-[2px] focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-400"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 right-3 top-1.5 h-3 rounded-full bg-white/25"
              />
              <Mic className="h-8 w-8 stroke-[2.4]" />
            </button>
          </div>
          <span className="mt-1 text-[11px] font-extrabold text-teal-700 dark:text-teal-300">
            Speak • {pronChallengeCompleted}/{pronChallengeTotal}
            {speakingAvg !== null ? ` (${speakingAvg}%)` : ''}
          </span>
          </div>
        </div>

        {/* Lessons 4 & 5 */}
        {lessons.slice(3, 5).map((lesson, idx) => (
          <LessonNode
            key={lesson.lessonNumber}
            lesson={lesson}
            index={idx + 3}
            offsetPx={LESSON_OFFSETS[idx + 3]}
            isCurrent={lesson.lessonNumber === firstActiveLesson}
            onSelect={(num) => (onStartLesson ? onStartLesson(num) : onStartMeaning())}
          />
        ))}
      </div>
    </div>
  );
}
