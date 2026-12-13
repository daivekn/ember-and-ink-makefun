// Tiny synthesized sound: no audio files, just WebAudio oscillators
// shaped into card swishes, hits, blocks and room chimes. Starts on
// first user gesture; M or the speaker button mutes.

let ctx = null;
let muted = false;

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  card() { tone(520, 0.12, 'triangle', 0.05, 880); },
  hit() { tone(180, 0.16, 'sawtooth', 0.07, 70); tone(90, 0.2, 'square', 0.04, 50); },
  block() { tone(320, 0.14, 'triangle', 0.06, 240); },
  burn() { tone(700, 0.25, 'sawtooth', 0.03, 1400); },
  hurt() { tone(240, 0.22, 'sawtooth', 0.07, 110); },
  gold() { tone(1180, 0.1, 'sine', 0.05); tone(1560, 0.16, 'sine', 0.05, null, 0.07); },
  heal() { tone(523, 0.2, 'sine', 0.05); tone(784, 0.28, 'sine', 0.05, null, 0.1); },
  turn() { tone(392, 0.14, 'triangle', 0.05); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.06, null, i * 0.11)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, 'triangle', 0.06, null, i * 0.14)); },
  select() { tone(660, 0.07, 'sine', 0.035); },
};
