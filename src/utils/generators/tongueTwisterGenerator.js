import { TONGUE_TWISTERS } from '../../data/fluency/tongueTwistersData.js';
import { selectUniqueWithFallback } from '../unlimitedEngine.js';
import { isValidTongueTwister } from '../exerciseContract.js';

const PHONETIC_PATTERNS = [
  {
    category: 'R and L sounds',
    level: 'Intermediate',
    subjects: [
      { en: 'Lucky Larry', hi: 'भाग्यशाली लैरी' },
      { en: 'Clever Clara', hi: 'चतुर क्लारा' },
      { en: 'Lively Ravi', hi: 'जीवंत रवि' },
    ],
    verbs: [
      { en: 'rarely rolls', hi: 'कम ही घुमाता है' },
      { en: 'rapidly labels', hi: 'तेज़ी से लेबल लगाता है' },
      { en: 'cheerfully rearranges', hi: 'खुशी से फिर व्यवस्थित करता है' },
    ],
    objects: [
      { en: 'large yellow lorries', hi: 'बड़ी पीली लोरियाँ' },
      { en: 'bright red lanterns', hi: 'चमकदार लाल लालटेनें' },
      { en: 'royal blue rulers', hi: 'शाही नीले पैमाने' },
    ],
    ipa: '/r/ vs /l/ alternating clarity',
    guide: 'R में जीभ ऊपर नहीं छूती; L में जीभ आगे दाँतों के पीछे लगती है।',
  },
  {
    category: 'S and SH sounds',
    level: 'Hard',
    subjects: [
      { en: 'Six shy shoppers', hi: 'छह शर्मीले खरीदार' },
      { en: 'Seven smart sailors', hi: 'सात समझदार नाविक' },
      { en: 'Sam’s younger sister', hi: 'सैम की छोटी बहन' },
    ],
    verbs: [
      { en: 'silently polish', hi: 'चुपचाप चमकाते हैं' },
      { en: 'swiftly sort', hi: 'तेज़ी से छांटते हैं' },
      { en: 'carefully stash', hi: 'सावधानी से रखते हैं' },
    ],
    objects: [
      { en: 'shiny silver shells', hi: 'चमकदार चाँदी जैसी सीपियाँ' },
      { en: 'soft silk shirts', hi: 'मुलायम रेशमी शर्ट' },
      { en: 'fresh sushi dishes', hi: 'ताज़ी सुशी की प्लेटें' },
    ],
    ipa: '/s/ vs /ʃ/ contrast',
    guide: 'S में सीधी हवा निकलती है; SH में होंठ थोड़े गोल होते हैं।',
  },
  {
    category: 'TH sounds',
    level: 'Hard',
    subjects: [
      { en: 'Three thoughtful thinkers', hi: 'तीन विचारशील चिंतक' },
      { en: 'Thirty thankful athletes', hi: 'तीस आभारी खिलाड़ी' },
    ],
    verbs: [
      { en: 'thoroughly gather', hi: 'पूरी तरह इकट्ठा करते हैं' },
      { en: 'thankfully share', hi: 'कृतज्ञता से बाँटते हैं' },
    ],
    objects: [
      { en: 'thick leather thesauruses', hi: 'मोटी चमड़े की शब्दकोश किताबें' },
      { en: 'three thousand feathers', hi: 'तीन हज़ार पंख' },
    ],
    ipa: '/θ/ & /ð/ dental fricatives',
    guide: 'TH बोलते समय जीभ की नोक हल्के से दाँतों के बीच रखें।',
  },
  {
    category: 'V and W sounds',
    level: 'Medium',
    subjects: [
      { en: 'Warm-hearted Vikram', hi: 'दयालु विक्रम' },
      { en: 'Wise Wendy', hi: 'बुद्धिमान वेंडी' },
    ],
    verbs: [
      { en: 'vividly watches', hi: 'स्पष्ट रूप से देखता/देखती है' },
      { en: 'willingly visits', hi: 'स्वेच्छा से जाता/जाती है' },
    ],
    objects: [
      { en: 'every windy valley', hi: 'हर हवादार घाटी' },
      { en: 'wild velvet vines', hi: 'जंगली मखमली बेलें' },
    ],
    ipa: '/v/ (teeth-lip) vs /w/ (round lips)',
    guide: 'V में ऊपरी दाँत निचले होंठ को छूते हैं; W में दोनों होंठ गोल होते हैं।',
  },
  {
    category: 'P and B sounds',
    level: 'Easy',
    subjects: [
      { en: 'Playful Priya', hi: 'चंचल प्रिया' },
      { en: 'Busy Bobby', hi: 'व्यस्त बॉबी' },
    ],
    verbs: [
      { en: 'patiently packs', hi: 'धैर्य से पैक करता/करती है' },
      { en: 'briskly bakes', hi: 'फुर्ती से बेक करता/करती है' },
    ],
    objects: [
      { en: 'purple paper boxes', hi: 'बैंगनी कागज़ के डिब्बे' },
      { en: 'plump butter buns', hi: 'फूले हुए मक्खन वाले बन' },
    ],
    ipa: '/p/ (unvoiced) vs /b/ (voiced)',
    guide: 'P में हवा का झोंका बाहर निकलता है; B में गले में कंपन होता है।',
  },
];

function dynamicTongueTwisterGenerator({ seed }) {
  const pat = PHONETIC_PATTERNS[Math.abs(seed) % PHONETIC_PATTERNS.length];
  const sub = pat.subjects[Math.abs(seed * 3) % pat.subjects.length];
  const verb = pat.verbs[Math.abs(seed * 5 + 1) % pat.verbs.length];
  const obj = pat.objects[Math.abs(seed * 7 + 2) % pat.objects.length];

  const text = `${sub.en} ${verb.en} ${obj.en}.`;
  return {
    id: `tt-dyn-${Math.abs(seed)}`,
    generatorType: 'phonetic-combinator',
    topic: pat.category,
    difficulty: pat.level,
    category: pat.category,
    level: pat.level,
    text,
    questionText: text,
    hindiMeaning: `${sub.hi} ${obj.hi} ${verb.hi}।`,
    highlight: text.replace('.', '').split(' ').slice(0, 4),
    ipa: pat.ipa,
    hindiPronunciation: pat.guide,
    difficultWords: [],
  };
}

function curatedTongueTwisterGenerator({ seed }) {
  const t = TONGUE_TWISTERS[Math.abs(seed) % TONGUE_TWISTERS.length];
  return {
    ...t,
    generatorType: 'curated',
    topic: t.category,
    difficulty: t.level,
    questionText: t.text,
  };
}

export function generateNextTongueTwister(skillState) {
  const picked = selectUniqueWithFallback({
    skillState,
    generators: [curatedTongueTwisterGenerator, dynamicTongueTwisterGenerator],
  });
  if (isValidTongueTwister(picked)) return picked;
  return curatedTongueTwisterGenerator({ seed: 0 });
}
