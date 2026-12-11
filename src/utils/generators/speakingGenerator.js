import { TEACHER_GUIDED_LESSONS } from '../../data/fluency/teacherLessonsData.js';
import { selectUniqueWithFallback } from '../unlimitedEngine.js';
import {
  isValidSpeakingExercise,
  normalizeSpeakingExercise,
} from '../exerciseContract.js';

// Real-life scenario prompts across all 12 categories (natural Hindi, zero gender slashes)
const SCENARIO_PROMPTS = [
  // Daily Conversations
  {
    id: 'sc-daily-1',
    difficulty: 'Beginner',
    category: 'Daily Conversations',
    topic: 'Morning Routine',
    questionText: 'तुम सुबह कितने बजे उठते हो?',
    expectedEnglish: 'What time do you wake up in the morning?',
    acceptedVariants: [
      'what time do you wake up in the morning',
      'when do you wake up in the morning',
      'at what time do you wake up in the morning',
    ],
    explanationHindi: 'समय पूछने के लिए "What time do you..." और आदत के लिए V1 (wake up) का उपयोग करें।',
  },
  {
    id: 'sc-daily-2',
    difficulty: 'Beginner',
    category: 'Daily Conversations',
    topic: 'Free Time',
    questionText: 'तुम खाली समय में क्या करते हो?',
    expectedEnglish: 'What do you do in your free time?',
    acceptedVariants: [
      'what do you do in your free time',
      'what do you do in your spare time',
    ],
    explanationHindi: '"खाली समय" के लिए "free time" और सवाल के लिए "What do you do..." बोलें।',
  },
  // College Life
  {
    id: 'sc-college-1',
    difficulty: 'Beginner',
    category: 'College Life',
    topic: 'Favorite Subject',
    questionText: 'तुम्हें कौन-सा विषय सबसे अच्छा लगता है?',
    expectedEnglish: 'Which subject do you like the most?',
    acceptedVariants: [
      'which subject do you like the most',
      'which is your favorite subject',
      'what is your favorite subject',
    ],
    explanationHindi: 'पसंद का विकल्प पूछने के लिए "Which subject do you like the most?" बोलें।',
  },
  {
    id: 'sc-college-2',
    difficulty: 'Elementary',
    category: 'College Life',
    topic: 'Assignment Deadline',
    questionText: 'क्या तुमने आज का असाइनमेंट पूरा कर लिया है?',
    expectedEnglish: 'Have you finished today’s assignment?',
    acceptedVariants: [
      "have you finished today's assignment",
      'have you completed todays assignment',
      'did you finish todays assignment',
    ],
    explanationHindi: 'हाल ही में पूरा हुए काम के लिए "Have you + V3 (finished)" का प्रयोग करें।',
  },
  // Hostel Life
  {
    id: 'sc-hostel-1',
    difficulty: 'Beginner',
    category: 'Hostel Life',
    topic: 'Hostel Room',
    questionText: 'हॉस्टल में तुम्हारा कमरा कैसा है?',
    expectedEnglish: 'How is your room in the hostel?',
    acceptedVariants: [
      'how is your room in the hostel',
      'what is your hostel room like',
    ],
    explanationHindi: 'किसी जगह के बारे में पूछने के लिए "How is your room..." बोलें।',
  },
  {
    id: 'sc-hostel-2',
    difficulty: 'Intermediate',
    category: 'Hostel Life',
    topic: 'Roommate Cooperation',
    questionText: 'कृपया रात दस बजे के बाद आवाज़ कम रखें।',
    expectedEnglish: 'Please keep the volume low after ten at night.',
    acceptedVariants: [
      'please keep the volume low after ten at night',
      'please keep the volume low after 10 pm',
      'please be quiet after 10 pm',
    ],
    explanationHindi: 'विनम्र अनुरोध के लिए "Please + V1 (keep)" से वाक्य शुरू करें।',
  },
  // Friends
  {
    id: 'sc-friends-1',
    difficulty: 'Beginner',
    category: 'Friends',
    topic: 'Hanging Out',
    questionText: 'तुम अपने दोस्तों के साथ क्या करना पसंद करते हो?',
    expectedEnglish: 'What do you like to do with your friends?',
    acceptedVariants: [
      'what do you like to do with your friends',
      'what do you like doing with your friends',
    ],
    explanationHindi: '"पसंद करते हो" के लिए "like to do" या "like doing" दोनों सही हैं।',
  },
  {
    id: 'sc-friends-2',
    difficulty: 'Elementary',
    category: 'Friends',
    topic: 'Weekend Plan',
    questionText: 'हम इस रविवार शाम को फिल्म देखने चलें?',
    expectedEnglish: 'Shall we go to watch a movie this Sunday evening?',
    acceptedVariants: [
      'shall we go to watch a movie this sunday evening',
      'should we watch a movie this sunday evening',
      'lets watch a movie this sunday evening',
    ],
    explanationHindi: 'सुझाव देने के लिए "Shall we + V1..." बहुत स्वाभाविक तरीका है।',
  },
  // Family
  {
    id: 'sc-family-1',
    difficulty: 'Beginner',
    category: 'Family',
    topic: 'Family Dinner',
    questionText: 'आज रात के खाने में क्या बना है?',
    expectedEnglish: 'What is cooked for dinner tonight?',
    acceptedVariants: [
      'what is cooked for dinner tonight',
      'what is for dinner tonight',
      "what's for dinner tonight",
    ],
    explanationHindi: 'रात के खाने के लिए "for dinner tonight" का उपयोग किया जाता है।',
  },
  {
    id: 'sc-family-2',
    difficulty: 'Intermediate',
    category: 'Family',
    topic: 'Calling Parents',
    questionText: 'घर पहुँचते ही मुझे फोन कर देना।',
    expectedEnglish: 'Call me as soon as you reach home.',
    acceptedVariants: [
      'call me as soon as you reach home',
      'call me once you get home',
      'please call me as soon as you reach home',
    ],
    explanationHindi: '"पहुँचते ही" के लिए "as soon as you reach" सबसे सटीक अभिव्यक्ति है।',
  },
  // Technology
  {
    id: 'sc-tech-1',
    difficulty: 'Elementary',
    category: 'Technology',
    topic: 'Wi-Fi Issue',
    questionText: 'मेरा इंटरनेट आज बहुत धीरे चल रहा है।',
    expectedEnglish: 'My internet is running very slowly today.',
    acceptedVariants: [
      'my internet is running very slowly today',
      'my internet is very slow today',
    ],
    explanationHindi: '"चल रहा है" के लिए "is running" और क्रिया की विशेषता के लिए "slowly" लगाएं।',
  },
  {
    id: 'sc-tech-2',
    difficulty: 'Intermediate',
    category: 'Technology',
    topic: 'Phone Battery',
    questionText: 'क्या आपके पास फोन चार्जर है?',
    expectedEnglish: 'Do you have a phone charger?',
    acceptedVariants: [
      'do you have a phone charger',
      'have you got a phone charger',
    ],
    explanationHindi: 'किसी के पास कोई चीज़ होने के बारे में पूछने के लिए "Do you have..." बोलें।',
  },
  // Shopping
  {
    id: 'sc-shop-1',
    difficulty: 'Beginner',
    category: 'Shopping',
    topic: 'Asking Price',
    questionText: 'इस शर्ट की कीमत कितनी है?',
    expectedEnglish: 'How much does this shirt cost?',
    acceptedVariants: [
      'how much does this shirt cost',
      'how much is this shirt',
      'what is the price of this shirt',
    ],
    explanationHindi: 'कीमत पूछने के लिए "How much does ... cost?" या "How much is..." बोलें।',
  },
  {
    id: 'sc-shop-2',
    difficulty: 'Elementary',
    category: 'Shopping',
    topic: 'Trying Sizes',
    questionText: 'क्या मुझे यह जैकेट बड़े साइज में मिल सकती है?',
    expectedEnglish: 'Can I get this jacket in a larger size?',
    acceptedVariants: [
      'can i get this jacket in a larger size',
      'do you have this jacket in a bigger size',
      'could i get this jacket in a larger size',
    ],
    explanationHindi: '"बड़े साइज में" के लिए "in a larger size" का प्रयोग करें।',
  },
  // Travel
  {
    id: 'sc-travel-1',
    difficulty: 'Elementary',
    category: 'Travel',
    topic: 'Booking Ticket',
    questionText: 'अगली बस दिल्ली के लिए कब निकलेगी?',
    expectedEnglish: 'When will the next bus leave for Delhi?',
    acceptedVariants: [
      'when will the next bus leave for delhi',
      'what time does the next bus leave for delhi',
    ],
    explanationHindi: 'प्रस्थान के लिए "leave for + जगह का नाम" उपयोग होता है।',
  },
  {
    id: 'sc-travel-2',
    difficulty: 'Intermediate',
    category: 'Travel',
    topic: 'Luggage Help',
    questionText: 'क्या आप यह बैग ऊपर रखने में मेरी मदद करेंगे?',
    expectedEnglish: 'Would you help me put this bag overhead?',
    acceptedVariants: [
      'would you help me put this bag overhead',
      'could you help me put this bag up',
      'can you help me lift this bag',
    ],
    explanationHindi: 'विनम्र मदद माँगने के लिए "Would you help me + V1" बोलें।',
  },
  // Restaurants
  {
    id: 'sc-rest-1',
    difficulty: 'Beginner',
    category: 'Restaurants',
    topic: 'Ordering Food',
    questionText: 'कृपया एक गिलास ठंडा पानी ला दीजिए।',
    expectedEnglish: 'Please bring a glass of cold water.',
    acceptedVariants: [
      'please bring a glass of cold water',
      'could you bring me a glass of cold water',
      'can i have a glass of cold water please',
    ],
    explanationHindi: 'रेस्टोरेंट में ऑर्डर करते समय "Please bring..." या "Could I have..." बोलें।',
  },
  {
    id: 'sc-rest-2',
    difficulty: 'Elementary',
    category: 'Restaurants',
    topic: 'Asking for Bill',
    questionText: 'कृपया हमारा बिल ले आइए।',
    expectedEnglish: 'Please bring our bill.',
    acceptedVariants: [
      'please bring our bill',
      'could we have the bill please',
      'can we get the check please',
    ],
    explanationHindi: 'बिल मँगवाने के लिए "Please bring our bill" या "Could we have the bill?" बोलें।',
  },
  // Interviews
  {
    id: 'sc-int-1',
    difficulty: 'Intermediate',
    category: 'Interviews',
    topic: 'Strengths',
    questionText: 'मेरी सबसे बड़ी ताकत समस्या को शांति से सुलझाना है।',
    expectedEnglish: 'My biggest strength is solving problems calmly.',
    acceptedVariants: [
      'my biggest strength is solving problems calmly',
      'my greatest strength is solving problems calmly',
    ],
    explanationHindi: 'इंटरव्यू में "is + verb-ing (solving)" से अपनी क्षमता बताएं।',
  },
  {
    id: 'sc-int-2',
    difficulty: 'Upper Intermediate',
    category: 'Interviews',
    topic: 'Career Goal',
    questionText: 'मैं अपनी संवाद क्षमता को और बेहतर बनाना चाहता हूँ।',
    expectedEnglish: 'I want to improve my communication skills further.',
    acceptedVariants: [
      'i want to improve my communication skills further',
      'i would like to improve my communication skills',
    ],
    explanationHindi: 'लक्ष्य बताने के लिए "I want to improve..." या "I would like to..." बोलें।',
  },
  // Workplace
  {
    id: 'sc-work-1',
    difficulty: 'Intermediate',
    category: 'Workplace',
    topic: 'Meeting Schedule',
    questionText: 'टीम मीटिंग दोपहर तीन बजे शुरू होगी।',
    expectedEnglish: 'The team meeting will start at three in the afternoon.',
    acceptedVariants: [
      'the team meeting will start at three in the afternoon',
      'the team meeting will start at 3 pm',
      'the team meeting starts at 3 pm',
    ],
    explanationHindi: 'तय समय के लिए "at 3 PM" या "at three in the afternoon" प्रयोग करें।',
  },
  {
    id: 'sc-work-2',
    difficulty: 'Upper Intermediate',
    category: 'Workplace',
    topic: 'Project Update',
    questionText: 'मैं शाम तक पूरी रिपोर्ट भेज दूँगा।',
    expectedEnglish: 'I will send the complete report by evening.',
    acceptedVariants: [
      'i will send the complete report by evening',
      'ill send the full report by evening',
    ],
    explanationHindi: 'समय-सीमा बताने के लिए "by evening" ("शाम तक") का उपयोग होता है।',
  },
  // Real-Life Situations
  {
    id: 'sc-real-1',
    difficulty: 'Advanced',
    category: 'Real-Life Situations',
    topic: 'Polite Disagreement',
    questionText: 'मैं आपकी बात समझता हूँ, लेकिन मेरा विचार थोड़ा अलग है।',
    expectedEnglish: 'I understand your point, but my view is slightly different.',
    acceptedVariants: [
      'i understand your point but my view is slightly different',
      'i see your point but i think differently',
    ],
    explanationHindi: 'असहमति विनम्रता से जताने के लिए "I understand your point, but..." बोलें।',
  },
  {
    id: 'sc-real-2',
    difficulty: 'Expert',
    category: 'Real-Life Situations',
    topic: 'Decision Making',
    questionText: 'कोई भी बड़ा निर्णय लेने से पहले हमें सभी विकल्प देखने चाहिए।',
    expectedEnglish: 'Before making any big decision, we should consider all options.',
    acceptedVariants: [
      'before making any big decision we should consider all options',
      'we should consider all options before making a big decision',
    ],
    explanationHindi: '"Before" के बाद verb हमेशा "-ing" रूप ("before making") में आता है।',
  },
];

// Gender-consistent subjects for dynamic combinatoric expansion (NO slashes anywhere)
const SUBJECTS = [
  { hi: 'मैं', en: 'I', have: 'have', does: 'do', s3: false, presAux: 'हूँ', pastNe: 'मैंने', ko: 'मुझे', pastEnd: 'ा' },
  { hi: 'तुम', en: 'you', have: 'have', does: 'do', s3: false, presAux: 'हो', pastNe: 'तुमने', ko: 'तुम्हें', pastEnd: 'ते हो' },
  { hi: 'हम', en: 'we', have: 'have', does: 'do', s3: false, presAux: 'हैं', pastNe: 'हमने', ko: 'हमें', pastEnd: 'ते हैं' },
  { hi: 'रोहन', en: 'Rohan', have: 'has', does: 'does', s3: true, presAux: 'है', pastNe: 'रोहन ने', ko: 'रोहन को', pastEnd: 'ता है' },
  { hi: 'प्रिया', en: 'Priya', have: 'has', does: 'does', s3: true, presAux: 'है', pastNe: 'प्रिया ने', ko: 'प्रिया को', pastEnd: 'ती है' },
  { hi: 'वे', en: 'they', have: 'have', does: 'do', s3: false, presAux: 'हैं', pastNe: 'उन्होंने', ko: 'उन्हें', pastEnd: 'ते हैं' },
  { hi: 'मेरा दोस्त', en: 'my friend', have: 'has', does: 'does', s3: true, presAux: 'है', pastNe: 'मेरे दोस्त ने', ko: 'मेरे दोस्त को', pastEnd: 'ता है' },
  { hi: 'छात्र', en: 'the students', have: 'have', does: 'do', s3: false, presAux: 'हैं', pastNe: 'छात्रों ने', ko: 'छात्रों को', pastEnd: 'ते हैं' },
];

const ACTIONS = [
  { v1: 'read English books', v3s: 'reads English books', v2: 'read English books', v3: 'read English books', obj: 'अंग्रेज़ी किताबें', hiVerbStem: 'अंग्रेज़ी किताबें पढ़' },
  { v1: 'practice speaking', v3s: 'practices speaking', v2: 'practiced speaking', v3: 'practiced speaking', obj: 'बोलने का अभ्यास', hiVerbStem: 'बोलने का अभ्यास कर' },
  { v1: 'attend the meeting', v3s: 'attends the meeting', v2: 'attended the meeting', v3: 'attended the meeting', obj: 'मीटिंग में भाग', hiVerbStem: 'मीटिंग में भाग ले' },
  { v1: 'help new learners', v3s: 'helps new learners', v2: 'helped new learners', v3: 'helped new learners', obj: 'नए छात्रों की मदद', hiVerbStem: 'नए छात्रों की मदद कर' },
  { v1: 'solve the problem', v3s: 'solves the problem', v2: 'solved the problem', v3: 'solved the problem', obj: 'समस्या का हल', hiVerbStem: 'समस्या हल कर' },
  { v1: 'write clear notes', v3s: 'writes clear notes', v2: 'wrote clear notes', v3: 'written clear notes', obj: 'साफ़ नोट्स', hiVerbStem: 'साफ़ नोट्स लिख' },
  { v1: 'prepare for the interview', v3s: 'prepares for the interview', v2: 'prepared for the interview', v3: 'prepared for the interview', obj: 'इंटरव्यू की तैयारी', hiVerbStem: 'इंटरव्यू की तैयारी कर' },
  { v1: 'learn new words', v3s: 'learns new words', v2: 'learned new words', v3: 'learned new words', obj: 'नए शब्द', hiVerbStem: 'नए शब्द सीख' },
];

const TIMES = [
  { hi: 'हर दिन', en: 'every day' },
  { hi: 'सुबह', en: 'in the morning' },
  { hi: 'आजकल', en: 'these days' },
  { hi: 'कल', en: 'yesterday' },
  { hi: 'अगले हफ्ते', en: 'next week' },
];

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function curatedScenarioGenerator({ difficulty, seed }) {
  const combined = [
    ...SCENARIO_PROMPTS,
    ...TEACHER_GUIDED_LESSONS.map((l) => ({
      id: l.id,
      difficulty: l.level,
      category: l.topic,
      topic: l.topic,
      questionText: l.questionHindi,
      expectedEnglish: l.expectedEnglish,
      acceptedVariants: l.acceptedVariants,
      explanationHindi: l.explanationHindi,
    })),
  ];
  const pool = combined.filter((item) => item.difficulty === difficulty);
  const list = pool.length > 0 ? pool : combined;
  const pick = list[Math.abs(seed) % list.length];
  return {
    id: pick.id,
    generatorType: 'curated',
    topic: pick.topic,
    difficulty: pick.difficulty,
    introHindi: '',
    questionText: pick.questionText,
    expectedEnglish: pick.expectedEnglish,
    acceptedVariants: pick.acceptedVariants,
    explanationHindi: pick.explanationHindi,
    commonMistake: pick.explanationHindi,
    context: pick.category,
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
        const hiEnding = sub.en === 'I' ? 'ता हूँ' : sub.pastEnd;
        return {
          topic: 'Daily Routine',
          hi: `${sub.hi} ${dailyTime.hi} ${act.hiVerbStem}${hiEnding}।`,
          en,
          variants: [en.toLowerCase()],
          exp: 'Present Simple में He/She/Singular के साथ verb में -s/-es लगता है।',
          context: 'Daily Conversations',
        };
      },
      () => {
        const en = `${cap(sub.does)} ${sub.en} ${act.v1} ${dailyTime.en}?`;
        const hiEnding = sub.en === 'I' ? 'ता हूँ' : sub.pastEnd;
        return {
          topic: 'Everyday Questions',
          hi: `क्या ${sub.hi} ${dailyTime.hi} ${act.hiVerbStem}${hiEnding}?`,
          en,
          variants: [en.toLowerCase()],
          exp: 'सवाल में Do/Does के बाद हमेशा Verb की 1st form आती है।',
          context: 'Daily Conversations',
        };
      },
    ],
    Elementary: [
      () => {
        const en = `${cap(sub.en)} did not ${act.v1} ${pastTime.en}.`;
        return {
          topic: 'Past Events',
          hi: `${sub.pastNe} ${pastTime.hi} ${act.obj} नहीं किया।`,
          en,
          variants: [en.toLowerCase(), `${sub.en} didn't ${act.v1} ${pastTime.en}.`],
          exp: 'Past Negative में did not + Verb की 1st form लगती है।',
          context: 'Real-Life Situations',
        };
      },
      () => {
        const en = `Can ${sub.en} ${act.v1} ${dailyTime.en}?`;
        return {
          topic: 'Ability & Requests',
          hi: `क्या ${sub.hi} ${dailyTime.hi} ${act.obj} कर सकते ${sub.presAux}?`,
          en,
          variants: [en.toLowerCase()],
          exp: 'Can के बाद हमेशा Verb की 1st form (V1) आती है।',
          context: 'Friends',
        };
      },
    ],
    Intermediate: [
      () => {
        const en = `Why did ${sub.en} ${act.v1} ${pastTime.en}?`;
        return {
          topic: 'Asking Reasons',
          hi: `${sub.pastNe} ${pastTime.hi} ${act.obj} क्यों किया?`,
          en,
          variants: [en.toLowerCase()],
          exp: 'WH सवाल में Why + did + subject + Verb की 1st form का क्रम रखें।',
          context: 'College Life',
        };
      },
      () => {
        const en = `${cap(sub.en)} should ${act.v1} ${futureTime.en}.`;
        return {
          topic: 'Suggestions',
          hi: `${sub.ko} ${futureTime.hi} ${act.hiVerbStem}ना चाहिए।`,
          en,
          variants: [en.toLowerCase()],
          exp: 'Should के बाद हमेशा बिना "to" के Verb की 1st form आती है।',
          context: 'Workplace',
        };
      },
    ],
    'Upper Intermediate': [
      () => {
        const en = `${cap(sub.en)} ${sub.have} already ${act.v3}.`;
        return {
          topic: 'Completed Actions',
          hi: `${sub.pastNe} पहले ही ${act.obj} पूरा कर लिया है।`,
          en,
          variants: [en.toLowerCase()],
          exp: 'Present Perfect में has/have + Verb की 3rd form (V3) आती है।',
          context: 'Workplace',
        };
      },
      () => {
        const en = `If ${sub.en} ${sub.s3 ? act.v3s : act.v1}, everyone will improve.`;
        return {
          topic: 'Conditionals',
          hi: `अगर ${sub.hi} ${act.obj} करें, तो सभी बेहतर होंगे।`,
          en,
          variants: [en.toLowerCase()],
          exp: 'First Conditional में If-clause Present Simple में और मुख्य वाक्य will + V1 में होता है।',
          context: 'Real-Life Situations',
        };
      },
    ],
    Advanced: [
      () => {
        const en = `Important notes are shared after ${sub.en} ${sub.s3 ? act.v3s : act.v1}.`;
        return {
          topic: 'Workplace Updates',
          hi: `${sub.pastNe} ${act.obj} करने के बाद महत्वपूर्ण नोट्स साझा किए जाते हैं।`,
          en,
          variants: [en.toLowerCase()],
          exp: 'Passive Voice में is/are + Verb की 3rd form (are shared) का प्रयोग होता है।',
          context: 'Workplace',
        };
      },
      () => {
        const en = `My mentor advised me to ${act.v1} consistently.`;
        return {
          topic: 'Career Advice',
          hi: `मेरे मेंटर ने मुझे लगातार ${act.obj} करने की सलाह दी।`,
          en,
          variants: [en.toLowerCase()],
          exp: 'Reported advice में advised + object + to + V1 संरचना का उपयोग होता है।',
          context: 'Interviews',
        };
      },
    ],
    Expert: [
      () => {
        const en = `Before making a tough decision, ${sub.en} should ${act.v1} ${dailyTime.en}.`;
        return {
          topic: 'Decision Making',
          hi: `कठिन निर्णय लेने से पहले ${sub.ko} ${dailyTime.hi} ध्यान से ${act.hiVerbStem}ना चाहिए।`,
          en,
          variants: [en.toLowerCase()],
          exp: 'Preposition "before" के बाद Verb हमेशा -ing रूप ("before making") में आता है।',
          context: 'Real-Life Situations',
        };
      },
      () => {
        const en = `Not only did ${sub.en} ${act.v1} ${pastTime.en}, but everyone also improved.`;
        return {
          topic: 'Emphasis & Fluency',
          hi: `न केवल ${sub.pastNe} ${pastTime.hi} ${act.obj} किया, बल्कि सभी में सुधार भी हुआ।`,
          en,
          variants: [en.toLowerCase()],
          exp: '"Not only + did + subject + V1" एक उन्नत औपचारिक संरचना है।',
          context: 'Workplace',
        };
      },
    ],
  };

  const builders = structuresByTier[difficulty] || structuresByTier.Beginner;
  const builderIdx = (combo + attempt) % builders.length;
  const built = builders[builderIdx]();
  return {
    id: `sp-dyn-${difficulty.toLowerCase().replace(/\s+/g, '-')}-${sub.en.replace(/\s+/g, '-')}-${builderIdx}-${combo}`,
    generatorType: 'template',
    topic: built.topic,
    difficulty,
    introHindi: '',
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
    // Prioritize curated real-life scenario prompts first, then clean dynamic combinatoric expansion
    generators: [curatedScenarioGenerator, templateSpeakingGenerator],
  });
  const normalized = normalizeSpeakingExercise(picked);
  if (isValidSpeakingExercise(normalized)) {
    return normalized;
  }
  return normalizeSpeakingExercise(curatedScenarioGenerator({ difficulty: 'Beginner', seed: 0 }));
}
