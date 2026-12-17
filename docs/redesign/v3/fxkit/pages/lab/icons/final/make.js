/* node docs/redesign/v3/fxkit/pages/lab/icons/final/make.js [--scene]   (run from the project root; needs the preview server on :8765)
   1. deck_scene.png (only if missing, or with --scene): one frame of the openings toy (O3, 26 s in, the shared fight) at 844 x 390,
      with the toy's own HUD (skill icons, coin counter, TAP/YOU marks) switched off, saved as its 422 x 195 art pixels.
   2. sheet.png, tiny.png, on_deck.png, key.txt from index.html, and prints page errors. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const dir = __dirname, HOST = 'http://127.0.0.1:8765', BASE = HOST + '/fxkit/pages/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const sceneFile = path.join(dir, 'deck_scene.png');
  if (process.argv.includes('--scene') || !fs.existsSync(sceneFile)) {
    const p = await b.newPage({ viewport: { width: 844, height: 390 } });
    p.on('pageerror', e => errs.push('scene: ' + e));
    await p.route('**/openings/toy.js', async r => { const res = await r.fetch(); let s = await res.text();
      const a = 'drawIcons(L); drawAsk(L, t); drawYou(L, t);'; if (!s.includes(a)) throw new Error('toy.js HUD line changed');
      s = s.replace(a, '').replace('if (S.hud.counter) { var ca', 'if (false) { var ca');
      await r.fulfill({ response: res, body: s, headers: { ...res.headers(), 'content-type': 'application/javascript' } }); });
    await p.goto(BASE + 'fight/lab/core/openings/index.html?o=3');
    await p.waitForFunction(() => window.TOY && window.TOY.ready, null, { timeout: 60000 });
    const url = await p.evaluate(() => { TOY.sound(false); TOY.pause(true); TOY.advance(26000);
      document.getElementById('bar').style.display = 'none';
      const d = document.getElementById('toy'), c = document.createElement('canvas'); c.width = 422; c.height = 195; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      g.drawImage(d, 0, 0, d.width, d.height, 0, 0, 422, 195); return c.toDataURL(); });
    fs.writeFileSync(sceneFile, Buffer.from(url.split(',')[1], 'base64')); await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(BASE + 'lab/icons/final/index.html'); await p.waitForFunction(() => window.ICONPAGE && ICONPAGE.hasDeck(), null, { timeout: 20000 });
  for (const f of ['plaque', 'key', 'tile']) { await p.evaluate(f => ICONPAGE.setFrame(f), f); await p.waitForTimeout(200); }
  const out = await p.evaluate(() => { const P = window.ICONPAGE, K = window.ICONKIT;
    return { sheet: P.sheet().toDataURL(), tiny: P.tiny().toDataURL(), deck: P.onDeckSheet().toDataURL(),
      key: K.order.map((id, i) => (i + 1) + '\t' + id + '\t' + K.defs[id].label) }; });
  for (const k of ['sheet', 'tiny']) fs.writeFileSync(path.join(dir, k + '.png'), Buffer.from(out[k].split(',')[1], 'base64'));
  fs.writeFileSync(path.join(dir, 'on_deck.png'), Buffer.from(out.deck.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(dir, 'key.txt'), '# tiny.png number -> meaning (brief 044). 1-32 = the set (redrawn icons shown with take a); 33-54 = takes b and c of the redrawn icons.\n# a / b / c is drawing order, NOT a ranking. SOUND OFF and AUTO OFF are the off-states of take a.\n' + out.key.join('\n') + '\n');
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(300);
  console.log('page errors:', errs.length, errs.slice(0, 5));
  await b.close();
})();
