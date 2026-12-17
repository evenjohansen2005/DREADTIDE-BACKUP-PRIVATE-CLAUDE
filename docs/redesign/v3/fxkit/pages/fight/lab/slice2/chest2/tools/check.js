/* chest2 checks (brief 246), on the virtual clock, no film:
   node tools/check.js <outdir>     A: no flag (wave + boss, old chest)  B: ?loot=1 alone  C: ?chest=2 honest roll, auto-open, KEEP, then a 2nd and a 3rd boss with EQUIP NOW (the "vs" line) */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const src = fs.readFileSync(path.join(__dirname, 'film.js'), 'utf8'), clockSrc = src.slice(src.indexOf('function clock()'), src.indexOf('(async () =>'));
const BASE = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html';
async function run(b, tag, q, body) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push('PAGE ' + e)); p.on('console', m => { if (m.type() === 'error') errs.push('CON ' + m.text()); }); p.on('requestfailed', r => errs.push('REQ ' + r.url()));
  await p.addInitScript(clockSrc + '; clock();'); await p.goto(BASE + q);
  const tick = n => p.evaluate(([n]) => { for (var i = 0; i < n; i++) window.__tick(1000 / 30); return window.__now(); }, [n]);
  for (let i = 0; i < 4000; i++) { await tick(2); if (await p.evaluate(() => !!(window.SLICE && SLICE.ready && window.HUD && HUD.ready && (!window.CHEST2 || CHEST2.state().ready)))) break; await p.waitForTimeout(15); }
  const shot = n => p.screenshot({ path: path.join(out, tag + '-' + n + '.png') });
  const boss = async w => { for (let i = 0; i < 300; i++) { if (await p.evaluate(w => SLICE.test.jump(w), w)) break; await tick(3); }
    for (let i = 0; i < 200; i++) { await tick(5); if (await p.evaluate(() => !!SLICE.state().boss)) break; } await tick(120); for (let i = 0; i < 200; i++) { if (await p.evaluate(() => SLICE.test.bossKill())) return await tick(0); await tick(2); } return null; };
  const res = await body({ p, tick, shot, boss }); res.tag = tag; res.errs = errs; res.slErr = await p.evaluate(() => SLICE.test.errors ? SLICE.test.errors() : null); res.ext = await p.evaluate(() => SLICE.test.extErrors ? SLICE.test.extErrors() : null);
  await p.close(); console.log(JSON.stringify(res)); return res; }
const old = async ({ p, tick, shot, boss }) => { const r = { chest2: await p.evaluate(() => typeof window.CHEST2) };
  await tick(30 * 12); r.waveAfter12s = await p.evaluate(() => SLICE.state().wave); await shot('wave');
  const k = await boss(5); r.killed = k !== null; let chestSeen = false; for (let i = 0; i < 30 * 14; i++) { await tick(1); const s = await p.evaluate(() => { const s = SLICE.state(); return { chest: !!s.chest, wave: s.wave, phase: s.phase }; }); if (s.chest && !chestSeen) { chestSeen = true; await tick(20); await shot('chest'); } if (i === 60) await shot('k2s'); r.last = s; }
  r.chestSeen = chestSeen; await shot('end'); return r; };
const st = p => p.evaluate(() => { const s = CHEST2.state(), S = window.REVEAL._S && REVEAL._S(); return { ph: s.phase, active: s.active, landed: s.landed, btn: !!(s.active && s.phase === 'card' && S && S.ui && S.ui.end && S.ui.end.on && S.t - S.ui.end.t0 > S.ui.end.btnAt), n: CHEST2.times.length, held: s.held, kept: s.kept, plan: s.plan, card: SLICE.state().cards[0], wave: SLICE.state().wave }; });
(async () => { const b = await chromium.launch();
  if (!process.env.ONLYC) { await run(b, 'A-noflag', '', old); await run(b, 'B-loot1', '?loot=1', old); }
  await run(b, 'C-chest2', '?chest=2&c2seed=11', async ({ p, tick, shot, boss }) => { const r = { rounds: [] };
    for (const [w, pick] of [[5, 'keep'], [10, 'equip'], [15, 'equip']]) { const k = await boss(w); if (k === null) { r.rounds.push({ w, noKill: true }); continue; } await tick(30); let landAt = null, claimAt = null, chose = false, s, done = false, n0 = (await st(p)).n, cardShot = false;
      for (let i = 0; i < 30 * 90 && !done; i++) { const now = await tick(1); s = await st(p);
        if (s.landed && s.ph === 'wait' && landAt === null) landAt = now; if (landAt !== null && claimAt === null && s.ph !== 'arrive' && s.ph !== 'wait') claimAt = now;   // nobody taps: it must open by itself
        if (s.btn && !cardShot) { cardShot = true; await tick(20); await shot('w' + w + '-card'); }
        if (s.btn && cardShot && !chose) { chose = true; await p.mouse.click(pick === 'keep' ? 1132 : 852, pick === 'keep' ? 656 : 652); }
        if (s.n > n0 && !s.active) done = true; }
      await tick(45); await shot('w' + w + '-back'); s = await st(p);
      r.rounds.push({ w, pick, plan: s.plan, autoOpenAfterLanding_ms: claimAt && landAt ? Math.round(claimAt - landAt) : null, killToClaim_ms: claimAt ? Math.round(claimAt - k) : null, times: await p.evaluate(() => CHEST2.times[CHEST2.times.length - 1]), held: s.held, kept: s.kept, card: s.card, wave: s.wave }); await tick(30 * 6); r.rounds[r.rounds.length - 1].waveLater = (await st(p)).wave; }
    r.c2err = await p.evaluate(() => CHEST2.errors); return r; });
  await b.close(); })();
