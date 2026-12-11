import { selectUniqueWithFallback } from '../unlimitedEngine.js';
import { isValidVocabExercise } from '../exerciseContract.js';

function maskWordInSentence(sentence, word) {
  if (!sentence || !word) return sentence || '';
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return sentence.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), '_____');
}

const EXERCISE_MODES = ['meaning', 'reverse', 'fill-blank', 'listen', 'usage'];

function pickDistractors(words, targetWord, field, seed) {
  const pool = words.filter((w) => w.id !== targetWord.id && w[field] !== targetWord[field]);
  const chosen = [];
  for (let i = 0; i < pool.length && chosen.length < 3; i += 1) {
    const candidate = pool[(Math.abs(seed) + i * 17) % pool.length];
    if (candidate && !chosen.includes(candidate[field])) {
      chosen.push(candidate[field]);
    }
  }
  const all = [targetWord[field], ...chosen];
  // Deterministic rotation so correct option isn't always first
  const shift = Math.abs(seed) % all.length;
  return [...all.slice(shift), ...all.slice(0, shift)];
}

export function generateNextVocabExercise(words = [], skillState) {
  if (!words || words.length < 4) return null;

  const generator = ({ difficulty, seed }) => {
    const cefrMap = {
      Beginner: ['A1', 'A2'],
      Elementary: ['A2'],
      Intermediate: ['A2', 'B1'],
      'Upper Intermediate': ['B1', 'B2'],
      Advanced: ['B2'],
      Expert: ['B2', 'C1'],
    };
    const allowed = cefrMap[difficulty] || ['A2', 'B1'];
    const filtered = words.filter((w) => allowed.includes(w.level));
    const pool = filtered.length >= 4 ? filtered : words;

    const target = pool[Math.abs(seed) % pool.length];
    const mode = EXERCISE_MODES[Math.abs(seed * 3) % EXERCISE_MODES.length];

    if (mode === 'reverse') {
      return {
        id: `voc-${target.id}-rev-${Math.abs(seed)}`,
        generatorType: 'vocab-reverse',
        topic: target.category,
        difficulty,
        mode,
        wordObj: target,
        questionText: `Which English word means "${target.hindiMeaning}"?`,
        options: pickDistractors(pool, target, 'word', seed),
        answer: target.word,
        explanationHindi: `"${target.word}" (${target.ipa}) का अर्थ "${target.hindiMeaning}" है।`,
      };
    }

    if (mode === 'fill-blank') {
      return {
        id: `voc-${target.id}-fill-${Math.abs(seed)}`,
        generatorType: 'vocab-fill',
        topic: target.category,
        difficulty,
        mode,
        wordObj: target,
        questionText: `Complete the sentence: "${maskWordInSentence(target.englishExample, target.word)}"`,
        options: pickDistractors(pool, target, 'word', seed),
        answer: target.word,
        explanationHindi: `${target.hindiExample} (${target.word} = ${target.hindiMeaning})`,
      };
    }

    if (mode === 'listen') {
      return {
        id: `voc-${target.id}-lst-${Math.abs(seed)}`,
        generatorType: 'vocab-listen',
        topic: target.category,
        difficulty,
        mode,
        wordObj: target,
        questionText: `Listen and choose the word meaning "${target.hindiMeaning}":`,
        options: pickDistractors(pool, target, 'word', seed),
        answer: target.word,
        explanationHindi: `सही शब्द "${target.word}" (${target.pronunciation}) है।`,
      };
    }

    if (mode === 'usage') {
      return {
        id: `voc-${target.id}-use-${Math.abs(seed)}`,
        generatorType: 'vocab-usage',
        topic: target.category,
        difficulty,
        mode,
        wordObj: target,
        questionText: `Choose the natural English example for "${target.word}" (${target.hindiMeaning}):`,
        options: pickDistractors(pool, target, 'englishExample', seed),
        answer: target.englishExample,
        explanationHindi: `${target.hindiExample}`,
      };
    }

    return {
      id: `voc-${target.id}-mng-${Math.abs(seed)}`,
      generatorType: 'vocab-meaning',
      topic: target.category,
      difficulty,
      mode: 'meaning',
      wordObj: target,
      questionText: `What is the Hindi meaning of "${target.word}" (${target.partOfSpeech})?`,
      options: pickDistractors(pool, target, 'hindiMeaning', seed),
      answer: target.hindiMeaning,
      explanationHindi: `"${target.word}" का अर्थ "${target.hindiMeaning}" है। उदाहरण: ${target.englishExample}`,
    };
  };

  const picked = selectUniqueWithFallback({
    skillState,
    generators: [generator],
  });
  if (isValidVocabExercise(picked)) return picked;
  return generator({ difficulty: 'Beginner', seed: 0 });
}
