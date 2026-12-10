import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  REQUIRED_FIELDS,
  VALID_CATEGORIES,
  VALID_LEVELS,
  isValidDateString,
  validateVocabularyDirectory,
} from './validate-vocabulary.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const VOCAB_DIR = path.join(ROOT_DIR, 'src', 'data', 'vocabulary');
const REGISTRY_PATH = path.join(VOCAB_DIR, 'registry.json');

function loadExistingWords() {
  const files = fs
    .readdirSync(VOCAB_DIR)
    .filter((f) => /^day-\d{3,}\.json$/i.test(f))
    .sort();

  const existingIds = new Set();
  const existingWords = new Set();
  let maxDayNum = 0;

  for (const file of files) {
    const match = file.match(/^day-(\d+)\.json$/i);
    if (match) {
      maxDayNum = Math.max(maxDayNum, Number(match[1]));
    }
    const items = JSON.parse(fs.readFileSync(path.join(VOCAB_DIR, file), 'utf8'));
    for (const item of items) {
      if (item.id) existingIds.add(item.id.trim());
      if (item.word) existingWords.add(item.word.trim().toLowerCase());
    }
  }

  return { files, existingIds, existingWords, maxDayNum };
}

function updateRegistry() {
  const files = fs
    .readdirSync(VOCAB_DIR)
    .filter((f) => /^day-\d{3,}\.json$/i.test(f))
    .sort();

  const collections = files.map((file) => {
    const items = JSON.parse(fs.readFileSync(path.join(VOCAB_DIR, file), 'utf8'));
    const match = file.match(/^day-(\d+)\.json$/i);
    const day = match ? Number(match[1]) : 0;
    const dateAdded = items[0]?.dateAdded || '';
    return {
      day,
      file,
      dateAdded,
      count: items.length,
    };
  });

  const registry = {
    updatedAt: new Date().toISOString(),
    totalCollections: collections.length,
    totalWords: collections.reduce((acc, c) => acc + c.count, 0),
    collections,
  };

  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(registry, null, 2) + '\n', 'utf8');
  return registry;
}

function main() {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.error('Usage: npm run import:vocabulary -- <path-to-new-words.json>');
    process.exit(1);
  }

  const resolvedInput = path.resolve(process.cwd(), inputPath);
  if (!fs.existsSync(resolvedInput)) {
    console.error(`Input file not found: ${resolvedInput}`);
    process.exit(1);
  }

  let incoming;
  try {
    incoming = JSON.parse(fs.readFileSync(resolvedInput, 'utf8'));
  } catch (err) {
    console.error(`Invalid JSON in ${resolvedInput}: ${err.message}`);
    process.exit(1);
  }

  if (!Array.isArray(incoming)) {
    console.error('Input JSON must be an array of vocabulary objects.');
    process.exit(1);
  }

  const { existingIds, existingWords, maxDayNum } = loadExistingWords();
  const nextDayNum = maxDayNum + 1;
  const nextFileName = `day-${String(nextDayNum).padStart(3, '0')}.json`;

  const accepted = [];
  const rejectedDuplicates = [];
  const validationErrors = [];
  const batchWords = new Set();
  const batchIds = new Set();

  incoming.forEach((item, idx) => {
    if (!item || typeof item !== 'object') {
      validationErrors.push(`Entry [${idx}]: Not an object.`);
      return;
    }

    const missing = REQUIRED_FIELDS.filter(
      (f) => typeof item[f] !== 'string' || item[f].trim() === ''
    );
    if (missing.length > 0) {
      validationErrors.push(
        `Entry [${idx}] (${item.word || 'unknown'}): Missing fields: ${missing.join(', ')}`
      );
      return;
    }

    if (!VALID_LEVELS.has(item.level.trim())) {
      validationErrors.push(`Entry [${idx}] (${item.word}): Invalid level "${item.level}".`);
      return;
    }

    if (!VALID_CATEGORIES.has(item.category.trim())) {
      validationErrors.push(
        `Entry [${idx}] (${item.word}): Invalid category "${item.category}".`
      );
      return;
    }

    if (!isValidDateString(item.dateAdded.trim())) {
      validationErrors.push(
        `Entry [${idx}] (${item.word}): Invalid dateAdded "${item.dateAdded}".`
      );
      return;
    }

    const wordKey = item.word.trim().toLowerCase();
    const idKey = item.id.trim();

    if (existingWords.has(wordKey) || batchWords.has(wordKey)) {
      rejectedDuplicates.push({ index: idx, word: item.word, reason: 'Duplicate English word' });
      return;
    }

    if (existingIds.has(idKey) || batchIds.has(idKey)) {
      rejectedDuplicates.push({ index: idx, word: item.word, reason: `Duplicate ID "${idKey}"` });
      return;
    }

    batchWords.add(wordKey);
    batchIds.add(idKey);
    accepted.push(item);
  });

  console.log(`\nImport Summary for ${path.basename(resolvedInput)}:`);
  console.log(`  Valid unique words ready: ${accepted.length}`);
  console.log(`  Rejected duplicates: ${rejectedDuplicates.length}`);
  console.log(`  Validation errors: ${validationErrors.length}`);

  if (rejectedDuplicates.length > 0) {
    console.warn('\nRejected Duplicates:');
    rejectedDuplicates.forEach((d) =>
      console.warn(`  - [${d.index}] "${d.word}": ${d.reason}`)
    );
  }

  if (validationErrors.length > 0) {
    console.error('\nValidation Errors:');
    validationErrors.forEach((e) => console.error(`  - ${e}`));
  }

  if (accepted.length !== 100 || validationErrors.length > 0) {
    console.error(
      `\nAborting import: A completed daily collection must have exactly 100 valid, non-duplicate words (got ${accepted.length}).`
    );
    process.exit(1);
  }

  const targetPath = path.join(VOCAB_DIR, nextFileName);
  fs.writeFileSync(targetPath, JSON.stringify(accepted, null, 2) + '\n', 'utf8');
  const registry = updateRegistry();

  console.log(`\n✔ Created ${nextFileName} with ${accepted.length} words.`);
  console.log(
    `✔ Updated registry.json (${registry.totalCollections} collections, ${registry.totalWords} total words).`
  );

  const check = validateVocabularyDirectory();
  if (!check.ok) {
    console.error('\nPost-import validation failed:');
    check.errors.forEach((e) => console.error(`  ✖ ${e}`));
    process.exit(1);
  }
  console.log('✔ Post-import validation passed!\n');
}

main();
