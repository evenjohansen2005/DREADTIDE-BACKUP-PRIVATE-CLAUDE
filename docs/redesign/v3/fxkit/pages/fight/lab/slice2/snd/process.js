// process.js (brief 080, lane D): both takes of every sound (synth: v2/raw-synth/*.wav, ElevenLabs: v2/raw-el/*.mp3) are measured,
// trimmed, normalised and encoded to v2/synth/<name>.mp3 and v2/el/<name>.mp3; the better by measurement is copied to snd/<name>.mp3 (the wired file).
// Measurements -> v2/measure.json (also read by ../snd-sheet.html).  Run: node process.js   (needs /usr/bin/ffmpeg)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const D = __dirname, V2 = path.join(D, 'v2'), SR = 44100, FF = '/usr/bin/ffmpeg';
const TARGET = -18, TP_MAX = -1.5;   // per file: loudness (integrated for >= 1 s, else max momentary) and true-peak ceiling
['synth', 'el', 'tmp'].forEach(d => fs.mkdirSync(path.join(V2, d), { recursive: true }));
function decode(f) { const b = execFileSync(FF, ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4).slice(); }
function writeWav(f, x) { const d = Buffer.alloc(44 + x.length * 4); d.write('RIFF', 0); d.writeUInt32LE(36 + x.length * 4, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(3, 20); d.writeUInt16LE(1, 22); d.writeUInt32LE(SR, 24); d.writeUInt32LE(SR * 4, 28); d.writeUInt16LE(4, 32); d.writeUInt16LE(32, 34); d.write('data', 36); d.writeUInt32LE(x.length * 4, 40); for (let i = 0; i < x.length; i++) d.writeFloatLE(x[i], 44 + i * 4); fs.writeFileSync(f, d); }
function ebur(f) { const o = execFileSync('bash', ['-c', `${FF} -hide_banner -nostats -i "${f}" -af ebur128=peak=true -f null - 2>&1`]).toString();
  const I = +(o.match(/I:\s+(-?[\d.]+) LUFS\s*\n\s*Threshold/) || [])[1], TP = +(o.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1];
  const M = [...o.matchAll(/M:\s*(-?[\d.]+)/g)].map(m => +m[1]).filter(isFinite); return { I, TP, Mmax: M.length ? Math.max(...M) : -70 }; }
function stats(x) {   // raw measurements of a take
  let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); let clip = 0; for (const v of x) if (Math.abs(v) >= 0.999) clip++;
  let on = 0; while (on < x.length && Math.abs(x[on]) < pk * 0.08) on++;
  // envelope (5 ms RMS) for the tail: time from the envelope peak until it stays under -30 dB of that peak
  const w = Math.round(SR * 0.005), env = []; for (let i = 0; i + w <= x.length; i += w) { let s = 0; for (let k = 0; k < w; k++) s += x[i + k] * x[i + k]; env.push(Math.sqrt(s / w)); }
  let ep = 0, epi = 0; env.forEach((v, i) => { if (v > ep) { ep = v; epi = i; } }); let last = epi; env.forEach((v, i) => { if (v > ep * 0.0316) last = i; });
  let e = 0, eT = 0; const n0 = Math.floor(x.length * 0.8); for (let i = 0; i < x.length; i++) { e += x[i] * x[i]; if (i >= n0) eT += x[i] * x[i]; }
  let e30 = 0; for (let i = on; i < Math.min(x.length, on + SR * 0.03); i++) e30 += x[i] * x[i];
  return { len_s: +(x.length / SR).toFixed(3), peak: +pk.toFixed(3), clip, onset_ms: +(on / SR * 1000).toFixed(1), attack_ms: +((epi - on / w) * 5).toFixed(0), tail30_ms: (last - epi) * 5, tailEnergy20: +(eT / (e || 1)).toFixed(3), first30: +(e30 / (e || 1)).toFixed(3) };
}
function prep(x, lenS) {   // cut 5 ms before the onset, cut to the target length, 3 ms fade in, 15 ms fade out
  let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); let on = 0; while (on < x.length && Math.abs(x[on]) < pk * 0.08) on++;
  const s = Math.max(0, on - Math.round(SR * 0.005)), y = x.slice(s, Math.min(x.length, s + Math.round(lenS * SR)));
  const fi = Math.round(SR * 0.003), fo = Math.round(SR * 0.015); for (let i = 0; i < fi && i < y.length; i++) y[i] *= i / fi; for (let i = 0; i < fo && i < y.length; i++) y[y.length - 1 - i] *= i / fo; return y;
}
function finish(y, out) {   // normalise, limit, encode; re-encode until the mp3's true peak is under -1 dBTP
  const t = path.join(V2, 'tmp', 'a.wav'), tp = path.join(V2, 'tmp', 'pad.wav'); writeWav(t, y);
  const yp = new Float32Array(y.length + SR); yp.set(y, Math.round(SR * 0.05)); writeWav(tp, yp);   // short files: padded with silence so the 400 ms momentary window sees the whole sound
  const m = ebur(tp), L = y.length / SR >= 1 ? m.I : m.Mmax; let g = TARGET - L, r;
  for (let k = 0; k < 6; k++) {
    execFileSync(FF, ['-v', 'error', '-y', '-i', t, '-af', `volume=${g.toFixed(2)}dB,alimiter=limit=${Math.pow(10, TP_MAX / 20).toFixed(4)}:attack=1:release=30:level=disabled,aresample=${SR}`, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '96k', out]);
    r = ebur(out); if (y.length / SR < 1) { const d = decode(out), dp = new Float32Array(d.length + SR); dp.set(d, Math.round(SR * 0.05)); writeWav(tp, dp); r.Mmax = ebur(tp).Mmax; } if (r.TP < -1) break; g -= (r.TP + 1.2);
  }
  return { gain_db: +g.toFixed(1), LUFS: y.length / SR >= 1 ? r.I : r.Mmax, TP: r.TP };
}
function floorDb(x) { let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); let on = 0; while (on < x.length && Math.abs(x[on]) < pk * 0.08) on++; if (on < SR * 0.005) return -90; let s = 0; for (let i = 0; i < on; i++) s += x[i] * x[i]; return +(10 * Math.log10(s / on / (pk * pk) + 1e-9)).toFixed(1); }
function score(raw, cut) { return +(raw.clip / 50 + Math.max(0, raw.floor_db + 60) + cut.tail30_ms / 20 + cut.tailEnergy20 * 100 + raw.onset_ms / 10).toFixed(1); }   // lower = cleaner: no baked-in clipping, no hiss before the sound, tight decay inside the kept length, not chopped at the end, starts at once

const names = fs.readdirSync(path.join(V2, 'raw-synth')).filter(f => f.endsWith('.wav')).map(f => f.slice(0, -4)).sort();
const R = {};
for (const n of names) {
  const sx = decode(path.join(V2, 'raw-synth', n + '.wav')), lenS = sx.length / SR, row = { len_s: +lenS.toFixed(3) };
  const sRaw = stats(sx); sRaw.floor_db = floorDb(sx); const sCut = prep(sx, lenS), sC = stats(sCut); row.synth = Object.assign({ raw: sRaw, cut: sC, score: score(sRaw, sC) }, finish(sCut, path.join(V2, 'synth', n + '.mp3')));
  const ef = path.join(V2, 'raw-el', n + '.mp3');
  if (fs.existsSync(ef)) { const ex = decode(ef), eRaw = stats(ex); eRaw.floor_db = floorDb(ex); const eCut = prep(ex, lenS), eC = stats(eCut); row.el = Object.assign({ raw: eRaw, cut: eC, score: score(eRaw, eC) }, finish(eCut, path.join(V2, 'el', n + '.mp3'))); }
  row.wired = row.el && row.el.score < row.synth.score ? 'el' : 'synth';
  fs.copyFileSync(path.join(V2, row.wired, n + '.mp3'), path.join(D, n + '.mp3'));
  R[n] = row; console.log(n.padEnd(18), 'synth', String(row.synth.score).padStart(6), row.el ? 'el ' + String(row.el.score).padStart(6) : '', '->', row.wired, row[row.wired].LUFS, row[row.wired].TP);
}
fs.rmSync(path.join(V2, 'tmp'), { recursive: true, force: true });
fs.writeFileSync(path.join(V2, 'measure.json'), JSON.stringify({ when: new Date().toISOString(), target: { LUFS: TARGET, TPceiling: TP_MAX, note: 'LUFS = integrated for files >= 1 s, else max momentary; score = raw clipped samples/50 + max(0, pre-onset noise dB + 60) + kept take: ms from peak to -30 dB /20 + 100*energy share in its last 20% + raw onset ms/10 (lower is cleaner)' }, sounds: R }, null, 1));
