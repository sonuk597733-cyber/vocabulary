export function clampSessionIndex(index, total) {
  if (!Number.isFinite(index) || total <= 0) return 0;
  return Math.min(Math.max(0, Math.trunc(index)), total - 1);
}

export function getNextSessionState(currentIndex, total) {
  if (total <= 0) {
    return { nextIndex: 0, isCompleted: false };
  }
  const safeCurrent = clampSessionIndex(currentIndex, total);
  if (safeCurrent >= total - 1) {
    return { nextIndex: safeCurrent, isCompleted: true };
  }
  return { nextIndex: safeCurrent + 1, isCompleted: false };
}

export function getPrevSessionState(currentIndex) {
  if (!Number.isFinite(currentIndex) || currentIndex <= 0) return 0;
  return Math.trunc(currentIndex) - 1;
}

export const MEANING_EXERCISE_TYPES = [
  'discover',
  'meaning',
  'listen',
  'complete',
  'reveal',
  'match',
];

export const MEANING_EXERCISE_TITLES = {
  discover: 'Discover the word',
  reveal: 'Recall the Hindi meaning',
  meaning: 'Choose the correct Hindi meaning',
  match: 'Match English to Hindi',
  complete: 'Complete the sentence',
  listen: 'Listen and identify',
};

export function getMeaningExerciseType(index) {
  return MEANING_EXERCISE_TYPES[Math.abs(index) % MEANING_EXERCISE_TYPES.length];
}

export function buildDeterministicOptions(target, pool, field) {
  if (!target || !Array.isArray(pool) || pool.length === 0) return [];
  const others = pool.filter((w) => w.id !== target.id);
  const idx = Math.max(
    0,
    pool.findIndex((w) => w.id === target.id)
  );
  const picks = [];
  for (let i = 1; i <= 3 && i <= others.length; i += 1) {
    picks.push(others[(idx * 7 + i * 3) % others.length]);
  }
  const combined = [target, ...picks];
  const shift = idx % combined.length;
  const ordered = [...combined.slice(shift), ...combined.slice(0, shift)];
  return ordered.map((item) => item[field]);
}
