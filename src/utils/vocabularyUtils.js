import { CEFR_LEVELS, VOCABULARY_CATEGORIES } from '../data/vocabulary';

export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatReadableDate(date = new Date()) {
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function calculateStreak(dailyActivity = {}) {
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

  // If today has 0 activity, check if yesterday had activity to keep streak alive
  if ((dailyActivity[toKey(cursor)] || 0) === 0) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while ((dailyActivity[toKey(cursor)] || 0) > 0) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function getWeeklyProgress(dailyActivity = {}) {
  const result = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    result.push({
      date: key,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      count: dailyActivity[key] || 0,
    });
  }
  return result;
}

export function getMonthlyProgress(dailyActivity = {}) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let totalWords = 0;
  let activeDays = 0;

  for (let i = 0; i < 30; i += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    const count = dailyActivity[key] || 0;
    totalWords += count;
    if (count > 0) activeDays += 1;
  }

  return { totalWords, activeDays, windowDays: 30 };
}

export function validateImportedVocabulary(rawItems, existingWords = []) {
  if (!Array.isArray(rawItems)) {
    return {
      ok: false,
      accepted: [],
      duplicates: [],
      errors: ['Imported JSON must be an array of vocabulary objects.'],
    };
  }

  const requiredFields = [
    'id',
    'word',
    'pronunciation',
    'ipa',
    'partOfSpeech',
    'hindiMeaning',
    'englishExample',
    'hindiExample',
    'level',
    'category',
    'dateAdded',
  ];

  const existingIdSet = new Set(existingWords.map((w) => w.id));
  const existingWordSet = new Set(
    existingWords.map((w) => w.word.trim().toLowerCase())
  );

  const accepted = [];
  const duplicates = [];
  const errors = [];

  rawItems.forEach((item, idx) => {
    if (!item || typeof item !== 'object') {
      errors.push(`Item #${idx + 1}: Not a valid object.`);
      return;
    }

    const missing = requiredFields.filter(
      (field) => typeof item[field] !== 'string' || item[field].trim() === ''
    );
    if (missing.length > 0) {
      errors.push(
        `Item #${idx + 1} (${item.word || 'unknown'}): Missing ${missing.join(', ')}.`
      );
      return;
    }

    if (!CEFR_LEVELS.includes(item.level.trim())) {
      errors.push(`Item #${idx + 1} (${item.word}): Invalid level "${item.level}".`);
      return;
    }

    if (!VOCABULARY_CATEGORIES.includes(item.category.trim())) {
      errors.push(
        `Item #${idx + 1} (${item.word}): Invalid category "${item.category}".`
      );
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(item.dateAdded.trim())) {
      errors.push(
        `Item #${idx + 1} (${item.word}): Invalid dateAdded "${item.dateAdded}".`
      );
      return;
    }

    const wordKey = item.word.trim().toLowerCase();
    if (existingWordSet.has(wordKey) || existingIdSet.has(item.id.trim())) {
      duplicates.push(item.word);
      return;
    }

    existingWordSet.add(wordKey);
    existingIdSet.add(item.id.trim());
    accepted.push(item);
  });

  return {
    ok: errors.length === 0,
    accepted,
    duplicates,
    errors,
  };
}

export function shuffleArray(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function maskWordInSentence(sentence, word) {
  if (!sentence || !word) return sentence || '';
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}[a-z]*\\b`, 'gi');
  if (regex.test(sentence)) {
    return sentence.replace(regex, '_____');
  }
  return `${sentence} (Target word: _____)`;
}

export const QUIZ_MODES = [
  {
    id: 'A',
    title: 'English to Hindi',
    description: 'See the English word and choose its accurate Hindi meaning.',
  },
  {
    id: 'B',
    title: 'Hindi to English',
    description: 'Read the Hindi meaning and select the matching English word.',
  },
  {
    id: 'C',
    title: 'Choose the Correct Meaning',
    description: 'Use the part of speech and context to pick the right meaning.',
  },
  {
    id: 'D',
    title: 'Fill in the Blanks',
    description: 'Complete a real-life English sentence with the right word.',
  },
  {
    id: 'E',
    title: 'Identify the Correct Word',
    description: 'Match a Hindi meaning and example sentence to the English word.',
  },
];

export function generateQuizQuestions(pool, mode = 'A', count = 10) {
  if (!Array.isArray(pool) || pool.length < 4) return [];

  const selected = shuffleArray(pool).slice(0, Math.min(count, pool.length));

  return selected.map((target, index) => {
    const distractors = shuffleArray(
      pool.filter((w) => w.id !== target.id)
    ).slice(0, 3);

    const rawOptions = shuffleArray([target, ...distractors]);

    if (mode === 'A') {
      return {
        id: `q-${index}-${target.id}`,
        wordObj: target,
        promptLabel: 'Select the Hindi meaning for:',
        promptMain: target.word,
        promptSub: `${target.partOfSpeech} • ${target.ipa} • ${target.level}`,
        correctValue: target.hindiMeaning,
        options: rawOptions.map((o) => o.hindiMeaning),
      };
    }

    if (mode === 'B') {
      return {
        id: `q-${index}-${target.id}`,
        wordObj: target,
        promptLabel: 'Select the English word for:',
        promptMain: target.hindiMeaning,
        promptSub: `Category: ${target.category} • ${target.partOfSpeech}`,
        correctValue: target.word,
        options: rawOptions.map((o) => o.word),
      };
    }

    if (mode === 'C') {
      return {
        id: `q-${index}-${target.id}`,
        wordObj: target,
        promptLabel: 'Choose the correct meaning in context:',
        promptMain: target.word,
        promptSub: `"${target.englishExample}"`,
        correctValue: target.hindiMeaning,
        options: rawOptions.map((o) => o.hindiMeaning),
      };
    }

    if (mode === 'D') {
      return {
        id: `q-${index}-${target.id}`,
        wordObj: target,
        promptLabel: 'Fill in the blank with the best English word:',
        promptMain: maskWordInSentence(target.englishExample, target.word),
        promptSub: `Hint (Hindi): ${target.hindiMeaning}`,
        correctValue: target.word,
        options: rawOptions.map((o) => o.word),
      };
    }

    // Mode E: Identify the correct word
    return {
      id: `q-${index}-${target.id}`,
      wordObj: target,
      promptLabel: 'Identify the English word from the Hindi meaning & sentence:',
      promptMain: target.hindiMeaning,
      promptSub: target.hindiExample,
      correctValue: target.word,
      options: rawOptions.map((o) => o.word),
    };
  });
}
