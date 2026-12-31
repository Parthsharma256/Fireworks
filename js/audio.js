import { state } from './config.js';

let audctx = null;

function ensureaudio() {
  if (!audctx) {
    const ac = window.AudioContext || window.webkitAudioContext;
    if (ac) audctx = new ac();
  }
  if (audctx && audctx.state === 'suspended') audctx.resume();
}

export function playboom(size) {
  if (!state.sfxon) return;
  try {
    ensureaudio();
    if (!audctx) return;
    const now = audctx.currentTime;
    const dur = size > 1 ? 0.45 : 0.28;
    const len = Math.floor(audctx.sampleRate * dur);
    const buf = audctx.createBuffer(1, len, audctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
    }
    const src = audctx.createBufferSource();
    src.buffer = buf;
    const flt = audctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(size > 1 ? 620 : 980, now);
    flt.frequency.exponentialRampToValueAtTime(90, now + dur);
    const g = audctx.createGain();
    g.gain.setValueAtTime(size > 1 ? 0.22 : 0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(audctx.destination);
    src.start();
  } catch (e) {}
}

export function playwhistle() {
  if (!state.sfxon) return;
  try {
    ensureaudio();
    if (!audctx) return;
    const now = audctx.currentTime;
    const osc = audctx.createOscillator();
    const g = audctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420 + Math.random() * 140, now);
    osc.frequency.exponentialRampToValueAtTime(1480 + Math.random() * 300, now + 0.34);
    g.gain.setValueAtTime(0.045, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(g);
    g.connect(audctx.destination);
    osc.start();
    osc.stop(now + 0.36);
  } catch (e) {}
}

export function playhiss(dur, vol) {
  if (!state.sfxon) return;
  try {
    ensureaudio();
    if (!audctx) return;
    const len = Math.floor(audctx.sampleRate * dur);
    const buf = audctx.createBuffer(1, len, audctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = audctx.createBufferSource();
    src.buffer = buf;
    const flt = audctx.createBiquadFilter();
    flt.type = 'highpass';
    flt.frequency.value = 2600;
    const g = audctx.createGain();
    g.gain.value = vol || 0.04;
    src.connect(flt);
    flt.connect(g);
    g.connect(audctx.destination);
    src.start();
  } catch (e) {}
}
