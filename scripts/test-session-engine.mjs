import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildDeterministicOptions,
  clampSessionIndex,
  getMeaningExerciseType,
  getNextSessionState,
  getPrevSessionState,
} from '../src/utils/sessionEngine.js';
import { computeSpeechMatchScore } from '../src/utils/speechMatch.js';

const vocabDir = path.resolve('src/data/vocabulary');

// 1. Verify all 5 days load 100 unique words each
const seenWords = new Set();
for (let day = 1; day <= 5; day += 1) {
  const file = path.join(vocabDir, `day-${String(day).padStart(3, '0')}.json`);
  const words = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(words.length, 100, `Day ${day} must have 100 words`);

  // Walk through words 0 -> 99 using getNextSessionState
  let idx = 0;
  const visitedIds = new Set([words[idx].id]);
  for (let step = 0; step < 99; step += 1) {
    const res = getNextSessionState(idx, words.length);
    assert.equal(res.isCompleted, false);
    assert.notEqual(res.nextIndex, idx, 'Next must advance to a different word index');
    idx = res.nextIndex;
    visitedIds.add(words[idx].id);
  }
  assert.equal(idx, 99, 'Must reach final word index 99');
  assert.equal(visitedIds.size, 100, 'Must visit all 100 unique words without skipping');

  // Verify last word triggers completion
  const endRes = getNextSessionState(99, words.length);
  assert.equal(endRes.isCompleted, true);
  assert.equal(endRes.nextIndex, 99);

  // Verify Previous moves backward accurately
  assert.equal(getPrevSessionState(99), 98);
  assert.equal(getPrevSessionState(1), 0);
  assert.equal(getPrevSessionState(0), 0);
  assert.equal(clampSessionIndex(-5, 100), 0);
  assert.equal(clampSessionIndex(250, 100), 99);

  // Verify distractors and exercise rotation
  const opts = buildDeterministicOptions(words[0], words, 'hindiMeaning');
  assert.equal(opts.length, 4);
  assert.ok(opts.includes(words[0].hindiMeaning));
  assert.notEqual(getMeaningExerciseType(0), getMeaningExerciseType(1));

  for (const w of words) {
    const key = w.word.toLowerCase();
    assert.equal(seenWords.has(key), false, `Duplicate word across days: ${w.word}`);
    seenWords.add(key);
  }
}

// 2. Verify Speech Match Score behavior
assert.equal(computeSpeechMatchScore('Organize', ''), null, 'Unattempted must return null');
const exact = computeSpeechMatchScore('Organize', 'Organize!');
assert.equal(exact.score, 100);
assert.equal(exact.exactMatch, true);

const near = computeSpeechMatchScore('Organize', 'organise');
assert.ok(near.score >= 80 && near.score < 100);

const diff = computeSpeechMatchScore('Organize', 'banana');
assert.ok(diff.score < 40);

console.log('✔ All session engine & speech match tests passed (500 words verified).');
