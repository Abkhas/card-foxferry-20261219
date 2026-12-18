// Synthesized sound: card snap, hook whoosh, chain chime, river wash.
// No audio files; everything is oscillators + filtered noise.
let ac = null;
function ctx() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  const a = ctx(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  snap: () => tone(880, 0.07, 'triangle', 0.10, -420),
  hook: () => { tone(320, 0.28, 'sine', 0.14, 620); setTimeout(() => tone(1180, 0.1, 'triangle', 0.1), 150); },
  chain: (links) => { for (let i = 0; i <= links; i++) setTimeout(() => tone(523 * Math.pow(1.26, i), 0.22, 'triangle', 0.11), i * 85); },
  brace: () => tone(196, 0.3, 'sine', 0.14, 60),
  hit: () => tone(130, 0.32, 'sawtooth', 0.10, -60),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.12), i * 130)),
  lose: () => [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.45, 'sine', 0.12), i * 180)),
};
