export const DIFFICULTY_TIERS = [
  'Beginner',
  'Elementary',
  'Intermediate',
  'Upper Intermediate',
  'Advanced',
  'Expert',
];

const HISTORY_STORAGE_KEY = 'shabdsetu_unlimited_history_v1';

export function normalizeQuestionText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function createInitialSkillState(initialDifficulty = 'Beginner') {
  return {
    difficulty: DIFFICULTY_TIERS.includes(initialDifficulty)
      ? initialDifficulty
      : 'Beginner',
    totalAttempted: 0,
    correctCount: 0,
    consecutiveCorrect: 0,
    consecutiveWrong: 0,
    weakTopics: {},
    strongTopics: {},
    recentHistory: [], // [{ id, normalizedText, topic, difficulty, generatorType, result, attempts, timestamp }]
    allowRevisionRepeat: false,
  };
}

export function loadUnlimitedState() {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveUnlimitedState(state) {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function promoteDifficulty(current) {
  const idx = DIFFICULTY_TIERS.indexOf(current);
  if (idx === -1) return 'Beginner';
  return DIFFICULTY_TIERS[Math.min(DIFFICULTY_TIERS.length - 1, idx + 1)];
}

export function stepDownDifficulty(current) {
  const idx = DIFFICULTY_TIERS.indexOf(current);
  if (idx <= 0) return 'Beginner';
  return DIFFICULTY_TIERS[idx - 1];
}

export function recordUnlimitedAttempt(skillState, entry) {
  const base = skillState || createInitialSkillState();
  const isCorrect = Boolean(entry.isCorrect);
  const topic = entry.topic || 'General';
  const normalizedText = normalizeQuestionText(entry.questionText);

  const nextConsecutiveCorrect = isCorrect ? base.consecutiveCorrect + 1 : 0;
  const nextConsecutiveWrong = isCorrect ? 0 : base.consecutiveWrong + 1;

  let nextDifficulty = base.difficulty;
  if (nextConsecutiveCorrect >= 3) {
    nextDifficulty = promoteDifficulty(base.difficulty);
  } else if (nextConsecutiveWrong >= 2) {
    nextDifficulty = stepDownDifficulty(base.difficulty);
  }

  const weakTopics = { ...(base.weakTopics || {}) };
  const strongTopics = { ...(base.strongTopics || {}) };

  if (isCorrect) {
    strongTopics[topic] = (strongTopics[topic] || 0) + 1;
    if (weakTopics[topic] > 0) {
      weakTopics[topic] -= 1;
    }
  } else {
    weakTopics[topic] = (weakTopics[topic] || 0) + 1;
  }

  const existingIdx = (base.recentHistory || []).findIndex(
    (h) => h.normalizedText === normalizedText
  );
  const nextHistory = [...(base.recentHistory || [])];
  if (existingIdx >= 0) {
    const prevItem = nextHistory[existingIdx];
    nextHistory[existingIdx] = {
      ...prevItem,
      result: isCorrect ? 'correct' : 'incorrect',
      attempts: (prevItem.attempts || 1) + 1,
      timestamp: Date.now(),
    };
  } else {
    nextHistory.unshift({
      id: entry.id,
      normalizedText,
      generatorType: entry.generatorType || 'template',
      topic,
      difficulty: entry.difficulty || base.difficulty,
      result: isCorrect ? 'correct' : 'incorrect',
      attempts: 1,
      timestamp: Date.now(),
    });
  }

  return {
    ...base,
    difficulty: nextDifficulty,
    totalAttempted: base.totalAttempted + 1,
    correctCount: base.correctCount + (isCorrect ? 1 : 0),
    consecutiveCorrect: nextConsecutiveCorrect >= 3 ? 0 : nextConsecutiveCorrect,
    consecutiveWrong: nextConsecutiveWrong >= 2 ? 0 : nextConsecutiveWrong,
    weakTopics,
    strongTopics,
    recentHistory: nextHistory.slice(0, 300),
  };
}

export function getWeakestTopic(skillState) {
  const entries = Object.entries(skillState?.weakTopics || {}).filter(
    ([, count]) => count > 0
  );
  if (entries.length === 0) return null;
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}

/**
 * Picks an unseen candidate from one or more generator functions with fallback.
 * Never returns a recently seen item unless `allowRevisionRepeat` is enabled.
 */
export function selectUniqueWithFallback({
  skillState,
  generators = [],
  maxAttemptsPerGenerator = 64,
}) {
  const history = skillState?.recentHistory || [];
  const seenIds = new Set(history.map((h) => h.id).filter(Boolean));
  const seenSet = new Set(history.map((h) => h.normalizedText).filter(Boolean));
  const allowRepeat = Boolean(skillState?.allowRevisionRepeat);
  const weakestTopic = getWeakestTopic(skillState);

  for (const gen of generators) {
    for (let attempt = 0; attempt < maxAttemptsPerGenerator; attempt += 1) {
      const candidate = gen({
        difficulty: skillState?.difficulty || 'Beginner',
        weakTopic: weakestTopic,
        attempt,
        seed: (skillState?.totalAttempted || 0) * 31 + attempt * 7,
      });
      if (!candidate) continue;
      const norm = normalizeQuestionText(candidate.questionText);
      if (!norm) continue;
      const alreadySeen =
        (candidate.id && seenIds.has(candidate.id)) || seenSet.has(norm);
      if (allowRepeat || !alreadySeen) {
        return {
          ...candidate,
          normalizedText: norm,
          isFallback: false,
        };
      }
    }
  }

  // Fallback: if all primary combinations in recent history were exhausted, generate with allow-repeat flag
  for (const gen of generators) {
    const candidate = gen({
      difficulty: skillState?.difficulty || 'Beginner',
      weakTopic: weakestTopic,
      attempt: (skillState?.totalAttempted || 0) + 1,
      seed: Date.now() + (skillState?.totalAttempted || 0),
    });
    if (candidate) {
      return {
        ...candidate,
        normalizedText: normalizeQuestionText(candidate.questionText),
        isFallback: true,
      };
    }
  }

  return null;
}
