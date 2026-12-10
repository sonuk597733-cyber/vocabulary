import User from '../models/User.js';
import LearningProgress from '../models/LearningProgress.js';
import WordProgress from '../models/WordProgress.js';
import Favorite from '../models/Favorite.js';
import Achievement from '../models/Achievement.js';
import QuizAttempt from '../models/QuizAttempt.js';
import DailyActivity from '../models/DailyActivity.js';
import UserSettings from '../models/UserSettings.js';
import { recomputeUserMetrics } from '../services/userStatsService.js';

export async function getProgress(req, res) {
  try {
    const [days, words, dailyActivity] = await Promise.all([
      LearningProgress.find({ userId: req.userId }).sort({ dayNumber: 1 }).lean(),
      WordProgress.find({ userId: req.userId }).lean(),
      DailyActivity.find({ userId: req.userId }).sort({ activityDate: -1 }).lean(),
    ]);
    return res.json({ days, words, dailyActivity });
  } catch {
    return res.status(500).json({ error: 'Failed to load learning progress.' });
  }
}

export async function putDayProgress(req, res) {
  try {
    const {
      dayNumber,
      meaningCompleted,
      pronunciationCompleted,
      totalCompleted,
      completionStatus,
      meaningCursor,
      pronunciationCursor,
    } = req.body || {};

    if (!Number.isInteger(dayNumber) || dayNumber < 1) {
      return res.status(400).json({ error: 'Valid dayNumber is required.' });
    }

    const doc = await LearningProgress.findOneAndUpdate(
      { userId: req.userId, dayNumber },
      {
        $set: {
          ...(typeof meaningCompleted === 'number' && { meaningCompleted }),
          ...(typeof pronunciationCompleted === 'number' && { pronunciationCompleted }),
          ...(typeof totalCompleted === 'number' && { totalCompleted }),
          ...(typeof completionStatus === 'string' && { completionStatus }),
          ...(typeof meaningCursor === 'number' && { meaningCursor }),
          ...(typeof pronunciationCursor === 'number' && { pronunciationCursor }),
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    await recomputeUserMetrics(req.userId);
    return res.json({ dayProgress: doc });
  } catch {
    return res.status(500).json({ error: 'Failed to save day progress.' });
  }
}

export async function getWordProgress(req, res) {
  try {
    const words = await WordProgress.find({ userId: req.userId }).lean();
    return res.json({ words });
  } catch {
    return res.status(500).json({ error: 'Failed to load word progress.' });
  }
}

export async function putWordProgress(req, res) {
  try {
    const { wordId } = req.params;
    const {
      meaningStatus,
      pronunciationStatus,
      speakingScore,
      activityDate,
      isCorrectAttempt,
    } = req.body || {};

    if (!wordId || typeof wordId !== 'string') {
      return res.status(400).json({ error: 'wordId is required.' });
    }

    const existing = await WordProgress.findOne({ userId: req.userId, wordId });
    const wasLearned = existing?.meaningStatus === 'learned';

    const updateSet = {
      lastPracticedAt: new Date(),
    };
    if (meaningStatus === 'learned' || meaningStatus === 'unlearned') {
      updateSet.meaningStatus = meaningStatus;
    }
    if (pronunciationStatus === 'practiced' || pronunciationStatus === 'unattempted') {
      updateSet.pronunciationStatus = pronunciationStatus;
    }
    if (typeof speakingScore === 'number' && speakingScore >= 0 && speakingScore <= 100) {
      const prevBest = existing?.bestSpeakingScore;
      updateSet.bestSpeakingScore =
        typeof prevBest === 'number' ? Math.max(prevBest, speakingScore) : speakingScore;
    }

    const doc = await WordProgress.findOneAndUpdate(
      { userId: req.userId, wordId },
      {
        $set: updateSet,
        $inc: {
          attempts: 1,
          correctAttempts: isCorrectAttempt ? 1 : 0,
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    // Idempotent daily activity increment only when newly learned
    if (!wasLearned && meaningStatus === 'learned' && /^\d{4}-\d{2}-\d{2}$/.test(activityDate || '')) {
      await DailyActivity.findOneAndUpdate(
        { userId: req.userId, activityDate },
        {
          $inc: { wordsLearned: 1, xpEarned: 10, practiceSessions: 1 },
        },
        { upsert: true }
      );
    }

    const user = await recomputeUserMetrics(req.userId);
    return res.json({ wordProgress: doc, totalXP: user?.totalXP, level: user?.level });
  } catch {
    return res.status(500).json({ error: 'Failed to update word progress.' });
  }
}

export async function migrateGuestData(req, res) {
  try {
    const {
      migrationVersion = 1,
      learnedIds = [],
      favoriteIds = [],
      pronunciationIds = [],
      speakingScores = {},
      dailyActivity = {},
      quizHistory = [],
      achievements = [],
      settings = {},
    } = req.body || {};

    // 1. Merge WordProgress idempotently (never downgrade learned -> unlearned)
    const allWordIds = new Set([
      ...learnedIds,
      ...pronunciationIds,
      ...Object.keys(speakingScores || {}),
    ]);

    for (const wordId of allWordIds) {
      if (typeof wordId !== 'string' || !wordId.trim()) continue;
      const isLearned = learnedIds.includes(wordId);
      const isPronounced = pronunciationIds.includes(wordId);
      const score = speakingScores?.[wordId];

      const existing = await WordProgress.findOne({ userId: req.userId, wordId });
      const nextMeaning =
        existing?.meaningStatus === 'learned' || isLearned ? 'learned' : 'unlearned';
      const nextPron =
        existing?.pronunciationStatus === 'practiced' || isPronounced
          ? 'practiced'
          : 'unattempted';
      const nextScore =
        typeof score === 'number'
          ? Math.max(existing?.bestSpeakingScore ?? 0, score)
          : existing?.bestSpeakingScore ?? null;

      await WordProgress.updateOne(
        { userId: req.userId, wordId },
        {
          $set: {
            meaningStatus: nextMeaning,
            pronunciationStatus: nextPron,
            bestSpeakingScore: nextScore,
            lastPracticedAt: new Date(),
          },
        },
        { upsert: true }
      );
    }

    // 2. Merge Favorites without duplicates
    for (const wordId of favoriteIds) {
      if (typeof wordId !== 'string' || !wordId.trim()) continue;
      await Favorite.updateOne(
        { userId: req.userId, wordId },
        { $setOnInsert: { userId: req.userId, wordId } },
        { upsert: true }
      );
    }

    // 3. Merge DailyActivity (preserve higher count between cloud & local)
    for (const [dateStr, count] of Object.entries(dailyActivity || {})) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || typeof count !== 'number') continue;
      const existingDay = await DailyActivity.findOne({
        userId: req.userId,
        activityDate: dateStr,
      });
      const mergedCount = Math.max(existingDay?.wordsLearned || 0, count);
      await DailyActivity.updateOne(
        { userId: req.userId, activityDate: dateStr },
        {
          $set: {
            wordsLearned: mergedCount,
            xpEarned: Math.max(existingDay?.xpEarned || 0, mergedCount * 10),
          },
        },
        { upsert: true }
      );
    }

    // 4. Merge QuizAttempts idempotently using clientAttemptId
    for (const q of quizHistory) {
      if (!q?.id) continue;
      await QuizAttempt.updateOne(
        { userId: req.userId, clientAttemptId: String(q.id) },
        {
          $setOnInsert: {
            userId: req.userId,
            clientAttemptId: String(q.id),
            quizType: String(q.mode || 'Quiz'),
            score: Number(q.score) || 0,
            totalQuestions: Math.max(1, Number(q.total) || 1),
            correctAnswers: Number(q.score) || 0,
            completedAt: q.timestamp ? new Date(q.timestamp) : new Date(),
          },
        },
        { upsert: true }
      );
    }

    // 5. Merge Achievements
    for (const a of achievements) {
      if (!a?.id) continue;
      const existingAch = await Achievement.findOne({
        userId: req.userId,
        achievementKey: a.id,
      });
      await Achievement.updateOne(
        { userId: req.userId, achievementKey: a.id },
        {
          $set: {
            progress: Math.max(existingAch?.progress || 0, Number(a.progress) || 0),
            unlockedAt:
              existingAch?.unlockedAt ||
              (a.unlocked ? new Date(a.unlockedAt || Date.now()) : null),
          },
        },
        { upsert: true }
      );
    }

    // 6. Merge Settings only if provided
    if (settings && typeof settings === 'object') {
      const patch = {};
      if (settings.theme === 'light' || settings.theme === 'dark') patch.theme = settings.theme;
      if (typeof settings.dailyTarget === 'number') patch.dailyGoal = settings.dailyTarget;
      if (typeof settings.soundEffects === 'boolean') patch.soundEnabled = settings.soundEffects;
      if (typeof settings.sequentialUnlock === 'boolean') {
        patch.sequentialUnlock = settings.sequentialUnlock;
      }
      if (typeof settings.speechRate === 'number') patch.speechRate = settings.speechRate;
      if (Object.keys(patch).length > 0) {
        await UserSettings.updateOne(
          { userId: req.userId },
          { $set: patch },
          { upsert: true }
        );
      }
    }

    await User.updateOne(
      { _id: req.userId },
      { $set: { migrationVersion, migratedAt: new Date() } }
    );

    const user = await recomputeUserMetrics(req.userId);
    return res.json({ ok: true, migrationVersion, user });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Migration failed.' });
  }
}

export async function getFavorites(req, res) {
  try {
    const favorites = await Favorite.find({ userId: req.userId }).lean();
    return res.json({ favorites: favorites.map((f) => f.wordId) });
  } catch {
    return res.status(500).json({ error: 'Failed to load favorites.' });
  }
}

export async function addFavorite(req, res) {
  try {
    const { wordId } = req.body || {};
    if (!wordId || typeof wordId !== 'string') {
      return res.status(400).json({ error: 'wordId is required.' });
    }
    await Favorite.updateOne(
      { userId: req.userId, wordId },
      { $setOnInsert: { userId: req.userId, wordId } },
      { upsert: true }
    );
    return res.status(201).json({ wordId });
  } catch {
    return res.status(500).json({ error: 'Failed to add favorite.' });
  }
}

export async function removeFavorite(req, res) {
  try {
    const { wordId } = req.params;
    await Favorite.deleteOne({ userId: req.userId, wordId });
    return res.json({ ok: true, wordId });
  } catch {
    return res.status(500).json({ error: 'Failed to remove favorite.' });
  }
}

export async function getAchievements(req, res) {
  try {
    const achievements = await Achievement.find({ userId: req.userId }).lean();
    return res.json({ achievements });
  } catch {
    return res.status(500).json({ error: 'Failed to load achievements.' });
  }
}

export async function upsertAchievementProgress(req, res) {
  try {
    const { achievementKey, progress = 0, unlocked = false } = req.body || {};
    if (!achievementKey || typeof achievementKey !== 'string') {
      return res.status(400).json({ error: 'achievementKey is required.' });
    }
    const existing = await Achievement.findOne({
      userId: req.userId,
      achievementKey,
    });
    const doc = await Achievement.findOneAndUpdate(
      { userId: req.userId, achievementKey },
      {
        $set: {
          progress: Math.max(existing?.progress || 0, Number(progress) || 0),
          unlockedAt: existing?.unlockedAt || (unlocked ? new Date() : null),
        },
      },
      { upsert: true, new: true }
    );
    await recomputeUserMetrics(req.userId);
    return res.json({ achievement: doc });
  } catch {
    return res.status(500).json({ error: 'Failed to update achievement.' });
  }
}

export async function saveQuizAttempt(req, res) {
  try {
    const { clientAttemptId, quizType, score, totalQuestions, correctAnswers } =
      req.body || {};
    if (!clientAttemptId || !quizType) {
      return res.status(400).json({ error: 'clientAttemptId and quizType are required.' });
    }
    await QuizAttempt.updateOne(
      { userId: req.userId, clientAttemptId: String(clientAttemptId) },
      {
        $setOnInsert: {
          userId: req.userId,
          clientAttemptId: String(clientAttemptId),
          quizType: String(quizType),
          score: Number(score) || 0,
          totalQuestions: Math.max(1, Number(totalQuestions) || 1),
          correctAnswers: Number(correctAnswers) || 0,
          completedAt: new Date(),
        },
      },
      { upsert: true }
    );
    const user = await recomputeUserMetrics(req.userId);
    return res.status(201).json({ ok: true, totalXP: user?.totalXP, level: user?.level });
  } catch {
    return res.status(500).json({ error: 'Failed to record quiz attempt.' });
  }
}

export async function getStatistics(req, res) {
  try {
    const [user, quizHistory, daily] = await Promise.all([
      User.findById(req.userId).lean(),
      QuizAttempt.find({ userId: req.userId }).sort({ completedAt: -1 }).limit(50).lean(),
      DailyActivity.find({ userId: req.userId }).sort({ activityDate: -1 }).lean(),
    ]);
    return res.json({
      totalXP: user?.totalXP || 0,
      level: user?.level || 1,
      currentStreak: user?.currentStreak || 0,
      longestStreak: user?.longestStreak || 0,
      quizHistory,
      dailyActivity: daily,
    });
  } catch {
    return res.status(500).json({ error: 'Failed to load statistics.' });
  }
}

export async function getDailyStatistics(req, res) {
  try {
    const daily = await DailyActivity.find({ userId: req.userId })
      .sort({ activityDate: -1 })
      .limit(90)
      .lean();
    return res.json({ daily });
  } catch {
    return res.status(500).json({ error: 'Failed to load daily statistics.' });
  }
}

export async function getSettings(req, res) {
  try {
    const settings = await UserSettings.findOne({ userId: req.userId }).lean();
    return res.json({ settings: settings || {} });
  } catch {
    return res.status(500).json({ error: 'Failed to load settings.' });
  }
}

export async function updateSettings(req, res) {
  try {
    const allowed = [
      'theme',
      'dailyGoal',
      'soundEnabled',
      'preferredLearningMode',
      'sequentialUnlock',
      'speechRate',
      'voiceURI',
    ];
    const patch = {};
    for (const key of allowed) {
      if (req.body && key in req.body) {
        patch[key] = req.body[key];
      }
    }
    const settings = await UserSettings.findOneAndUpdate(
      { userId: req.userId },
      { $set: patch },
      { upsert: true, new: true, runValidators: true }
    );
    return res.json({ settings });
  } catch {
    return res.status(500).json({ error: 'Failed to update settings.' });
  }
}

export async function exportAccount(req, res) {
  try {
    const [user, progress, words, favorites, achievements, quizzes, daily, settings] =
      await Promise.all([
        User.findById(req.userId).lean(),
        LearningProgress.find({ userId: req.userId }).lean(),
        WordProgress.find({ userId: req.userId }).lean(),
        Favorite.find({ userId: req.userId }).lean(),
        Achievement.find({ userId: req.userId }).lean(),
        QuizAttempt.find({ userId: req.userId }).lean(),
        DailyActivity.find({ userId: req.userId }).lean(),
        UserSettings.findOne({ userId: req.userId }).lean(),
      ]);

    return res.json({
      exportedAt: new Date().toISOString(),
      user,
      progress,
      words,
      favorites,
      achievements,
      quizzes,
      daily,
      settings,
    });
  } catch {
    return res.status(500).json({ error: 'Failed to export account data.' });
  }
}

export async function deleteAccount(req, res) {
  try {
    await Promise.all([
      LearningProgress.deleteMany({ userId: req.userId }),
      WordProgress.deleteMany({ userId: req.userId }),
      Favorite.deleteMany({ userId: req.userId }),
      Achievement.deleteMany({ userId: req.userId }),
      QuizAttempt.deleteMany({ userId: req.userId }),
      DailyActivity.deleteMany({ userId: req.userId }),
      UserSettings.deleteMany({ userId: req.userId }),
      User.deleteOne({ _id: req.userId }),
    ]);
    res.clearCookie('shabdsetu_rt', { path: '/api/auth' });
    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: 'Failed to delete account.' });
  }
}
