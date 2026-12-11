import { isCleanString, safeText } from './exerciseContract.js';

export const WELCOME_MESSAGE_TEXT = 'Hi! What would you like to talk about today?';

const APPRECIATIONS = ['Great!', 'Nice!', 'Awesome!', 'Good!', 'Sounds good!', 'Love that!'];

// Targeted ESL / Hindi-speaker grammar & usage rules
const GRAMMAR_RULES = [
  {
    regex: /\bi\s+am\s+agree\b/gi,
    replace: 'I agree',
    hi: '"Agree" एक verb है, इसलिए "I am agree" की जगह "I agree" बोलें।',
  },
  {
    regex: /\bi\s+am\s+having\b/gi,
    replace: 'I have',
    hi: 'पास कोई चीज़ होने के लिए "I am having" की जगह "I have" बोलें।',
  },
  {
    regex: /\bmyself\s+([A-Z][a-z]+|[a-z]+)\b/gi,
    replace: 'My name is $1',
    hi: 'परिचय देते समय "Myself" की जगह "My name is ..." या "I am ..." बोलें।',
  },
  {
    regex: /\bi\s+didn'?t\s+(went|ate|saw|came|did|made|took|gave|got|had|bought|spoke|wrote|readed)\b/gi,
    replace: (_, v) => {
      const map = {
        went: 'go',
        ate: 'eat',
        saw: 'see',
        came: 'come',
        did: 'do',
        made: 'make',
        took: 'take',
        gave: 'give',
        got: 'get',
        had: 'have',
        bought: 'buy',
        spoke: 'speak',
        wrote: 'write',
        readed: 'read',
      };
      return `I didn't ${map[v.toLowerCase()] || v}`;
    },
    hi: '"didn\'t" के बाद हमेशा verb की 1st form (go, eat, see) आती है।',
  },
  {
    regex: /\b(he|she|it)\s+don'?t\b/gi,
    replace: "$1 doesn't",
    hi: 'He/She/It के साथ "don\'t" की जगह "doesn\'t" लगता है।',
  },
  {
    regex: /\b(he|she|it)\s+(go|like|want|need|work|live|play|eat|study|speak|wake)\b/gi,
    replace: (_, sub, verb) => `${sub} ${verb === 'go' ? 'goes' : `${verb}s`}`,
    hi: 'Present Simple में He/She/It के साथ verb में -s/-es लगता है।',
  },
  {
    regex: /\b(i|you|we|they)\s+is\b/gi,
    replace: (_, sub) => (sub.toLowerCase() === 'i' ? 'I am' : `${sub} are`),
    hi: '"I" के साथ "am" और "You/We/They" के साथ "are" का उपयोग होता है।',
  },
  {
    regex: /\b(he|she|it)\s+are\b/gi,
    replace: '$1 is',
    hi: 'He/She/It के साथ "is" लगता है, "are" नहीं।',
  },
  {
    regex: /\byesterday\s*,?\s*(i|we|they|he|she)\s+(go|come|see|eat|meet|buy|work|study|talk|watch|play|wake)\b/gi,
    replace: (_, sub, v) => {
      const past = {
        go: 'went',
        come: 'came',
        see: 'saw',
        eat: 'ate',
        meet: 'met',
        buy: 'bought',
        work: 'worked',
        study: 'studied',
        talk: 'talked',
        watch: 'watched',
        play: 'played',
        wake: 'woke',
      };
      const fixedSub = sub.toLowerCase() === 'i' ? 'I' : sub;
      return `Yesterday, ${fixedSub} ${past[v.toLowerCase()] || v}`;
    },
    hi: '"Yesterday" past time है, इसलिए verb की 2nd form (went, saw, woke) लगेगी।',
  },
  {
    regex: /\bi\s+very\s+(like|love|enjoy|want)\b/gi,
    replace: (_, v) => `I really ${v}`,
    hi: 'Verb से पहले "very" की जगह "really" बोलें।',
  },
  {
    regex: /\bdiscuss\s+about\b/gi,
    replace: 'discuss',
    hi: '"Discuss" के बाद "about" नहीं लगता।',
  },
  {
    regex: /\breturn\s+back\b/gi,
    replace: 'return',
    hi: '"Return" के साथ "back" की जरूरत नहीं होती।',
  },
  {
    regex: /\bmore\s+(better|faster|easier|bigger|nicer)\b/gi,
    replace: '$1',
    hi: '"better/faster/easier" के साथ "more" नहीं लगाते।',
  },
  {
    regex: /\bpeoples\b/gi,
    replace: 'people',
    hi: '"People" पहले से plural है, "peoples" नहीं बोलते।',
  },
  {
    regex: /\binformations\b/gi,
    replace: 'information',
    hi: '"Information" का plural "informations" नहीं होता।',
  },
  {
    regex: /\badvices\b/gi,
    replace: 'advice',
    hi: '"Advice" uncountable है, "advices" नहीं बोलते।',
  },
  {
    regex: /\b(a)\s+([aeiou][a-z]+)\b/gi,
    replace: 'an $2',
    hi: 'Vowel sound वाले शब्द से पहले "a" की जगह "an" लगता है।',
  },
];

// Context-aware single follow-up questions
const TOPIC_HANDLERS = [
  {
    id: 'college',
    keywords: ['college', 'school', 'university', 'class', 'study', 'exam', 'teacher', 'student', 'homework', 'degree'],
    followUps: [
      'What did you study there?',
      'What do you usually do after reaching college?',
      'Which subject do you enjoy the most?',
      'How do you prepare for your classes or exams?',
    ],
  },
  {
    id: 'work',
    keywords: ['work', 'job', 'office', 'interview', 'career', 'boss', 'manager', 'company', 'project', 'meeting', 'business'],
    followUps: [
      'How did your workday go?',
      'What kind of project are you working on right now?',
      'What do you enjoy most about your work?',
      'What skill do you want to improve next for your career?',
    ],
  },
  {
    id: 'routine',
    keywords: ['wake', 'morning', 'night', 'sleep', 'routine', 'exercise', 'gym', 'breakfast', 'daily', 'everyday'],
    followUps: [
      'What do you usually do next?',
      'Do you follow the same routine on weekends too?',
      'What helps you stay energetic during the day?',
      'What is your favorite part of the day?',
    ],
  },
  {
    id: 'travel',
    keywords: ['travel', 'trip', 'city', 'place', 'visit', 'vacation', 'holiday', 'flight', 'train', 'hotel', 'beach', 'mountain'],
    followUps: [
      'What did you like most about that place?',
      'Where would you love to travel next?',
      'Who did you go with, or do you prefer solo trips?',
      'Did you try any great local food there?',
    ],
  },
  {
    id: 'food',
    keywords: ['food', 'eat', 'eating', 'cook', 'cooking', 'dinner', 'lunch', 'coffee', 'tea', 'restaurant', 'spicy', 'meal'],
    followUps: [
      'Do you enjoy cooking at home or eating out more?',
      'What is your favorite dish to have on weekends?',
      'Have you tried making anything new lately?',
      'Are you more of a tea or coffee person?',
    ],
  },
  {
    id: 'tech',
    keywords: ['tech', 'technology', 'phone', 'laptop', 'computer', 'app', 'code', 'coding', 'software', 'internet', 'ai', 'game'],
    followUps: [
      'Which app or tool do you use the most every day?',
      'What are you building or learning in tech right now?',
      'Do you take breaks from screens on weekends?',
      'What got you interested in technology?',
    ],
  },
  {
    id: 'hobbies',
    keywords: ['movie', 'music', 'song', 'cricket', 'football', 'sport', 'run', 'hobby', 'weekend', 'friend', 'friends', 'family', 'book'],
    followUps: [
      'How often do you get time for that?',
      'What is a recent favorite you would recommend?',
      'Who do you usually spend your weekends with?',
      'What do you enjoy most about doing that?',
    ],
  },
  {
    id: 'feelings',
    keywords: ['happy', 'tired', 'stressed', 'nervous', 'excited', 'bored', 'busy', 'good', 'great', 'bad', 'sad', 'confident'],
    followUps: [
      'What made you feel that way today?',
      'What usually helps you relax after a busy day?',
      'What are you looking forward to this week?',
      'Did anything fun happen today?',
    ],
  },
];

const GENERAL_FOLLOWUPS = [
  'Tell me a little more — what happened next?',
  'What do you enjoy most about that?',
  'How often do you do that?',
  'What are your plans for the rest of the day?',
  'Why is that important to you?',
];

function formatSentence(str) {
  let out = str.trim();
  out = out.charAt(0).toUpperCase() + out.slice(1);
  out = out.replace(/\bi\b/g, 'I');
  if (!/[.!?]$/.test(out)) {
    out += '.';
  }
  return out;
}

function pickFollowUp(text, usedFollowUps = []) {
  const lower = text.toLowerCase();
  const usedSet = new Set(usedFollowUps);

  if (/\b(change topic|new topic|something else|talk about something)\b/i.test(lower)) {
    return {
      topicId: 'switch',
      followUp: 'Sure! What would you like to talk about next?',
    };
  }

  for (const handler of TOPIC_HANDLERS) {
    if (handler.keywords.some((kw) => new RegExp(`\\b${kw}\\b`, 'i').test(lower))) {
      const fresh = handler.followUps.find((q) => !usedSet.has(q));
      return {
        topicId: handler.id,
        followUp: fresh || handler.followUps[usedFollowUps.length % handler.followUps.length],
      };
    }
  }

  const freshGeneral = GENERAL_FOLLOWUPS.find((q) => !usedSet.has(q));
  return {
    topicId: 'general',
    followUp: freshGeneral || GENERAL_FOLLOWUPS[usedFollowUps.length % GENERAL_FOLLOWUPS.length],
  };
}

/**
 * Generates a short, natural conversation turn for Free Speaking Studio.
 * - If user's English has no mistakes: only 1 short appreciation + 1 relevant follow-up question.
 * - If user's English has mistakes: only Corrected sentence + 1 short Hindi tip + 1 follow-up question.
 * - Never invents grammar or pronunciation scores.
 */
export function generateFreeSpeakingTurn({
  userText,
  usedFollowUps = [],
  turnIndex = 0,
}) {
  const raw = safeText(userText);
  if (!isCleanString(raw)) {
    return null;
  }

  let corrected = raw;
  const explanations = [];

  for (const rule of GRAMMAR_RULES) {
    if (rule.regex.test(corrected)) {
      corrected = corrected.replace(rule.regex, rule.replace);
      explanations.push(rule.hi);
    }
    rule.regex.lastIndex = 0;
  }

  const hasMistake = explanations.length > 0;
  const { topicId, followUp } = pickFollowUp(raw, usedFollowUps);

  if (!hasMistake) {
    const appreciation = APPRECIATIONS[turnIndex % APPRECIATIONS.length];
    return {
      id: `fs-turn-${Date.now()}-${turnIndex}`,
      hasMistake: false,
      topicId,
      followUp,
      alexReplyText: `${appreciation} ${followUp}`,
      correctedSentence: '',
      hindiTip: '',
    };
  }

  return {
    id: `fs-turn-${Date.now()}-${turnIndex}`,
    hasMistake: true,
    topicId,
    followUp,
    alexReplyText: followUp,
    correctedSentence: formatSentence(corrected),
    hindiTip: explanations[0],
  };
}
