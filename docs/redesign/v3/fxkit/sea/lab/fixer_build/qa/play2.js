// plays a forced catch and takes pictures at game states: node play2.js <prefix> '<force json>' <variant>
const { chromium } = require('playwright');
(async () => {
  const [pre, force, fv] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY', null, { timeout: 15000 });
  await p.evaluate(() => SEA.begin()); await p.waitForTimeout(300);
  await p.evaluate(([f, v]) => { SEA.S.forceV = v; SEA.cast(f); }, [JSON.parse(force), +fv]);
  const shot = n => p.screenshot({ path: pre + '_' + n + '.png', clip: { x: 0, y: 0, width: 1280, height: 720 } });
  await p.waitForFunction("SEA.S.state==='bite'", null, { timeout: 20000 }); await p.waitForTimeout(650); await shot('1bite'); await p.evaluate(() => SEA.hook());
  await p.waitForFunction("SEA.S.state==='show'", null, { timeout: 20000 }); await p.waitForTimeout(500); await shot('2up'); await p.waitForTimeout(900); await shot('3name'); await p.waitForTimeout(1500); await shot('4pay');
  await p.waitForFunction("SEA.S.state==='idle'", null, { timeout: 20000 }); await p.evaluate(() => SEA.open('log')); await p.waitForTimeout(300); await shot('5log');
  console.log('errors', JSON.stringify(errs).slice(0, 1500)); await b.close();
})();
