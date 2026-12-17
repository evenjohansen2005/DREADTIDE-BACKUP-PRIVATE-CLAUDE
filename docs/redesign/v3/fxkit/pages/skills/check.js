/* SKILLS v2 check: Chromium 1280x720, real mouse clicks on every control. Writes shots/*.png, prints facts, fails and errors.
   Run: cd "/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/skills" && NODE_PATH=$(npm root -g) node check.js */
const { chromium } = require('playwright'); const path = require('path'); const S = p => path.join(__dirname, 'shots', p);
(async () => {
  const b = await chromium.launch(); const errs = [], fails = [];
  async function page(q) { const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
    pg.on('pageerror', e => errs.push(q + ' pageerror ' + e)); pg.on('console', m => { if (m.type() === 'error') errs.push(q + ' console ' + m.text()); }); pg.on('requestfailed', r => errs.push(q + ' failed ' + r.url()));
    await pg.goto('http://127.0.0.1:8765/fxkit/pages/skills/index.html?fresh=1&mute=1' + q); await pg.waitForFunction(() => window.SK_READY && PAGE_SKILLS.ready); await pg.waitForTimeout(700); return pg; }
  const pg = await page('');
  const st = () => pg.evaluate(() => PAGE_SKILLS.test.state());
  const tap = async (k, p) => { p = p || pg; const r = await p.locator('[data-k="' + k + '"]').first().boundingBox(); if (!r) { fails.push('no box ' + k); return; } await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); };
  const ok = (c, m) => { if (!c) fails.push(m); };
  let s = await st(); console.log('main', JSON.stringify(s)); ok(s.order[0] === 'keel', 'in hand first'); ok(s.order[1] === 'haul', 'NEW second'); ok(s.order[2] === 'chain', 'nearly awakened third');
  await pg.waitForTimeout(600); await pg.screenshot({ path: S('main.png') });
  await tap('tile-chain'); await pg.waitForTimeout(1300); await tap('equip'); await pg.waitForTimeout(470); await pg.screenshot({ path: S('equip-slam.png') }); await pg.waitForTimeout(900);
  s = await st(); ok(s.loadout.WEAPON === 'chain', 'equip chain');
  await tap('tile-more'); await pg.waitForTimeout(300); await pg.screenshot({ path: S('more-to-find.png') }); ok((await st()).find, 'find opens');
  await tap('find-guillotine'); await pg.waitForTimeout(2200); await pg.screenshot({ path: S('locked-tease.png') }); s = await st(); ok(s.tease && s.sel === 'guillotine', 'tease guillotine');
  await tap('tab-crew'); await pg.waitForTimeout(400); await tap('tile-c-kuroshio'); await pg.waitForTimeout(500); await pg.screenshot({ path: S('crew.png') }); s = await st(); console.log('crew', JSON.stringify(s.order));
  await tap('tile-c-knox'); await pg.waitForTimeout(200); await tap('fav'); await tap('f-fav'); await pg.waitForTimeout(200); s = await st(); ok(s.order.sort().join() === 'c-knox,c-kuroshio', 'fav filter ' + s.order); await pg.screenshot({ path: S('filter-fav.png') }); await tap('f-fav');
  await tap('tab-fruit'); await pg.waitForTimeout(500); await pg.screenshot({ path: S('fruit.png') }); s = await st(); console.log('fruit', JSON.stringify(s.order), s.locked);
  await tap('tab-ultimate'); await pg.waitForTimeout(300); await tap('tile-more'); await pg.waitForTimeout(200); await tap('find-fleet'); await pg.waitForTimeout(600); await tap('see-awake'); await pg.waitForTimeout(2600); await pg.screenshot({ path: S('fleet-awakened-tease.png') });
  await tap('f-rarity'); await tap('f-rarity'); await pg.waitForTimeout(150); s = await st(); ok(s.filters.rar === 1, 'rarity filter'); await pg.screenshot({ path: S('filter-uncommon.png') });
  for (let i = 0; i < 6; i++) await tap('f-rarity'); await tap('f-sort'); s = await st(); ok(s.filters.sort === 1 && s.filters.rar === -1, 'sort/rar cycle ' + JSON.stringify(s.filters));
  await tap('f-owned'); s = await st(); ok(s.filters.owned, 'owned'); await tap('f-owned');
  await tap('try'); await pg.waitForTimeout(400); await pg.screenshot({ path: S('try-it.png') });
  await tap('card-weapon'); await pg.waitForTimeout(300); s = await st(); ok(s.slot === 'WEAPON', 'card tab');
  /* 100+ */
  const pm = await page('&many=1'); const sm = await pm.evaluate(() => PAGE_SKILLS.test.state()); console.log('many total', sm.total, 'rows', sm.rows); ok(sm.total >= 100, '100+');
  const box = await pm.locator('.sk-gwrap').boundingBox(); await pm.mouse.move(box.x + 100, box.y + 100); await pm.mouse.wheel(0, 300); await pm.waitForTimeout(300);
  ok((await pm.evaluate(() => PAGE_SKILLS.test.state())).scroll === 1, 'wheel scroll'); await pm.screenshot({ path: S('many.png') });
  /* the alternative take */
  const pa = await page('&alt=1'); await pa.waitForTimeout(800); await pa.screenshot({ path: S('alt.png') }); await tap('tile-chain', pa); await pa.waitForTimeout(1200); await pa.screenshot({ path: S('alt-sel.png') });
  const small = await pg.evaluate(() => { let m = 99, w = ''; document.querySelectorAll('#sk *').forEach(n => { if (![...n.childNodes].some(c => c.nodeType === 3 && c.textContent.trim())) return; const r = n.getBoundingClientRect(); if (!r.width) return; const f = parseFloat(getComputedStyle(n).fontSize); if (f < m) { m = f; w = n.textContent; } }); return m + ' "' + w + '"'; });
  console.log('smallest text', small); console.log('fails', JSON.stringify(fails)); console.log('errors', JSON.stringify(errs)); await b.close();
})();
