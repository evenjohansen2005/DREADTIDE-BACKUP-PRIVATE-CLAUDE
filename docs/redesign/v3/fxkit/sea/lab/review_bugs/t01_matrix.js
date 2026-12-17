// every panel button clicked by a real mouse click in every state. node t01_matrix.js [part] [parts]   (splits the list so two can run side by side)
const L = require('./lib'); const fs = require('fs'); const part = +process.argv[2] || 0, parts = +process.argv[3] || 1;
const BTN = ['#bagB', '#logB', '#questB', '#baitB', '#rodB', '#pearl', '#autoB', '#wx'];
const STATES = ['start', 'idle', 'cool', 'sink', 'dive', 'bite', 'haul', 'show', 'chest', 'ice', 'auto_sink', 'auto_bite', 'auto_show', 'panel_bag', 'panel_rod', 'trial_sink'];
const snap = p => p.evaluate(() => { const S = SEA.S, lh = document.getElementById('logHost'), r = lh && lh.firstElementChild; return { st: S.state, pan: !!S.panelOpen, want: S.wantPanel || null, auto: !!S.auto, trial: S.trial || 0, disp: document.getElementById('panel').style.display, mod: r ? r.className.split(' ')[0] : null, sheet: document.getElementById('sheet').style.display !== 'none' ? document.getElementById('sheetT').textContent : null, startUp: document.getElementById('start').style.display !== 'none', castT: document.getElementById('castT').textContent, bodyPan: document.body.classList.contains('pan') }; });
async function reach(p, s) {
  await p.evaluate(() => { const S = SEA.S; S.casts = 10; S.pearls = 60; S.wallet = 3e6; for (let i = 0; i < 3; i++) S.bag.push({ uid: ++S.uid, id: 'sardine', v: 0, kg: 1, beli: 1000, lock: false, t: Date.now() }); SEA.close(); });
  const until = async (f, q, pre) => { await p.evaluate(([q, pre]) => { SEA.K.fast = 4; if (pre === 'auto') { SEA.S.autoOwn = true; SEA.S.auto = true; SEA.autoMark(); } else if (pre === 'trial') { SEA.S.trial = 5; SEA.S.trialW0 = 0; SEA.S.auto = true; SEA.autoMark(); } else { SEA.S.next = 0; SEA.cast(q); } }, [q, pre]);
    for (let i = 0; i < 4000; i++) { const r = await p.evaluate((f) => { const S = SEA.S; if (S.state === 'bite' && !S.auto && f !== 'bite' && SEA.biteP() > .75) SEA.hook(); const ok = { sink: S.state === 'fly' && SEA.hk.moving && SEA.hk.y > 250, dive: S.state === 'dive', bite: S.state === 'bite', haul: S.state === 'haul', show: S.state === 'show', chest: S.state === 'show' && document.getElementById('castT').textContent === 'TAP!', ice: S.state === 'ice' }[f]; if (ok) SEA.K.fast = 1; return ok; }, f); if (r) return; await p.waitForTimeout(15); } throw new Error('state not reached ' + s); };
  if (s === 'start' || s === 'idle') return;
  if (s === 'cool') return p.evaluate(() => { SEA.S.next = SEA.K.t + 4000; });
  if (s === 'sink') return until('sink', { t: 2, z: 3 }); if (s === 'dive') return until('dive', { t: 1, z: 1, dive: 1 }); if (s === 'bite') return until('bite', { t: 1 }); if (s === 'haul') return until('haul', { t: 3, z: 3 });
  if (s === 'show') return until('show', { t: 0 }); if (s === 'chest') return until('chest', { kind: 'chest' }); if (s === 'ice') return until('ice', { t: 1, v: 5 });
  if (s === 'auto_sink') return until('sink', null, 'auto'); if (s === 'auto_bite') return until('bite', null, 'auto'); if (s === 'auto_show') return until('show', null, 'auto'); if (s === 'trial_sink') return until('sink', null, 'trial');
  if (s === 'panel_bag') { await p.click('#bagB'); return p.waitForTimeout(500); } if (s === 'panel_rod') { await p.click('#rodB'); return p.waitForTimeout(500); }
}
const closeX = async (p) => { const pt = await p.evaluate(() => { let e = null; const sh = document.getElementById('sheet'); if (sh.style.display !== 'none' && document.getElementById('panel').style.display !== 'none') e = document.getElementById('close'); else e = [...document.querySelectorAll('#logHost *')].find(x => x.children.length === 0 && x.textContent.trim() === 'X'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); if (!pt) return false; await p.mouse.click(pt[0], pt[1]); await p.waitForTimeout(350); return true; };
(async () => { const rows = [], out = __dirname + '/t01_matrix_' + (process.env.TAG || part) + '.json'; let k = -1;
  for (const s of STATES) for (const bsel of BTN) { k++; if (k < (+process.env.START || 0) || k % parts !== part) continue; const row = { s, b: bsel }; let ctx;
    try { ctx = await L.launch(); const { p, errs } = ctx; if (s !== 'start') await L.start(p); await reach(p, s);
      const tgt = await p.evaluate((bsel) => { const e = document.querySelector(bsel), r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y); return { x, y, top: top ? (top.id || top.className || top.tagName) + '<' + (top.closest('[id]') ? top.closest('[id]').id : '') : null, hit: !!top && (top === e || e.contains(top)), op: getComputedStyle(e).opacity }; }, bsel);
      row.top = tgt.top; row.hit = tgt.hit; row.op = tgt.op; row.before = await snap(p); await p.mouse.click(tgt.x, tgt.y); await p.waitForTimeout(450); row.after = await snap(p);
      if (s === 'start') { rows.push(row); await ctx.b.close(); continue; }
      const isAuto = row.after.auto; let closed1 = null;
      if (row.after.pan && isAuto) { await p.evaluate(() => { SEA.K.fast = 3; }); await p.waitForTimeout(6000); row.behind = await snap(p); await p.screenshot({ path: __dirname + '/shots/m_' + s + '_' + bsel.slice(1) + '.png' }).catch(() => {}); closed1 = await closeX(p); row.closed1 = closed1; row.afterClose1 = await snap(p); }
      else if (row.after.pan) { await p.screenshot({ path: __dirname + '/shots/m_' + s + '_' + bsel.slice(1) + '.png' }).catch(() => {}); row.closed1 = await closeX(p); row.afterClose1 = await snap(p); }
      await p.evaluate(() => { SEA.S.auto = false; SEA.S.trial = 0; SEA.autoMark(); SEA.K.fast = 4; });
      // let the cast end (hooks only, no taps on the page)
      const t0 = Date.now(); let fin = null; for (;;) { const r = await p.evaluate(() => { const S = SEA.S; if (S.state === 'bite' && SEA.biteP() > .75) SEA.hook(); if (S.state === 'haul') SEA.reel(); if (S.state === 'dive') SEA.dive(); return { st: S.state, pan: !!S.panelOpen, want: S.wantPanel || null, cool: SEA.K.t < S.next }; }); if (r.pan || (r.st === 'idle' && !r.want && !r.cool)) { fin = r; break; } if (Date.now() - t0 > 60000) { row.STUCK = r; break; } await p.waitForTimeout(40); }
      await p.evaluate(() => { SEA.K.fast = 1; }); await p.waitForTimeout(700); row.end = await snap(p);
      if (row.end.pan) { await p.screenshot({ path: __dirname + '/shots/m_' + s + '_' + bsel.slice(1) + '_late.png' }).catch(() => {}); row.closed2 = await closeX(p); row.afterClose2 = await snap(p); }
      const fx = await snap(p); if (fx.pan) { row.FORCED_CLOSE = 1; await p.evaluate(() => SEA.close()); }
      if ((await snap(p)).startUp) row.START_BACK = 1;
      try { await p.evaluate(() => { SEA.K.fast = 4; }); await L.playCast(p, { t: 0 }, { timeout: 40000, noSkip: true }); row.castAfter = 'ok'; } catch (e) { row.castAfter = 'FAIL ' + e.message; }
      row.bad = await L.badText(p); row.errs = errs.slice(); row.money = await L.money(p);
    } catch (e) { row.EXC = String(e.message || e).slice(0, 300); }
    rows.push(row); fs.writeFileSync(out, JSON.stringify(rows, null, 1)); if (ctx) await ctx.b.close().catch(() => {}); console.log(k, s, bsel, row.EXC || row.STUCK ? 'PROBLEM' : 'done'); }
  console.log('finished'); })();
