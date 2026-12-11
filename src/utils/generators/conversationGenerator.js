export const CONVERSATION_CONTEXTS = [
  'Friends',
  'College',
  'Family',
  'Travel',
  'Shopping',
  'Interviews',
  'Office',
  'Professional communication',
  'Public speaking',
  'Problem solving',
  'Debates',
  'Everyday situations',
];

const CONTEXT_BANKS = {
  Friends: [
    { prompt: 'Hey! What have you been working on lately?', hindi: 'अरे! आजकल तुम किस चीज़ पर काम कर रहे हो?', hint: 'I have been practicing my English speaking every morning.' },
    { prompt: 'That sounds productive! How do you stay consistent?', hindi: 'बहुत बढ़िया! तुम नियमित कैसे रहते हो?', hint: 'I set a small daily goal and practice for twenty minutes.' },
    { prompt: 'Would you like to join me for a study session this weekend?', hindi: 'क्या तुम इस वीकेंड मेरे साथ स्टडी सेशन में शामिल होना चाहोगे?', hint: 'Yes, I would love to! Let us meet on Saturday morning.' },
  ],
  College: [
    { prompt: 'Our professor asked for volunteers to present tomorrow. Are you ready?', hindi: 'हमारे प्रोफेसर ने कल प्रेजेंटेशन के लिए पूछा है। क्या तुम तैयार हो?', hint: 'I am a bit nervous, but I have prepared my key points clearly.' },
    { prompt: 'Which part of the topic are you going to explain first?', hindi: 'तुम विषय का कौन सा हिस्सा पहले समझाओगे?', hint: 'I will start with a real-life example so everyone connects easily.' },
  ],
  Travel: [
    { prompt: 'Welcome to the help desk! Where are you travelling today?', hindi: 'हेल्प डेस्क में आपका स्वागत है! आज आप कहाँ यात्रा कर रहे हैं?', hint: 'I am heading to Bengaluru and need to check my boarding gate.' },
    { prompt: 'Gate 12 is on the left. Would you like a window or aisle seat?', hindi: 'गेट 12 बाईं तरफ है। क्या आपको विंडो या आइल सीट चाहिए?', hint: 'I would prefer a window seat if one is available, please.' },
  ],
  Interviews: [
    { prompt: 'Tell me about a time you learned something difficult quickly.', hindi: 'किसी ऐसे समय के बारे में बताएं जब आपने कोई कठिन चीज़ जल्दी सीखी हो।', hint: 'Last semester, I learned data presentation in one week by practicing daily.' },
    { prompt: 'How do you handle feedback from teammates or managers?', hindi: 'आप टीम के साथियों या मैनेजर की प्रतिक्रिया को कैसे लेते हैं?', hint: 'I listen calmly, note specific improvements, and apply them right away.' },
  ],
  Office: [
    { prompt: 'Can you share a brief update on the client deliverables?', hindi: 'क्या आप क्लाइंट के काम की संक्षिप्त जानकारी दे सकते हैं?', hint: 'We completed the first draft and are reviewing the final numbers today.' },
    { prompt: 'Do we need to schedule a quick sync before sending it out?', hindi: 'क्या भेजने से पहले हमें एक छोटी मीटिंग करनी चाहिए?', hint: 'Yes, a ten-minute sync at 3 PM will help us align cleanly.' },
  ],
};

export function generateNextConversationTurn({
  context = 'Friends',
  turnNumber = 0,
  lastUserReply = '',
}) {
  const bank = CONTEXT_BANKS[context] || CONTEXT_BANKS.Friends;
  const item = bank[turnNumber % bank.length];
  const ack =
    lastUserReply && turnNumber > 0
      ? `Got it ("${lastUserReply.slice(0, 42)}${lastUserReply.length > 42 ? '...' : ''}"). `
      : '';

  return {
    id: `conv-dyn-${context.toLowerCase().replace(/\s+/g, '-')}-${turnNumber}`,
    context,
    partnerText: `${ack}${item.prompt}`,
    hindi: item.hindi,
    suggestedReply: item.hint,
    naturalUpgrade:
      turnNumber % 2 === 0
        ? 'Tip: Answer in a full sentence + add one reason ("because...").'
        : 'Natural phrasing: Keep sentences clear, polite, and specific.',
  };
}
