let audioCtx = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration = 0.12, type = 'sine', gainVal = 0.08, delay = 0) {
  try {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

export const soundService = {
  playLearned(enabled = true) {
    if (!enabled) return;
    playTone(523.25, 0.1, 'triangle', 0.08, 0);
    playTone(659.25, 0.14, 'triangle', 0.08, 0.08);
  },

  playCorrect(enabled = true) {
    if (!enabled) return;
    playTone(587.33, 0.1, 'sine', 0.08, 0);
    playTone(880, 0.16, 'sine', 0.08, 0.08);
  },

  playIncorrect(enabled = true) {
    if (!enabled) return;
    playTone(240, 0.14, 'sawtooth', 0.05, 0);
    playTone(190, 0.18, 'sawtooth', 0.05, 0.1);
  },

  playCelebration(enabled = true) {
    if (!enabled) return;
    playTone(523.25, 0.11, 'triangle', 0.08, 0);
    playTone(659.25, 0.11, 'triangle', 0.08, 0.1);
    playTone(783.99, 0.14, 'triangle', 0.09, 0.2);
    playTone(1046.5, 0.24, 'triangle', 0.09, 0.32);
  },
};
