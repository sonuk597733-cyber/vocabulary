export function isSpeechSupported() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function getEnglishVoices() {
  if (!isSpeechSupported()) return [];
  const voices = window.speechSynthesis.getVoices() || [];
  const englishVoices = voices.filter(
    (v) => v.lang && v.lang.toLowerCase().startsWith('en')
  );

  // Sort en-US first, then en-IN / en-GB, then others
  return [...englishVoices].sort((a, b) => {
    const score = (lang) => {
      const lower = lang.toLowerCase();
      if (lower === 'en-us') return 0;
      if (lower === 'en-in') return 1;
      if (lower === 'en-gb') return 2;
      return 3;
    };
    const diff = score(a.lang) - score(b.lang);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name);
  });
}

export function pickPreferredVoice(preferredVoiceURI = '') {
  const voices = getEnglishVoices();
  if (voices.length === 0) return null;

  if (preferredVoiceURI) {
    const matched = voices.find((v) => v.voiceURI === preferredVoiceURI);
    if (matched) return matched;
  }

  const enUS = voices.find((v) => v.lang.toLowerCase() === 'en-us');
  return enUS || voices[0];
}

export function stopSpeaking() {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakText(
  text,
  { voiceURI = '', rate = 0.9, onStart, onEnd, onError } = {}
) {
  if (!isSpeechSupported()) {
    const reason = 'Speech synthesis is not supported in this browser.';
    onError?.(reason);
    return { ok: false, reason };
  }

  const cleanText = String(text || '').trim();
  if (!cleanText) {
    const reason = 'No text provided to speak.';
    onError?.(reason);
    return { ok: false, reason };
  }

  try {
    window.speechSynthesis.cancel();

    const utterance = new window.SpeechSynthesisUtterance(cleanText);
    const voice = pickPreferredVoice(voiceURI);

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = 'en-US';
    }

    const clampedRate = Math.min(1.5, Math.max(0.5, Number(rate) || 0.9));
    utterance.rate = clampedRate;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      onStart?.();
    };
    utterance.onend = () => {
      onEnd?.();
    };
    utterance.onerror = (event) => {
      if (event?.error === 'canceled' || event?.error === 'interrupted') {
        onEnd?.();
        return;
      }
      onError?.(event?.error || 'Audio playback failed.');
    };

    window.speechSynthesis.speak(utterance);
    return { ok: true };
  } catch (err) {
    const reason = err?.message || 'Unable to start speech synthesis.';
    onError?.(reason);
    return { ok: false, reason };
  }
}
