/**
 * Tiny Web Audio synth — every sound is generated in code, no audio files.
 * Nothing plays until the visitor turns sound on (AudioContext is created on that click).
 */
export type SoundName = 'hover' | 'click' | 'confirm' | 'boot' | 'glitch' | 'scan' | 'error';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType, vol: number, at = 0, toFreq?: number) {
  const c = ensure();
  if (!c || !master) return;
  const t = c.currentTime + at;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (toFreq) osc.frequency.exponentialRampToValueAtTime(toFreq, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur: number, vol: number, freq: number, q = 1, at = 0) {
  const c = ensure();
  if (!c || !master) return;
  const t = c.currentTime + at;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

export function play(name: SoundName) {
  switch (name) {
    case 'hover':
      tone(2600, 0.03, 'sine', 0.025);
      break;
    case 'click':
      tone(900, 0.07, 'square', 0.04, 0, 420);
      break;
    case 'confirm':
      tone(660, 0.09, 'triangle', 0.08);
      tone(990, 0.16, 'triangle', 0.08, 0.08);
      break;
    case 'boot':
      tone(70, 0.7, 'sawtooth', 0.05, 0, 880);
      tone(1320, 0.12, 'sine', 0.05, 0.62);
      noise(0.5, 0.05, 1800, 0.7);
      break;
    case 'glitch':
      noise(0.14, 0.09, 3000, 2);
      tone(120, 0.1, 'square', 0.03);
      break;
    case 'scan':
      tone(300, 0.45, 'sine', 0.04, 0, 1400);
      break;
    case 'error':
      tone(200, 0.12, 'square', 0.05);
      tone(150, 0.18, 'square', 0.05, 0.1);
      break;
  }
}

export function unlock() {
  ensure();
}
