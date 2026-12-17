// node check.js : the robot. Loads the dressing room 3 times, clicks every tab and card, every animation after every other, fights the boss through phase 2, then a 200-action random-click fuzz. Must print errors [].
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch(), errs = []; let clicks = 0;
  for (let load = 0; load < 3; load++) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_|Failed to load/.test(m.text())) errs.push(m.text()); });
    await p.goto('http://127.0.0.1:8765/fxkit/pages/shared/lab/paperdoll/index.html'); await p.waitForTimeout(500);
    if (load === 0) await p.screenshot({ path: __dirname + '/final.png' });
    const slots = ['hat', 'coat', 'boots', 'trinket', 'weapon', 'aura'];
    if (load === 0) { for (const s of slots) { await p.click(`[data-slot=${s}]`); const n = await p.locator('.card').count(); for (let i = 0; i < n; i++) { await p.locator('.card').nth(i).click(); clicks++; } }
      const an = ['idle', 'attack', 'cast', 'hit', 'victory', 'defeated']; for (const a of an) for (const c of an) { await p.click('#anim_' + a); await p.click('#anim_' + c); await p.click('#foe_anim'); clicks += 3; }
      for (const b2 of ['race', 'stance', 'body', 'skin', 'hair', 'dye']) for (let i = 0; i < 5; i++) { await p.click('#' + b2); await p.click('#anim_attack'); clicks += 2; } await p.click('#random'); await p.screenshot({ path: __dirname + '/tmp/room_dressed.png' }); }
    if (load === 1) { let ph2 = false, dead = false; for (let i = 0; i < 14 && !dead; i++) { await p.click('#fight'); clicks++; await p.waitForTimeout(2600); const st = await p.evaluate(() => ({ ph: DRESS.S.phase, a: DRESS.S.f.anim })); if (st.ph === 2 && !ph2) { ph2 = true; await p.screenshot({ path: __dirname + '/tmp/room_phase2.png' }); } if (st.a === 'defeated') dead = true; }
      console.log('boss reached phase 2:', ph2, ' boss defeated:', dead); if (!ph2 || !dead) errs.push('fight did not finish'); await p.screenshot({ path: __dirname + '/tmp/room_win.png' }); }
    if (load === 2) { for (let i = 0; i < 200; i++) { await p.mouse.click(Math.random() * 1280, Math.random() * 720); clicks++; if (i % 40 === 0) await p.waitForTimeout(150); } await p.waitForTimeout(3000);
      const st = await p.evaluate(() => ({ busy: DRESS.S.busy, e: DRESS.S.errors, t: DRESS.S.tick })); await p.waitForTimeout(500); const t2 = await p.evaluate(() => DRESS.S.tick); if (t2 <= st.t) errs.push('clock stopped'); errs.push(...st.e); await p.screenshot({ path: __dirname + '/tmp/room_fuzz.png' }); }
    await p.close();
  }
  console.log('clicks', clicks, 'errors', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
