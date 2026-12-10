import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useVocab } from '../context/VocabContext';
import {
  getLessonsForWords,
  getPronunciationChallengeWords,
} from '../data/vocabulary';
import DayOverview from '../components/learning/DayOverview';
import MeaningPracticeSession from '../components/learning/MeaningPracticeSession';
import PronunciationPracticeSession from '../components/learning/PronunciationPracticeSession';
import EmptyState from '../components/EmptyState';
import CompletionCelebration from '../components/CompletionCelebration';

export default function DayLearningPage() {
  const { dayNumber } = useParams();
  const { dailyCollections, journeyDays, stats } = useVocab();

  const dayNum = Number(dayNumber) || 1;
  const [activeMode, setActiveMode] = useState('overview'); // 'overview' | 'meaning' | 'pronunciation'
  const [activeLesson, setActiveLesson] = useState(null); // null = full 100 words, 1..5 = 20-word lesson
  const [showCelebration, setShowCelebration] = useState(false);

  // Reset to Day Overview whenever navigating to a different day
  useEffect(() => {
    setActiveMode('overview');
    setActiveLesson(null);
    setShowCelebration(false);
  }, [dayNum]);

  const collection = useMemo(
    () => dailyCollections.find((c) => c.day === dayNum) || null,
    [dailyCollections, dayNum]
  );

  const dayMeta = useMemo(
    () => journeyDays.find((d) => d.day === dayNum) || null,
    [journeyDays, dayNum]
  );

  const nextDayMeta = useMemo(
    () => journeyDays.find((d) => d.day === dayNum + 1) || null,
    [journeyDays, dayNum]
  );

  const lessons = useMemo(
    () => (collection ? getLessonsForWords(collection.words) : []),
    [collection]
  );

  const meaningWords = useMemo(() => {
    if (!collection) return [];
    if (activeLesson) {
      const found = lessons.find((l) => l.lessonNumber === activeLesson);
      if (found) return found.words;
    }
    return collection.words;
  }, [collection, activeLesson, lessons]);

  const pronunciationChallengeWords = useMemo(
    () => (collection ? getPronunciationChallengeWords(collection.words) : []),
    [collection]
  );

  if (!collection || !dayMeta || dayMeta.status === 'locked') {
    return (
      <div className="mx-auto max-w-md py-8">
        <EmptyState
          title={
            dayMeta?.status === 'locked'
              ? `Day ${dayNum} is Locked`
              : `Day ${dayNum} Not Found`
          }
          description={
            dayMeta?.status === 'locked'
              ? `Complete Day ${dayNum - 1} Meaning Practice to unlock this stage.`
              : 'This daily stage could not be found.'
          }
          action={
            <Link
              to="/daily"
              className="btn-tactile inline-flex items-center rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-5 py-3 text-sm font-extrabold text-white"
            >
              Back to Journey
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <>
      {activeMode === 'overview' && (
        <DayOverview
          dayMeta={dayMeta}
          todayLearned={stats.todayLearned}
          dailyTarget={stats.dailyTarget}
          onStartMeaning={() => {
            setActiveLesson(null);
            setActiveMode('meaning');
          }}
          onStartLesson={(lessonNum) => {
            setActiveLesson(lessonNum);
            setActiveMode('meaning');
          }}
          onStartPronunciation={() => setActiveMode('pronunciation')}
        />
      )}

      {activeMode === 'meaning' && (
        <MeaningPracticeSession
          dayNum={dayNum}
          cursorKey={activeLesson ? `${dayNum}-L${activeLesson}` : dayNum}
          words={meaningWords}
          onExit={() => {
            setActiveLesson(null);
            setActiveMode('overview');
          }}
          onDayComplete={() => setShowCelebration(true)}
        />
      )}

      {activeMode === 'pronunciation' && (
        <PronunciationPracticeSession
          dayNum={dayNum}
          words={pronunciationChallengeWords}
          onExit={() => setActiveMode('overview')}
          onDayComplete={() => setShowCelebration(true)}
        />
      )}

      {showCelebration && (
        <CompletionCelebration
          dayNumber={dayNum}
          dayTitle={collection.title}
          totalWords={collection.words.length}
          nextDay={nextDayMeta}
          onClose={() => {
            setShowCelebration(false);
            setActiveMode('overview');
          }}
        />
      )}
    </>
  );
}
