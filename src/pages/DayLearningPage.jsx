import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useVocab } from '../context/VocabContext';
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
  const [showCelebration, setShowCelebration] = useState(false);

  // Reset to Day Overview whenever navigating to a different day
  useEffect(() => {
    setActiveMode('overview');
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
          onStartMeaning={() => setActiveMode('meaning')}
          onStartPronunciation={() => setActiveMode('pronunciation')}
        />
      )}

      {activeMode === 'meaning' && (
        <MeaningPracticeSession
          dayNum={dayNum}
          words={collection.words}
          onExit={() => setActiveMode('overview')}
          onDayComplete={() => setShowCelebration(true)}
        />
      )}

      {activeMode === 'pronunciation' && (
        <PronunciationPracticeSession
          dayNum={dayNum}
          words={collection.words}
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
