// Web Audio ses motoru: harici dosya yok, tüm efektler anlık üretilir.
import { settings } from './store.js';
let ac = null, master = null, noiseBuf = null;
const LEVEL = [0, 0.32, 0.95];

export function unlock() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC({ latencyHint: 'interactive' });
    const comp = ac.createDynamicsCompressor();
    master = ac.createGain();
    master.gain.value = LEVEL[settings.get('volume')];
    master.connect(comp); comp.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
export function setVolume(v) {
  settings.set('volume', v);
  if (master) master.gain.setTargetAtTime(LEVEL[v], ac.currentTime, 0.01);
}
function tone(f, dur, { type = 'sine', vol = 0.5, at = 0, to = null } = {}) {
  if (!ac || ac.state !== 'running' || !settings.get('volume')) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, { vol = 0.6, freq = 1200, to = 80, at = 0 } = {}) {
  if (!ac || ac.state !== 'running' || !settings.get('volume')) return;
  const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; f.type = 'lowpass';
  f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
}
export const sfx = {
  tap() { tone(520, 0.07, { type: 'triangle', vol: 0.35, to: 780 }); },
  beep(f = 880) { tone(f, 0.12, { type: 'square', vol: 0.18 }); },
  tick(hi = false) { tone(hi ? 1900 : 1250, 0.035, { type: 'square', vol: 0.22 }); noise(0.02, { vol: 0.15, freq: 6000, to: 2000 }); },
  count(n) { tone(n > 0 ? 440 : 880, n > 0 ? 0.16 : 0.5, { type: 'square', vol: 0.25 }); },
  start() { tone(330, 0.09, { type: 'triangle' }); tone(660, 0.14, { type: 'triangle', at: 0.07 }); },
  good() { tone(660, 0.1, { type: 'triangle' }); tone(990, 0.18, { type: 'triangle', at: 0.08 }); },
  hit(n = 0) { tone(520 * Math.pow(1.0595, Math.min(n, 24)), 0.14, { type: 'triangle', vol: 0.5 }); },
  bad() { tone(220, 0.35, { type: 'sawtooth', vol: 0.3, to: 90 }); },
  pop() { tone(300, 0.09, { type: 'sine', vol: 0.5, to: 900 }); },
  heart() { tone(70, 0.14, { vol: 0.8, to: 45 }); tone(60, 0.16, { vol: 0.6, to: 40, at: 0.15 }); },
  fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i === 3 ? 0.6 : 0.14, { type: 'square', vol: 0.2, at: i * 0.11 })); [262, 392].forEach((f) => tone(f, 0.7, { type: 'triangle', vol: 0.3, at: 0.33 })); },
  boom() { noise(1.5, { vol: 1, freq: 2600, to: 40 }); tone(130, 0.9, { vol: 0.9, to: 28 }); tone(60, 1.2, { type: 'triangle', vol: 0.7, to: 24 }); },
};
