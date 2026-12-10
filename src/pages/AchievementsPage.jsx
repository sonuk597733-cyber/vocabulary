import { useVocab } from '../context/VocabContext';
import TrophyHero from '../components/gamification/TrophyHero';
import TrophyRoomSection from '../components/gamification/TrophyRoomSection';

export default function AchievementsPage() {
  const { gamification } = useVocab();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <TrophyHero
        unlockedCount={gamification.unlockedCount}
        totalCount={gamification.achievements.length}
        achievementXP={gamification.achievementXP}
        completionPct={gamification.completionPct}
      />

      <TrophyRoomSection achievements={gamification.achievements} />
    </div>
  );
}
