/* PICK SHEETS: probe + check + pictures (brief 070). Run from "/home/user/Ny mappe" with the preview server on 8765:
   node docs/redesign/v3/fxkit/pages/fight/lab/picks/shoot.js --probe   plays every item of the 5 lanes alone (its own ?item= load once per
                                                                          lane, then play(id) 2.5 s each), writes items.js (items + left out + why)
   node docs/redesign/v3/fxkit/pages/fight/lab/picks/shoot.js           1280x720: each tab, 3 tiles opened large and closed, 2 stars per tab,
                                                                          COPY, fps with 4 live previews; writes tab-1..5.png, large.png, check.txt */
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, ROOT = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/';
const LANES = [['p1', 'p1-numbers', 'P1'], ['p3', 'p3-enemy-attacks', 'P3'], ['p4', 'p4-defence', 'P4DEFENCE'], ['p5', 'p5-finishers', 'P5'], ['p10', 'p10-states', 'P10STATES']];
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(), args = process.argv.slice(2);
  if (args.includes('--probe')) {
    const out = {};
    for (const [key, dir, api] of LANES) {
      const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); let errs = [];
      p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
      p.on('requestfailed', r => errs.push('failed ' + r.url()));
      await p.goto(ROOT + 'parts/' + dir + '/index.html?clean=1'); await p.waitForFunction(a => window[a] && window[a].ready, api, { timeout: 180000 });
      const items = await p.evaluate(a => { const it = window[a].items; return (typeof it === 'function' ? it() : it).map(i => ({ id: i.id, name: i.name })); }, api);
      const res = { items: [], left: [] };
      for (let i = 0; i < items.length; i++) {
        const it = items[i]; errs = []; const e0 = await p.evaluate(a => window[a].errors().length, api);
        let thrown = null; try { const ok = await p.evaluate(([a, id]) => window[a].play(id), [api, it.id]); if (ok === false) thrown = 'play() returned false'; } catch (e) { thrown = String(e.message).split('\n')[0]; }
        await wait(2500);
        const e1 = await p.evaluate(a => window[a].errors().slice(), api);
        const why = thrown || errs[0] || (e1.length > e0 ? 'lane errors(): ' + e1[e0] : null);
        if (why) res.left.push({ id: it.id, name: it.name, idx: i, why: String(why).slice(0, 200) }); else res.items.push({ id: it.id, name: it.name, idx: i });
      }
      out[key] = res; console.log(key, 'items', res.items.length, 'left out', res.left.length, res.left.map(l => l.id + ': ' + l.why).join(' | ')); await p.close();
    }
    fs.writeFileSync(path.join(DIR, 'items.js'), '/* written by shoot.js --probe ' + new Date().toISOString() + ': every lane item played alone 2.5 s; left = errored, not shown */\nwindow.PICK_ITEMS = ' + JSON.stringify(out, null, 1) + ';\n');
    await b.close(); return;
  }
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), E = { page: [], console: [], failed: [] };
  p.on('pageerror', e => E.page.push(e.message)); p.on('console', m => { if (m.type() === 'error') E.console.push(m.text()); }); p.on('requestfailed', r => E.failed.push(r.url() + ' ' + (r.failure() || {}).errorText));
  p.on('response', r => { if (r.status() >= 400) E.failed.push(r.status() + ' ' + r.url()); });
  await p.goto(ROOT + 'picks/index.html'); await p.waitForFunction(() => window.PICKS && PICKS.ready);
  const rows = [], liveReady = async () => { await p.waitForFunction(() => PICKS.live() >= Math.min(4, PICKS.tiles().length), null, { timeout: 120000 }).catch(() => {}); };
  let fps = null;
  for (let t = 1; t <= 5; t++) {
    await p.click('#tabs button:nth-child(' + t + ')'); await wait(300); await liveReady(); await wait(2500);
    const n = await p.evaluate(() => PICKS.tiles().length), live = await p.evaluate(() => PICKS.live());
    await p.screenshot({ path: path.join(DIR, 'tab-' + t + '.png') });
    if (t === 1) fps = await p.evaluate(() => new Promise(r => { const f0 = [...document.querySelectorAll('iframe.live')].map(f => f.contentWindow.__pick.frames); let n = 0; const t0 = performance.now();
      (function f() { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r({ page: Math.round(n / 3), frames: [...document.querySelectorAll('iframe.live')].map((fr, i) => Math.round((fr.contentWindow.__pick.frames - f0[i]) / 3)), live: PICKS.live() }); })(); }));
    for (const k of [0, 5, 2]) {
      const tiles = await p.$$('.tile'); if (!tiles[k]) continue; await tiles[k].scrollIntoViewIfNeeded(); await tiles[k].click({ position: { x: 150, y: 120 } });
      await p.waitForSelector('#bigwrap iframe.show', { timeout: 120000 }).catch(() => {}); await wait(k === 0 ? 3500 : 1200);
      if (t === 4 && k === 0) await p.screenshot({ path: path.join(DIR, 'large.png') });
      const bl = await p.evaluate(() => PICKS.live()); if (bl > 4) rows.push('tab ' + t + ' LIVE OVER LIMIT in large view: ' + bl);
      if (k === 5) await p.keyboard.press('Escape'); else await p.click('#back'); await wait(300);
    }
    await p.evaluate(() => document.getElementById('grid').scrollTop = 0); await wait(300);
    for (const k of [1, 3]) await p.click('.tile:nth-child(' + (k + 1) + ') .star');
    const left = await p.evaluate(t => { const k = PICKS.lanes[t - 1].key; return (window.PICK_ITEMS[k].left || []).map(l => l.id); }, t);
    rows.push('tab ' + t + ': ' + n + ' items shown, ' + left.length + ' left out' + (left.length ? ' (' + left.join(', ') + ')' : '') + ', live previews ' + live);
  }
  await p.click('#copy'); await wait(400);
  const picks = await p.evaluate(() => ({ n: PICKS.picks().length, bar: document.getElementById('pcount').textContent, text: PICKS.text() }));
  const fe = await p.evaluate(() => PICKS.frameErrors.slice()), le = await p.evaluate(() => PICKS.laneErrors());
  rows.push('picks: ' + picks.bar + '\n' + picks.text);
  rows.push('fps with 4 live previews (tab 1, headless): page ' + fps.page + ', in each iframe ' + fps.frames.join('/') + ', live ' + fps.live);
  rows.push('ERRORS page=' + E.page.length + ' console=' + E.console.length + ' failed=' + E.failed.length + ' frameErrors=' + fe.length + ' laneErrors=' + le.length);
  const all = rows.join('\n'); console.log(all); fs.writeFileSync(path.join(DIR, 'check.txt'), new Date().toISOString() + '\n' + all + '\n' + JSON.stringify({ E, fe, le }, null, 1));
  await b.close();
})();
