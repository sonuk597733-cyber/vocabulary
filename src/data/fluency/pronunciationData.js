export const IPA_SOUNDS = [
  { id: 'ipa-1', symbol: '/iː/', type: 'Vowel (Long)', example: 'Sheep', hindi: 'लंबा ई (शीप)', tip: 'Smile slightly and hold the "ee" sound longer.' },
  { id: 'ipa-2', symbol: '/ɪ/', type: 'Vowel (Short)', example: 'Ship', hindi: 'छोटा इ (शिप)', tip: 'Keep it short and relaxed, not stretched.' },
  { id: 'ipa-3', symbol: '/æ/', type: 'Vowel', example: 'Bat', hindi: 'खुला ऐ (बैट)', tip: 'Drop your jaw wider than /e/.' },
  { id: 'ipa-4', symbol: '/e/', type: 'Vowel', example: 'Bet', hindi: 'हल्का ए (बेट)', tip: 'Short front vowel, mouth half open.' },
  { id: 'ipa-5', symbol: '/θ/', type: 'Consonant', example: 'Think', hindi: 'जीभ दाँतों के बीच थ (थिंक)', tip: 'Place tongue tip lightly between teeth; blow air without voice.' },
  { id: 'ipa-6', symbol: '/ð/', type: 'Consonant', example: 'This', hindi: 'मुलायम द (दिस)', tip: 'Same tongue position as /θ/, but vibrate your vocal cords.' },
  { id: 'ipa-7', symbol: '/v/', type: 'Consonant', example: 'Very', hindi: 'ऊपरी दाँत + निचला होंठ व (वेरी)', tip: 'Upper teeth touch lower lip gently.' },
  { id: 'ipa-8', symbol: '/w/', type: 'Consonant', example: 'Wary', hindi: 'गोल होंठ व (वेअरी)', tip: 'Round both lips like blowing out a candle; no teeth touch.' },
];

export const MINIMAL_PAIRS = [
  { id: 'mp-1', wordA: 'Ship', ipaA: '/ʃɪp/', hindiA: 'जहाज़', wordB: 'Sheep', ipaB: '/ʃiːp/', hindiB: 'भेड़', tip: 'Short /ɪ/ vs long /iː/.' },
  { id: 'mp-2', wordA: 'Live', ipaA: '/lɪv/', hindiA: 'रहना', wordB: 'Leave', ipaB: '/liːv/', hindiB: 'छोड़ना / जाना', tip: 'Short /ɪ/ in "live" vs stretched /iː/ in "leave".' },
  { id: 'mp-3', wordA: 'Bat', ipaA: '/bæt/', hindiA: 'बल्ला', wordB: 'Bet', ipaB: '/bet/', hindiB: 'शर्त लगाना', tip: 'Open jaw for /æ/ in "bat".' },
  { id: 'mp-4', wordA: 'Very', ipaA: '/ˈveri/', hindiA: 'बहुत', wordB: 'Wary', ipaB: '/ˈweəri/', hindiB: 'सावधान', tip: 'Teeth-on-lip /v/ vs rounded-lips /w/.' },
  { id: 'mp-5', wordA: 'Think', ipaA: '/θɪŋk/', hindiA: 'सोचना', wordB: 'Sink', ipaB: '/sɪŋk/', hindiB: 'डूबना', tip: 'Tongue between teeth /θ/ vs /s/ behind teeth.' },
  { id: 'mp-6', wordA: 'Pull', ipaA: '/pʊl/', hindiA: 'खींचना', wordB: 'Pool', ipaB: '/puːl/', hindiB: 'तालाब / पूल', tip: 'Short /ʊ/ vs long /uː/.' },
];

export const PRONUNCIATION_GUIDES = [
  {
    id: 'guide-stress',
    title: 'Word & Sentence Stress',
    hindi: 'शब्दों और वाक्यों में सही ज़ोर (Stress)',
    example: 'PRE-sent (noun: उपहार) vs pre-SENT (verb: प्रस्तुत करना)',
    tip: 'Content words (nouns, main verbs, adjectives) carry stress; helper words (a, the, in, to) stay quick and light.',
  },
  {
    id: 'guide-silent',
    title: 'Silent Letters',
    hindi: 'मूक अक्षर (Silent Letters)',
    example: 'Knife (नाइफ़), Doubt (डाउट), Honest (ऑनेस्ट), Wednesday (वेन्ज़डे)',
    tip: 'Do not pronounce k before n, b after m/before t, or h in honest/hour.',
  },
  {
    id: 'guide-connected',
    title: 'Connected Speech & Intonation',
    hindi: 'जुड़े हुए शब्द और आवाज़ का उतार-चढ़ाव',
    example: '"Want to" → "wanna" (casual), "What are you doing?" → rising-falling pitch',
    tip: 'Yes/No questions rise at the end; Wh-questions and statements fall naturally.',
  },
  {
    id: 'guide-american',
    title: 'American English Flap T & R',
    hindi: 'अमेरिकी अंग्रेज़ी में T और R का उच्चारण',
    example: 'Water → "wa-der", Better → "be-der", Car → clear curled R',
    tip: 'Between two vowels in unstressed syllables, American /t/ softens into a quick tap /ɾ/.',
  },
];
