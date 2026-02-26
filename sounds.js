// Web Audio API sound effects — no external files needed
let audioCtx = null;
let soundEnabled = true;

function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

// Helper: play a sine/square/sawtooth tone
function playTone(freq, type, startTime, duration, gainPeak, ctx) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

// Helper: one-shot noise burst
function playNoise(startTime, duration, gainPeak, ctx) {
  const bufSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainPeak, startTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  // Low-pass filter to shape noise as a thump
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(300, startTime);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(startTime);
  source.stop(startTime + duration);
}

// Rising C major arpeggio — "Own it" positive feedback
function playOwn() {
  if (!soundEnabled) return;
  const ctx = getCtx();
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
  notes.forEach((freq, i) => playTone(freq, 'sine', now + i * 0.08, 0.22, 0.18, ctx));
}

// Noise burst + low thump — percussive "whack"
function playKill() {
  if (!soundEnabled) return;
  const ctx = getCtx();
  const now = ctx.currentTime;
  playNoise(now, 0.12, 0.35, ctx);
  playTone(80, 'sine', now, 0.18, 0.45, ctx);
}

// Descending sawtooth buzz — wrong answer
function playWrong() {
  if (!soundEnabled) return;
  const ctx = getCtx();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(320, now);
  osc.frequency.linearRampToValueAtTime(140, now + 0.3);
  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.3);
}

// Short upbeat rising triplet — game start
function playStart() {
  if (!soundEnabled) return;
  const ctx = getCtx();
  const now = ctx.currentTime;
  const notes = [392, 523.25, 659.25]; // G4, C5, E5
  notes.forEach((freq, i) => playTone(freq, 'square', now + i * 0.1, 0.15, 0.12, ctx));
}

// Ascending fanfare (positive) or descending dirge (negative) — game end
function playEnd(positive) {
  if (!soundEnabled) return;
  const ctx = getCtx();
  const now = ctx.currentTime;
  if (positive) {
    // Ascending fanfare: C5 E5 G5 C6
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) =>
      playTone(freq, 'sine', now + i * 0.1, 0.28, 0.2, ctx));
  } else {
    // Descending: C5 B4 Ab4 F4
    [523.25, 493.88, 415.3, 349.23].forEach((freq, i) =>
      playTone(freq, 'sawtooth', now + i * 0.12, 0.25, 0.15, ctx));
  }
}

// ── Mute button ──────────────────────────────────────────────────────────────
(function injectMuteButton() {
  const btn = document.createElement('button');
  btn.id = 'mute-btn';
  btn.title = 'Toggle sound';
  btn.setAttribute('aria-label', 'Toggle sound');

  const svgOn = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
  </svg>`;

  const svgOff = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
    <line x1="23" y1="9" x2="17" y2="15"/>
    <line x1="17" y1="9" x2="23" y2="15"/>
  </svg>`;

  function render() {
    btn.innerHTML = soundEnabled ? svgOn : svgOff;
    btn.classList.toggle('muted', !soundEnabled);
  }

  btn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    render();
  });

  render();
  document.body.appendChild(btn);
})();
