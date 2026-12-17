// the robot test of the dressing room: node check.js   (must print errors [])
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch(), errs = [], url = 'http://127.0.0.1:8765/fxkit/pages/shared/builder/index.html'; let clicks = 0;
  for (let load = 0; load < 3; load++) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto(url); await p.waitForTimeout(500);
    const anims = ['idle', 'attack', 'cast', 'hit', 'victory', 'defeated'];
    if (load === 0) {                                   // every item of every slot, and after each tab every animation after every other
      for (const s of ['hat', 'coat', 'boots', 'trinket', 'weapon', 'aura']) { await p.click('#tab_' + s); clicks++; const n = await p.$$eval('#items .it', e => e.length); for (let i = 0; i < n; i++) { await (await p.$$('#items .it'))[i].click(); clicks++; await p.waitForTimeout(60); }
        for (const a of anims) for (const c of anims) { await p.click('#a_' + a); await p.waitForTimeout(40); await p.click('#a_' + c); clicks += 2; } }
      await p.click('#tab_look'); for (const k of ['hair', 'hairColor', 'skin', 'face', 'colorA', 'colorB']) for (let i = 0; i < 8; i++) { await p.click('#look_' + k); clicks++; await p.waitForTimeout(40); }
      for (let i = 0; i < 6; i++) { await p.click('#b_race'); await p.click('#b_style'); await p.click('#a_attack'); await p.waitForTimeout(450); clicks += 3; }
      const t0 = Date.now(); await p.click('#tab_hat'); await (await p.$$('#items .it'))[3].click(); const dt = Date.now() - t0; console.log('equip -> redrawn in ms', dt);
      await p.waitForTimeout(700); await p.screenshot({ path: process.argv[2] || 'final.png' });
    } else if (load === 1) {                            // every enemy and the boss with both phases, attacked and attacking
      for (let i = 0; i < 42; i++) { await p.click('#f_name'); await p.waitForTimeout(120); await p.click('#a_attack'); await p.waitForTimeout(160); if (await p.$('#f_phase')) { await p.click('#f_phase'); await p.click('#f_name'); await p.waitForTimeout(300); clicks += 2; } await p.click('#f_next'); clicks += 3; }
    } else {                                            // fuzz: 200 random clicks on anything clickable
      let seed = 5; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 200; i++) { const els = await p.$$('.b, #items .it'); await els[Math.floor(rnd() * els.length)].click(); clicks++; if (i % 10 === 0) await p.waitForTimeout(120); }
    }
    await p.waitForTimeout(1500); const st = await p.evaluate(() => ({ anim: ROOM.state.anim, e: ROOM.errors })); if (st.e.length) errs.push(...st.e);
    const moving = await p.evaluate(async () => { const a = ROOM.state.t; await new Promise(r => setTimeout(r, 400)); return ROOM.state.t - a; }); if (moving < 2) errs.push('stuck: the loop stopped');
    await p.close();
  }
  console.log('clicks', clicks, 'errors', JSON.stringify(errs.slice(0, 8))); await b.close(); process.exit(errs.length ? 1 : 0);
})();
