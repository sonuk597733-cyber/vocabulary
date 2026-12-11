import { GRAMMAR_TOPICS } from '../../data/fluency/grammarData.js';
import { selectUniqueWithFallback } from '../unlimitedEngine.js';
import { isValidGrammarExercise } from '../exerciseContract.js';

const DYNAMIC_GRAMMAR_TEMPLATES = [
  ({ seed }) => {
    const nouns = [
      { word: 'honest man', art: 'an', reason: '"honest" starts with a vowel sound (ऑ)।' },
      { word: 'university student', art: 'a', reason: '"university" starts with a consonant "yu" sound (यू)।' },
      { word: 'hour-long class', art: 'an', reason: '"hour" has a silent h and vowel sound।' },
      { word: 'useful book', art: 'a', reason: '"useful" begins with a "yu" consonant sound।' },
      { word: 'umbrella', art: 'an', reason: '"umbrella" begins with a vowel sound।' },
    ];
    const item = nouns[Math.abs(seed) % nouns.length];
    return {
      topic: 'Articles',
      type: 'fill-blank',
      difficulty: 'Beginner',
      questionText: `Choose the right article: "She met ____ ${item.word} today."`,
      options: ['a', 'an', 'the'],
      answer: item.art,
      explanationHindi: item.reason,
    };
  },
  ({ seed }) => {
    const items = [
      { sub: 'The team of players', verb: 'is', wrong: 'are', exp: 'मुख्य कर्ता "team" एकवचन (singular) है।' },
      { sub: 'Neither Riya nor her friends', verb: 'were', wrong: 'was', exp: '"Neither...nor" में क्रिया पास वाले बहुवचन कर्ता ("friends") से मेल खाती है।' },
      { sub: 'Every student in this class', verb: 'works', wrong: 'work', exp: '"Every" हमेशा एकवचन क्रिया लेता है।' },
      { sub: 'Mathematics', verb: 'is', wrong: 'are', exp: 'विषयों के नाम (Mathematics, Physics) एकवचन होते हैं।' },
    ];
    const p = items[Math.abs(seed) % items.length];
    return {
      topic: 'Subject-Verb Agreement',
      type: 'mcq',
      difficulty: 'Intermediate',
      questionText: `Complete with the correct verb: "${p.sub} ____ ready for the test."`,
      options: [p.verb, p.wrong, 'be'],
      answer: p.verb,
      explanationHindi: p.exp,
    };
  },
  ({ seed }) => {
    const preps = [
      { sentence: 'The train arrives ____ 7:30 PM.', ans: 'at', opts: ['at', 'on', 'in'], exp: 'निश्चित घड़ी के समय के लिए "at" लगता है।' },
      { sentence: 'Our exam is ____ Monday morning.', ans: 'on', opts: ['at', 'on', 'in'], exp: 'दिन और तारीख से पहले "on" आता है।' },
      { sentence: 'She was born ____ July.', ans: 'in', opts: ['at', 'on', 'in'], exp: 'महीने और साल से पहले "in" लगता है।' },
      { sentence: 'He has been studying ____ two hours.', ans: 'for', opts: ['since', 'for', 'from'], exp: 'अवधि (2 hours) के लिए "for" उपयोग होता है।' },
    ];
    const p = preps[Math.abs(seed) % preps.length];
    return {
      topic: 'Prepositions',
      type: 'fill-blank',
      difficulty: 'Elementary',
      questionText: `Fill in the blank: "${p.sentence}"`,
      options: p.opts,
      answer: p.ans,
      explanationHindi: p.exp,
    };
  },
  ({ seed }) => {
    const errors = [
      { wrong: 'He did not went to school.', right: 'He did not go to school.', exp: '"did not" के बाद Verb की 1st form आती है।' },
      { wrong: 'She can speaks English fluently.', right: 'She can speak English fluently.', exp: 'Modal verb "can" के बाद base form (speak) आती है।' },
      { wrong: 'I am knowing the answer.', right: 'I know the answer.', exp: '"know" एक stative verb है, इसे -ing में नहीं लिखते।' },
      { wrong: 'If it will rain, we will stay home.', right: 'If it rains, we will stay home.', exp: 'If-clause में future "will" नहीं, Present Simple आता है।' },
    ];
    const e = errors[Math.abs(seed) % errors.length];
    return {
      topic: 'Error Correction',
      type: 'error-correction',
      difficulty: 'Upper Intermediate',
      questionText: `Correct this sentence: "${e.wrong}"`,
      options: [e.right, e.wrong, e.wrong.replace('.', ' yesterday.')],
      answer: e.right,
      explanationHindi: e.exp,
    };
  },
  ({ seed }) => {
    const transforms = [
      { q: 'Change to Passive: "Aarav writes a letter."', ans: 'A letter is written by Aarav.', opts: ['A letter is written by Aarav.', 'A letter was wrote by Aarav.', 'Aarav is written a letter.'], exp: 'Present Simple Passive = is/are + V3।' },
      { q: 'Change to Indirect: He said, "I am happy."', ans: 'He said that he was happy.', opts: ['He said that he was happy.', 'He said that I am happy.', 'He says he was happy.'], exp: 'Reported speech में "am" भूतकाल "was" में बदलता है।' },
      { q: 'Transform to Negative: "She works hard."', ans: 'She does not work hard.', opts: ['She does not work hard.', 'She do not works hard.', 'She not work hard.'], exp: 'Singular third-person negative में "does not + V1" लगता है।' },
    ];
    const tr = transforms[Math.abs(seed) % transforms.length];
    return {
      topic: 'Sentence Transformation',
      type: 'transformation',
      difficulty: 'Advanced',
      questionText: tr.q,
      options: tr.opts,
      answer: tr.ans,
      explanationHindi: tr.exp,
    };
  },
  ({ seed }) => {
    const expert = [
      { q: 'Choose the grammatically accurate Expert sentence:', ans: 'Scarcely had we reached the station when the train departed.', opts: ['Scarcely had we reached the station when the train departed.', 'Scarcely we reached the station than the train departed.', 'Scarcely had we reached the station than the train departed.'], exp: '"Scarcely had... when..." सही correlative conjunction जोड़ी है।' },
      { q: 'Choose the correct Conditional:', ans: 'Had she studied harder, she would have topped the exam.', opts: ['Had she studied harder, she would have topped the exam.', 'If she would have studied harder, she topped.', 'Had she study harder, she would top.'], exp: 'Third conditional inversion में "Had + subject + V3, ... would have + V3" आता है।' },
    ];
    const ex = expert[Math.abs(seed) % expert.length];
    return {
      topic: 'Complex Sentence Structures',
      type: 'mcq',
      difficulty: 'Expert',
      questionText: ex.q,
      options: ex.opts,
      answer: ex.ans,
      explanationHindi: ex.exp,
    };
  },
];

function dynamicGrammarGenerator({ difficulty, weakTopic, seed }) {
  const idxOffset = Math.abs(seed) % DYNAMIC_GRAMMAR_TEMPLATES.length;
  for (let i = 0; i < DYNAMIC_GRAMMAR_TEMPLATES.length; i += 1) {
    const candidate = DYNAMIC_GRAMMAR_TEMPLATES[(idxOffset + i) % DYNAMIC_GRAMMAR_TEMPLATES.length]({ seed: seed + i });
    if (weakTopic && candidate.topic === weakTopic) {
      return {
        id: `gr-dyn-${candidate.topic.toLowerCase().replace(/\s+/g, '-')}-${Math.abs(seed + i)}`,
        generatorType: 'template',
        ...candidate,
      };
    }
    if (candidate.difficulty === difficulty) {
      return {
        id: `gr-dyn-${candidate.topic.toLowerCase().replace(/\s+/g, '-')}-${Math.abs(seed + i)}`,
        generatorType: 'template',
        ...candidate,
      };
    }
  }
  const fallback = DYNAMIC_GRAMMAR_TEMPLATES[idxOffset]({ seed });
  return {
    id: `gr-dyn-${Math.abs(seed)}`,
    generatorType: 'template',
    ...fallback,
  };
}

function curatedGrammarGenerator({ seed }) {
  const t = GRAMMAR_TOPICS[Math.abs(seed) % GRAMMAR_TOPICS.length];
  return {
    id: `gr-cur-${t.id}`,
    generatorType: 'curated',
    topic: t.title,
    type: 'mcq',
    difficulty: 'Elementary',
    questionText: t.quiz.q,
    options: t.quiz.options,
    answer: t.quiz.answer,
    explanationHindi: t.hindi,
  };
}

export function generateNextGrammarQuestion(skillState) {
  const picked = selectUniqueWithFallback({
    skillState,
    generators: [dynamicGrammarGenerator, curatedGrammarGenerator],
  });
  if (isValidGrammarExercise(picked)) return picked;
  return curatedGrammarGenerator({ seed: 0 });
}
