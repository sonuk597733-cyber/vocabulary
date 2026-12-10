import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const VOCAB_DIR = path.join(ROOT_DIR, 'src', 'data', 'vocabulary');

export const REQUIRED_FIELDS = [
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
  'hindiPronunciation',
  'syllables',
  'englishDefinition',
  'difficulty',
  'pronunciationTip',
  'usageContext',
];

export const VALID_LEVELS = new Set(['A1', 'A2', 'B1', 'B2', 'C1']);

export const VALID_POS = new Set([
  'noun',
  'verb',
  'adjective',
  'adverb',
  'preposition',
  'conjunction',
  'pronoun',
  'interjection',
  'phrasal verb',
]);

export const VALID_CATEGORIES = new Set([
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
]);

export function normalizeLemma(word) {
  const clean = String(word || '').trim().toLowerCase();
  if (clean.length <= 4) return clean;
  if (clean.endsWith('ing') && clean.length > 6) return clean.slice(0, -3);
  if (clean.endsWith('ied') && clean.length > 5) return clean.slice(0, -3) + 'y';
  if (clean.endsWith('ies') && clean.length > 5) return clean.slice(0, -3) + 'y';
  if (clean.endsWith('ed') && clean.length > 5) return clean.slice(0, -2);
  if (clean.endsWith('es') && clean.length > 5) return clean.slice(0, -2);
  if (clean.endsWith('s') && !clean.endsWith('ss') && clean.length > 4) {
    return clean.slice(0, -1);
  }
  return clean;
}

export function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function validateVocabularyDirectory(
  vocabDir = VOCAB_DIR,
  { require100Days = false } = {}
) {
  const errors = [];
  const warnings = [];

  if (!fs.existsSync(vocabDir)) {
    return {
      ok: false,
      errors: [`Vocabulary directory not found: ${vocabDir}`],
      warnings,
      stats: { files: 0, totalWords: 0, uniqueWords: 0, duplicateCount: 0 },
    };
  }

  const files = fs
    .readdirSync(vocabDir)
    .filter((f) => /^day-\d{2,3}\.json$/i.test(f))
    .sort();

  if (files.length === 0) {
    return {
      ok: false,
      errors: ['No daily vocabulary files found.'],
      warnings,
      stats: { files: 0, totalWords: 0, uniqueWords: 0, duplicateCount: 0 },
    };
  }

  if (require100Days && files.length !== 100) {
    errors.push(`Expected 100 registered day files, found ${files.length}.`);
  }

  const seenIds = new Map();
  const seenWords = new Map();
  const seenLemmas = new Map();
  const cefrCounts = {};
  const categoryCounts = {};
  const wordsPerDay = [];
  const pronunciationPerDay = [];
  let totalWords = 0;
  let totalPronunciation = 0;
  let duplicateCount = 0;

  for (const file of files) {
    const filePath = path.join(vocabDir, file);
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (err) {
      errors.push(`${file}: Invalid JSON — ${err.message}`);
      continue;
    }

    if (!Array.isArray(parsed)) {
      errors.push(`${file}: Root value must be a JSON array.`);
      continue;
    }

    wordsPerDay.push({ file, count: parsed.length });

    if (parsed.length !== 100) {
      errors.push(
        `${file}: Expected exactly 100 words per daily collection, found ${parsed.length}.`
      );
    }

    const dayPronCount = parsed.filter(
      (item) => item && item.isPronunciationChallenge === true
    ).length;
    pronunciationPerDay.push({ file, count: dayPronCount });
    totalPronunciation += dayPronCount;

    if (dayPronCount !== 30) {
      errors.push(
        `${file}: Expected exactly 30 pronunciation challenge words, found ${dayPronCount}.`
      );
    }

    parsed.forEach((item, index) => {
      const loc = `${file}[${index}]`;
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        errors.push(`${loc}: Entry must be an object.`);
        return;
      }

      for (const field of REQUIRED_FIELDS) {
        if (typeof item[field] !== 'string' || item[field].trim() === '') {
          errors.push(`${loc}: Missing or empty required field "${field}".`);
        }
      }

      if (typeof item.level === 'string') {
        const lvl = item.level.trim();
        if (!VALID_LEVELS.has(lvl)) {
          errors.push(`${loc} (${item.word || 'unknown'}): Invalid CEFR level "${lvl}".`);
        } else {
          cefrCounts[lvl] = (cefrCounts[lvl] || 0) + 1;
        }
      }

      if (typeof item.partOfSpeech === 'string') {
        const pos = item.partOfSpeech.trim().toLowerCase();
        if (!VALID_POS.has(pos)) {
          warnings.push(`${loc} (${item.word}): Uncommon partOfSpeech "${item.partOfSpeech}".`);
        }
      }

      if (typeof item.category === 'string') {
        const cat = item.category.trim();
        if (!VALID_CATEGORIES.has(cat)) {
          errors.push(`${loc} (${item.word || 'unknown'}): Invalid category "${cat}".`);
        } else {
          categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
        }
      }

      if (
        typeof item.dateAdded === 'string' &&
        !isValidDateString(item.dateAdded.trim())
      ) {
        errors.push(`${loc} (${item.word || 'unknown'}): Invalid dateAdded "${item.dateAdded}".`);
      }

      if (
        typeof item.hindiMeaning === 'string' &&
        item.hindiMeaning.trim() !== '' &&
        !/[\u0900-\u097F]/.test(item.hindiMeaning)
      ) {
        warnings.push(`${loc} (${item.word}): hindiMeaning lacks Devanagari script.`);
      }

      if (typeof item.id === 'string' && item.id.trim() !== '') {
        const idKey = item.id.trim();
        if (seenIds.has(idKey)) {
          errors.push(`${loc}: Duplicate id "${idKey}" (already in ${seenIds.get(idKey)}).`);
        } else {
          seenIds.set(idKey, loc);
        }
      }

      if (typeof item.word === 'string' && item.word.trim() !== '') {
        const wordKey = item.word.trim().toLowerCase();
        if (seenWords.has(wordKey)) {
          duplicateCount += 1;
          errors.push(
            `${loc}: Duplicate English word "${item.word}" (already in ${seenWords.get(wordKey)}).`
          );
        } else {
          seenWords.set(wordKey, loc);
          const lemma = normalizeLemma(wordKey);
          if (seenLemmas.has(lemma) && seenLemmas.get(lemma).word !== wordKey) {
            warnings.push(
              `${loc}: Potential inflection pair "${item.word}" vs "${seenLemmas.get(lemma).word}" (${seenLemmas.get(lemma).loc}).`
            );
          } else {
            seenLemmas.set(lemma, { word: wordKey, loc });
          }
        }
      }

      totalWords += 1;
    });
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats: {
      files: files.length,
      totalWords,
      uniqueWords: seenWords.size,
      duplicateCount,
      totalPronunciation,
      pronunciationPerDay,
      cefrCounts,
      categoryCounts,
      wordsPerDay,
    },
  };
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  const require100Days = process.argv.includes('--strict-100');
  const result = validateVocabularyDirectory(VOCAB_DIR, { require100Days });

  console.log(
    `\nVocabulary Validation: ${result.stats.files} file(s), ${result.stats.totalWords} total word(s), ${result.stats.uniqueWords} unique word(s), ${result.stats.duplicateCount} duplicate(s), ${result.stats.totalPronunciation} pronunciation entry/entries.`
  );
  console.log('CEFR Distribution:', result.stats.cefrCounts);
  console.log('Category Distribution:', result.stats.categoryCounts);

  if (result.warnings.length > 0) {
    console.warn(`\nWarnings (${result.warnings.length}):`);
    result.warnings.slice(0, 15).forEach((w) => console.warn(`  ⚠ ${w}`));
  }

  if (!result.ok) {
    console.error(`\nValidation FAILED with ${result.errors.length} error(s):`);
    result.errors.slice(0, 25).forEach((e) => console.error(`  ✖ ${e}`));
    process.exit(1);
  }

  console.log('✔ All vocabulary checks passed!\n');
}
