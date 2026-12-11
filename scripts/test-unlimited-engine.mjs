import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isValidGrammarExercise,
  isValidSpeakingExercise,
  isValidTongueTwister,
  isValidVocabExercise,
} from '../src/utils/exerciseContract.js';
import {
  createInitialSkillState,
  recordUnlimitedAttempt,
  selectUniqueWithFallback,
} from '../src/utils/unlimitedEngine.js';
import { generateNextSpeakingExercise } from '../src/utils/generators/speakingGenerator.js';
import { generateNextGrammarQuestion } from '../src/utils/generators/grammarGenerator.js';
import { generateNextTongueTwister } from '../src/utils/generators/tongueTwisterGenerator.js';
import { generateNextVocabExercise } from '../src/utils/generators/vocabExerciseGenerator.js';
import {
  CONVERSATION_CONTEXTS,
  generateNextConversationTurn,
} from '../src/utils/generators/conversationGenerator.js';
import {
  generateFreeSpeakingTurn,
  WELCOME_MESSAGE_TEXT,
} from '../src/utils/freeSpeakingEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const day1Words = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, '..', 'src', 'data', 'vocabulary', 'day-001.json'),
    'utf8'
  )
);

// 1 & 2 & 3 & 10: Speaking generator produces diverse structures, no repeats, >150 without cap
let spState = createInitialSkillState('Beginner');
const spSeen = new Set();
const spTopics = new Set();
for (let i = 0; i < 60; i += 1) {
  const q = generateNextSpeakingExercise(spState);
  assert.ok(isValidSpeakingExercise(q), 'Speaking exercise must pass contract validation');
  assert.ok(q.hindi && q.questionHindi && q.questionText, 'Hindi fields must all be populated');
  assert.ok(!String(q.hindi).includes('undefined'), 'Hindi must never contain undefined');
  assert.ok(!String(q.hindi).includes('/'), `Hindi must never contain gender slashes: ${q.hindi}`);
  assert.ok(!String(q.english).includes('undefined'), 'English must never contain undefined');
  assert.ok(q.english && q.expectedEnglish && q.explanation, 'English & explanation must exist');
  if (!q.isFallback) {
    assert.ok(!spSeen.has(q.normalizedText), `Duplicate speaking question: ${q.questionText}`);
  }
  spSeen.add(q.normalizedText);
  spTopics.add(q.topic);
  spState = recordUnlimitedAttempt(spState, {
    id: q.id,
    questionText: q.questionText,
    topic: q.topic,
    difficulty: q.difficulty,
    generatorType: q.generatorType,
    isCorrect: true,
  });
}
assert.ok(spTopics.size >= 4, `Expected >= 4 speaking structures, got ${spTopics.size}`);
assert.equal(spState.difficulty, 'Expert', '3+ consecutive correct answers must promote up to Expert');

// 4: Grammar generator produces valid MCQ/fill-blank/error-correction answers
let grState = createInitialSkillState('Beginner');
for (let i = 0; i < 40; i += 1) {
  const gq = generateNextGrammarQuestion(grState);
  assert.ok(gq && gq.questionText && gq.answer, 'Grammar question must have text & answer');
  assert.ok(gq.options.includes(gq.answer), `Answer "${gq.answer}" must be in options`);
  assert.ok(gq.explanationHindi.length > 5, 'Grammar question must include Hindi explanation');
  grState = recordUnlimitedAttempt(grState, {
    id: gq.id,
    questionText: gq.questionText,
    topic: gq.topic,
    difficulty: gq.difficulty,
    generatorType: gq.generatorType,
    isCorrect: i % 3 !== 0,
  });
}

// 5: Tongue Twister generator produces meaningful & pronounceable items
let ttState = createInitialSkillState('Easy');
const ttTexts = new Set();
for (let i = 0; i < 35; i += 1) {
  const tt = generateNextTongueTwister(ttState);
  assert.ok(tt && tt.text && tt.hindiMeaning && tt.hindiPronunciation, 'Twister must be complete');
  ttTexts.add(tt.text);
  ttState = recordUnlimitedAttempt(ttState, {
    id: tt.id,
    questionText: tt.text,
    topic: tt.category,
    difficulty: tt.level,
    generatorType: tt.generatorType,
    isCorrect: true,
  });
}
assert.ok(ttTexts.size >= 25, `Expected >= 25 unique tongue twisters, got ${ttTexts.size}`);

// 6: Adaptive difficulty step down on 2 consecutive mistakes
let adaptState = createInitialSkillState('Intermediate');
adaptState = recordUnlimitedAttempt(adaptState, { id: 'a1', questionText: 'Q1', topic: 'Tenses', isCorrect: false });
adaptState = recordUnlimitedAttempt(adaptState, { id: 'a2', questionText: 'Q2', topic: 'Tenses', isCorrect: false });
assert.equal(adaptState.difficulty, 'Elementary', '2 consecutive mistakes must step down difficulty');
assert.equal(adaptState.weakTopics.Tenses, 2, 'Weak topic count must increment');

// 7 & 9: Fallback and Revision mode
let fbState = createInitialSkillState('Beginner');
const tinyGen = () => ({ id: 'only-1', questionText: 'Fixed prompt', topic: 'Test' });
const first = selectUniqueWithFallback({ skillState: fbState, generators: [tinyGen] });
assert.equal(first.isFallback, false);
fbState = recordUnlimitedAttempt(fbState, { id: first.id, questionText: first.questionText, isCorrect: true });
const second = selectUniqueWithFallback({ skillState: fbState, generators: [tinyGen], maxAttemptsPerGenerator: 3 });
assert.equal(second.isFallback, true, 'Fallback should trigger cleanly when tiny generator exhausts');

fbState.allowRevisionRepeat = true;
const rev = selectUniqueWithFallback({ skillState: fbState, generators: [tinyGen] });
assert.equal(rev.isFallback, false, 'Revision mode allows repeating completed questions');

// ID-based repeat prevention even when display text differs
let idState = createInitialSkillState('Beginner');
idState = recordUnlimitedAttempt(idState, { id: 'same-id', questionText: 'Old prompt text', isCorrect: true });
const idGen = ({ attempt }) =>
  attempt === 0
    ? { id: 'same-id', questionText: 'Different display text', topic: 'Test' }
    : { id: 'fresh-id', questionText: 'Brand new prompt', topic: 'Test' };
const pickedById = selectUniqueWithFallback({ skillState: idState, generators: [idGen] });
assert.equal(pickedById.id, 'fresh-id', 'Repeat questions OFF must skip IDs already in history');

// Vocabulary unlimited generator (150+ generations from Day 1 words)
let vocState = createInitialSkillState('Beginner');
const vocSeen = new Set();
for (let i = 0; i < 150; i += 1) {
  const vq = generateNextVocabExercise(day1Words, vocState);
  assert.ok(vq && vq.options.includes(vq.answer), 'Vocab exercise must have valid answer in options');
  vocSeen.add(vq.questionText);
  vocState = recordUnlimitedAttempt(vocState, {
    id: vq.id,
    questionText: vq.questionText,
    topic: vq.topic,
    difficulty: vq.difficulty,
    generatorType: vq.generatorType,
    isCorrect: true,
  });
}
assert.ok(vocSeen.size >= 100, `Expected >= 100 unique vocab exercises, got ${vocSeen.size}`);

// Conversation dynamic turns across contexts
for (let t = 0; t < 12; t += 1) {
  const turn = generateNextConversationTurn({
    context: CONVERSATION_CONTEXTS[t],
    turnNumber: t,
    lastUserReply: 'I practice speaking every day.',
  });
  assert.ok(turn.partnerText && turn.hindi && turn.suggestedReply);
}

// Free Speaking Studio engine checks (short & natural responses)
assert.equal(WELCOME_MESSAGE_TEXT, 'Hi! What would you like to talk about today?');
const fsCorrect = generateFreeSpeakingTurn({
  userText: 'I wake up at 7 AM and go to college.',
  usedFollowUps: [],
  turnIndex: 0,
});
assert.ok(fsCorrect && fsCorrect.hasMistake === false, 'Clean English must not trigger mistake mode');
assert.equal(fsCorrect.correctedSentence, '', 'Correct sentence must NOT be shown when English is right');
assert.equal(fsCorrect.hindiTip, '', 'Hindi tip must NOT be shown when English is right');
assert.ok(
  fsCorrect.alexReplyText.includes('?') && !fsCorrect.alexReplyText.includes('undefined'),
  'Correct response must contain one short appreciation and one follow-up question'
);

const fsMistake = generateFreeSpeakingTurn({
  userText: 'Yesterday I go to college.',
  usedFollowUps: [fsCorrect.followUp],
  turnIndex: 1,
});
assert.equal(fsMistake.hasMistake, true, 'Past-tense mistake must be detected');
assert.equal(fsMistake.correctedSentence, 'Yesterday, I went to college.');
assert.ok(fsMistake.hindiTip.length > 0, 'Short Hindi tip must be provided for mistake');
assert.equal(fsMistake.topicId, 'college', 'Follow-up must detect college context');
assert.notEqual(fsMistake.followUp, fsCorrect.followUp, 'Follow-up must not repeat');

console.log('✔ All Unlimited Learning & Free Speaking Studio tests passed.');
