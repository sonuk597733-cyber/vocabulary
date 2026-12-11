import { isCleanString, safeText } from './exerciseContract.js';

export const WELCOME_MESSAGE_TEXT = 'Hi! What would you like to talk about today?';

const ENCOURAGEMENTS = [
  'Nice effort!',
  'Great thought!',
  'You expressed that clearly.',
  'Good job keeping the conversation going!',
  'I like how you explained that.',
  'Solid sentence structure!',
  'Keep going — you sound more confident.',
  'Well said!',
];

// Common ESL / Hindi-speaker grammar & usage rules
const GRAMMAR_RULES = [
  {
    regex: /\bi\s+am\s+agree\b/gi,
    replace: 'I agree',
    hi: '"Agree" एक verb है, इसलिए "I am agree" की जगह "I agree" बोलें।',
  },
  {
    regex: /\bi\s+am\s+having\b/gi,
    replace: 'I have',
    hi: 'स्वामित्व या चीज़ें बताने के लिए "I am having" की जगह "I have" का उपयोग करें।',
  },
  {
    regex: /\bmyself\s+([A-Z][a-z]+|[a-z]+)\b/gi,
    replace: 'My name is $1',
    hi: 'अपना परिचय देते समय "Myself ..." की जगह "My name is ..." या "I am ..." बोलें।',
  },
  {
    regex: /\bi\s+didn't\s+(went|ate|saw|came|did|made|took|gave|got|had|bought|spoke|wrote|readed)\b/gi,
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
    hi: '"didn\'t" के बाद हमेशा Verb की 1st form (go, eat, see) आती है, 2nd form नहीं।',
  },
  {
    regex: /\b(he|she|it)\s+(don't)\b/gi,
    replace: '$1 doesn\'t',
    hi: 'He/She/It के साथ "don\'t" नहीं बल्कि "doesn\'t" लगता है।',
  },
  {
    regex: /\b(he|she|it)\s+(go|like|want|need|work|live|play|eat|study|speak)\b/gi,
    replace: (_, sub, verb) => `${sub} ${verb}s`,
    hi: 'Present Simple में He/She/It के साथ verb में -s/-es जुड़ता है।',
  },
  {
    regex: /\b(i|you|we|they)\s+is\b/gi,
    replace: (_, sub) => (sub.toLowerCase() === 'i' ? 'I am' : `${sub} are`),
    hi: '"I" के साथ "am" और "You/We/They" के साथ "are" का उपयोग करें।',
  },
  {
    regex: /\b(he|she|it)\s+are\b/gi,
    replace: '$1 is',
    hi: 'एकवचन (He/She/It) के साथ "is" लगता है, "are" नहीं।',
  },
  {
    regex: /\byesterday\s+i\s+(go|come|see|eat|meet|buy|work|study|talk|watch|play)\b/gi,
    replace: (_, v) => {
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
      };
      return `yesterday I ${past[v.toLowerCase()] || v}`;
    },
    hi: 'कल (yesterday) की बात बताने के लिए Past form (went, saw, worked) का प्रयोग करें।',
  },
  {
    regex: /\bi\s+very\s+(like|love|enjoy|want)\b/gi,
    replace: (_, v) => `I really ${v}`,
    hi: 'Verb से पहले "very" की जगह "really" बोलना अधिक natural होता है।',
  },
  {
    regex: /\bdiscuss\s+about\b/gi,
    replace: 'discuss',
    hi: '"Discuss" के बाद "about" नहीं लगता — सीधे "discuss the topic" बोलें।',
  },
  {
    regex: /\breturn\s+back\b/gi,
    replace: 'return',
    hi: '"Return" का अर्थ ही वापस आना है, इसलिए साथ में "back" की जरूरत नहीं।',
  },
  {
    regex: /\bmore\s+(better|faster|easier|bigger|nicer)\b/gi,
    replace: '$1',
    hi: '"better/faster/easier" पहले से comparative हैं, इनके साथ "more" नहीं लगाते।',
  },
  {
    regex: /\bpeoples\b/gi,
    replace: 'people',
    hi: '"People" पहले से बहुवचन (plural) है, "peoples" नहीं बोलें।',
  },
  {
    regex: /\binformations\b/gi,
    replace: 'information',
    hi: '"Information" uncountable noun है, इसका plural "informations" नहीं होता।',
  },
  {
    regex: /\badvices\b/gi,
    replace: 'advice',
    hi: '"Advice" uncountable है — बहुवचन के लिए "pieces of advice" कहें।',
  },
  {
    regex: /\b(a)\s+([aeiou][a-z]+)\b/gi,
    replace: 'an $2',
    hi: 'Vowel sound से शुरू होने वाले शब्द से पहले "a" की जगह "an" लगाएं।',
  },
];

// Topic detection & context-aware follow-up pool
const TOPIC_HANDLERS = [
  {
    id: 'work',
    keywords: ['work', 'job', 'office', 'interview', 'career', 'boss', 'manager', 'company', 'project', 'salary', 'business', 'meeting'],
    followUps: [
      'What part of your work or career goals excites you the most right now?',
      'What is one skill you want to improve for your future job or interviews?',
      'How do you usually handle stressful days or tight deadlines?',
      'Would you prefer working in a large team or independently? Why?',
    ],
  },
  {
    id: 'study',
    keywords: ['study', 'college', 'school', 'exam', 'class', 'teacher', 'student', 'learn', 'english', 'book', 'university', 'homework', 'degree'],
    followUps: [
      'Which subject or skill are you focusing on the most these days?',
      'What time of day do you focus best when you study or practice?',
      'How has learning English helped you or what do you hope it unlocks for you?',
      'Do you prefer learning by watching videos, reading, or practicing with someone?',
    ],
  },
  {
    id: 'travel',
    keywords: ['travel', 'trip', 'city', 'place', 'visit', 'vacation', 'holiday', 'flight', 'train', 'hotel', 'country', 'mountain', 'beach'],
    followUps: [
      'What made that place special, or what kind of destination do you love most?',
      'If you could take a two-week trip anywhere next month, where would you go?',
      'Do you enjoy planning every detail of a trip or going with the flow?',
      'What local food or experience do you always look for when you travel?',
    ],
  },
  {
    id: 'food',
    keywords: ['food', 'eat', 'eating', 'cook', 'cooking', 'dinner', 'lunch', 'breakfast', 'coffee', 'tea', 'restaurant', 'spicy', 'sweet', 'meal'],
    followUps: [
      'Do you enjoy cooking at home, or do you prefer trying new restaurants?',
      'What is your all-time comfort food after a long day?',
      'Have you tried making any new dish recently?',
      'Are you more of a tea person or a coffee person, and why?',
    ],
  },
  {
    id: 'tech',
    keywords: ['tech', 'technology', 'phone', 'laptop', 'computer', 'app', 'code', 'coding', 'software', 'internet', 'ai', 'game', 'gaming'],
    followUps: [
      'Which app or tool do you rely on the most in your daily routine?',
      'How do you think technology is changing the way people learn or work?',
      'Do you ever take a break from screens on weekends?',
      'What kind of project or app would you love to build or use?',
    ],
  },
  {
    id: 'hobbies',
    keywords: ['movie', 'music', 'song', 'cricket', 'football', 'sport', 'gym', 'run', 'hobby', 'weekend', 'friend', 'friends', 'family', 'fun'],
    followUps: [
      'How often do you get time to enjoy that during a busy week?',
      'Who do you usually spend time with when you want to relax?',
      'What is a favorite memory you have from doing that?',
      'Is there a new hobby you have been wanting to try this year?',
    ],
  },
  {
    id: 'feelings',
    keywords: ['happy', 'tired', 'stressed', 'nervous', 'excited', 'bored', 'busy', 'good', 'great', 'bad', 'sad', 'confident', 'scared'],
    followUps: [
      'What happened today that made you feel that way?',
      'What usually helps you recharge when you have a long or busy day?',
      'What is one small win you had this week?',
      'What are you looking forward to over the next few days?',
    ],
  },
];

const GENERAL_FOLLOWUPS = [
  'Tell me a little more about that — what happened next?',
  'Why is that important to you right now?',
  'How would you explain that to a close friend in two more sentences?',
  'What is one thing you learned from that experience?',
  'What do you plan to do next about it?',
  'If you could change one thing about that situation, what would it be?',
];

function capitalizeFirst(str) {
  if (!str) return '';
  let out = str.trim();
  out = out.charAt(0).toUpperCase() + out.slice(1);
  out = out.replace(/\bi\b/g, 'I');
  if (!/[.!?]$/.test(out)) {
    out += '.';
  }
  return out;
}

function makeNaturalAmericanVersion(corrected) {
  let natural = corrected;
  natural = natural
    .replace(/\bI want to tell that\b/gi, 'I want to mention that')
    .replace(/\bvery much good\b/gi, 'really great')
    .replace(/\bvery good\b/gi, 'really great')
    .replace(/\bI am going to tell you about\b/gi, "I'd love to talk about")
    .replace(/\bI like to\b/gi, 'I really enjoy')
    .replace(/\bIt is good\b/gi, 'That sounds great')
    .replace(/\bI did not\b/gi, "I didn't")
    .replace(/\bI do not\b/gi, "I don't")
    .replace(/\bI cannot\b/gi, "I can't")
    .replace(/\bI am\b/g, "I'm")
    .replace(/\bdo not\b/gi, "don't");
  return natural;
}

function detectTopicAndFollowUp(text, usedFollowUps = []) {
  const lower = text.toLowerCase();
  const usedSet = new Set(usedFollowUps);

  if (/\b(change topic|new topic|something else|talk about something)\b/i.test(lower)) {
    return {
      topicId: 'switch',
      followUp: 'Sure! What new topic is on your mind right now?',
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
 * Evaluates a learner's free-form English input locally (rule-based)
 * and builds Alex's contextual reply + structured feedback.
 * Never invents pronunciation accuracy when SpeechRecognition confidence is unavailable.
 */
export function generateFreeSpeakingTurn({
  userText,
  speechConfidence = null,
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

  const hadLowerStart = /^[a-z]/.test(raw);
  const hadLowerI = /\bi\b/.test(raw) && !/\bI\b/.test(raw);
  corrected = capitalizeFirst(corrected);

  if (explanations.length === 0 && (hadLowerStart || hadLowerI)) {
    explanations.push('वाक्य की शुरुआत बड़े अक्षर (Capital letter) और "I" को हमेशा बड़ा लिखकर करें।');
  }

  const words = raw.split(/\s+/).filter(Boolean);
  const uniqueWords = new Set(words.map((w) => w.toLowerCase().replace(/[^a-z']/g, '')));

  // Grammar score computed from detected rule hits & basic structure
  let grammarScore = 96 - explanations.length * 14;
  if (words.length < 3) grammarScore -= 8;
  grammarScore = Math.max(48, Math.min(99, grammarScore));

  // Fluency feedback computed from length & vocabulary variety
  let fluencyFeedback = 'Clear and easy to follow.';
  if (words.length <= 4) {
    fluencyFeedback = 'Good start! Try adding a reason ("because...") to speak a little longer.';
  } else if (words.length >= 12 && uniqueWords.size >= 10) {
    fluencyFeedback = 'Smooth flow and strong vocabulary variety!';
  } else if (/\b(because|so|although|actually|however|usually|recently)\b/i.test(raw)) {
    fluencyFeedback = 'Great use of connecting words to link your ideas naturally.';
  }

  const naturalAlternative = makeNaturalAmericanVersion(corrected);
  const hindiExplanation =
    explanations.length > 0
      ? explanations[0]
      : 'आपका वाक्य व्याकरण के अनुसार सही है! अधिक स्वाभाविक बोलने के लिए नीचे दिया गया American English तरीका आज़माएं।';

  const { topicId, followUp } = detectTopicAndFollowUp(raw, usedFollowUps);
  const encouragement = ENCOURAGEMENTS[turnIndex % ENCOURAGEMENTS.length];

  // Pronunciation score ONLY if browser SpeechRecognition actually returned confidence > 0
  const hasRealConfidence =
    typeof speechConfidence === 'number' &&
    Number.isFinite(speechConfidence) &&
    speechConfidence > 0 &&
    speechConfidence <= 1;
  const pronunciationScore = hasRealConfidence
    ? Math.round(speechConfidence * 100)
    : null;

  return {
    id: `fs-turn-${Date.now()}-${turnIndex}`,
    encouragement,
    followUp,
    topicId,
    alexReplyText: `${encouragement} ${followUp}`,
    pronunciationScore,
    grammarScore,
    fluencyFeedback,
    correctedSentence: corrected,
    naturalAlternative,
    hindiExplanation,
  };
}
