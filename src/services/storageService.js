const STORAGE_KEYS = {
  PROGRESS: 'shabdsetu_progress_v1',
  SETTINGS: 'shabdsetu_settings_v1',
  CUSTOM_WORDS: 'shabdsetu_custom_words_v1',
};

export const DEFAULT_SETTINGS = {
  theme: 'light',
  voiceURI: '',
  speechRate: 0.9,
  dailyTarget: 10,
  sequentialUnlock: true,
  learnerName: 'Learner',
  username: 'shabd_learner',
  bio: 'Building daily English fluency — 100 words at a time.',
  avatarColor: 'emerald',
  languagePreference: 'English (en-US) + Hindi',
  soundEffects: true,
  reminderEnabled: false,
  reminderTime: '08:30',
};

export const DEFAULT_PROGRESS = {
  learnedIds: [],
  favoriteIds: [],
  mistakeIds: [],
  pronunciationIds: [],
  speakingScores: {}, // { [wordId]: bestScore (0-100) }
  learnedTimestamps: {}, // { [wordId]: ISOString }
  dailyActivity: {}, // { ['YYYY-MM-DD']: number }
  quizHistory: [], // [{ id, date, mode, score, total, accuracy, timestamp }]
  dayCursor: {}, // { [dayNumber]: lastWordIndex } (legacy / meaning)
  pronunciationCursor: {}, // { [dayNumber]: lastWordIndex }
  xpHistory: [], // [{ id, date, label, xp }]
  achievementUnlocks: {}, // { [achievementId]: ISOString }
};

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

function safeReadArray(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const storageService = {
  getProgress() {
    const data = safeRead(STORAGE_KEYS.PROGRESS, DEFAULT_PROGRESS);
    return {
      learnedIds: Array.isArray(data.learnedIds) ? data.learnedIds : [],
      favoriteIds: Array.isArray(data.favoriteIds) ? data.favoriteIds : [],
      mistakeIds: Array.isArray(data.mistakeIds) ? data.mistakeIds : [],
      pronunciationIds: Array.isArray(data.pronunciationIds)
        ? data.pronunciationIds
        : [],
      speakingScores:
        data.speakingScores && typeof data.speakingScores === 'object'
          ? data.speakingScores
          : {},
      learnedTimestamps:
        data.learnedTimestamps && typeof data.learnedTimestamps === 'object'
          ? data.learnedTimestamps
          : {},
      dailyActivity:
        data.dailyActivity && typeof data.dailyActivity === 'object'
          ? data.dailyActivity
          : {},
      quizHistory: Array.isArray(data.quizHistory) ? data.quizHistory : [],
      dayCursor:
        data.dayCursor && typeof data.dayCursor === 'object' ? data.dayCursor : {},
      pronunciationCursor:
        data.pronunciationCursor && typeof data.pronunciationCursor === 'object'
          ? data.pronunciationCursor
          : {},
      xpHistory: Array.isArray(data.xpHistory) ? data.xpHistory : [],
      achievementUnlocks:
        data.achievementUnlocks && typeof data.achievementUnlocks === 'object'
          ? data.achievementUnlocks
          : {},
    };
  },

  saveProgress(progress) {
    return safeWrite(STORAGE_KEYS.PROGRESS, progress);
  },

  resetProgress() {
    return safeWrite(STORAGE_KEYS.PROGRESS, DEFAULT_PROGRESS);
  },

  getSettings() {
    return safeRead(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  },

  saveSettings(settings) {
    return safeWrite(STORAGE_KEYS.SETTINGS, settings);
  },

  getCustomWords() {
    return safeReadArray(STORAGE_KEYS.CUSTOM_WORDS);
  },

  saveCustomWords(words) {
    return safeWrite(STORAGE_KEYS.CUSTOM_WORDS, words);
  },
};
