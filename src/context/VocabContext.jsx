import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  allBuiltInWords,
  dailyCollections,
  getLatestDailyCollection,
} from '../data/vocabulary';
import {
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
  storageService,
} from '../services/storageService';
import { soundService } from '../services/soundService';
import { apiRequest } from '../services/apiClient';
import { useAuth } from './AuthContext';
import {
  calculateStreak,
  getMonthlyProgress,
  getTodayDateString,
  getWeeklyProgress,
  validateImportedVocabulary,
} from '../utils/vocabularyUtils';
import { buildJourneyDays, computeGamification } from '../utils/gamificationUtils';

const VocabContext = createContext(null);

export function VocabProvider({ children }) {
  const { isAuthenticated, backendConfigured, setSyncStatus } = useAuth();
  const [progress, setProgress] = useState(() => storageService.getProgress());
  const [settings, setSettings] = useState(() => storageService.getSettings());
  const [customWords, setCustomWords] = useState(() => storageService.getCustomWords());

  const syncWithCloud = useCallback(
    async (fn) => {
      if (!isAuthenticated || !backendConfigured) return;
      setSyncStatus('syncing');
      try {
        await fn();
        setSyncStatus('synced');
      } catch {
        setSyncStatus(navigator.onLine ? 'error' : 'offline');
      }
    },
    [isAuthenticated, backendConfigured, setSyncStatus]
  );

  // Pull cloud progress, favorites & settings when authenticated
  const pullCloudData = useCallback(async () => {
    if (!isAuthenticated || !backendConfigured) return;
    setSyncStatus('syncing');
    try {
      const [progRes, favRes, statRes, setRes] = await Promise.all([
        apiRequest('/api/progress'),
        apiRequest('/api/favorites'),
        apiRequest('/api/statistics'),
        apiRequest('/api/settings'),
      ]);

      setProgress((prev) => {
        const cloudLearned = (progRes.words || [])
          .filter((w) => w.meaningStatus === 'learned')
          .map((w) => w.wordId);
        const cloudPron = (progRes.words || [])
          .filter((w) => w.pronunciationStatus === 'practiced')
          .map((w) => w.wordId);
        const cloudScores = {};
        (progRes.words || []).forEach((w) => {
          if (typeof w.bestSpeakingScore === 'number') {
            cloudScores[w.wordId] = w.bestSpeakingScore;
          }
        });
        const cloudDaily = {};
        (progRes.dailyActivity || []).forEach((d) => {
          cloudDaily[d.activityDate] = d.wordsLearned;
        });

        const mergedQuizIds = new Set((prev.quizHistory || []).map((q) => q.id));
        const cloudQuizzes = (statRes.quizHistory || [])
          .filter((q) => !mergedQuizIds.has(q.clientAttemptId))
          .map((q) => ({
            id: q.clientAttemptId,
            mode: q.quizType,
            score: q.score,
            total: q.totalQuestions,
            accuracy: Math.round((q.score / Math.max(1, q.totalQuestions)) * 100),
            date: new Date(q.completedAt).toISOString().slice(0, 10),
            timestamp: q.completedAt,
          }));

        return {
          ...prev,
          learnedIds: [...new Set([...prev.learnedIds, ...cloudLearned])],
          pronunciationIds: [...new Set([...(prev.pronunciationIds || []), ...cloudPron])],
          speakingScores: { ...(prev.speakingScores || {}), ...cloudScores },
          favoriteIds: [...new Set([...prev.favoriteIds, ...(favRes.favorites || [])])],
          dailyActivity: { ...prev.dailyActivity, ...cloudDaily },
          quizHistory: [...(prev.quizHistory || []), ...cloudQuizzes].slice(0, 50),
        };
      });

      if (setRes.settings && Object.keys(setRes.settings).length > 0) {
        const cs = setRes.settings;
        setSettings((prev) => ({
          ...prev,
          ...(cs.theme && { theme: cs.theme }),
          ...(typeof cs.dailyGoal === 'number' && { dailyTarget: cs.dailyGoal }),
          ...(typeof cs.soundEnabled === 'boolean' && { soundEffects: cs.soundEnabled }),
          ...(typeof cs.sequentialUnlock === 'boolean' && {
            sequentialUnlock: cs.sequentialUnlock,
          }),
          ...(typeof cs.speechRate === 'number' && { speechRate: cs.speechRate }),
        }));
      }
      setSyncStatus('synced');
    } catch {
      setSyncStatus(navigator.onLine ? 'error' : 'offline');
    }
  }, [isAuthenticated, backendConfigured, setSyncStatus]);

  useEffect(() => {
    if (isAuthenticated && backendConfigured) {
      pullCloudData();
    }
  }, [isAuthenticated, backendConfigured, pullCloudData]);

  const [xpToast, setXpToast] = useState(null);
  const [newlyUnlockedAchievement, setNewlyUnlockedAchievement] = useState(null);
  const prevUnlockedIdsRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  useEffect(() => {
    storageService.saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    storageService.saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    storageService.saveCustomWords(customWords);
  }, [customWords]);

  const triggerXpToast = useCallback((amount, label) => {
    if (!amount || amount <= 0) return;
    setXpToast({ id: Date.now(), amount, label });
    setTimeout(() => {
      setXpToast((curr) => (curr && Date.now() - curr.id >= 1400 ? null : curr));
    }, 1600);
  }, []);

  const allWords = useMemo(() => [...allBuiltInWords, ...customWords], [customWords]);
  const latestCollection = useMemo(() => getLatestDailyCollection(), []);
  const todayWords = useMemo(() => latestCollection?.words || [], [latestCollection]);

  const learnedSet = useMemo(() => new Set(progress.learnedIds), [progress.learnedIds]);
  const favoriteSet = useMemo(() => new Set(progress.favoriteIds), [progress.favoriteIds]);
  const mistakeSet = useMemo(() => new Set(progress.mistakeIds), [progress.mistakeIds]);
  const pronunciationSet = useMemo(
    () => new Set(progress.pronunciationIds || []),
    [progress.pronunciationIds]
  );

  const toggleLearned = useCallback(
    (wordId) => {
      const alreadyLearned = progress.learnedIds.includes(wordId);
      if (!alreadyLearned) {
        soundService.playLearned(settings.soundEffects !== false);
        triggerXpToast(10, 'Word Learned');
      }

      setProgress((prev) => {
        const exists = prev.learnedIds.includes(wordId);
        const todayKey = getTodayDateString();
        const nextDailyActivity = { ...prev.dailyActivity };
        const nextTimestamps = { ...prev.learnedTimestamps };

        if (exists) {
          delete nextTimestamps[wordId];
          return {
            ...prev,
            learnedIds: prev.learnedIds.filter((id) => id !== wordId),
            learnedTimestamps: nextTimestamps,
          };
        }

        nextTimestamps[wordId] = new Date().toISOString();
        nextDailyActivity[todayKey] = (nextDailyActivity[todayKey] || 0) + 1;

        const nextXpHistory = [
          {
            id: `xp-${Date.now()}`,
            date: todayKey,
            label: 'Learned a word',
            xp: 10,
          },
          ...(prev.xpHistory || []),
        ].slice(0, 40);

        return {
          ...prev,
          learnedIds: [...prev.learnedIds, wordId],
          learnedTimestamps: nextTimestamps,
          dailyActivity: nextDailyActivity,
          xpHistory: nextXpHistory,
        };
      });

      syncWithCloud(() =>
        apiRequest(`/api/progress/words/${encodeURIComponent(wordId)}`, {
          method: 'PUT',
          body: JSON.stringify({
            meaningStatus: alreadyLearned ? 'unlearned' : 'learned',
            activityDate: getTodayDateString(),
            isCorrectAttempt: !alreadyLearned,
          }),
        })
      );
    },
    [progress.learnedIds, settings.soundEffects, triggerXpToast, syncWithCloud]
  );

  const toggleFavorite = useCallback(
    (wordId) => {
      const exists = progress.favoriteIds.includes(wordId);
      setProgress((prev) => ({
        ...prev,
        favoriteIds: prev.favoriteIds.includes(wordId)
          ? prev.favoriteIds.filter((id) => id !== wordId)
          : [...prev.favoriteIds, wordId],
      }));

      syncWithCloud(() =>
        exists
          ? apiRequest(`/api/favorites/${encodeURIComponent(wordId)}`, {
              method: 'DELETE',
            })
          : apiRequest('/api/favorites', {
              method: 'POST',
              body: JSON.stringify({ wordId }),
            })
      );
    },
    [progress.favoriteIds, syncWithCloud]
  );

  const recordMistakes = useCallback((wordIds = []) => {
    if (!Array.isArray(wordIds) || wordIds.length === 0) return;
    setProgress((prev) => {
      const merged = new Set([...(prev.mistakeIds || []), ...wordIds]);
      return { ...prev, mistakeIds: [...merged] };
    });
  }, []);

  const clearMistake = useCallback((wordId) => {
    setProgress((prev) => ({
      ...prev,
      mistakeIds: (prev.mistakeIds || []).filter((id) => id !== wordId),
    }));
  }, []);

  const setDayCursor = useCallback((dayNumber, index) => {
    setProgress((prev) => ({
      ...prev,
      dayCursor: {
        ...prev.dayCursor,
        [dayNumber]: index,
      },
    }));
  }, []);

  const setPronunciationCursor = useCallback((dayNumber, index) => {
    setProgress((prev) => ({
      ...prev,
      pronunciationCursor: {
        ...(prev.pronunciationCursor || {}),
        [dayNumber]: index,
      },
    }));
  }, []);

  const completePronunciationWord = useCallback(
    (wordId, matchScore = null) => {
      const alreadyDone = (progress.pronunciationIds || []).includes(wordId);
      if (!alreadyDone) {
        soundService.playLearned(settings.soundEffects !== false);
        triggerXpToast(5, 'Pronunciation');
      }

      setProgress((prev) => {
        const prevIds = prev.pronunciationIds || [];
        const nextIds = prevIds.includes(wordId) ? prevIds : [...prevIds, wordId];
        const nextScores = { ...(prev.speakingScores || {}) };

        if (typeof matchScore === 'number') {
          const prevBest = nextScores[wordId];
          nextScores[wordId] =
            typeof prevBest === 'number' ? Math.max(prevBest, matchScore) : matchScore;
        }

        return {
          ...prev,
          pronunciationIds: nextIds,
          speakingScores: nextScores,
        };
      });

      syncWithCloud(() =>
        apiRequest(`/api/progress/words/${encodeURIComponent(wordId)}`, {
          method: 'PUT',
          body: JSON.stringify({
            pronunciationStatus: 'practiced',
            speakingScore: typeof matchScore === 'number' ? matchScore : undefined,
          }),
        })
      );
    },
    [progress.pronunciationIds, settings.soundEffects, triggerXpToast, syncWithCloud]
  );

  const recordQuizResult = useCallback(
    (result) => {
      const xpEarned = 20 + (result.score || 0) * 2;
      const attemptId = `quiz-${Date.now()}`;
      soundService.playCelebration(settings.soundEffects !== false);
      triggerXpToast(xpEarned, 'Quiz Complete');

      setProgress((prev) => {
        const todayKey = getTodayDateString();
        return {
          ...prev,
          quizHistory: [
            {
              id: attemptId,
              date: todayKey,
              timestamp: new Date().toISOString(),
              ...result,
            },
            ...prev.quizHistory,
          ].slice(0, 50),
          xpHistory: [
            {
              id: `xp-${Date.now()}`,
              date: todayKey,
              label: `Quiz: ${result.mode}`,
              xp: xpEarned,
            },
            ...(prev.xpHistory || []),
          ].slice(0, 40),
        };
      });

      syncWithCloud(() =>
        apiRequest('/api/quiz-attempts', {
          method: 'POST',
          body: JSON.stringify({
            clientAttemptId: attemptId,
            quizType: result.mode,
            score: result.score,
            totalQuestions: result.total,
            correctAnswers: result.score,
          }),
        })
      );
    },
    [settings.soundEffects, triggerXpToast, syncWithCloud]
  );

  const updateSettings = useCallback(
    (patch) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      syncWithCloud(() =>
        apiRequest('/api/settings', {
          method: 'PATCH',
          body: JSON.stringify({
            ...(patch.theme && { theme: patch.theme }),
            ...(typeof patch.dailyTarget === 'number' && {
              dailyGoal: patch.dailyTarget,
            }),
            ...(typeof patch.soundEffects === 'boolean' && {
              soundEnabled: patch.soundEffects,
            }),
            ...(typeof patch.sequentialUnlock === 'boolean' && {
              sequentialUnlock: patch.sequentialUnlock,
            }),
            ...(typeof patch.speechRate === 'number' && {
              speechRate: patch.speechRate,
            }),
          }),
        })
      );
    },
    [syncWithCloud]
  );

  const resetAllProgress = useCallback(() => {
    prevUnlockedIdsRef.current = new Set();
    setProgress(DEFAULT_PROGRESS);
  }, []);

  const resetAllSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const importCustomVocabulary = useCallback(
    (jsonArray) => {
      const validation = validateImportedVocabulary(jsonArray, allWords);
      if (validation.accepted.length > 0) {
        const stamped = validation.accepted.map((item) => ({
          ...item,
          isCustom: true,
        }));
        setCustomWords((prev) => [...prev, ...stamped]);
      }
      return validation;
    },
    [allWords]
  );

  const journeyDays = useMemo(
    () =>
      buildJourneyDays(
        dailyCollections,
        learnedSet,
        pronunciationSet,
        progress.speakingScores || {},
        settings.sequentialUnlock !== false
      ),
    [learnedSet, pronunciationSet, progress.speakingScores, settings.sequentialUnlock]
  );

  const activeContinueDay = useMemo(() => {
    return (
      journeyDays.find((d) => d.status === 'current') ||
      journeyDays.find((d) => d.status === 'available') ||
      journeyDays[journeyDays.length - 1] ||
      null
    );
  }, [journeyDays]);

  const stats = useMemo(() => {
    const totalWords = allWords.length;
    const totalLearned = allWords.filter((w) => learnedSet.has(w.id)).length;
    const totalRemaining = Math.max(0, totalWords - totalLearned);

    const dailyTarget = Number(settings.dailyTarget) || 10;
    const todayKey = getTodayDateString();
    const todayTotal = dailyTarget;
    const todayLearned = progress.dailyActivity?.[todayKey] || 0;
    const todayRemaining = Math.max(0, todayTotal - todayLearned);
    const todayCompletionPct =
      todayTotal > 0 ? Math.min(100, Math.round((todayLearned / todayTotal) * 100)) : 0;

    const streak = calculateStreak(progress.dailyActivity);
    const weeklyProgress = getWeeklyProgress(progress.dailyActivity);
    const monthlyProgress = getMonthlyProgress(progress.dailyActivity);

    const recentlyLearnedWords = Object.entries(progress.learnedTimestamps)
      .sort((a, b) => new Date(b[1]) - new Date(a[1]))
      .slice(0, 8)
      .map(([id]) => allWords.find((w) => w.id === id))
      .filter(Boolean);

    const todayCategoryCounts = todayWords.reduce((acc, w) => {
      acc[w.category] = (acc[w.category] || 0) + 1;
      return acc;
    }, {});

    const quizCount = progress.quizHistory.length;
    const avgQuizAccuracy =
      quizCount > 0
        ? Math.round(
            progress.quizHistory.reduce((sum, q) => sum + (q.accuracy || 0), 0) /
              quizCount
          )
        : 0;

    const completedDays = journeyDays.filter((d) => d.status === 'completed').length;
    const overallCoursePct =
      totalWords > 0 ? Math.round((totalLearned / totalWords) * 100) : 0;

    const pronunciationTotalCompleted = allWords.filter((w) =>
      pronunciationSet.has(w.id)
    ).length;
    const allSpeakingScores = Object.values(progress.speakingScores || {}).filter(
      (s) => typeof s === 'number'
    );
    const speakingMatchAvg =
      allSpeakingScores.length > 0
        ? Math.round(
            allSpeakingScores.reduce((a, b) => a + b, 0) / allSpeakingScores.length
          )
        : null;

    return {
      totalWords,
      totalLearned,
      totalRemaining,
      dailyTarget,
      todayTotal,
      todayLearned,
      todayRemaining,
      todayCompletionPct,
      streak,
      weeklyProgress,
      monthlyProgress,
      recentlyLearnedWords,
      todayCategoryCounts,
      quizCount,
      avgQuizAccuracy,
      totalFavorites: progress.favoriteIds.length,
      totalMistakes: (progress.mistakeIds || []).length,
      completedDays,
      overallCoursePct,
      pronunciationTotalCompleted,
      speakingMatchAvg,
      speakingAttempts: allSpeakingScores.length,
    };
  }, [allWords, learnedSet, pronunciationSet, todayWords, settings.dailyTarget, progress, journeyDays]);

  const gamification = useMemo(
    () =>
      computeGamification({
        totalLearned: stats.totalLearned,
        totalFavorites: stats.totalFavorites,
        streak: stats.streak,
        weeklyProgress: stats.weeklyProgress,
        quizHistory: progress.quizHistory,
        completedDays: stats.completedDays,
        pronunciationTotalCompleted: stats.pronunciationTotalCompleted,
        speakingScores: progress.speakingScores || {},
        achievementUnlocks: progress.achievementUnlocks || {},
      }),
    [
      stats.totalLearned,
      stats.totalFavorites,
      stats.streak,
      stats.weeklyProgress,
      progress.quizHistory,
      stats.completedDays,
      stats.pronunciationTotalCompleted,
      progress.speakingScores,
      progress.achievementUnlocks,
    ]
  );

  // Persist unlock timestamps & detect newly unlocked achievement
  useEffect(() => {
    const unlockedNow = gamification.achievements.filter((a) => a.unlocked);
    const unlockedIdsNow = new Set(unlockedNow.map((a) => a.id));

    // Record missing unlock timestamps in LocalStorage safely
    const missingDates = unlockedNow.filter(
      (a) => !progress.achievementUnlocks?.[a.id]
    );
    if (missingDates.length > 0) {
      const nowIso = new Date().toISOString();
      setProgress((prev) => {
        const nextUnlocks = { ...(prev.achievementUnlocks || {}) };
        missingDates.forEach((a) => {
          if (!nextUnlocks[a.id]) nextUnlocks[a.id] = nowIso;
        });
        return { ...prev, achievementUnlocks: nextUnlocks };
      });
    }

    if (prevUnlockedIdsRef.current === null) {
      prevUnlockedIdsRef.current = unlockedIdsNow;
      return;
    }

    for (const ach of unlockedNow) {
      if (!prevUnlockedIdsRef.current.has(ach.id)) {
        setNewlyUnlockedAchievement(ach);
        soundService.playCelebration(settings.soundEffects !== false);
        break;
      }
    }
    prevUnlockedIdsRef.current = unlockedIdsNow;
  }, [gamification.achievements, progress.achievementUnlocks, settings.soundEffects]);

  const value = {
    allWords,
    dailyCollections,
    latestCollection,
    todayWords,
    customWords,
    progress,
    settings,
    learnedSet,
    favoriteSet,
    mistakeSet,
    pronunciationSet,
    journeyDays,
    activeContinueDay,
    stats,
    gamification,
    xpToast,
    newlyUnlockedAchievement,
    dismissAchievement: () => setNewlyUnlockedAchievement(null),
    toggleLearned,
    toggleFavorite,
    recordMistakes,
    clearMistake,
    setDayCursor,
    setPronunciationCursor,
    completePronunciationWord,
    recordQuizResult,
    updateSettings,
    resetAllProgress,
    resetAllSettings,
    importCustomVocabulary,
    retryCloudSync: pullCloudData,
  };

  return <VocabContext.Provider value={value}>{children}</VocabContext.Provider>;
}

export function useVocab() {
  const ctx = useContext(VocabContext);
  if (!ctx) {
    throw new Error('useVocab must be used within a VocabProvider');
  }
  return ctx;
}
