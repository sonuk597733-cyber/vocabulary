const FORBIDDEN_STRINGS = new Set(['undefined', 'null', '[object object]', 'nan']);

export function isCleanString(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return !FORBIDDEN_STRINGS.has(trimmed.toLowerCase());
}

export function safeText(value, fallback = '') {
  return isCleanString(value) ? value.trim() : fallback;
}

export function normalizeSpeakingExercise(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const hindi = safeText(raw.hindi || raw.questionHindi || raw.questionText);
  const english = safeText(raw.english || raw.expectedEnglish);
  const explanation = safeText(raw.explanation || raw.explanationHindi || raw.commonMistake);
  const topic = safeText(raw.grammarTopic || raw.topic, 'English Speaking');
  const difficulty = safeText(raw.difficulty || raw.level, 'Beginner');
  const introHindi = safeText(
    raw.introHindi,
    `आइए ${topic} का अभ्यास करें।`
  );

  if (!isCleanString(hindi) || !isCleanString(english) || !isCleanString(explanation)) {
    return null;
  }

  return {
    id: safeText(raw.id, `sp-${Date.now()}`),
    type: 'speaking',
    generatorType: safeText(raw.generatorType, 'template'),
    isFallback: Boolean(raw.isFallback),
    normalizedText: safeText(raw.normalizedText, ''),
    hindi,
    meaning: safeText(raw.meaning, hindi),
    english,
    // Backward-compatible aliases so all consumers read the exact same clean string
    questionHindi: hindi,
    questionText: hindi,
    expectedEnglish: english,
    introHindi,
    acceptedVariants: Array.isArray(raw.acceptedVariants) && raw.acceptedVariants.length > 0
      ? raw.acceptedVariants.filter(isCleanString)
      : [english.toLowerCase()],
    topic,
    grammarTopic: topic,
    grammarRule: safeText(raw.grammarRule, explanation),
    formula: safeText(raw.formula, ''),
    wordMeanings: Array.isArray(raw.wordMeanings) ? raw.wordMeanings : [],
    explanation,
    explanationHindi: explanation,
    commonMistake: safeText(raw.commonMistake, explanation),
    context: safeText(raw.context, 'Daily Speaking'),
    difficulty,
  };
}

export function isValidSpeakingExercise(ex) {
  return Boolean(
    ex &&
      isCleanString(ex.id) &&
      isCleanString(ex.hindi) &&
      isCleanString(ex.english) &&
      isCleanString(ex.explanation) &&
      isCleanString(ex.difficulty)
  );
}

export function isValidGrammarExercise(ex) {
  return Boolean(
    ex &&
      isCleanString(ex.id) &&
      isCleanString(ex.questionText) &&
      isCleanString(ex.answer) &&
      isCleanString(ex.explanationHindi) &&
      Array.isArray(ex.options) &&
      ex.options.length >= 2 &&
      ex.options.every(isCleanString) &&
      ex.options.includes(ex.answer)
  );
}

export function isValidTongueTwister(ex) {
  return Boolean(
    ex &&
      isCleanString(ex.id) &&
      isCleanString(ex.text) &&
      isCleanString(ex.hindiMeaning) &&
      isCleanString(ex.hindiPronunciation)
  );
}

export function isValidVocabExercise(ex) {
  return Boolean(
    ex &&
      isCleanString(ex.id) &&
      isCleanString(ex.questionText) &&
      isCleanString(ex.answer) &&
      isCleanString(ex.explanationHindi) &&
      ex.wordObj &&
      isCleanString(ex.wordObj.word) &&
      Array.isArray(ex.options) &&
      ex.options.includes(ex.answer)
  );
}
