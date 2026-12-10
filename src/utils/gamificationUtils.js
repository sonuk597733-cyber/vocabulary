export const LEVEL_TIERS = [
  { level: 1, title: 'Beginner', minXP: 0, maxXP: 250 },
  { level: 2, title: 'Explorer', minXP: 250, maxXP: 500 },
  { level: 3, title: 'Learner', minXP: 500, maxXP: 1000 },
  { level: 4, title: 'Word Builder', minXP: 1000, maxXP: 1750 },
  { level: 5, title: 'Vocabulary Master', minXP: 1750, maxXP: 3000 },
  { level: 6, title: 'English Champion', minXP: 3000, maxXP: 5000 },
];

export const ACHIEVEMENT_CATEGORIES = [
  'All',
  'Learning',
  'Consistency',
  'Speaking',
  'Mastery',
  'Special',
];

export function resolveLevelTier(totalXP) {
  let current = LEVEL_TIERS[0];
  for (const tier of LEVEL_TIERS) {
    if (totalXP >= tier.minXP) {
      current = tier;
    }
  }
  const span = Math.max(1, current.maxXP - current.minXP);
  const currentLevelXP = Math.max(0, totalXP - current.minXP);
  const levelProgressPct = Math.min(100, Math.round((currentLevelXP / span) * 100));
  const xpToNext = Math.max(0, current.maxXP - totalXP);

  return {
    level: current.level,
    levelTitle: current.title,
    currentLevelXP,
    xpPerLevel: span,
    levelProgressPct,
    xpToNext,
  };
}

export function computeGamification({
  totalLearned = 0,
  totalFavorites = 0,
  streak = 0,
  weeklyProgress = [],
  quizHistory = [],
  completedDays = 0,
  pronunciationTotalCompleted = 0,
  speakingScores = {},
  achievementUnlocks = {},
}) {
  const quizCorrectTotal = quizHistory.reduce((sum, q) => sum + (q.score || 0), 0);
  const bestQuizAccuracy = quizHistory.reduce(
    (max, q) => Math.max(max, q.accuracy || 0),
    0
  );

  const scoreValues = Object.values(speakingScores || {}).filter(
    (v) => typeof v === 'number'
  );
  const speakingAttempts = scoreValues.length;
  const bestSpeakingScore = scoreValues.reduce((max, s) => Math.max(max, s), 0);
  const activeDaysThisWeek = weeklyProgress.filter((d) => d.count > 0).length;

  const rawAchievements = [
    {
      id: 'first-step',
      title: 'First Step',
      requirement: 'Learn 1 English word',
      category: 'Learning',
      rarity: 'Common',
      iconKey: 'Footprints',
      unlocked: totalLearned >= 1,
      progress: Math.min(totalLearned, 1),
      target: 1,
      xpReward: 25,
    },
    {
      id: 'word-collector',
      title: 'Word Collector',
      requirement: 'Learn 25 words',
      category: 'Learning',
      rarity: 'Common',
      iconKey: 'BookOpen',
      unlocked: totalLearned >= 25,
      progress: Math.min(totalLearned, 25),
      target: 25,
      xpReward: 75,
    },
    {
      id: 'vocab-master',
      title: 'Vocab Master',
      requirement: 'Learn 100 words',
      category: 'Learning',
      rarity: 'Rare',
      iconKey: 'Brain',
      unlocked: totalLearned >= 100,
      progress: Math.min(totalLearned, 100),
      target: 100,
      xpReward: 150,
    },
    {
      id: 'century-club',
      title: 'Century Club',
      requirement: 'Master all 500 words',
      category: 'Learning',
      rarity: 'Legendary',
      iconKey: 'Crown',
      unlocked: totalLearned >= 500,
      progress: Math.min(totalLearned, 500),
      target: 500,
      xpReward: 500,
    },
    {
      id: 'streak-starter',
      title: 'Streak Starter',
      requirement: '3-day learning streak',
      category: 'Consistency',
      rarity: 'Common',
      iconKey: 'Flame',
      unlocked: streak >= 3,
      progress: Math.min(streak, 3),
      target: 3,
      xpReward: 60,
    },
    {
      id: 'dedicated-learner',
      title: 'Dedicated Learner',
      requirement: '7-day learning streak',
      category: 'Consistency',
      rarity: 'Rare',
      iconKey: 'Shield',
      unlocked: streak >= 7,
      progress: Math.min(streak, 7),
      target: 7,
      xpReward: 150,
    },
    {
      id: 'week-warrior',
      title: 'Week Warrior',
      requirement: 'Practice all 7 days this week',
      category: 'Consistency',
      rarity: 'Epic',
      iconKey: 'CalendarCheck',
      unlocked: activeDaysThisWeek >= 7,
      progress: Math.min(activeDaysThisWeek, 7),
      target: 7,
      xpReward: 200,
    },
    {
      id: 'speak-up',
      title: 'Speak Up',
      requirement: 'Complete 1 speaking attempt',
      category: 'Speaking',
      rarity: 'Common',
      iconKey: 'Mic',
      unlocked: speakingAttempts >= 1,
      progress: Math.min(speakingAttempts, 1),
      target: 1,
      xpReward: 40,
    },
    {
      id: 'clear-voice',
      title: 'Clear Voice',
      requirement: 'Reach 85%+ speaking match',
      category: 'Speaking',
      rarity: 'Rare',
      iconKey: 'AudioLines',
      unlocked: bestSpeakingScore >= 85,
      progress: Math.min(bestSpeakingScore, 85),
      target: 85,
      xpReward: 120,
    },
    {
      id: 'voice-virtuoso',
      title: 'Voice Virtuoso',
      requirement: 'Speak 50 vocabulary words',
      category: 'Speaking',
      rarity: 'Epic',
      iconKey: 'Sparkles',
      unlocked: pronunciationTotalCompleted >= 50,
      progress: Math.min(pronunciationTotalCompleted, 50),
      target: 50,
      xpReward: 250,
    },
    {
      id: 'meaning-master',
      title: 'Meaning Master',
      requirement: 'Complete 1 full 100-word day',
      category: 'Mastery',
      rarity: 'Rare',
      iconKey: 'Compass',
      unlocked: completedDays >= 1,
      progress: Math.min(completedDays, 1),
      target: 1,
      xpReward: 150,
    },
    {
      id: 'five-day-champion',
      title: 'Five Day Champion',
      requirement: 'Complete all 5 learning days',
      category: 'Mastery',
      rarity: 'Legendary',
      iconKey: 'Trophy',
      unlocked: completedDays >= 5,
      progress: Math.min(completedDays, 5),
      target: 5,
      xpReward: 500,
    },
    {
      id: 'perfect-session',
      title: 'Perfect Session',
      requirement: 'Score 100% on a quiz',
      category: 'Special',
      rarity: 'Epic',
      iconKey: 'Target',
      unlocked: bestQuizAccuracy === 100,
      progress: bestQuizAccuracy === 100 ? 1 : 0,
      target: 1,
      xpReward: 200,
    },
    {
      id: 'vocabulary-explorer',
      title: 'Vocabulary Explorer',
      requirement: 'Save 10 favorite words',
      category: 'Special',
      rarity: 'Rare',
      iconKey: 'Heart',
      unlocked: totalFavorites >= 10,
      progress: Math.min(totalFavorites, 10),
      target: 10,
      xpReward: 80,
    },
  ];

  const achievements = rawAchievements.map((ach) => ({
    ...ach,
    description: ach.requirement,
    unlockedAt: ach.unlocked ? achievementUnlocks[ach.id] || null : null,
  }));

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const achievementXP = achievements
    .filter((a) => a.unlocked)
    .reduce((sum, a) => sum + a.xpReward, 0);
  const completionPct =
    achievements.length > 0
      ? Math.round((unlockedCount / achievements.length) * 100)
      : 0;

  // Deterministic XP from real unique progress + unlocked achievements
  const xpFromWords = totalLearned * 10;
  const xpFromQuizzes = quizHistory.length * 20 + quizCorrectTotal * 2;
  const xpFromDays = completedDays * 100;
  const totalXP = xpFromWords + xpFromQuizzes + xpFromDays + achievementXP;

  const tierInfo = resolveLevelTier(totalXP);

  return {
    totalXP,
    achievementXP,
    completionPct,
    ...tierInfo,
    bestQuizAccuracy,
    achievements,
    unlockedCount,
  };
}

export function buildJourneyDays(
  dailyCollections,
  learnedSet,
  pronunciationSet = new Set(),
  speakingScores = {},
  sequentialUnlock = true
) {
  let foundCurrent = false;

  return dailyCollections.map((col, idx) => {
    const total = col.words.length;
    const learned = col.words.filter((w) => learnedSet.has(w.id)).length;
    const pronChallengeWords = col.words.filter(
      (w) => w.isPronunciationChallenge === true
    );
    const pronTargetWords =
      pronChallengeWords.length > 0 ? pronChallengeWords : col.words.slice(0, 30);
    const pronChallengeTotal = pronTargetWords.length;
    const pronChallengeCompleted = pronTargetWords.filter((w) =>
      pronunciationSet.has(w.id)
    ).length;

    const pronunciationCompleted = col.words.filter((w) =>
      pronunciationSet.has(w.id)
    ).length;

    const scoredWords = col.words
      .map((w) => speakingScores[w.id])
      .filter((s) => typeof s === 'number');
    const speakingAvg =
      scoredWords.length > 0
        ? Math.round(scoredWords.reduce((a, b) => a + b, 0) / scoredWords.length)
        : null;

    const lessons = Array.from({ length: 5 }, (_, lIdx) => {
      const slice = col.words.slice(lIdx * 20, (lIdx + 1) * 20);
      const lTotal = slice.length;
      const lLearned = slice.filter((w) => learnedSet.has(w.id)).length;
      const lDone = lTotal > 0 && lLearned >= lTotal;
      return {
        lessonNumber: lIdx + 1,
        rangeLabel: `Words ${lIdx * 20 + 1}–${Math.min((lIdx + 1) * 20, total)}`,
        total: lTotal,
        learned: lLearned,
        pct: lTotal > 0 ? Math.round((lLearned / lTotal) * 100) : 0,
        status: lDone ? 'completed' : lLearned > 0 ? 'in_progress' : 'available',
      };
    });

    const isCompleted = total > 0 && learned >= total;
    const isPerfect =
      isCompleted &&
      pronChallengeTotal > 0 &&
      pronChallengeCompleted >= pronChallengeTotal;
    const pct = total > 0 ? Math.round((learned / total) * 100) : 0;

    const prevCompleted =
      idx === 0 ||
      (dailyCollections[idx - 1].words.length > 0 &&
        dailyCollections[idx - 1].words.filter((w) => learnedSet.has(w.id)).length >=
          dailyCollections[idx - 1].words.length);

    let status = 'available';
    if (isPerfect) {
      status = 'perfect';
    } else if (isCompleted) {
      status = 'completed';
    } else if (sequentialUnlock && !prevCompleted) {
      status = 'locked';
    } else if (!foundCurrent) {
      status = 'current';
      foundCurrent = true;
    } else if (learned > 0) {
      status = 'in_progress';
    }

    const levelsPresent = [...new Set(col.words.map((w) => w.level))].sort();

    return {
      day: col.day,
      title: col.title || `Day ${col.day}`,
      fileName: col.fileName,
      dateAdded: col.dateAdded,
      total,
      learned,
      pronunciationCompleted,
      pronChallengeTotal,
      pronChallengeCompleted,
      lessons,
      speakingAvg,
      speakingAttempts: scoredWords.length,
      pct,
      status,
      levelsLabel:
        levelsPresent.length > 0
          ? `${levelsPresent[0]}–${levelsPresent[levelsPresent.length - 1]}`
          : 'A2–B2',
      nextUnlearnedIndex: Math.max(
        0,
        col.words.findIndex((w) => !learnedSet.has(w.id))
      ),
    };
  });
}
