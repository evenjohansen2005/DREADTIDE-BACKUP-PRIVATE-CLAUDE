/* node docs/redesign/v3/fxkit/pages/fight/lab/loopB/capture.js   (from /home/user/Ny mappe)
   Makes proof.png (one still), the six frames of minute.png (shots/m0..m5.png, joined by strip.py), a real-clock minute with real clicks, and the loadout comparison played in the page. */
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/loopB/proof/index.html';
(async () => { const b = await chromium.launch(); const errs = []; const out = {};
  const open = async (qs) => { const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); await p.goto(URL + (qs || '')); await p.waitForFunction('window.PROOF && PROOF.ready'); return p; };
  /* 1. proof.png: the second chain of 3 after half a minute */
  let p = await open('?seed=21'); await p.evaluate('PROOF.run(34)'); await p.evaluate(`PROOF.until('cast', 60, function(e){return e.chain>=3})`); await p.waitForTimeout(230); await p.screenshot({ path: path.join(__dirname, 'proof.png') }); out.proofAt = (await p.evaluate('PROOF.state()')).t; await p.close();
  /* 2. six frames across one minute on Auto, nothing touched */
  p = await open('?seed=21'); out.frames = [];
  for (let w = 0; w < 6; w++) { const st = await p.evaluate('PROOF.state()'); await p.evaluate(`PROOF.run(${Math.max(0, w * 10 + 1.5 - st.t)})`); const kinds = [['cast', 'e.link'], ['mate', '1'], ['tele', '1'], ['ult', '1'], ['carry', '1'], ['cast', 'e.chain>=2']][w];
    let hit = await p.evaluate(`(function(){var h=PROOF.until('${kinds[0]}', 6, function(e){return ${kinds[1]}}); return h&&h.k;})()`); if (!hit) hit = await p.evaluate(`(function(){var h=PROOF.until(null, 2, function(e){return (e.k==='cast'&&e.link)||e.k==='mate'||e.k==='ult'||e.k==='tele'}); return h&&h.k;})()`);
    await p.waitForTimeout(260); const s2 = await p.evaluate('PROOF.state()'); out.frames.push({ t: s2.t, hit }); await p.screenshot({ path: path.join(__dirname, 'shots', 'm' + w + '.png') }); }
  out.minuteEnd = await p.evaluate('PROOF.state()'); await p.close();
  /* 3. a real minute on the real clock with a hand: click GUARD when it is white, save DEMON FINISH once */
  p = await open('?seed=5'); const t0 = Date.now(); let clicks = 0, saved = false, frames = 0;
  while (Date.now() - t0 < 60000) { const white = await p.evaluate(`document.getElementById('guard').className.indexOf('white')>=0`); if (white) { await p.waitForTimeout(420); await p.click('#guard'); clicks++; await p.waitForTimeout(700); } if (!saved && Date.now() - t0 > 20000) { await p.click('#s3'); clicks++; saved = true; } await p.waitForTimeout(60); }
  out.real = await p.evaluate('PROOF.state()'); out.real.clicks = clicks; out.real.wall = (Date.now() - t0) / 1000; await p.screenshot({ path: path.join(__dirname, 'shots', 'real60.png') }); await p.close();
  /* 4. the loadout changes the minute: three minutes of each preset, played in the page from a fresh start (island 1, the boss not called) */
  out.loadouts = {}; for (const lo of ['chain', 'noorder', 'burn', 'frost']) { p = await open('?seed=9&lo=' + lo); await p.evaluate('PROOF.st.g.farmOnly=true'); await p.evaluate('PROOF.run(60)'); const s = await p.evaluate('PROOF.state()'); out.loadouts[lo] = s.last60; await p.screenshot({ path: path.join(__dirname, 'shots', 'lo_' + lo + '.png') }); await p.close(); }
  out.errors = errs; fs.writeFileSync(path.join(__dirname, 'shots', 'capture.json'), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out)); await b.close(); })();
