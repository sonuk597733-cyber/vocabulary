import User from '../models/User.js';
import WordProgress from '../models/WordProgress.js';
import LearningProgress from '../models/LearningProgress.js';
import QuizAttempt from '../models/QuizAttempt.js';
import Achievement from '../models/Achievement.js';
import DailyActivity from '../models/DailyActivity.js';

export function resolveLevel(totalXP) {
  if (totalXP >= 3000) return 6;
  if (totalXP >= 1750) return 5;
  if (totalXP >= 1000) return 4;
  if (totalXP >= 500) return 3;
  if (totalXP >= 250) return 2;
  return 1;
}

export function computeStreakFromDates(dateStrings = []) {
  const activeSet = new Set(dateStrings);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const toKey = (dt) => {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  let streak = 0;
  const cursor = new Date(today);
  if (!activeSet.has(toKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (activeSet.has(toKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export async function recomputeUserMetrics(userId) {
  const [learnedCount, completedDaysCount, quizAttempts, unlockedAchs, activeDays] =
    await Promise.all([
      WordProgress.countDocuments({ userId, meaningStatus: 'learned' }),
      LearningProgress.countDocuments({ userId, completionStatus: 'completed' }),
      QuizAttempt.find({ userId }).select('correctAnswers').lean(),
      Achievement.find({ userId, unlockedAt: { $ne: null } }).select('achievementKey').lean(),
      DailyActivity.find({ userId, wordsLearned: { $gt: 0 } })
        .select('activityDate')
        .lean(),
    ]);

  const quizCorrectTotal = quizAttempts.reduce(
    (sum, q) => sum + (q.correctAnswers || 0),
    0
  );

  // Deterministic XP prevents double-counting on retries
  const totalXP =
    learnedCount * 10 +
    quizAttempts.length * 20 +
    quizCorrectTotal * 2 +
    completedDaysCount * 100 +
    unlockedAchs.length * 50;

  const level = resolveLevel(totalXP);
  const currentStreak = computeStreakFromDates(
    activeDays.map((d) => d.activityDate)
  );

  const user = await User.findById(userId);
  if (!user) return null;

  user.totalXP = totalXP;
  user.level = level;
  user.currentStreak = currentStreak;
  user.longestStreak = Math.max(user.longestStreak || 0, currentStreak);
  await user.save();

  return user;
}
