// Synthesises an original, license-free soft piano + pad piece (no samples) as a 44.1 kHz stereo WAV.
// Usage: node music.mjs out.wav seconds
import { writeFileSync } from "node:fs";

const [out, secondsArg] = process.argv.slice(2);
const SR = 44100;
const seconds = Number(secondsArg ?? 90);
const N = Math.round(SR * seconds);
const L = new Float32Array(N), R = new Float32Array(N);
const midi = (n) => 440 * 2 ** ((n - 69) / 12);

// 60 bpm, one chord per 4 s bar. Cmaj7 – Am7 – Fmaj7 – G6sus2, voiced low-to-high.
const CHORDS = [
  { root: 36, pad: [48, 55, 59, 64], arp: [60, 64, 67, 71, 72, 71, 67, 64] },
  { root: 33, pad: [45, 52, 55, 60], arp: [57, 60, 64, 67, 69, 67, 64, 60] },
  { root: 29, pad: [41, 48, 52, 57], arp: [53, 57, 60, 64, 65, 64, 60, 57] },
  { root: 31, pad: [43, 50, 55, 57], arp: [55, 57, 62, 67, 69, 67, 62, 57] },
];
// A sparse melody on top, one note every other bar on beat 1 and 3 (null = rest).
const MELODY = [[76, 74], [72, null], [69, 72], [74, null], [76, 79], [77, 76], [72, 74], [71, null]];

function piano(t0, note, vel, pan = 0) {
  const f = midi(note), start = Math.round(t0 * SR), len = Math.round(SR * 4.5);
  for (let i = 0; i < len && start + i < N; i++) {
    const t = i / SR;
    const attack = Math.min(1, t / 0.006);
    let s = 0;
    // Partials decay faster the higher they are; slight inharmonicity like a real string.
    for (const [k, a, d] of [[1, 1, 2.4], [2, 0.42, 1.4], [3, 0.18, 0.9], [4, 0.08, 0.6], [5, 0.04, 0.4]]) {
      s += a * Math.sin(2 * Math.PI * f * k * (1 + 0.0004 * k * k) * t) * Math.exp(-t / d);
    }
    s *= attack * vel;
    L[start + i] += s * (1 - pan) * 0.5;
    R[start + i] += s * (1 + pan) * 0.5;
  }
}

function pad(t0, notes, dur) {
  const start = Math.round(t0 * SR), len = Math.round(SR * (dur + 2));
  for (let i = 0; i < len && start + i < N; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 1.6) * Math.min(1, Math.max(0, (dur + 2 - t) / 2));
    let l = 0, r = 0;
    for (const n of notes) {
      const f = midi(n);
      l += Math.sin(2 * Math.PI * f * 0.998 * t) + 0.3 * Math.sin(2 * Math.PI * f * 2 * t);
      r += Math.sin(2 * Math.PI * f * 1.002 * t) + 0.3 * Math.sin(2 * Math.PI * f * 2 * t);
    }
    L[start + i] += l * env * 0.022;
    R[start + i] += r * env * 0.022;
  }
}

const BAR = 4;
for (let bar = 0; bar * BAR < seconds; bar++) {
  const c = CHORDS[bar % 4], t = bar * BAR;
  pad(t, c.pad, BAR);
  piano(t, c.root, 0.55, 0);
  piano(t, c.root + 12, 0.25, 0);
  // Gentle eighth-note arpeggio (two per beat), panned slightly side to side.
  c.arp.forEach((n, i) => piano(t + i * 0.5, n, 0.16 + (i === 0 ? 0.06 : 0), i % 2 ? 0.25 : -0.25));
  const [m1, m2] = MELODY[bar % MELODY.length];
  if (bar >= 2) {
    if (m1) piano(t, m1, 0.3, 0.1);
    if (m2) piano(t + 2, m2, 0.26, -0.1);
  }
}

// Room: a few feedback delays per channel, different lengths for width.
function reverb(buf, delays, fb, mix) {
  const wet = new Float32Array(buf.length);
  for (const d of delays) {
    const D = Math.round(d * SR), line = new Float32Array(buf.length);
    for (let i = 0; i < buf.length; i++) line[i] = buf[i] + (i >= D ? line[i - D] * fb : 0);
    for (let i = 0; i < buf.length; i++) wet[i] += (i >= D ? line[i - D] : 0) / delays.length;
  }
  // Soften the tail with a one-pole low-pass.
  let y = 0;
  for (let i = 0; i < buf.length; i++) { y += 0.18 * (wet[i] - y); buf[i] = buf[i] * (1 - mix) + y * mix * 1.6; }
}
reverb(L, [0.0297, 0.0371, 0.0411, 0.0437], 0.72, 0.38);
reverb(R, [0.0311, 0.0353, 0.0429, 0.0451], 0.72, 0.38);

// Fades and peak normalisation to -3 dBFS.
const fadeIn = 2.5 * SR, fadeOut = 4 * SR;
let peak = 0;
for (let i = 0; i < N; i++) {
  const g = Math.min(1, i / fadeIn) * Math.min(1, (N - i) / fadeOut);
  L[i] *= g; R[i] *= g;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = 0.707 / peak;
const data = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * norm)) * 32767), i * 4);
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * norm)) * 32767), i * 4 + 2);
}
const header = Buffer.alloc(44);
header.write("RIFF", 0); header.writeUInt32LE(36 + data.length, 4); header.write("WAVE", 8);
header.write("fmt ", 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(2, 22);
header.writeUInt32LE(SR, 24); header.writeUInt32LE(SR * 4, 28); header.writeUInt16LE(4, 32); header.writeUInt16LE(16, 34);
header.write("data", 36); header.writeUInt32LE(data.length, 40);
writeFileSync(out, Buffer.concat([header, data]));
console.log(`wrote ${out} (${seconds}s)`);
