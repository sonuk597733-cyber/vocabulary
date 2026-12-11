import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const MOUTH_CYCLE = ['slightly-open', 'open', 'wide', 'slightly-open', 'closed'];

function filterVoicesByGender(list, gender) {
  if (!gender || gender === 'all') return list;
  const femaleHints = ['female', 'woman', 'zira', 'samantha', 'victoria', 'heera', 'kalpana', 'lekha', 'aria', 'jenny', 'neerja', 'swara'];
  const maleHints = ['male', 'man', 'david', 'mark', 'alex', 'daniel', 'rishi', 'prabhat', 'madhur', 'guy', 'ryan'];
  const hints = gender === 'female' ? femaleHints : maleHints;
  const matched = list.filter((v) =>
    hints.some((h) => v.name.toLowerCase().includes(h))
  );
  return matched.length > 0 ? matched : list;
}

export function useTeacherSpeech({
  englishVoiceURI = '',
  hindiVoiceURI = '',
  rate = 0.95,
  soundEnabled = true,
  gender = 'all',
} = {}) {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window;

  const [voices, setVoices] = useState([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingLang, setSpeakingLang] = useState(null);
  const [mouthShape, setMouthShape] = useState('smile');

  const mouthTimerRef = useRef(null);
  const mouthIndexRef = useRef(0);
  const cancelledRef = useRef(false);

  useEffect(() => {
    if (!supported) return undefined;
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices() || []);
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
      if (mouthTimerRef.current) clearInterval(mouthTimerRef.current);
    };
  }, [supported]);

  const englishVoices = useMemo(() => {
    const en = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));
    return filterVoicesByGender(en, gender);
  }, [voices, gender]);

  const hindiVoices = useMemo(() => {
    const hi = voices.filter((v) => v.lang?.toLowerCase().startsWith('hi'));
    return filterVoicesByGender(hi, gender);
  }, [voices, gender]);

  const stopMouthAnimation = useCallback(() => {
    if (mouthTimerRef.current) {
      clearInterval(mouthTimerRef.current);
      mouthTimerRef.current = null;
    }
    setMouthShape('smile');
  }, []);

  const startMouthAnimation = useCallback(() => {
    stopMouthAnimation();
    mouthIndexRef.current = 0;
    setMouthShape('slightly-open');
    mouthTimerRef.current = setInterval(() => {
      mouthIndexRef.current = (mouthIndexRef.current + 1) % MOUTH_CYCLE.length;
      setMouthShape(MOUTH_CYCLE[mouthIndexRef.current]);
    }, 135);
  }, [stopMouthAnimation]);

  const stop = useCallback(() => {
    cancelledRef.current = true;
    if (supported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSpeakingLang(null);
    stopMouthAnimation();
  }, [supported, stopMouthAnimation]);

  const speakUtterance = useCallback(
    (text, lang = 'en-US') =>
      new Promise((resolve) => {
        if (!supported || !soundEnabled || !text) {
          resolve(false);
          return;
        }
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = rate;

        if (lang.startsWith('hi')) {
          const pickedHi =
            hindiVoices.find((v) => v.voiceURI === hindiVoiceURI) ||
            hindiVoices[0];
          if (pickedHi) utterance.voice = pickedHi;
        } else {
          const pickedEn =
            englishVoices.find((v) => v.voiceURI === englishVoiceURI) ||
            englishVoices.find((v) => v.lang === 'en-US') ||
            englishVoices[0];
          if (pickedEn) utterance.voice = pickedEn;
        }

        utterance.onstart = () => {
          setIsSpeaking(true);
          setSpeakingLang(lang);
          startMouthAnimation();
        };

        utterance.onboundary = () => {
          mouthIndexRef.current = (mouthIndexRef.current + 1) % MOUTH_CYCLE.length;
          setMouthShape(MOUTH_CYCLE[mouthIndexRef.current]);
        };

        utterance.onend = () => {
          resolve(true);
        };

        utterance.onerror = () => {
          resolve(false);
        };

        window.speechSynthesis.speak(utterance);
      }),
    [
      supported,
      soundEnabled,
      rate,
      hindiVoices,
      hindiVoiceURI,
      englishVoices,
      englishVoiceURI,
      startMouthAnimation,
    ]
  );

  const speakSequence = useCallback(
    async (segments = []) => {
      if (!supported || !soundEnabled) return false;
      cancelledRef.current = false;
      window.speechSynthesis.cancel();

      for (const seg of segments) {
        if (cancelledRef.current) break;
        if (!seg?.text) continue;
        await speakUtterance(seg.text, seg.lang || 'en-US');
      }

      setIsSpeaking(false);
      setSpeakingLang(null);
      stopMouthAnimation();
      return true;
    },
    [supported, soundEnabled, speakUtterance, stopMouthAnimation]
  );

  return {
    supported,
    isSpeaking,
    speakingLang,
    mouthShape,
    englishVoices,
    hindiVoices,
    hasHindiVoice: hindiVoices.length > 0,
    hasEnglishVoice: englishVoices.length > 0,
    speakSequence,
    stop,
  };
}
