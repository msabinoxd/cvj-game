/* ═══════════════════════════════════════════════
   CVJ GAME — AUDIO.JS
   Procedural Web Audio API — sem arquivos externos
═══════════════════════════════════════════════ */
const Audio = (() => {
  let ctx = null;
  let masterGain = null;
  let musicNodes = [];
  let sfxEnabled = true;
  let musicEnabled = true;

  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.5;
    masterGain.connect(ctx.destination);
  }

  function resume() {
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  // ── Helpers ────────────────────────────────────
  function makeOsc(type, freq, when, duration, gainVal = 0.3, dest = masterGain) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    gain.gain.setValueAtTime(gainVal, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(when);
    osc.stop(when + duration);
  }

  function makeNoise(when, duration, gainVal = 0.05, freq = 200, q = 1) {
    const bufLen = ctx.sampleRate * duration;
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    src.buffer = buf;
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    gain.gain.setValueAtTime(gainVal, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    src.start(when);
    src.stop(when + duration);
  }

  // ── SFX ────────────────────────────────────────
  const SFX = {
    jump() {
      if (!sfxEnabled || !ctx) return;
      const t = ctx.currentTime;
      makeOsc('sine', 180, t, 0.08, 0.2);
      makeOsc('sine', 320, t + 0.05, 0.12, 0.18);
      makeOsc('sine', 480, t + 0.1, 0.08, 0.12);
    },
    land() {
      if (!sfxEnabled || !ctx) return;
      const t = ctx.currentTime;
      makeNoise(t, 0.1, 0.1, 120, 2);
      makeOsc('sine', 80, t, 0.08, 0.3);
    },
    attack() {
      if (!sfxEnabled || !ctx) return;
      const t = ctx.currentTime;
      makeNoise(t, 0.06, 0.15, 800, 3);
      makeOsc('sawtooth', 220, t, 0.06, 0.15);
      makeOsc('sawtooth', 110, t + 0.03, 0.04, 0.1);
    },
    hit() {
      if (!sfxEnabled || !ctx) return;
      const t = ctx.currentTime;
      makeNoise(t, 0.12, 0.2, 300, 1.5);
      makeOsc('square', 80, t, 0.1, 0.2);
    },
    coin() { // Insight Orb chime
      if (!sfxEnabled || !ctx) return;
      const t = ctx.currentTime;
      makeOsc('sine', 1046, t, 0.2, 0.1);
      makeOsc('sine', 1568, t, 0.3, 0.05); // Harmonic overtone
      makeNoise(t, 0.1, 0.02, 2000, 5); // Add a tiny sparkle
    },
    door() { // Harmonic crescendo
      if (!sfxEnabled || !ctx) return;
      const t = ctx.currentTime;
      makeOsc('sine', 440, t, 0.8, 0.2);
      makeOsc('sine', 554, t + 0.2, 0.6, 0.2);
      makeOsc('sine', 659, t + 0.4, 0.4, 0.25);
      makeOsc('sine', 880, t + 0.6, 0.8, 0.3);
      makeNoise(t, 0.8, 0.05, 1200, 3); // Whoosh effect
    },
    damage() {
      if (!sfxEnabled || !ctx) return;
      const t = ctx.currentTime;
      makeOsc('square', 150, t, 0.15, 0.3);
      makeNoise(t, 0.15, 0.2, 400, 2);
    },
    enemyDie() {
      if (!sfxEnabled || !ctx) return;
      const t = ctx.currentTime;
      makeOsc('sawtooth', 300, t, 0.05, 0.2);
      makeOsc('sawtooth', 150, t + 0.05, 0.08, 0.2);
      makeOsc('sawtooth', 75, t + 0.1, 0.06, 0.2);
      makeNoise(t, 0.2, 0.12, 500, 2);
    },
    levelUp() {
      if (!sfxEnabled || !ctx) return;
      const t = ctx.currentTime;
      const melody = [523, 659, 784, 1047];
      melody.forEach((f, i) => makeOsc('sine', f, t + i * 0.12, 0.25, 0.3));
      makeOsc('sine', 1568, t + 0.6, 0.4, 0.35);
    },
    uiClick() {
      if (!sfxEnabled || !ctx) return;
      const t = ctx.currentTime;
      makeOsc('sine', 660, t, 0.06, 0.15);
    },
    powerup() {
      if (!sfxEnabled || !ctx) return;
      const t = ctx.currentTime;
      for (let i = 0; i < 6; i++) {
        makeOsc('sine', 300 + i * 100, t + i * 0.06, 0.1, 0.2);
      }
    }
  };

  // ── Cyberpunk Procedural Music ─────────────────
  // Each "level theme" is a different arpeggio pattern + bass
  const THEMES = [
    { name: 'aware', bpm: 124, scale: [60, 63, 67, 70, 72], bassNotes: [36, 36, 48, 36] }, // Minimal Tech House
    { name: 'engage', bpm: 120, scale: [62, 65, 69, 74, 77], bassNotes: [38, 41, 45, 50] },
    { name: 'subscribe', bpm: 115, scale: [59, 63, 66, 70, 75], bassNotes: [35, 40, 47, 52] },
    { name: 'convert', bpm: 130, scale: [64, 68, 71, 76, 80], bassNotes: [40, 43, 47, 52] },
    { name: 'excite', bpm: 125, scale: [67, 71, 74, 79, 83], bassNotes: [43, 46, 50, 55] },
    { name: 'ascend', bpm: 135, scale: [69, 72, 76, 81, 84], bassNotes: [45, 48, 52, 57] },
    { name: 'advocate', bpm: 128, scale: [65, 68, 73, 77, 82], bassNotes: [41, 44, 48, 53] },
    { name: 'promote', bpm: 140, scale: [71, 74, 78, 83, 86], bassNotes: [47, 50, 54, 59] },
  ];

  let musicInterval = null;
  let currentThemeIdx = 0;
  let beat = 0;
  let lastMusicTime = 0;

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function stopMusic() {
    if (musicInterval) { clearInterval(musicInterval); musicInterval = null; }
    musicNodes.forEach(n => { try { n.stop(); } catch (e) { } });
    musicNodes = [];
  }

  function playMusic(themeIdx) {
    if (!ctx || !musicEnabled) return;
    stopMusic();
    currentThemeIdx = themeIdx;
    const theme = THEMES[Math.min(themeIdx, THEMES.length - 1)];
    const bps = theme.bpm / 60;
    const step = 1 / bps / 2; // 8th notes
    beat = 0;

    // Kick drum loop
    const kickInterval = setInterval(() => {
      if (!musicEnabled) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(40, t + 0.1);
      g.gain.setValueAtTime(0.5, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.connect(g); g.connect(masterGain);
      osc.start(t); osc.stop(t + 0.2);
      musicNodes.push(osc);
    }, (60000 / theme.bpm));

    musicNodes.push({ stop: () => clearInterval(kickInterval) });

    // Hihat
    const hihatInterval = setInterval(() => {
      if (!musicEnabled) return;
      makeNoise(ctx.currentTime, 0.05, 0.03, 8000, 15);
    }, 60000 / theme.bpm / 2);
    musicNodes.push({ stop: () => clearInterval(hihatInterval) });

    // Bass
    let bassIdx = 0;
    const bassInterval = setInterval(() => {
      if (!musicEnabled) return;
      const t = ctx.currentTime;
      const freq = midiToFreq(theme.bassNotes[bassIdx % theme.bassNotes.length]);
      makeOsc('sawtooth', freq, t, step * 1.8, 0.12);
      makeOsc('square', freq / 2, t, step * 1.8, 0.06);
      bassIdx++;
    }, step * 1000 * 2);
    musicNodes.push({ stop: () => clearInterval(bassInterval) });

    // Arpeggio / lead synth
    let arpIdx = 0;
    const arpInterval = setInterval(() => {
      if (!musicEnabled) return;
      const t = ctx.currentTime;
      const midi = theme.scale[arpIdx % theme.scale.length] + (arpIdx % 3 === 0 ? 12 : 0);
      const freq = midiToFreq(midi);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2000 + Math.random() * 1000, t);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + step * 0.9);
      osc.connect(filter); filter.connect(g); g.connect(masterGain);
      osc.start(t); osc.stop(t + step);
      musicNodes.push(osc);
      arpIdx++;
    }, step * 1000);
    musicNodes.push({ stop: () => clearInterval(arpInterval) });
  }

  // Fade music volume
  function setVolume(vol) {
    if (!ctx) return;
    masterGain.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.5);
  }

  function toggleMusic(v) {
    musicEnabled = v;
    if (!v) stopMusic();
  }
  function toggleSFX(v) { sfxEnabled = v; }

  return { init, resume, SFX, playMusic, stopMusic, setVolume, toggleMusic, toggleSFX };
})();
