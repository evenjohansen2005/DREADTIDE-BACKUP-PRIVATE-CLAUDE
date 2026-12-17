// gpucost.js (Opus 5.5, 2026-12-15, after the owner felt lag on hits, entry 139).
// Headless Chromium draws on the CPU, so frame times there do NOT show GPU lag. This counts the operations that are cheap on a CPU
// and expensive on a GPU, per second of play: pixel read-backs from canvases NOT made with { willReadFrequently: true },
// ctx.filter draws, and new canvases. It prints the top code lines for each and PASS/WARN against limits.
// Usage (from /home/user/Ny mappe, a server up): node tools/wb/gpucost.js <url> [seconds=25]
const { chromium } = require('playwright');
const LIMITS = { gpuReadsPerSec: 2, filtersPerSec: 30, newCanvasPerSec: 60 };   // today's published page: ~0 / ~25 / ~37 after warm-up
(async () => {
  const url = process.argv[2], secs = +(process.argv[3] || 25);
  if (!url) { console.log('usage: node tools/wb/gpucost.js <url> [seconds]'); process.exit(2); }
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => errs.push('failed ' + r.url())); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.addInitScript(() => {
    const W = window.__GC = { reads: {}, filt: {}, newc: {}, on: false };
    const where = () => { const l = (new Error()).stack.split('\n').slice(3, 5).map(s => (s.match(/([\w-]+\.js):(\d+)/) || [''])[0]).filter(Boolean); return l[0] || '?'; };
    const oget = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, o) { const c = oget.call(this, t, o); if (c && t === '2d' && o && o.willReadFrequently) c.__wrf = true; return c; };
    const P = CanvasRenderingContext2D.prototype, og = P.getImageData;
    P.getImageData = function () { if (W.on && !this.__wrf) { const k = where(); W.reads[k] = (W.reads[k] || 0) + 1; } return og.apply(this, arguments); };
    const d = Object.getOwnPropertyDescriptor(P, 'filter');
    Object.defineProperty(P, 'filter', { set(v) { if (W.on && v !== 'none') { const k = where(); W.filt[k] = (W.filt[k] || 0) + 1; } d.set.call(this, v); }, get() { return d.get.call(this); } });
    const oc = document.createElement.bind(document);
    document.createElement = function (t) { if (W.on && String(t).toLowerCase() === 'canvas') { const k = where(); W.newc[k] = (W.newc[k] || 0) + 1; } return oc.apply(document, arguments); };
  });
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForTimeout(4000);   // warm-up (loading, first sprite caches) is not counted
  await p.evaluate(() => { window.__GC.on = true; });
  await p.waitForTimeout(secs * 1000);
  const W = await p.evaluate(() => window.__GC);
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0), top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 4).map(e => e[0] + ' x' + e[1]).join(', ');
  const r = { gpuReadsPerSec: sum(W.reads) / secs, filtersPerSec: sum(W.filt) / secs, newCanvasPerSec: sum(W.newc) / secs };
  let ok = errs.length === 0;
  for (const k in LIMITS) { const bad = r[k] > LIMITS[k]; if (bad) ok = false; console.log((bad ? 'WARN ' : 'pass ') + k.padEnd(16) + r[k].toFixed(1).padStart(6) + ' (limit ' + LIMITS[k] + ')  ' + top(k === 'gpuReadsPerSec' ? W.reads : k === 'filtersPerSec' ? W.filt : W.newc)); }
  console.log((errs.length ? 'WARN ' : 'pass ') + 'errors'.padEnd(16) + String(errs.length).padStart(6) + (errs.length ? '  ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(ok ? 'GPUCOST PASS' : 'GPUCOST WARN');
  await b.close(); process.exit(ok ? 0 : 1);
})();
