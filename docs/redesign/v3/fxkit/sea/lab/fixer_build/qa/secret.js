// a secret found by a real click: the Shallows one from the idle screen, and one deeper while the hook rests in its zone. Run from fxkit/sea: node qa/secret.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [], out = {};
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForTimeout(1500); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(900);
  const pos = async (z) => p.evaluate((z) => { const s = SECRETS.list.find(q => q.z === z), r = document.getElementById('world').getBoundingClientRect(), k = r.width / 1280; return [r.left + s.x * k, r.top + (s.y - Math.round(SEA.cam.y) + 232) * k, s.name]; }, z);
  let a = await pos(0); await p.mouse.click(a[0], a[1]); await p.waitForTimeout(700); await p.screenshot({ path: 'qa/secret_0.png' });
  out.z0 = await p.evaluate(() => ({ found: Object.keys(SEA.S.secrets), pearls: SEA.S.pearls }));
  await p.evaluate(() => { SEA.S.casts = 10; SEA.S.next = 0; SEA.cast({ t: 2, z: 2 }); });
  for (let i = 0; i < 200; i++) { await p.waitForTimeout(100); a = await pos(2); if (a[1] > 140 && a[1] < 580 && await p.evaluate(() => !SEA.hk.moving)) { await p.mouse.click(a[0], a[1]); await p.waitForTimeout(900); await p.screenshot({ path: 'qa/secret_2.png' }); break; } const st = await p.evaluate(() => SEA.S.state); if (st === 'idle' && i > 20) break; }
  out.z2 = await p.evaluate(() => ({ found: Object.keys(SEA.S.secrets), pearls: SEA.S.pearls }));
  console.log(JSON.stringify({ out, errs })); await b.close();
})();
