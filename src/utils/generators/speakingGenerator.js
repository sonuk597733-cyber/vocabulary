import { TEACHER_GUIDED_LESSONS } from '../../data/fluency/teacherLessonsData.js';
import { selectUniqueWithFallback } from '../unlimitedEngine.js';
import {
  isValidSpeakingExercise,
  normalizeSpeakingExercise,
} from '../exerciseContract.js';

const SUBJECTS = [
  { hi: 'मैं', en: 'I', bePres: 'am', bePast: 'was', have: 'have', does: 'do', s3: false },
  { hi: 'तुम', en: 'you', bePres: 'are', bePast: 'were', have: 'have', does: 'do', s3: false },
  { hi: 'हम', en: 'we', bePres: 'are', bePast: 'were', have: 'have', does: 'do', s3: false },
  { hi: 'वह (लड़का)', en: 'he', bePres: 'is', bePast: 'was', have: 'has', does: 'does', s3: true },
  { hi: 'वह (लड़की)', en: 'she', bePres: 'is', bePast: 'was', have: 'has', does: 'does', s3: true },
  { hi: 'वे', en: 'they', bePres: 'are', bePast: 'were', have: 'have', does: 'do', s3: false },
  { hi: 'मेरा दोस्त', en: 'my friend', bePres: 'is', bePast: 'was', have: 'has', does: 'does', s3: true },
  { hi: 'छात्र', en: 'the students', bePres: 'are', bePast: 'were', have: 'have', does: 'do', s3: false },
];

const ACTIONS = [
  { v1: 'read English books', v3s: 'reads English books', v2: 'read English books', ving: 'reading English books', v3: 'read English books', hiInf: 'अंग्रेज़ी किताबें पढ़', obj: 'अंग्रेज़ी किताबें' },
  { v1: 'practice speaking', v3s: 'practices speaking', v2: 'practiced speaking', ving: 'practicing speaking', v3: 'practiced speaking', hiInf: 'बोलने का अभ्यास कर', obj: 'बोलने का अभ्यास' },
  { v1: 'attend the meeting', v3s: 'attends the meeting', v2: 'attended the meeting', ving: 'attending the meeting', v3: 'attended the meeting', hiInf: 'मीटिंग में भाग ले', obj: 'मीटिंग' },
  { v1: 'help new learners', v3s: 'helps new learners', v2: 'helped new learners', ving: 'helping new learners', v3: 'helped new learners', hiInf: 'नए छात्रों की मदद कर', obj: 'नए छात्रों की मदद' },
  { v1: 'solve the problem', v3s: 'solves the problem', v2: 'solved the problem', ving: 'solving the problem', v3: 'solved the problem', hiInf: 'समस्या हल कर', obj: 'समस्या' },
  { v1: 'write clear notes', v3s: 'writes clear notes', v2: 'wrote clear notes', ving: 'writing clear notes', v3: 'written clear notes', hiInf: 'साफ़ नोट्स लिख', obj: 'साफ़ नोट्स' },
  { v1: 'prepare for the interview', v3s: 'prepares for the interview', v2: 'prepared for the interview', ving: 'preparing for the interview', v3: 'prepared for the interview', hiInf: 'इंटरव्यू की तैयारी कर', obj: 'इंटरव्यू की तैयारी' },
  { v1: 'learn new vocabulary', v3s: 'learns new vocabulary', v2: 'learned new vocabulary', ving: 'learning new vocabulary', v3: 'learned new vocabulary', hiInf: 'नए शब्द सीख', obj: 'नए शब्द' },
];

const TIMES = [
  { hi: 'हर दिन', en: 'every day' },
  { hi: 'सुबह', en: 'in the morning' },
  { hi: 'आजकल', en: 'these days' },
  { hi: 'कल', en: 'yesterday', pastOnly: true },
  { hi: 'अगले हफ्ते', en: 'next week', futureOnly: true },
];

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function curatedSpeakingGenerator({ difficulty, seed }) {
  const pool = TEACHER_GUIDED_LESSONS.filter((l) => l.level === difficulty);
  const list = pool.length > 0 ? pool : TEACHER_GUIDED_LESSONS;
  const pick = list[Math.abs(seed) % list.length];
  return {
    id: pick.id,
    generatorType: 'curated',
    topic: pick.topic,
    difficulty: pick.level,
    introHindi: pick.introHindi,
    questionText: pick.questionHindi,
    expectedEnglish: pick.expectedEnglish,
    acceptedVariants: pick.acceptedVariants,
    explanationHindi: pick.explanationHindi,
    commonMistake: pick.explanationHindi,
    context: 'Guided Translation',
  };
}

function templateSpeakingGenerator({ difficulty, seed, attempt = 0 }) {
  const combo = Math.abs(seed + attempt * 13);
  const sub = SUBJECTS[combo % SUBJECTS.length];
  const act = ACTIONS[Math.floor(combo / SUBJECTS.length + attempt) % ACTIONS.length];
  const pastTime = TIMES[3];
  const dailyTime = TIMES[(combo + attempt) % 3];
  const futureTime = TIMES[4];

  const structuresByTier = {
    Beginner: [
      () => {
        const en = `${cap(sub.en)} ${sub.s3 ? act.v3s : act.v1} ${dailyTime.en}.`;
        return {
          topic: 'Present Simple',
          hi: `${sub.hi} ${dailyTime.hi} ${act.hiInf}ता/ती हूँ/हैं।`,
          en,
          variants: [en.toLowerCase()],
          exp: 'Present Simple में He/She/Singular के साथ verb में -s/-es लगता है।',
          context: 'Daily Routine',
        };
      },
      () => {
        const en = `${cap(sub.does)} ${sub.en} ${act.v1} ${dailyTime.en}?`;
        return {
          topic: 'Present Simple Questions',
          hi: `क्या ${sub.hi} ${dailyTime.hi} ${act.hiInf}ते/ता हैं/है?`,
          en,
          variants: [en.toLowerCase()],
          exp: 'Present Simple सवाल में Do/Does के बाद हमेशा Verb की 1st form आती है।',
          context: 'Everyday Questions',
        };
      },
    ],
    Elementary: [
      () => {
        const en = `${cap(sub.en)} ${sub.bePres} ${act.ving} right now.`;
        return {
          topic: 'Present Continuous',
          hi: `${sub.hi} अभी ${act.hiInf} रहा/रही हूँ/हैं।`,
          en,
          variants: [en.toLowerCase()],
          exp: 'अभी चल रहे काम के लिए is/am/are + verb-ing का उपयोग होता है।',
          context: 'Current Activity',
        };
      },
      () => {
        const en = `${cap(sub.en)} did not ${act.v1} ${pastTime.en}.`;
        return {
          topic: 'Past Indefinite Negative',
          hi: `${sub.hi} ने ${pastTime.hi} ${act.obj} नहीं किया/पढ़ा।`,
          en,
          variants: [en.toLowerCase(), `${sub.en} didn't ${act.v1} ${pastTime.en}.`],
          exp: 'Past Indefinite Negative में did not + Verb की 1st form लगती है।',
          context: 'Past Events',
        };
      },
    ],
    Intermediate: [
      () => {
        const en = `Why did ${sub.en} ${act.v1} ${pastTime.en}?`;
        return {
          topic: 'Past Indefinite WH-Question',
          hi: `${sub.hi} ने ${pastTime.hi} ${act.obj} क्यों किया?`,
          en,
          variants: [en.toLowerCase()],
          exp: 'WH सवाल में Why + did + subject + Verb की 1st form का क्रम रखें।',
          context: 'WH Questions',
        };
      },
      () => {
        const en = `${cap(sub.en)} should ${act.v1} ${futureTime.en}.`;
        return {
          topic: 'Modal Verbs',
          hi: `${sub.hi} को ${futureTime.hi} ${act.hiInf}ना चाहिए।`,
          en,
          variants: [en.toLowerCase()],
          exp: 'Should के बाद हमेशा बिना "to" के Verb की 1st form आती है।',
          context: 'Advice & Suggestions',
        };
      },
    ],
    'Upper Intermediate': [
      () => {
        const en = `${cap(sub.en)} ${sub.have} already ${act.v3}.`;
        return {
          topic: 'Present Perfect',
          hi: `${sub.hi} पहले ही ${act.hiInf} चुके/चुकी हूँ/हैं।`,
          en,
          variants: [en.toLowerCase()],
          exp: 'Present Perfect में has/have + Verb की 3rd form (V3) आती है।',
          context: 'Completed Actions',
        };
      },
      () => {
        const en = `If ${sub.en} ${sub.s3 ? act.v3s : act.v1}, everyone will improve.`;
        return {
          topic: 'Conditional Sentences',
          hi: `अगर ${sub.hi} ${act.hiInf}ें/ेगा, तो सभी बेहतर होंगे।`,
          en,
          variants: [en.toLowerCase()],
          exp: 'First Conditional में If-clause Present Simple में होता है, मुख्य वाक्य will + V1 में।',
          context: 'Conditionals',
        };
      },
    ],
    Advanced: [
      () => {
        const en = `Important notes are shared after ${sub.en} ${sub.s3 ? act.v3s : act.v1}.`;
        return {
          topic: 'Passive Voice & Complex Clauses',
          hi: `${sub.hi} के ${act.hiInf}ने के बाद महत्वपूर्ण नोट्स साझा किए जाते हैं।`,
          en,
          variants: [en.toLowerCase()],
          exp: 'Passive Voice में is/are + Verb की 3rd form (are shared) का प्रयोग होता है।',
          context: 'Professional Communication',
        };
      },
      () => {
        const en = `My mentor advised me to ${act.v1} consistently.`;
        return {
          topic: 'Reported Speech',
          hi: `मेरे मेंटर ने मुझे लगातार ${act.hiInf}ने की सलाह दी।`,
          en,
          variants: [en.toLowerCase()],
          exp: 'Reported advice में advised + object + to + V1 संरचना का उपयोग होता है।',
          context: 'Career & Mentorship',
        };
      },
    ],
    Expert: [
      () => {
        const en = `Before making a tough decision, ${sub.en} should ${act.v1} ${dailyTime.en}.`;
        return {
          topic: 'Reasoning & Decision Making',
          hi: `कठिन निर्णय लेने से पहले ${sub.hi} को ${dailyTime.hi} ध्यान से ${act.hiInf}ना चाहिए।`,
          en,
          variants: [en.toLowerCase()],
          exp: 'Preposition "before" के बाद Verb हमेशा -ing रूप ("before making") में आता है।',
          context: 'Critical Thinking',
        };
      },
      () => {
        const en = `Had ${sub.en} ${act.v3} ${pastTime.en}, the outcome would have been stronger.`;
        return {
          topic: 'Third Conditional (Inverted)',
          hi: `अगर ${sub.hi} ने ${pastTime.hi} ${act.hiInf}ा होता, तो परिणाम और मजबूत होता।`,
          en,
          variants: [en.toLowerCase(), `if ${sub.en} had ${act.v3} ${pastTime.en}, the outcome would have been stronger.`],
          exp: 'Third Conditional में "Had + subject + V3 ... would have + V3" उन्नत संरचना है।',
          context: 'Expert Speaking',
        };
      },
      () => {
        const en = `Not only did ${sub.en} ${act.v1} ${pastTime.en}, but everyone also improved.`;
        return {
          topic: 'Inversion & Emphasis',
          hi: `न केवल ${sub.hi} ने ${pastTime.hi} ${act.obj} किया, बल्कि सभी में सुधार भी हुआ।`,
          en,
          variants: [en.toLowerCase()],
          exp: '"Not only + did + subject + V1" एक उन्नत औपचारिक संरचना है।',
          context: 'Expert Speaking',
        };
      },
    ],
  };

  const builders = structuresByTier[difficulty] || structuresByTier.Beginner;
  const built = builders[(combo + attempt) % builders.length]();
  return {
    id: `sp-dyn-${difficulty.toLowerCase().replace(/\s+/g, '-')}-${Math.abs(seed)}`,
    generatorType: 'template',
    topic: built.topic,
    difficulty,
    introHindi: `आइए ${built.topic} का अभ्यास करें।`,
    questionText: built.hi,
    expectedEnglish: built.en,
    acceptedVariants: built.variants,
    explanationHindi: built.exp,
    commonMistake: built.exp,
    context: built.context,
  };
}

export function generateNextSpeakingExercise(skillState) {
  const picked = selectUniqueWithFallback({
    skillState,
    generators: [templateSpeakingGenerator, curatedSpeakingGenerator],
  });
  const normalized = normalizeSpeakingExercise(picked);
  if (isValidSpeakingExercise(normalized)) {
    return normalized;
  }
  return normalizeSpeakingExercise(curatedSpeakingGenerator({ difficulty: 'Beginner', seed: 0 }));
}
