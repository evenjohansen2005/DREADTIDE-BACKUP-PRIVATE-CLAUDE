// node qa/deep2.js <prefix>: the three deep-only creatures caught by hand, with a picture during the sink in each zone and of each catch; two perfect hooks in a row
const { chromium } = require('playwright');
(async () => { const pre = process.argv[2] || 'qa/deep2'; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e)));
  const shot = n => p.screenshot({ path: pre + '_' + n + '.png', clip: { x: 0, y: 0, width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(600); const out = [];
  for (const [id, t, z, y] of [['cinder', 4, 7, 5250], ['wraith', 5, 8, 5850], ['voidmaw', 6, 9, 6500]]) {
    await p.waitForFunction("SEA.S.state==='idle'", null, { timeout: 60000 }); await p.evaluate(a => { SEA.S.casts = 20; SEA.cast({ id: a[0], t: a[1], z: a[2] }); }, [id, t, z]);
    await p.waitForFunction('SEA.hk.y > ' + y, null, { timeout: 30000 }); await shot(id + '_sink'); await p.waitForFunction("SEA.S.state==='bite'", null, { timeout: 40000 }); await shot(id + '_bite');
    await p.waitForFunction('(SEA.K.t - 0) && document.querySelector("#cast") !== null'); await p.waitForTimeout(700); await p.evaluate(() => SEA.hook());
    await p.waitForFunction("SEA.S.state==='haul'"); const iv = setInterval(() => p.evaluate(() => SEA.reel()).catch(() => {}), 120); await p.waitForFunction("SEA.S.state==='show'", null, { timeout: 40000 }); clearInterval(iv); await p.waitForTimeout(2300); await shot(id + '_show');
    out.push(await p.evaluate(() => [SEA.S.pchain, document.querySelector('#sub').textContent])); for (let i = 0; i < 40 && await p.evaluate("SEA.S.state!=='idle'"); i++) { await p.mouse.click(640, 300); await p.waitForTimeout(400); } }
  console.log(JSON.stringify({ out, errs }).slice(0, 900)); await b.close(); })();
