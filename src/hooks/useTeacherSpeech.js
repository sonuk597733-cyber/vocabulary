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
  const [mouthShape, setMouthShape] = useState('closed');

  const mouthTimerRef = useRef(null);
  const mouthIndexRef = useRef(0);
  const sequenceTokenRef = useRef(0);

  useEffect(() => {
    if (!supported) return undefined;
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices() || []);
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      sequenceTokenRef.current += 1;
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
    setMouthShape('closed');
  }, []);

  const startMouthAnimation = useCallback(() => {
    if (mouthTimerRef.current) {
      clearInterval(mouthTimerRef.current);
    }
    mouthIndexRef.current = 0;
    setMouthShape('slightly-open');
    mouthTimerRef.current = setInterval(() => {
      mouthIndexRef.current = (mouthIndexRef.current + 1) % MOUTH_CYCLE.length;
      setMouthShape(MOUTH_CYCLE[mouthIndexRef.current]);
    }, 115);
  }, []);

  const stop = useCallback(() => {
    sequenceTokenRef.current += 1;
    if (supported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSpeakingLang(null);
    stopMouthAnimation();
  }, [supported, stopMouthAnimation]);

  const speakUtterance = useCallback(
    (text, lang = 'en-US', token) =>
      new Promise((resolve) => {
        if (!supported || !soundEnabled || !text || sequenceTokenRef.current !== token) {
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
            englishVoices.find((v) => v.lang === 'en-US' && /natural|samantha|aria|jenny|zira|google us english/i.test(v.name)) ||
            englishVoices.find((v) => v.lang === 'en-US') ||
            englishVoices[0];
          if (pickedEn) utterance.voice = pickedEn;
        }

        let settled = false;
        const finish = (ok) => {
          if (settled) return;
          settled = true;
          clearTimeout(watchdog);
          resolve(ok);
        };

        // Safety watchdog in case a browser drops onend
        const maxDurationMs = Math.max(4500, text.length * 140);
        const watchdog = setTimeout(() => {
          finish(false);
        }, maxDurationMs);

        utterance.onstart = () => {
          if (sequenceTokenRef.current !== token) return;
          setIsSpeaking(true);
          setSpeakingLang(lang);
          startMouthAnimation();
        };

        utterance.onboundary = () => {
          if (sequenceTokenRef.current !== token) return;
          mouthIndexRef.current = (mouthIndexRef.current + 1) % MOUTH_CYCLE.length;
          setMouthShape(MOUTH_CYCLE[mouthIndexRef.current]);
        };

        utterance.onpause = () => {
          stopMouthAnimation();
        };

        utterance.onresume = () => {
          if (sequenceTokenRef.current === token) {
            startMouthAnimation();
          }
        };

        utterance.onend = () => {
          finish(true);
        };

        utterance.onerror = () => {
          finish(false);
        };

        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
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
      stopMouthAnimation,
    ]
  );

  const speakSequence = useCallback(
    async (segments = []) => {
      if (!supported || !soundEnabled) return false;

      // Cancel any previous playback immediately and claim a new sequence token
      const token = sequenceTokenRef.current + 1;
      sequenceTokenRef.current = token;
      window.speechSynthesis.cancel();

      let spokeAny = false;
      for (const seg of segments) {
        if (sequenceTokenRef.current !== token) break;
        if (!seg?.text) continue;
        const ok = await speakUtterance(seg.text, seg.lang || 'en-US', token);
        if (ok) spokeAny = true;
      }

      if (sequenceTokenRef.current === token) {
        setIsSpeaking(false);
        setSpeakingLang(null);
        stopMouthAnimation();
      }
      return spokeAny;
    },
    [supported, soundEnabled, speakUtterance, stopMouthAnimation]
  );

  // Stop playback immediately if sound is muted
  useEffect(() => {
    if (!soundEnabled) {
      stop();
    }
  }, [soundEnabled, stop]);

  return {
    supported,
    isSpeaking,
    speakingLang,
    mouthShape,
    englishVoices,
    hindiVoices,
    hasHindiVoice: hindiVoices.length > 0,
    speakSequence,
    stop,
  };
}
