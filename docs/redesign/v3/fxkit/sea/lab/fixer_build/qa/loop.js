// node qa/loop.js <prefix>: one cast to the Void by hand: pictures of the sink through the new zones, the ring, the pull with taps, the breach; and the times
const { chromium } = require('playwright');
(async () => { const pre = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e)));
  const shot = n => p.screenshot({ path: pre + '_' + n + '.png', clip: { x: 0, y: 0, width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(600);
  await p.evaluate(() => { SEA.S.casts = 20; SEA.cast({ z: 9 }); }); const t0 = Date.now(); await p.waitForTimeout(330); await shot('wind'); await p.waitForTimeout(500); await shot('throw'); await p.waitForTimeout(560); await shot('impact');
  await p.waitForFunction('SEA.hk.y > 1100'); await shot('sink'); await p.waitForFunction('SEA.hk.y > 5300'); await shot('vents'); await p.waitForFunction('SEA.hk.y > 5800'); await shot('grave'); await p.waitForFunction('SEA.hk.y > 6400'); await shot('void');
  const tSink = Date.now() - t0; await p.waitForFunction("SEA.S.state==='bite'", null, { timeout: 30000 }); await p.waitForTimeout(650); await shot('ring'); await p.evaluate(() => SEA.hook());
  await p.waitForFunction("SEA.S.state==='haul'"); const t1 = Date.now(); await p.waitForTimeout(500); for (let i = 0; i < 6; i++) { await p.evaluate(() => SEA.reel()); await p.waitForTimeout(90); } await shot('pull');
  const iv = setInterval(() => p.evaluate(() => SEA.reel()).catch(() => {}), 140); await p.waitForFunction("SEA.S.state==='show'", null, { timeout: 40000 }); clearInterval(iv); const tPull = Date.now() - t1; await p.waitForTimeout(250); await shot('breach'); await p.waitForTimeout(1700); await shot('show');
  console.log(JSON.stringify({ sinkMs: tSink, pullMs: tPull, errs }).slice(0, 600)); await b.close(); })();
