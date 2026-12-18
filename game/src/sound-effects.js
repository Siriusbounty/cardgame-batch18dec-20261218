// Tiny WebAudio kitchen noises — no audio files, everything synthesised.
// The context is created on the first user gesture, as browsers require.

let audioContext = null;

function ensureContext() {
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (Ctor) audioContext = new Ctor();
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function blip(frequency, seconds, type = 'sine', volume = 0.12, slideTo = null) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}

export const kitchenSounds = {
  pickCard() { blip(660, 0.08, 'triangle', 0.08, 880); },
  brewPotion() { blip(320, 0.35, 'sine', 0.14, 920); setTimeout(() => blip(1180, 0.18, 'triangle', 0.1), 140); },
  goblinHits() { blip(160, 0.25, 'sawtooth', 0.12, 70); },
  healUp() { blip(520, 0.2, 'sine', 0.1, 780); },
  winFanfare() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.3, 'triangle', 0.13), i * 130)); },
  loseTrombone() { [392, 370, 349, 311].forEach((f, i) => setTimeout(() => blip(f, 0.32, 'sawtooth', 0.07), i * 170)); },
};
