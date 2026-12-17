/* SKILLS page check: real browser 1280x720, real clicks. Writes shots/*.png and prints errors + facts.
   Run: cd "/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/skills" && NODE_PATH=$(npm root -g) node check.js */
const { chromium } = require('playwright'); const path = require('path'); const S = p => path.join(__dirname, 'shots', p);
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push('pageerror ' + e)); pg.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  pg.on('requestfailed', r => errs.push('failed ' + r.url()));
  await pg.goto('http://127.0.0.1:8765/fxkit/pages/skills/index.html?fresh=1&mute=1'); await pg.waitForFunction(() => window.SK_READY && PAGE_SKILLS.ready);
  const st = () => pg.evaluate(() => PAGE_SKILLS.test.state());
  const box = async k => { const r = await pg.locator('[data-k="' + k + '"]').boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
  const tap = async k => { const c = await box(k); await pg.mouse.click(c.x, c.y); };
  await pg.waitForTimeout(900); await pg.screenshot({ path: S('main.png') }); console.log('main', JSON.stringify(await st()));
  await tap('card-ultimate'); await pg.waitForTimeout(400); await tap('tile-fleet'); await pg.waitForTimeout(2300); await pg.screenshot({ path: S('fleet-playing.png') }); console.log('fleet', JSON.stringify(await st()));
  await tap('equip'); await pg.waitForTimeout(250); await pg.screenshot({ path: S('equip-fly.png') });
  await pg.waitForTimeout(230); await pg.screenshot({ path: S("equip-slam.png") }); await pg.waitForTimeout(120); await pg.screenshot({ path: S('equip-slam2.png') });
  await pg.waitForTimeout(1200); console.log('after equip', JSON.stringify((await st()).loadout));
  await tap('tile-awake'); await pg.waitForTimeout(2900); await pg.screenshot({ path: S('locked-tease.png') }); console.log('awake', JSON.stringify(await st()));
  await tap('tab-style'); await pg.waitForTimeout(300); await tap('tile-echoes'); await pg.waitForTimeout(1500); await pg.screenshot({ path: S('vertical.png') }); console.log('echoes', JSON.stringify(await st()));
  await tap('tab-weapon'); await pg.waitForTimeout(300); await tap('tile-snuff'); await pg.waitForTimeout(800); await pg.screenshot({ path: S('real-clip.png') });
  const small = await pg.evaluate(() => { let m = 99, w = ''; document.querySelectorAll('#sk *').forEach(n => { if (!n.childNodes.length || ![...n.childNodes].some(c => c.nodeType === 3 && c.textContent.trim())) return; const r = n.getBoundingClientRect(); if (!r.width) return; const f = parseFloat(getComputedStyle(n).fontSize); if (f < m) { m = f; w = n.textContent; } }); return m + ' "' + w + '"'; });
  console.log('smallest text', small); console.log('errors', JSON.stringify(errs)); await b.close();
})();
