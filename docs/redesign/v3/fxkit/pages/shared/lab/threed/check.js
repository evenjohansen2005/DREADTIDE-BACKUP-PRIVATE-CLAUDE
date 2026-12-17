// node check.js : the robot test of the dressing room. Must print errors [].
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const b = await chromium.launch(); const errs = []; let clicks = 0;
  for (let load = 0; load < 3; load++) { const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto('http://127.0.0.1:8765/fxkit/pages/shared/lab/threed/index.html'); await p.waitForFunction(() => window.DRESS && document.querySelectorAll('.tile').length > 0);
    if (load === 0) { // every tab, every tile, then every animation after every tile of one tab
      const tabs = await p.$$('#tabs .b'); for (let t = 0; t < tabs.length; t++) { await (await p.$$('#tabs .b'))[t].click(); const n = (await p.$$('.tile')).length; for (let i = 0; i < n; i++) { await (await p.$$('.tile'))[i].click(); clicks++; await p.waitForTimeout(40); } }
      for (const a of await p.$$('#anims .b')) { await a.click(); clicks++; await p.waitForTimeout(900); }
      for (let i = 0; i < 7; i++) { await p.click('#fnext'); await p.click('#ph2'); for (const a of ['ATTACK', 'FOE HITS', 'VICTORY', 'DEFEAT']) { await p.click('#anims .b:text-is("' + a + '")'); await p.waitForTimeout(350); clicks++; } }
      for (const l of await p.$$('#look .b')) for (let i = 0; i < 6; i++) { await l.click(); clicks++; await p.waitForTimeout(30); }
      await p.screenshot({ path: __dirname + '/final.png' });
    } else { // random fuzz: 150 clicks anywhere on a control, also mid-animation
      let seed = 99 + load; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
      for (let i = 0; i < 150; i++) { const els = await p.$$('.b, .tile'); await els[Math.floor(rnd() * els.length)].click(); clicks++; if (i % 10 === 0) await p.waitForTimeout(120); }
    }
    const st = await p.evaluate(() => ({ e: window.DRESS.state.errors, anim: window.DRESS.state.anim })); errs.push(...st.e); await p.waitForTimeout(1200);
    const alive = await p.evaluate(() => { const t = window.DRESS.state.tick; return new Promise(r => setTimeout(() => r(window.DRESS.state.tick > t), 600)); }); if (!alive) errs.push('stuck: animation clock stopped on load ' + load);
    await p.close(); }
  console.log('clicks', clicks, 'errors', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0); })();
