// where the memory goes in a long Auto run: live canvases by the line that made them, heap after a forced GC, every 10 casts.
// node t06_mem.js <label> <url-suffix> <emptyBag 0|1> <casts>
const L = require('./lib'); const label = process.argv[2] || 'base', suf = process.argv[3] || '', empty = +process.argv[4] || 0, N = +process.argv[5] || 90;
(async () => { const { chromium } = require('playwright'); const b = await chromium.launch({ args: ['--enable-precise-memory-info', '--js-flags=--expose-gc'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 400)));
  await p.addInitScript(() => { const reg = window.__cv = []; const ce = document.createElement; document.createElement = function (t) { const e = ce.apply(document, arguments); if (String(t).toLowerCase() === 'canvas') { const st = new Error().stack.split('\n').slice(2, 5).map(s => s.replace(/.*\/(\w+\.js):(\d+):\d+.*/, '$1:$2').trim()).join(' < '); reg.push([new WeakRef(e), st]); } return e; };
    window.__cvReport = function () { const m = {}; let live = 0, area = 0; for (let i = reg.length - 1; i >= 0; i--) { const e = reg[i][0].deref(); if (!e) { reg.splice(i, 1); continue; } live++; const a = e.width * e.height; area += a; const k = reg[i][1]; m[k] = m[k] || [0, 0]; m[k][0]++; m[k][1] += a; } const top = Object.keys(m).map(k => [k, m[k][0], +(m[k][1] * 4 / 1048576).toFixed(1)]).sort((a, b) => b[2] - a[2]).slice(0, 8); return { live, MB: +(area * 4 / 1048576).toFixed(1), top }; }; });
  const cdp = await p.context().newCDPSession(p);
  await p.goto(L.URL + suf); await p.waitForFunction('window.SEA_READY'); await L.start(p);
  await p.evaluate(() => { SEA.S.casts = 9; SEA.S.autoOwn = true; SEA.S.auto = true; SEA.autoMark(); SEA.K.fast = 4; });
  const rep = async () => { await cdp.send('HeapProfiler.collectGarbage'); await p.waitForTimeout(200); await cdp.send('HeapProfiler.collectGarbage'); const r = await p.evaluate(() => ({ casts: SEA.S.casts, bag: SEA.S.bag.length, heapMB: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1), cv: __cvReport(), dom: document.getElementsByTagName('*').length, tl: SEA.tl.length, drawMs: SEA.perf.n ? +(SEA.perf.ms / SEA.perf.n).toFixed(2) : 0 })); await p.evaluate(() => { SEA.perf.ms = 0; SEA.perf.n = 0; }); console.log(label, JSON.stringify(r)); };
  await rep(); let next = 19;
  for (;;) { await p.waitForTimeout(1500); const c = await p.evaluate(() => SEA.S.casts); if (c >= next) { if (empty) await p.evaluate(() => { SEA.S.bag.length = 0; }); await rep(); next += 10; } if (c >= 9 + N) break; }
  console.log(label, 'errs', JSON.stringify(errs)); await b.close(); })();
