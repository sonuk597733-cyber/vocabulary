import { useVocab } from '../context/VocabContext';
import HomeHero from '../components/home/HomeHero';
import HomeJourneyStrip from '../components/home/HomeJourneyStrip';
import HomeQuickAccess from '../components/home/HomeQuickAccess';
import HomeWeeklyActivity from '../components/home/HomeWeeklyActivity';
import HomeAchievementsPreview from '../components/home/HomeAchievementsPreview';

export default function DashboardPage() {
  const {
    stats,
    settings,
    activeContinueDay,
    journeyDays,
    gamification,
  } = useVocab();

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <HomeHero
        learnerName={settings.learnerName}
        stats={stats}
        gamification={gamification}
        activeContinueDay={activeContinueDay}
      />

      <HomeJourneyStrip journeyDays={journeyDays} />

      <HomeQuickAccess stats={stats} activeContinueDay={activeContinueDay} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <HomeWeeklyActivity
            weeklyProgress={stats.weeklyProgress}
            streak={stats.streak}
          />
        </div>
        <div className="lg:col-span-5">
          <HomeAchievementsPreview gamification={gamification} />
        </div>
      </div>
    </div>
  );
}
