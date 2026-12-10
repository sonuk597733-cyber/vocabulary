import { useCallback, useEffect, useState } from 'react';
import {
  getEnglishVoices,
  isSpeechSupported,
  speakText,
  stopSpeaking,
} from '../services/speechService';

export function useSpeech({ voiceURI = '', rate = 0.9 } = {}) {
  const [supported] = useState(() => isSpeechSupported());
  const [voices, setVoices] = useState(() => getEnglishVoices());
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingTarget, setSpeakingTarget] = useState(null); // 'word' | 'example' | null
  const [audioError, setAudioError] = useState('');

  useEffect(() => {
    if (!supported) return;

    const refreshVoices = () => {
      setVoices(getEnglishVoices());
    };

    refreshVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', refreshVoices);
    };
  }, [supported]);

  const speak = useCallback(
    (text, target = 'word') => {
      setAudioError('');
      const res = speakText(text, {
        voiceURI,
        rate,
        onStart: () => {
          setIsSpeaking(true);
          setSpeakingTarget(target);
        },
        onEnd: () => {
          setIsSpeaking(false);
          setSpeakingTarget(null);
        },
        onError: (msg) => {
          setIsSpeaking(false);
          setSpeakingTarget(null);
          setAudioError(msg || 'Speech synthesis unavailable.');
        },
      });

      if (!res.ok) {
        setIsSpeaking(false);
        setSpeakingTarget(null);
        setAudioError(res.reason);
      }
      return res;
    },
    [voiceURI, rate]
  );

  const stop = useCallback(() => {
    stopSpeaking();
    setIsSpeaking(false);
    setSpeakingTarget(null);
  }, []);

  const clearAudioError = useCallback(() => setAudioError(''), []);

  return {
    supported,
    voices,
    isSpeaking,
    speakingTarget,
    audioError,
    speak,
    stop,
    clearAudioError,
  };
}
