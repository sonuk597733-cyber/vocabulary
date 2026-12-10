import registry from './registry.json';

const dayModules = import.meta.glob('./day-*.json', { eager: true });
const lazyDayModules = import.meta.glob('./day-*.json');

export const LESSONS_PER_DAY = 5;
export const WORDS_PER_LESSON = 20;
export const PRONUNCIATION_WORDS_PER_DAY = 30;

export const VOCABULARY_CATEGORIES = [
  'Daily Conversation',
  'Feelings & Emotions',
  'Personality',
  'Education',
  'Technology',
  'Work & Career',
  'Relationships',
  'Actions & Activities',
  'Useful Adjectives',
  'Communication',
  'Travel & Places',
  'Shopping & Money',
  'Health & Lifestyle',
  'Academic & Reasoning',
];

export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];

export const CURRICULUM_STAGES = [
  { stage: 1, title: 'Everyday English Foundations', startDay: 1, endDay: 10 },
  { stage: 2, title: 'Daily Conversations', startDay: 11, endDay: 20 },
  { stage: 3, title: 'Study & Education', startDay: 21, endDay: 30 },
  { stage: 4, title: 'Work & Professional English', startDay: 31, endDay: 40 },
  { stage: 5, title: 'Feelings & Human Expressions', startDay: 41, endDay: 50 },
  { stage: 6, title: 'Practical Real-Life English', startDay: 51, endDay: 60 },
  { stage: 7, title: 'Intermediate English', startDay: 61, endDay: 70 },
  { stage: 8, title: 'Advanced Communication', startDay: 71, endDay: 80 },
  { stage: 9, title: 'Advanced English Mastery', startDay: 81, endDay: 90 },
  { stage: 10, title: 'Fluent & Professional English', startDay: 91, endDay: 100 },
];

function parseDayNumber(filePath) {
  const match = filePath.match(/day-(\d+)\.json$/i);
  return match ? Number(match[1]) : 0;
}

export const dailyCollections = Object.entries(dayModules)
  .map(([filePath, mod]) => {
    const words = Array.isArray(mod.default) ? mod.default : [];
    const day = parseDayNumber(filePath);
    const fileName = filePath.replace('./', '');
    const dateAdded = words[0]?.dateAdded || '';
    const regEntry = registry.collections?.find((c) => c.day === day);
    return {
      day,
      title: regEntry?.title || `Day ${day}`,
      description: regEntry?.description || '',
      fileName,
      dateAdded,
      words,
    };
  })
  .sort((a, b) => a.day - b.day);

export const allBuiltInWords = dailyCollections.flatMap((col) =>
  col.words.map((word) => ({
    ...word,
    day: col.day,
  }))
);

export function getLatestDailyCollection() {
  if (dailyCollections.length === 0) return null;
  return dailyCollections[dailyCollections.length - 1];
}

export function getCollectionByDay(dayNumber) {
  return dailyCollections.find((col) => col.day === Number(dayNumber)) || null;
}

export function getStageForDay(dayNumber) {
  return (
    CURRICULUM_STAGES.find(
      (s) => dayNumber >= s.startDay && dayNumber <= s.endDay
    ) || CURRICULUM_STAGES[0]
  );
}

const LESSON_TITLES = [
  'Core Foundations',
  'Everyday Usage',
  'Context & Fluency',
  'Practical Mastery',
  'Challenge & Review',
];

export function getLessonsForWords(words = []) {
  return Array.from({ length: LESSONS_PER_DAY }, (_, idx) => {
    const start = idx * WORDS_PER_LESSON;
    const end = start + WORDS_PER_LESSON;
    const slice = words.slice(start, end);
    return {
      lessonNumber: idx + 1,
      title: LESSON_TITLES[idx] || `Lesson ${idx + 1}`,
      rangeLabel: `Words ${start + 1}–${Math.min(end, words.length || end)}`,
      words: slice,
    };
  });
}

export function getPronunciationChallengeWords(words = []) {
  const flagged = words.filter((w) => w.isPronunciationChallenge === true);
  if (flagged.length > 0) return flagged;
  return words.slice(0, PRONUNCIATION_WORDS_PER_DAY);
}

export async function loadDayCollectionAsync(dayNumber) {
  const padded = String(dayNumber).padStart(3, '0');
  const key = `./day-${padded}.json`;
  const loader = lazyDayModules[key];
  if (!loader) return null;
  const mod = await loader();
  return Array.isArray(mod.default) ? mod.default : [];
}

export { registry };
