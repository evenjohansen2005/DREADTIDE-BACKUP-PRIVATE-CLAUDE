// 150+ casts with Auto owned and a bait on (it runs out at cast 20, another is put on at 60). Frame time, draw time, heap and DOM at the start, middle and end; then the bag with 150+ fish.
const L = require('./lib'); const N = +process.argv[2] || 150, FAST = +process.argv[3] || 3;
(async () => { const { b, p, errs, warns } = await L.launch(); await L.start(p); const out = { marks: [] };
  const measure = async (tag) => { await p.evaluate(() => { SEA.K.fast = 1; }); await p.waitForTimeout(500);
    const m = await p.evaluate(() => new Promise(ok => { const d = []; let last = performance.now(), t0 = last; SEA.perf.ms = 0; SEA.perf.n = 0; (function f(now) { d.push(now - last); last = now; if (now - t0 < 8000) requestAnimationFrame(f); else { d.shift(); d.sort((a, b) => a - b); ok({ frames: d.length, avg: +(d.reduce((a, x) => a + x, 0) / d.length).toFixed(2), p95: +d[Math.floor(d.length * .95)].toFixed(1), max: +d[d.length - 1].toFixed(1), drawMs: +(SEA.perf.ms / SEA.perf.n).toFixed(2), heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null, dom: document.getElementsByTagName('*').length, canv: document.getElementsByTagName('canvas').length, pops: document.querySelectorAll('.k-pop').length, casts: SEA.S.casts, bag: SEA.S.bag.length, tl: SEA.tl.length, state: SEA.S.state }); } })(last); }));
    m.tag = tag; out.marks.push(m); console.log(JSON.stringify(m)); await p.evaluate((f) => { SEA.K.fast = f; }, FAST); };
  await p.evaluate(() => { SEA.S.casts = 9; SEA.S.bait.worm = 20; SEA.S.baitOn = 'worm'; SEA.S.autoOwn = true; SEA.S.auto = true; SEA.autoMark(); });
  await p.waitForTimeout(1500); await measure('start');
  let lastC = 0, lastT = Date.now(), did60 = false, bad = [], mid = false; const t0 = Date.now();
  for (;;) { await p.waitForTimeout(1000); const s = await p.evaluate(() => ({ c: SEA.S.casts, st: SEA.S.state, bait: SEA.S.bait.worm, on: SEA.S.baitOn, baitS: document.getElementById('baitS').textContent }));
    if (s.c !== lastC) { lastC = s.c; lastT = Date.now(); } else if (Date.now() - lastT > 120000) { out.HANG = s; break; }
    const bt = await L.badText(p); bt.forEach(t => { if (bad.indexOf(t) < 0) bad.push(t + ' @cast' + s.c); });
    if (s.c >= 9 + 22 && !out.baitOut) out.baitOut = s;
    if (s.c >= 9 + 60 && !did60) { did60 = true; await p.evaluate(() => { SEA.S.bait.sinker = 500; SEA.S.baitOn = 'sinker'; }); }
    if (s.c >= 9 + N / 2 && !mid) { mid = true; await measure('middle'); }
    if (s.c >= 9 + N) break; }
  await measure('end'); out.secs = Math.round((Date.now() - t0) / 1000);
  // stop Auto, wait for idle, check the books: everything caught is either in the wallet or in the bag
  await p.evaluate(() => { SEA.S.auto = false; SEA.autoMark(); SEA.K.fast = 1; }); await p.waitForFunction("SEA.S.state==='idle'", null, { timeout: 120000 }); await p.waitForTimeout(2500);
  out.books = await p.evaluate(() => ({ earned: SEA.S.earned, wallet: SEA.S.wallet, bagWorth: SEA.S.bag.reduce((a, x) => a + x.beli, 0), bag: SEA.S.bag.length, pearls: SEA.S.pearls, snaps: SEA.S.snaps, escapes: SEA.S.escapes, casts: SEA.S.casts, log: Object.keys(SEA.S.log).length, rolls: SEA.S.rolls, streak: SEA.S.streak, fire: SEA.S.fire, uidDup: SEA.S.bag.length - new Set(SEA.S.bag.map(x => x.uid)).size, badItems: SEA.S.bag.filter(x => !(x.beli > 0) || !isFinite(x.beli) || !(x.kg > 0)).length }));
  out.books.diff = out.books.earned - out.books.wallet - out.books.bagWorth;
  // the bag with 150+ fish, by a real click
  const tb = Date.now(); await p.click('#bagB'); await p.waitForTimeout(1200); out.bagOpenMs = await p.evaluate(() => { const t = performance.now(); INVENTORY.refresh(); return performance.now() - t; });
  await p.screenshot({ path: __dirname + '/long_bag.png' });
  out.bagPanel = await p.evaluate(() => ({ st: INVENTORY.test.state(), cards: document.querySelectorAll('.iv-card').length, dom: document.getElementsByTagName('*').length, canv: document.getElementsByTagName('canvas').length }));
  out.bagFrames = await p.evaluate(() => new Promise(ok => { const d = []; let last = performance.now(), t0 = last; (function f(now) { d.push(now - last); last = now; if (now - t0 < 4000) requestAnimationFrame(f); else { d.shift(); d.sort((a, b) => a - b); ok({ avg: +(d.reduce((a, x) => a + x, 0) / d.length).toFixed(2), p95: +d[Math.floor(d.length * .95)].toFixed(1), max: +d[d.length - 1].toFixed(1) }); } })(last); }));
  const before = await L.money(p);
  await p.evaluate(() => INVENTORY.test.sellAll()); await p.waitForTimeout(300); await p.evaluate(() => INVENTORY.test.sellAll()); await p.waitForTimeout(300); await p.screenshot({ path: __dirname + '/long_sellall.png' });
  await p.waitForTimeout(12000); const after = await L.money(p); out.sellAll = { before, after, paid: after.wallet - before.wallet, lockedLeft: after.bagWorth, ok: Math.abs(after.wallet - before.wallet - (before.bagWorth - after.bagWorth)) < 1 };
  out.bad = bad; out.errs = errs; out.warns = warns.slice(0, 5); console.log(JSON.stringify(out, null, 1)); await b.close(); })().catch(e => { console.log('SCRIPT FAIL', e); process.exit(1); });
