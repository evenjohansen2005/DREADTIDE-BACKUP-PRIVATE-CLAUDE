// node qa/six.js <prefix>: catch each of the six zone creatures by hand (crab, manowar, nautilus, brasshat, dumbo, bonejaw); a picture at the bite and at the reveal
const { chromium } = require('playwright');
(async () => { const pre = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e)));
  const shot = n => p.screenshot({ path: pre + '_' + n + '.png', clip: { x: 0, y: 0, width: 1280, height: 720 } }); const out = [];
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(600); await p.evaluate(() => { SEA.S.casts = 20; });
  for (const [id, t, z] of [['crab', 1, 1], ['manowar', 2, 2], ['nautilus', 3, 3], ['brasshat', 3, 4], ['dumbo', 4, 5], ['bonejaw', 5, 6]]) {
    await p.waitForFunction("SEA.S.state==='idle' && SEA.K.t > SEA.S.next + 200", null, { timeout: 90000 }); await p.waitForTimeout(400); await p.evaluate(a => { SEA.cast({ id: a[0], t: a[1], z: a[2] }); }, [id, t, z]);
    await p.waitForFunction("SEA.S.state==='bite'", null, { timeout: 60000 }); await p.waitForFunction('SEA.biteP() >= .7'); await shot(id + '_bite'); await p.evaluate(() => { SEA.hook(); });
    await p.waitForFunction("SEA.S.state==='haul'"); const iv = setInterval(() => p.evaluate(() => { SEA.reel(); }).catch(() => {}), 120); await p.waitForFunction("SEA.S.state==='show'", null, { timeout: 40000 }); clearInterval(iv); await p.waitForTimeout(1900); await shot(id + '_show'); out.push(await p.evaluate(() => document.querySelector('#sub').textContent)); }
  console.log(JSON.stringify({ out, log: await p.evaluate("document.querySelector('#logB') && document.querySelector('#logB').textContent"), errs }).slice(0, 700)); await b.close(); })();
