// synth.js (brief 080, lane D): the fight page's sounds made in code, sfxr-like (oscillators, noise, envelopes), no samples.
// Style (owner): arcade / toy-like / cartoon, short, punchy, clean, no reverb tail.
// Writes 16-bit mono 44.1 kHz WAVs to snd/v2/raw-synth/<name>.wav.  Run: node synth.js   (deterministic: seeded noise)
const fs = require('fs'), path = require('path');
const SR = 44100, OUT = path.join(__dirname, 'v2', 'raw-synth');
fs.mkdirSync(OUT, { recursive: true });

/* ---------- tiny DSP kit ---------- */
let seed = 1; function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
function buf(sec) { return new Float32Array(Math.ceil(sec * SR)); }
function mix(dst, src, at, g) { const o = Math.round((at || 0) * SR); g = g === undefined ? 1 : g; for (let i = 0; i < src.length && o + i < dst.length; i++) dst[o + i] += src[i] * g; return dst; }
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// frequency curve: exponential glide a -> b over sec, then hold
const glide = (a, b, sec) => t => t >= sec ? b : a * Math.pow(b / a, t / sec);
// envelopes
const expDec = (atk, dec) => t => t < atk ? t / atk : Math.exp(-(t - atk) / dec);
const bell = (dur, p) => t => t < 0 || t > dur ? 0 : Math.pow(Math.sin(Math.PI * t / dur), p || 1);
const adsr = (a, d, s, len, r) => t => t < a ? t / a : t < a + d ? lerp(1, s, (t - a) / d) : t < len ? s : Math.max(0, s * (1 - (t - len) / r));
// oscillators: f(t) Hz, env(t), wave shape
function osc(sec, f, env, shape, o) {
  o = o || {}; const b = buf(sec); let ph = o.ph || 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR; let fr = typeof f === 'function' ? f(t) : f; if (o.vib) fr *= 1 + o.vib[1] * Math.sin(2 * Math.PI * o.vib[0] * t);
    ph += fr / SR; ph -= Math.floor(ph); let v;
    if (shape === 'sin') v = Math.sin(2 * Math.PI * ph);
    else if (shape === 'tri') v = 1 - 4 * Math.abs(ph - 0.5);
    else if (shape === 'saw') v = 2 * ph - 1;
    else if (shape === 'sq') v = ph < (o.duty || 0.5) ? 1 : -1;
    else v = Math.sin(2 * Math.PI * ph);
    b[i] = v * env(t);
  }
  return b;
}
function noise(sec, env) { const b = buf(sec); for (let i = 0; i < b.length; i++) b[i] = (rnd() * 2 - 1) * env(i / SR); return b; }
// biquad (RBJ), time-varying centre f(t)
function biq(b, type, f, q) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0; const out = new Float32Array(b.length);
  for (let i = 0; i < b.length; i++) {
    const fr = clamp(typeof f === 'function' ? f(i / SR) : f, 20, SR * 0.45), w = 2 * Math.PI * fr / SR, cs = Math.cos(w), al = Math.sin(w) / (2 * (q || 0.707));
    let b0, b1, b2; const a0 = 1 + al, a1 = -2 * cs, a2 = 1 - al;
    if (type === 'lp') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; } else if (type === 'hp') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; } else { b0 = al; b1 = 0; b2 = -al; }
    const y = (b0 * b[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = b[i]; y2 = y1; y1 = y; out[i] = y;
  }
  return out;
}
function drive(b, k) { const n = Math.tanh(k); for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] * k) / n; return b; }
function gain(b, g) { for (let i = 0; i < b.length; i++) b[i] *= g; return b; }
function fadeOut(b, sec) { const n = Math.round(sec * SR); for (let i = 0; i < n && i < b.length; i++) b[b.length - 1 - i] *= i / n; return b; }
function note(n) { return 440 * Math.pow(2, (n - 69) / 12); }   // midi -> Hz

/* ---------- building blocks (the style) ---------- */
// THWACK: a pitched body that drops fast + a short bright click; the cartoon hit
function thwack(f0, len, o) {
  o = o || {}; const b = buf(len);
  mix(b, osc(len, glide(f0 * 2.6, f0, 0.035), expDec(0.002, o.dec || 0.07), 'sin'), 0, 1);
  mix(b, osc(len, glide(f0 * 5.2, f0 * 2, 0.03), expDec(0.001, (o.dec || 0.07) * 0.45), 'tri'), 0, 0.35);
  mix(b, biq(noise(0.03, expDec(0.0005, 0.006)), 'bp', o.click || 2800, 1.2), 0, 1.6);
  if (o.sub) mix(b, osc(len, glide(f0 * 0.9, f0 * 0.5, 0.06), expDec(0.003, o.sub), 'sq', { duty: 0.5 }), 0, 0.18);
  return drive(b, o.drive || 1.6);
}
// BONK: a wood-block / toy knock (two inharmonic partials)
function bonk(f0, len) {
  const b = buf(len);
  mix(b, osc(len, glide(f0 * 1.25, f0, 0.02), expDec(0.001, 0.06), 'sin'), 0, 1);
  mix(b, osc(len, f0 * 2.76, expDec(0.001, 0.025), 'sin'), 0, 0.5);
  mix(b, osc(len, glide(160, 70, 0.05), expDec(0.002, 0.05), 'sin'), 0, 0.7);
  mix(b, biq(noise(0.02, expDec(0.0005, 0.004)), 'bp', 1800, 1), 0, 0.8);
  return drive(b, 1.4);
}
// POP: a mouth-pop / cork (short upward-then-down sine + click)
function pop(f0, len) {
  const b = buf(len);
  mix(b, osc(len, t => t < 0.012 ? lerp(f0 * 0.5, f0 * 1.6, t / 0.012) : f0 * 1.6 * Math.pow(0.35, (t - 0.012) / 0.05), expDec(0.001, 0.04), 'sin'), 0, 1);
  mix(b, biq(noise(0.02, expDec(0.0005, 0.005)), 'bp', 2200, 1.4), 0, 0.9);
  return drive(b, 1.3);
}
// WHOOSH: band-passed noise with a centre sweep and a bell envelope
function whoosh(len, fa, fb, fc, q, p) { const b = noise(len, bell(len, p || 1.4)); return biq(b, 'bp', t => t < len / 2 ? fa * Math.pow(fb / fa, t / (len / 2)) : fb * Math.pow(fc / fb, (t - len / 2) / (len / 2)), q || 1.6); }
// POOF: a puff of filtered noise that closes down
function poof(len, f1, f2) { return biq(noise(len, expDec(0.012, len / 4)), 'lp', glide(f1 || 3500, f2 || 350, len * 0.7), 0.9); }
// DING: a bright bell-ish tone (sine + soft square), no tail
function ding(f, len, dec) { const b = buf(len); mix(b, osc(len, f, expDec(0.002, dec || 0.15), 'sin'), 0, 0.8); mix(b, biq(osc(len, f, expDec(0.002, (dec || 0.15) * 0.6), 'sq'), 'lp', 4000, 0.7), 0, 0.25); mix(b, osc(len, f * 3, expDec(0.001, (dec || 0.15) * 0.3), 'sin'), 0, 0.15); return fadeOut(b, 0.02); }
// METAL TINK: inharmonic partials, very short (toy sword, chain link)
function tink(f, len, dec) { const b = buf(len); [1, 1.58, 2.43, 3.6].forEach((k, i) => mix(b, osc(len, f * k, expDec(0.0005, (dec || 0.06) / (1 + i * 0.6)), 'sin'), 0, 0.6 / (1 + i * 0.5))); mix(b, biq(noise(0.01, expDec(0.0003, 0.002)), 'hp', 3000, 0.7), 0, 0.6); return b; }
// SWEEP: a rising synth sweep (saw through an opening low-pass)
function sweep(len, fa, fb, o) { o = o || {}; const b = osc(len, glide(fa, fb, len), adsr(0.02, 0.02, 1, len - 0.06, 0.04), 'saw', { vib: o.vib }); const b2 = osc(len, glide(fa * 1.007, fb * 1.007, len), adsr(0.02, 0.02, 1, len - 0.06, 0.04), 'saw'); mix(b, b2, 0, 0.8); const lp = biq(b, 'lp', glide(o.c0 || 400, o.c1 || 6000, len), 1.8); return gain(lp, 0.6); }
// BWOMP: a big comic low drop with a wobble
function bwomp(f0, len, o) {
  o = o || {}; const b = buf(len);
  mix(b, osc(len, glide(f0 * 2.2, f0, 0.12), expDec(0.004, o.dec || 0.28), 'sin', { vib: [o.wob || 9, 0.06] }), 0, 1);
  mix(b, biq(osc(len, glide(f0 * 2.2, f0, 0.12), expDec(0.004, (o.dec || 0.28) * 0.7), 'sq', { vib: [o.wob || 9, 0.06] }), 'lp', glide(1800, 300, 0.3), 1), 0, 0.35);
  mix(b, biq(noise(0.12, expDec(0.001, 0.03)), 'lp', 1400, 0.8), 0, 0.9);
  return fadeOut(drive(b, o.drive || 2), 0.05);
}
function notes(seq, shape, o) {   // seq: [[midi, at s, len s, gain]]
  o = o || {}; const end = Math.max(...seq.map(s => s[1] + s[2])) + 0.02, b = buf(end);
  seq.forEach(s => { const f = note(s[0]); const n = osc(s[2], f, adsr(0.004, 0.05, o.sus || 0.6, s[2] - 0.03, 0.03), shape, { duty: o.duty || 0.5, vib: o.vib }); mix(b, biq(n, 'lp', o.lp || 5000, 0.7), s[1], (s[3] || 1) * 0.5); mix(b, osc(s[2], f * 2, adsr(0.003, 0.04, 0.2, s[2] - 0.03, 0.03), 'sin'), s[1], (s[3] || 1) * 0.12); });
  return b;
}

/* ---------- the sounds (name -> Float32Array) ---------- */
const S = {};
// cutlass hit x3: thwack with a pitched body (three pitches)
[[190, 2600], [225, 3200], [165, 2300]].forEach((p, i) => { seed = 11 + i; S['cutlass_' + (i + 1)] = thwack(p[0], 0.2, { click: p[1], dec: 0.06 }); });
// gun pop x2
[[420, 0.24], [360, 0.24]].forEach((p, i) => { seed = 21 + i; const b = pop(p[0], p[1]); mix(b, biq(noise(0.08, expDec(0.001, 0.02)), 'bp', 1100, 0.9), 0, 0.5); S['gun_' + (i + 1)] = b; });
// enemy hit on us x3: bonks
[520, 440, 610].forEach((f, i) => { seed = 31 + i; S['enemyhit_' + (i + 1)] = bonk(f, 0.24); });
// enemy death x3: poof / falling whistle + pop / bloop + poof
seed = 41; { const b = buf(0.45); mix(b, pop(300, 0.1), 0, 0.7); mix(b, poof(0.42), 0.015, 1.1); S.enemydeath_1 = fadeOut(b, 0.05); }
seed = 42; { const b = buf(0.5); mix(b, osc(0.32, glide(1900, 480, 0.32), adsr(0.01, 0.02, 0.8, 0.29, 0.02), 'sin', { vib: [14, 0.015] }), 0, 0.45); mix(b, pop(260, 0.12), 0.31, 1); mix(b, poof(0.17, 3000, 500), 0.32, 0.5); S.enemydeath_2 = fadeOut(b, 0.03); }
seed = 43; { const b = buf(0.45); [76, 71, 64].forEach((n, i) => mix(b, osc(0.07, note(n), expDec(0.002, 0.03), 'sq', { duty: 0.3 }), i * 0.055, 0.22)); mix(b, poof(0.3, 2800, 300), 0.15, 1); S.enemydeath_3 = fadeOut(b, 0.04); }
// crit: a bigger thwack + a bright ting
seed = 51; { const b = buf(0.38); mix(b, thwack(150, 0.3, { dec: 0.09, sub: 0.07, click: 3000, drive: 2 }), 0, 1); mix(b, ding(note(91), 0.3, 0.09), 0.01, 0.35); mix(b, ding(note(98), 0.3, 0.07), 0.04, 0.25); S.crit = fadeOut(b, 0.04); }
// dodge swish
seed = 61; S.dodge = gain(whoosh(0.24, 700, 3400, 1500, 1.8, 1.2), 1.6);
// counter: a toy-sword tink then a thwack
seed = 71; { const b = buf(0.32); mix(b, tink(1900, 0.12, 0.05), 0, 0.8); mix(b, thwack(200, 0.22, { dec: 0.06, click: 3400 }), 0.07, 1); S.counter = fadeOut(b, 0.03); }
// heal: a soft rising sparkle (C6 E6 G6 C7)
seed = 81; { const b = notes([[84, 0, 0.12, 0.7], [88, 0.06, 0.12, 0.7], [91, 0.12, 0.12, 0.7], [96, 0.18, 0.22, 0.8]], 'tri', { lp: 6000, vib: [7, 0.006] }); S.heal = fadeOut(b, 0.08); }
// coin: the two-note ding (B5 -> E6)
seed = 91; { const b = buf(0.32); mix(b, ding(note(83), 0.08, 0.05), 0, 0.8); mix(b, ding(note(88), 0.26, 0.09), 0.065, 1); S.coin = fadeOut(b, 0.03); }
// finishing cut: a clean "shing" (whoosh + metal ring) and a low pop under it
seed = 101; { const b = buf(0.42); mix(b, whoosh(0.12, 2000, 6000, 4000, 1.2, 1), 0, 0.8); [3100, 4650, 6200].forEach((f, i) => mix(b, osc(0.36, glide(f, f * 1.04, 0.3), expDec(0.002, 0.1 / (1 + i * 0.5)), 'sin'), 0.05, 0.25)); mix(b, thwack(130, 0.25, { dec: 0.07, sub: 0.06 }), 0.05, 0.7); S.death_cut_basic = null; S.fincut = fadeOut(b, 0.05); }
// skill band: a rising sweep (0-0.3 s) + a chunky impact at 0.3 s
seed = 111; { const b = buf(0.42); mix(b, sweep(0.3, 180, 1400, { c0: 300, c1: 5000 }), 0, 0.8); mix(b, thwack(110, 0.12, { dec: 0.05, sub: 0.05, drive: 2.2 }), 0.3, 1); S.band_sweep = fadeOut(b, 0.02); }
// 4 card (skill) sounds: each a sweep + a chunky impact, each its own colour
seed = 121; { const b = buf(1.1); mix(b, sweep(0.32, 120, 900, { c0: 250, c1: 3000 }), 0, 0.8); mix(b, bwomp(70, 0.6, { dec: 0.18, wob: 6 }), 0.32, 0.9); mix(b, tink(1500, 0.4, 0.14), 0.33, 0.35); S.sig_keel = fadeOut(b, 0.1); }   // KEEL: low hull thump with a ring
seed = 122; { const b = buf(1.1); mix(b, sweep(0.3, 220, 1200, { c0: 400, c1: 4000 }), 0, 0.7); mix(b, thwack(120, 0.2, { dec: 0.06, sub: 0.06 }), 0.3, 0.9); mix(b, poof(0.7, 2600, 250), 0.31, 1.3); S.sig_smoke = fadeOut(b, 0.1); }   // SMOKE: impact then a big puff
seed = 123; { const b = buf(1.2); mix(b, sweep(0.36, 300, 2400, { c0: 600, c1: 7000, vib: [11, 0.01] }), 0, 0.6); mix(b, thwack(160, 0.25, { dec: 0.08, sub: 0.05 }), 0.36, 0.9); [96, 100, 103, 108].forEach((n, i) => mix(b, ding(note(n), 0.3, 0.08), 0.4 + i * 0.06, 0.25)); S.sig_moon = fadeOut(b, 0.1); }   // MOON: shimmering sweep, sparkle tail
seed = 124; { const b = buf(1.6); mix(b, sweep(0.55, 90, 2600, { c0: 200, c1: 8000, vib: [8, 0.02] }), 0, 0.9); mix(b, bwomp(55, 0.9, { dec: 0.3, wob: 7, drive: 2.4 }), 0.55, 1); mix(b, biq(noise(0.5, expDec(0.001, 0.08)), 'bp', glide(5000, 1200, 0.4), 1.2), 0.55, 0.8); [84, 88, 91, 96].forEach((n, i) => mix(b, ding(note(n), 0.3, 0.1), 0.62 + i * 0.07, 0.22)); S.sig_sky = fadeOut(b, 0.15); }   // SKY (ultimate): longest rise, biggest drop
// boss: big and comic-heavy
seed = 131; S.boss_land = bwomp(48, 0.8, { dec: 0.3, wob: 8, drive: 2.5 });
[[260, 1100, 360], [220, 950, 300]].forEach((p, i) => { seed = 141 + i; S['boss_swing_' + (i + 1)] = gain(whoosh(0.55, p[0], p[1], p[2], 1.3, 1.6), 1.7); });
[[95, 1800], [80, 1500]].forEach((p, i) => { seed = 151 + i; const b = buf(0.6); mix(b, thwack(p[0], 0.5, { dec: 0.12, sub: 0.15, click: p[1], drive: 2.6 }), 0, 1); mix(b, bonk(300 - i * 40, 0.2), 0.005, 0.4); S['boss_impact_' + (i + 1)] = fadeOut(b, 0.06); });
[0, 1].forEach(i => { seed = 161 + i; const b = buf(0.55); let t = 0, k = 0; while (t < 0.45) { mix(b, tink(1300 + k * 90 + rnd() * 200 + i * 150, 0.08, 0.035), t, 0.5 + 0.4 * (t / 0.45)); t += 0.03 + rnd() * 0.02; k++; } mix(b, whoosh(0.4, 500, 2200, 1800, 1.2, 1), 0.05, 0.4); S['boss_chainthrow_' + (i + 1)] = fadeOut(b, 0.04); });
[0, 1].forEach(i => { seed = 171 + i; const b = buf(0.45); mix(b, osc(0.4, t => t < 0.1 ? lerp(180, 620, t / 0.1) : lerp(620, 260, Math.min(1, (t - 0.1) / 0.25)), expDec(0.005, 0.12), 'tri', { vib: [18 + i * 4, 0.04] }), 0, 0.9); mix(b, tink(1100 - i * 100, 0.1, 0.04), 0, 0.5); S['boss_yank_' + (i + 1)] = fadeOut(b, 0.04); });   // "boing"
[0, 1].forEach(i => { seed = 181 + i; const b = buf(0.9); const n = biq(noise(0.85, t => bell(0.85, 0.6)(t) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 14 * t))), 'bp', 700 + i * 150, 2.2); mix(b, n, 0, 1.4); for (let t = 0.05; t < 0.8; t += 0.12 + rnd() * 0.05) mix(b, tink(1000 + rnd() * 300, 0.06, 0.03), t, 0.35); S['boss_drag_' + (i + 1)] = fadeOut(b, 0.06); });
seed = 191; { const b = osc(1.0, glide(110, 880, 1.0), t => Math.min(1, 0.15 + t) * (0.65 + 0.35 * Math.sin(2 * Math.PI * (6 + t * 18) * t)), 'sq', { duty: 0.35 }); const lp = biq(b, 'lp', glide(500, 4000, 1.0), 1.4); S.boss_slamcharge = fadeOut(gain(lp, 0.6), 0.01); }
seed = 201; { const b = buf(1.2); mix(b, bwomp(42, 1.1, { dec: 0.38, wob: 6, drive: 3 }), 0, 1); mix(b, biq(noise(0.6, expDec(0.001, 0.12)), 'lp', glide(5000, 600, 0.5), 0.8), 0, 0.9); mix(b, osc(0.6, t => 140 * (1 + 0.25 * Math.sin(2 * Math.PI * 16 * t) * Math.exp(-t * 4)), expDec(0.01, 0.15), 'tri'), 0.04, 0.4); S.boss_slamimpact = fadeOut(b, 0.1); }
function roar(f0, len, o) {   // a cartoon roar: buzzy saw with growl (AM) through "aah" formants, pitch up then down
  const env = t => t < 0.08 ? t / 0.08 : t > len - 0.25 ? Math.max(0, (len - t) / 0.25) : 1;
  const src = osc(len, t => f0 * (1 + 0.35 * Math.sin(Math.PI * Math.min(1, t / (len * 0.8)))) * (1 + 0.03 * Math.sin(2 * Math.PI * 7 * t)), t => env(t) * (0.7 + 0.3 * Math.sin(2 * Math.PI * (o.growl || 32) * t)), 'saw');
  const sub = osc(len, t => f0 * 0.5 * (1 + 0.3 * Math.sin(Math.PI * Math.min(1, t / (len * 0.8)))), env, 'sq');
  const b = buf(len); mix(b, biq(src, 'bp', o.f1 || 750, 3), 0, 2.2); mix(b, biq(src, 'bp', o.f2 || 1250, 4), 0, 1.4); mix(b, biq(sub, 'lp', 300, 0.8), 0, 0.5);
  mix(b, biq(noise(len, env), 'bp', 1600, 1.5), 0, 0.12);
  return drive(b, o.drive || 2.2);
}
seed = 211; S.boss_roar2 = roar(115, 1.2, { growl: 30, f1: 780, f2: 1250 });
seed = 212; S.boss_roar3 = roar(85, 1.5, { growl: 24, f1: 650, f2: 1100, drive: 3 });
// boss death: big shing, then pieces bouncing down (bonks falling in pitch, faster and faster), then a cartoon splash
seed = 221; { const b = buf(0.4); mix(b, whoosh(0.14, 2000, 6500, 4000, 1.2, 1), 0, 0.9); [2600, 3900, 5200].forEach((f, i) => mix(b, osc(0.35, glide(f, f * 1.06, 0.3), expDec(0.002, 0.11 / (1 + i * 0.5)), 'sin'), 0.06, 0.3)); mix(b, thwack(100, 0.3, { dec: 0.09, sub: 0.1, drive: 2.4 }), 0.06, 0.9); S.death_cut = fadeOut(b, 0.04); }
seed = 231; { const b = buf(1.5); let t = 0, dt = 0.2, f = 700; while (t < 1.3 && dt > 0.03) { mix(b, bonk(f, 0.14), t, 0.75); mix(b, tink(f * 2.6, 0.06, 0.025), t, 0.15); t += dt; dt *= 0.8; f *= 0.93; } mix(b, poof(0.5, 2000, 300), 1.0, 0.6); S.death_pieces = fadeOut(b, 0.1); }
seed = 241; { const b = buf(1.2); mix(b, biq(noise(0.5, expDec(0.004, 0.11)), 'lp', glide(4500, 700, 0.4), 0.8), 0, 1.3); mix(b, bwomp(70, 0.4, { dec: 0.1, wob: 5 }), 0, 0.6); for (let k = 0; k < 9; k++) { const at = 0.12 + rnd() * 0.7, f = 500 + rnd() * 700; mix(b, osc(0.06, glide(f, f * 2.2, 0.05), bell(0.06, 1), 'sin'), at, 0.25 * (1 - at)); } S.death_splash = fadeOut(b, 0.12); }
// cartoon thunder (the boss's storm): KRAK + rumble
seed = 251; { const b = buf(2.0); mix(b, biq(noise(0.25, expDec(0.001, 0.05)), 'hp', 1500, 0.7), 0, 1); mix(b, biq(noise(2.0, t => Math.exp(-t / 0.6) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 5 * t))), 'lp', 220, 1), 0.02, 2.5); mix(b, bwomp(45, 0.8, { dec: 0.3, wob: 4 }), 0.02, 0.5); S.thunder1 = fadeOut(b, 0.3); }
seed = 252; { const b = buf(1.8); mix(b, biq(noise(1.8, t => (t < 0.2 ? t / 0.2 : Math.exp(-(t - 0.2) / 0.5)) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 4 * t))), 'lp', 180, 1), 0, 2.5); S.thunder2 = fadeOut(b, 0.3); }
// wave clear: a 3-note jingle (C6 E6 G6, the last held a little)
seed = 261; S.cleared = fadeOut(notes([[84, 0, 0.11, 0.9], [88, 0.1, 0.11, 0.9], [91, 0.2, 0.34, 1]], 'sq', { duty: 0.25, lp: 4500, vib: [6, 0.004] }), 0.06);
// level up: a 4-note rise (C5 E5 G5 C6) + a sparkle
seed = 271; { const b = buf(0.85); mix(b, notes([[72, 0, 0.09, 0.9], [76, 0.08, 0.09, 0.9], [79, 0.16, 0.09, 0.9], [84, 0.24, 0.4, 1]], 'sq', { duty: 0.5, lp: 3500, vib: [7, 0.005] }), 0, 1); [96, 100, 103].forEach((n, i) => mix(b, ding(note(n), 0.2, 0.05), 0.3 + i * 0.05, 0.18)); S.levelup = fadeOut(b, 0.06); }
// defeat: a comic "wah wah wah waaah" (G4 F#4 F4 E4, the last with a wide vibrato)
seed = 281; { const seq = [[67, 0, 0.28], [66, 0.3, 0.28], [65, 0.6, 0.28], [64, 0.9, 0.75]]; const b = buf(1.7);
  seq.forEach((s, i) => { const last = i === 3; const n = osc(s[2], t => note(s[0]) * (1 - 0.015 * Math.exp(-t * 20)), adsr(0.03, 0.05, 0.85, s[2] - 0.08, 0.06), 'saw', { vib: last ? [5.5, 0.025] : [5, 0.006] }); mix(b, biq(n, 'lp', t => 500 + 1300 * Math.min(1, t / 0.08) * (last ? 0.6 + 0.4 * Math.sin(2 * Math.PI * 5.5 * t) : 1), 2.4), s[1], 0.7); });
  S.defeat = fadeOut(b, 0.12); }
// button click: a tiny toy tick
seed = 291; { const b = buf(0.07); mix(b, osc(0.06, glide(1800, 1200, 0.02), expDec(0.0005, 0.012), 'sin'), 0, 0.8); mix(b, biq(noise(0.01, expDec(0.0003, 0.002)), 'bp', 4000, 1), 0, 0.5); S.click = b; }
delete S.death_cut_basic;

/* ---------- write ---------- */
function wav(b) { let pk = 0; for (const v of b) pk = Math.max(pk, Math.abs(v)); const k = pk > 0 ? 0.89 / pk : 1; const d = Buffer.alloc(44 + b.length * 2);
  d.write('RIFF', 0); d.writeUInt32LE(36 + b.length * 2, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22); d.writeUInt32LE(SR, 24); d.writeUInt32LE(SR * 2, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(b.length * 2, 40);
  for (let i = 0; i < b.length; i++) d.writeInt16LE(Math.round(clamp(b[i] * k, -1, 1) * 32767), 44 + i * 2); return d; }
Object.keys(S).forEach(n => { if (S[n]) fs.writeFileSync(path.join(OUT, n + '.wav'), wav(S[n])); });
console.log(Object.keys(S).length + ' synth sounds -> ' + OUT);
module.exports = { names: Object.keys(S) };
