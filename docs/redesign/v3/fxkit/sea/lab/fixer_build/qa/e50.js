// entry 50: the slim bar, the depth list with ???, pearl bubbles, the MYTHICAL wedge, panels during Auto. Run: node qa/e50.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [], out = {};
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForTimeout(1500); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(900);
  await p.screenshot({ path: 'qa/e50_idle.png' });
  out.grades = await p.evaluate(() => [.3, .45, .6, .75, .9, .95, .99, 1.01].map(v => SEA.gradeAt(v)));
  out.names0 = await p.evaluate(() => [...document.querySelectorAll('.seg')].map(e => e.getAttribute('data-n')));
  // a deep cast: count bubbles, pop each one as it shows
  await p.evaluate(() => { SEA.S.casts = 10; SEA.cast({ t: 4, z: 7 }); });
  let seen = 0, shot = false;
  for (let i = 0; i < 140; i++) { await p.waitForTimeout(100); const n = await p.evaluate(() => SEA.bubbles.length); if (n && !shot) { shot = true; await p.waitForTimeout(350); await p.screenshot({ path: 'qa/e50_bubble.png' }); }
    if (n) { await p.waitForTimeout(250); const pos = await p.evaluate(() => SEA.bubbles[0] && [SEA.bubbles[0].sx, SEA.bubbles[0].sy]); if (pos) { const r = await p.evaluate(() => { const r = document.getElementById('world').getBoundingClientRect(); return [r.left, r.top, r.width / 1280]; }); await p.mouse.click(r[0] + pos[0] * r[2], r[1] + pos[1] * r[2]); seen++; } }
    const st = await p.evaluate(() => SEA.S.state); if (st === 'bite') { await p.screenshot({ path: 'qa/e50_wheel.png' }); const t0 = Date.now(); while (await p.evaluate(() => SEA.biteP()) < .94) { if (Date.now() - t0 > 3000) break; await p.waitForTimeout(8); } await p.screenshot({ path: 'qa/e50_wheel_myth.png' }); await p.evaluate(() => { SEA.hook(); }); out.grade = await p.evaluate(() => SEA.S.grade); break; } }
  out.popped = seen; out.pearls = await p.evaluate(() => SEA.S.pearls); out.reached = await p.evaluate(() => SEA.S.reached);
  out.names1 = await p.evaluate(() => [...document.querySelectorAll('.seg')].map(e => e.getAttribute('data-n')));
  await p.waitForTimeout(600); await p.screenshot({ path: 'qa/e50_pull.png' });
  for (let i = 0; i < 120; i++) { await p.waitForTimeout(150); const st = await p.evaluate(() => SEA.S.state); if (st === 'haul') await p.evaluate(() => { SEA.reel(); }); if (st === 'idle') break; }
  // panels during Auto
  await p.evaluate(() => { SEA.S.autoOwn = true; SEA.S.auto = true; SEA.autoMark(); }); await p.waitForTimeout(2500);
  out.autoState = await p.evaluate(() => SEA.S.state);
  await p.evaluate(() => { SEA.S.pearls = 40; SEA.open('rod'); }); await p.waitForTimeout(400);
  out.panelInAuto = await p.evaluate(() => getComputedStyle(document.getElementById('panel')).display); out.stateWithPanel = await p.evaluate(() => SEA.S.state);
  await p.evaluate(() => { document.getElementById('grid').scrollTop = 9999; }); await p.waitForTimeout(200); await p.screenshot({ path: 'qa/e50_rod_auto.png' });
  await p.evaluate(() => { SEA.close(); }); await p.waitForTimeout(300); out.afterClose = await p.evaluate(() => [SEA.S.state, SEA.S.panelOpen]);
  console.log(JSON.stringify({ out, errs })); await b.close();
})();
