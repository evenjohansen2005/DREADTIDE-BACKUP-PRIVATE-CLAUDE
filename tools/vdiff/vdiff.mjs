#!/usr/bin/env node
// tools/vdiff/vdiff.mjs: BEFORE/AFTER picture diff of a page (brief 314-T, 2026-12-17; scout #4: odiff + pixelmatch).
// "Did my edit change anything else on the page?" Prints % of pixels changed, the box around the change, the changed share per
// 3x3 zone of the frame, and writes a diff picture (the AFTER frame faded, changed pixels in magenta).
//
// Usage: node tools/vdiff/vdiff.mjs <before.png> <after.png> [diff.png] [--ignore x0,y0,x1,y1 ...] [--threshold 0.1] [--engine odiff|pixelmatch] [--json]
//   --ignore: rectangles left out (a live fight always differs: mask the fight band, or freeze it with SLICE.test first)
//   --engine: odiff (default, ~0.1 s, anti-aliasing ignored) or pixelmatch (pure JS; counts anti-aliasing differently, so its % is higher)
// Install once (user space, no scripts run): cd tools/vdiff && npm i --ignore-scripts
// Exit code 0 always when it ran (the % is the result); 2 = bad input.
import { spawnSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)); const require = createRequire(import.meta.url);
const { PNG } = require('pngjs');

const a = process.argv.slice(2), pos = [], ign = []; let thr = 0.1, engine = 'odiff', asJson = false;
for (let i = 0; i < a.length; i++) {
  if (a[i] === '--ignore') ign.push(a[++i].split(',').map(Number));
  else if (a[i] === '--threshold') thr = +a[++i];
  else if (a[i] === '--engine') engine = a[++i];
  else if (a[i] === '--json') asJson = true;
  else pos.push(a[i]);
}
if (pos.length < 2) { console.log('usage: node tools/vdiff/vdiff.mjs <before.png> <after.png> [diff.png] [--ignore x0,y0,x1,y1 ...] [--threshold 0.1] [--engine odiff|pixelmatch] [--json]'); process.exit(2); }
const [A, B] = pos; const OUT = pos[2] || path.join(path.dirname(B), path.basename(B, '.png') + '-vdiff.png');
const ia = PNG.sync.read(fs.readFileSync(A)), ib = PNG.sync.read(fs.readFileSync(B));
if (ia.width !== ib.width || ia.height !== ib.height) { console.log(`FAIL size differs: ${ia.width}x${ia.height} vs ${ib.width}x${ib.height}`); process.exit(2); }
const W = ia.width, H = ia.height, inIgn = (x, y) => ign.some(r => x >= r[0] && y >= r[1] && x <= r[2] && y <= r[3]);
const t0 = Date.now(); let pct = null, used = engine;

// 1. the engine's own count
if (engine === 'odiff') {
  const bin = path.join(HERE, 'node_modules/.bin/odiff');
  const args = [A, B, path.join(path.dirname(OUT), '.odiff-tmp.png'), '--parsable-stdout', '--aa', '-t', String(thr)];
  if (ign.length) args.push('-i', ign.map(r => `${r[0]}:${r[1]}-${r[2]}:${r[3]}`).join(','));
  const r = fs.existsSync(bin) ? spawnSync(bin, args, { encoding: 'utf8' }) : { error: new Error('odiff not installed') };
  try { fs.unlinkSync(path.join(path.dirname(OUT), '.odiff-tmp.png')); } catch (e) {}
  if (r.error || (r.status !== 0 && r.status !== 22)) used = 'pixelmatch';
  else pct = r.status === 0 ? 0 : +((r.stdout.trim().split(';')[1]) || 0);
}
const mask = new Uint8Array(W * H);
if (used === 'pixelmatch' || pct === null) {
  const pixelmatch = (await import('pixelmatch')).default; const out = new PNG({ width: W, height: H });
  const ca = Buffer.from(ia.data), cb = Buffer.from(ib.data);
  for (const r of ign) for (let y = Math.max(0, r[1]); y <= Math.min(H - 1, r[3]); y++) for (let x = Math.max(0, r[0]); x <= Math.min(W - 1, r[2]); x++) { const k = (y * W + x) * 4; for (let c = 0; c < 4; c++) cb[k + c] = ca[k + c]; }
  const n = pixelmatch(ca, cb, out.data, W, H, { threshold: thr, diffMask: true });
  for (let i = 0; i < W * H; i++) if (out.data[i * 4 + 3] > 0) mask[i] = 1;
  pct = 100 * n / (W * H - 0); used = 'pixelmatch';
}
// 2. the box, zones and picture (a plain per-pixel test with the same tolerance, so they agree with the % within a little)
const lim = thr * 255 * 1.2; let x0 = W, y0 = H, x1 = -1, y1 = -1, cnt = 0; const zones = new Array(9).fill(0), zsize = new Array(9).fill(0);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x, k = i * 4, z = Math.min(2, Math.floor(3 * y / H)) * 3 + Math.min(2, Math.floor(3 * x / W)); zsize[z]++;
  if (inIgn(x, y)) { mask[i] = 0; continue; }
  if (!mask[i]) { const d = Math.max(Math.abs(ia.data[k] - ib.data[k]), Math.abs(ia.data[k + 1] - ib.data[k + 1]), Math.abs(ia.data[k + 2] - ib.data[k + 2])); if (d > lim) mask[i] = 1; }
  if (mask[i]) { cnt++; zones[z]++; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
}
const pic = new PNG({ width: W, height: H });
for (let i = 0; i < W * H; i++) { const k = i * 4; if (mask[i]) { pic.data[k] = 255; pic.data[k + 1] = 0; pic.data[k + 2] = 200; } else { const g = (ib.data[k] * 0.3 + ib.data[k + 1] * 0.59 + ib.data[k + 2] * 0.11) * 0.35 + 30; pic.data[k] = pic.data[k + 1] = pic.data[k + 2] = g; } pic.data[k + 3] = 255; }
for (const r of ign) for (let x = r[0]; x <= r[2]; x++) for (const y of [r[1], r[3]]) if (x >= 0 && x < W && y >= 0 && y < H) { const k = (y * W + x) * 4; pic.data[k] = 255; pic.data[k + 1] = 210; pic.data[k + 2] = 60; }
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, PNG.sync.write(pic));
const names = ['top-left', 'top', 'top-right', 'left', 'centre', 'right', 'bottom-left', 'bottom', 'bottom-right'];
const zt = zones.map((n, i) => [names[i], +(100 * n / zsize[i]).toFixed(2)]).filter(z => z[1] > 0.05).sort((p, q) => q[1] - p[1]);
const res = { before: A, after: B, engine: used, changed_pct: +(+pct).toFixed(3), box: x1 < 0 ? null : [x0, y0, x1, y1], zones: zt, diff: OUT, ms: Date.now() - t0 };
if (asJson) console.log(JSON.stringify(res));
else console.log(`${res.changed_pct}% changed (${used}, ${res.ms} ms) | box ${res.box ? res.box.join(',') : 'none'} | zones ${zt.map(z => z[0] + ' ' + z[1] + '%').join(', ') || 'none'} | diff ${OUT}`);
