// Twin Conservatory — tiny WebAudio synth. No audio files, ever.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type, gainPeak) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  get muted() { return muted; },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  unlock() { ensure(); },
  find() {
    tone(880, 0, 0.16, 'sine', 0.16);
    tone(1318, 0.09, 0.22, 'sine', 0.14);
  },
  wrong() {
    tone(196, 0, 0.22, 'triangle', 0.14);
    tone(147, 0.08, 0.26, 'triangle', 0.12);
  },
  hint() {
    tone(1175, 0, 0.14, 'sine', 0.1);
    tone(1568, 0.11, 0.18, 'sine', 0.09);
  },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, 'sine', 0.15));
  },
  lose() {
    [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.36, 'triangle', 0.13));
  },
};
