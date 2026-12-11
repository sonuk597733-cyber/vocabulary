export const TEACHER_GREETINGS = [
  'नमस्ते! मैं Alex हूँ। आज हम एक साथ English बोलने का अभ्यास करेंगे।',
  'Let’s practice together! धीरे से शुरू करें, फिर आत्मविश्वास से बोलें।',
  'Welcome back! हर दिन थोड़ा अभ्यास आपकी fluency को मजबूत बनाता है।',
];

export const POSITIVE_REACTIONS = [
  'Excellent! Your sentence is correct.',
  'Great job! Clear and natural speaking.',
  'Excellent speaking! Keep going!',
  'You’re improving! Very well said.',
];

export const ENCOURAGING_REACTIONS = [
  'Good try! Let’s correct it together.',
  'Very close! Try once more.',
  'Don’t worry about mistakes — say it slowly first.',
  'Nice attempt! Listen carefully and repeat.',
];

export const TEACHER_GUIDED_LESSONS = [
  {
    id: 'tl-1',
    topic: 'Past Indefinite Tense',
    level: 'Beginner',
    introHindi: 'आज हम Past Indefinite Tense की practice करेंगे। तैयार हो?',
    questionHindi: 'तुम कल कॉलेज क्यों नहीं गए थे?',
    expectedEnglish: 'Why did you not go to college yesterday?',
    acceptedVariants: [
      'why did you not go to college yesterday',
      "why didn't you go to college yesterday",
      'why did not you go to college yesterday',
    ],
    explanationHindi:
      'Past Indefinite के सवाल (Did) के साथ हमेशा Verb की 1st form ("go") आती है, "went" नहीं।',
  },
  {
    id: 'tl-2',
    topic: 'Past Indefinite Tense',
    level: 'Beginner',
    introHindi: 'शाबाश! अब एक और Past Indefinite वाक्य बोलते हैं।',
    questionHindi: 'मैंने कल शाम को अपनी किताब पढ़ी।',
    expectedEnglish: 'I read my book yesterday evening.',
    acceptedVariants: [
      'i read my book yesterday evening',
      'yesterday evening i read my book',
    ],
    explanationHindi:
      '"Read" की 2nd form भी "read" लिखी जाती है, पर उच्चारण "रेड" होता है।',
  },
  {
    id: 'tl-3',
    topic: 'Present Simple',
    level: 'Beginner',
    introHindi: 'अब हम अपनी रोज़ाना की आदतों के बारे में Present Simple में बोलेंगे।',
    questionHindi: 'मैं हर सुबह छह बजे उठता हूँ।',
    expectedEnglish: 'I wake up at six every morning.',
    acceptedVariants: [
      'i wake up at six every morning',
      'i wake up at 6 every morning',
      'i wake up at 6 am every morning',
      'i get up at six every morning',
      'i get up at 6 every morning',
    ],
    explanationHindi:
      'रोज़ की आदत बताने के लिए "I + wake up" (Verb की 1st form) का उपयोग होता है।',
  },
  {
    id: 'tl-4',
    topic: 'Present Continuous',
    level: 'Elementary',
    introHindi: 'अब जो काम अभी चल रहा है, उसे Present Continuous में बोलें।',
    questionHindi: 'वह अभी अपना होमवर्क कर रही है।',
    expectedEnglish: 'She is doing her homework right now.',
    acceptedVariants: [
      'she is doing her homework right now',
      'she is doing her homework now',
      "she's doing her homework right now",
    ],
    explanationHindi:
      'अभी जारी काम के लिए "is/am/are + verb-ing" (is doing) लगाते हैं।',
  },
  {
    id: 'tl-5',
    topic: 'Polite Requests',
    level: 'Elementary',
    introHindi: 'अब विनम्रता से मदद माँगने का अभ्यास करते हैं।',
    questionHindi: 'क्या आप कृपया मेरी मदद कर सकते हैं?',
    expectedEnglish: 'Could you please help me?',
    acceptedVariants: [
      'could you please help me',
      'can you please help me',
      'would you please help me',
      'please help me',
    ],
    explanationHindi:
      'विनम्र अनुरोध के लिए "Could you please..." सबसे अच्छा और स्वाभाविक तरीका है।',
  },
  {
    id: 'tl-6',
    topic: 'Travel & Directions',
    level: 'Elementary',
    introHindi: 'यात्रा के दौरान रास्ता पूछने का अभ्यास करें।',
    questionHindi: 'रेलवे स्टेशन यहाँ से कितनी दूर है?',
    expectedEnglish: 'How far is the railway station from here?',
    acceptedVariants: [
      'how far is the railway station from here',
      'how far is the train station from here',
    ],
    explanationHindi:
      'दूरी पूछने के लिए "How far is... from here?" का प्रयोग किया जाता है।',
  },
  {
    id: 'tl-7',
    topic: 'Future Plans',
    level: 'Intermediate',
    introHindi: 'अब भविष्य की योजना के बारे में आत्मविश्वास से बोलें।',
    questionHindi: 'मैं अगले महीने एक नया कोर्स शुरू करूँगा।',
    expectedEnglish: 'I will start a new course next month.',
    acceptedVariants: [
      'i will start a new course next month',
      "i'll start a new course next month",
      'i am going to start a new course next month',
    ],
    explanationHindi:
      'भविष्य के निर्णय के लिए "will + V1" या "am going to + V1" का उपयोग करें।',
  },
  {
    id: 'tl-8',
    topic: 'Job Interview & Career',
    level: 'Intermediate',
    introHindi: 'अब इंटरव्यू और करियर से जुड़ा एक वाक्य बोलें।',
    questionHindi: 'मैं नई skills सीखने के लिए बहुत उत्साहित हूँ।',
    expectedEnglish: 'I am very excited to learn new skills.',
    acceptedVariants: [
      'i am very excited to learn new skills',
      "i'm very excited to learn new skills",
      'i am excited to learn new skills',
    ],
    explanationHindi:
      '"excited to + V1" अपनी रुचि और उत्साह दिखाने का बेहतरीन तरीका है।',
  },
];
