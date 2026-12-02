// Pure WebAudio procedural synthesizer (zero external audio files):
// water pour, cistern refill, planting thud, ascending harvest marimba, coin clink, twilight bell, and seasonal 8-bar ambient motif.

const SEASON_SCALES = {
  dewtide: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33],   // D major pentatonic
  highSun: [392.0, 440.0, 493.88, 554.37, 587.33, 739.99],    // G lydian bright
  amberGust: [220.0, 261.63, 293.66, 329.63, 369.99, 440.0],  // A dorian warm
  frostveil: [261.63, 293.66, 311.13, 392.0, 466.16, 523.25], // C minor9 crystalline
};

const MOTIF_PATTERN = [0, 2, 4, -1, 3, 5, 2, -1, 1, 3, 4, -1, 2, 0, -1, -1];

export function createGardenAudio() {
  let ctx = null;
  let noiseBuffer = null;
  let muted = false;
  let activeSeason = 'dewtide';
  let motifStep = 0;
  let musicTimer = null;

  const ensureContext = () => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
      const len = Math.floor(ctx.sampleRate * 0.45);
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const playTone = (freq, type, startTime, duration, peakGain, slideTo = null) => {
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  };

  const playFilteredNoise = (startTime, duration, centerFreq, q, peakGain) => {
    if (!ctx || !noiseBuffer || muted) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centerFreq, startTime);
    filter.Q.setValueAtTime(q, startTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(startTime);
    src.stop(startTime + duration + 0.02);
  };

  const play = (event, streak = 0) => {
    if (muted) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;

    if (event === 'water') {
      playFilteredNoise(now, 0.28, 1250, 1.8, 0.09);
      playTone(540, 'sine', now + 0.03, 0.11, 0.055, 760);
      playTone(690, 'sine', now + 0.11, 0.12, 0.045, 920);
    } else if (event === 'refill') {
      playFilteredNoise(now, 0.34, 900, 2.2, 0.08);
      playTone(260, 'sine', now, 0.28, 0.07, 540);
      playTone(520, 'triangle', now + 0.14, 0.18, 0.05, 780);
    } else if (event === 'plant') {
      playTone(135, 'triangle', now, 0.14, 0.12, 54);
      playFilteredNoise(now, 0.11, 520, 1.2, 0.075);
    } else if (event === 'harvest') {
      const scale = SEASON_SCALES[activeSeason] || SEASON_SCALES.dewtide;
      const baseIdx = Math.min(scale.length - 2, streak % scale.length);
      playTone(scale[baseIdx], 'triangle', now, 0.22, 0.09);
      playTone(scale[Math.min(scale.length - 1, baseIdx + 1)] * 1.25, 'triangle', now + 0.065, 0.26, 0.08);
    } else if (event === 'coin') {
      playTone(1318.5, 'sine', now, 0.14, 0.065);
      playTone(1760.0, 'triangle', now + 0.07, 0.22, 0.07);
    } else if (event === 'endDay') {
      playTone(392.0, 'sine', now, 0.85, 0.08);
      playTone(587.33, 'triangle', now + 0.05, 0.9, 0.05);
      playTone(784.0, 'sine', now + 0.12, 0.75, 0.035);
    }
  };

  const startMusic = () => {
    if (musicTimer !== null || typeof window === 'undefined') return;
    musicTimer = window.setInterval(() => {
      if (muted || !ctx || ctx.state !== 'running') return;
      const noteIdx = MOTIF_PATTERN[motifStep % MOTIF_PATTERN.length];
      motifStep += 1;
      if (noteIdx < 0) return;
      const scale = SEASON_SCALES[activeSeason] || SEASON_SCALES.dewtide;
      const freq = scale[noteIdx % scale.length];
      playTone(freq, 'triangle', ctx.currentTime, 0.62, 0.022);
    }, 780);
  };

  return {
    unlock() {
      ensureContext();
      startMusic();
    },
    setMuted(flag) {
      muted = Boolean(flag);
    },
    setSeason(seasonId) {
      if (SEASON_SCALES[seasonId]) activeSeason = seasonId;
    },
    play,
    stopMusic() {
      if (musicTimer !== null && typeof window !== 'undefined') {
        window.clearInterval(musicTimer);
        musicTimer = null;
      }
    },
  };
}
