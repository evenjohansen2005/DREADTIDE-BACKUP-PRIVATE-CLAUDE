/* FIGHT half: scripted run. Usage (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/slice/run-fight.js 1280 720 [nohud]
   Writes shots to slice/shots-<W>/ and a JSON report slice/run-<W>.json. One browser at a time. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const W = +process.argv[2] || 1280, H = +process.argv[3] || 720, NOHUD = process.argv[4] === 'nohud';
const DIR = path.join(__dirname, 'shots-' + W); fs.mkdirSync(DIR, { recursive: true });
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/slice/index.html';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  const bad = { pageerror: [], console: [], failed: [] };
  p.on('pageerror', e => bad.pageerror.push(String(e.message)));
  p.on('console', m => { if (m.type() === 'error') bad.console.push(m.text().slice(0, 300)); });
  p.on('requestfailed', r => bad.failed.push(r.url())); p.on('response', r => { if (r.status() >= 400) bad.failed.push(r.status() + ' ' + r.url()); });
  if (NOHUD) await p.route(/hud(-icons)?\.(js|css)$/, r => r.fulfill({ status: 200, body: '', contentType: r.request().url().endsWith('css') ? 'text/css' : 'application/javascript' }));
  const st = () => p.evaluate(() => { const s = SLICE.state(); return s; });
  const shot = async n => { await p.screenshot({ path: path.join(DIR, n + '.png') }); };
  const until = async (fn, ms, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 30 }); return true; } catch (e) { return false; } };
  const rep = { size: W + 'x' + H, reached: {} };
  const t0 = Date.now(); await p.goto(URL, { waitUntil: 'commit' });
  await until(() => window.SLICE && SLICE.ready && SLICE.state().t > 0.05, 8000); rep.runningAfterMs = Date.now() - t0;
  rep.pageStartMs = await p.evaluate(() => Math.round(performance.now() - SLICE.state().t * 1000));
  /* the first 5 seconds: 12 frames */
  for (let i = 0; i < 12; i++) { await until(t => SLICE.state().t >= t, 4000, 0.3 + i * 0.42); await shot('f' + String(i).padStart(2, '0')); }
  /* waves 2-4 at 3x, two frames in the together wave */
  await p.evaluate(() => SLICE.test.fast(1)); await until(() => SLICE.state().wave >= 2 && SLICE.test.foes().filter(f => !f.dead && f.finish).length >= 2, 20000); await shot('w-finish');
  await until(() => !!SLICE.state().clip, 6000); await p.waitForTimeout(350); await shot('w-clip');
  await p.evaluate(() => SLICE.test.fast(3));
  await until(() => SLICE.state().wave >= 4, 40000); await p.evaluate(() => SLICE.test.fast(1)); await p.waitForTimeout(2500); await shot('w-elite'); await p.evaluate(() => SLICE.test.fast(3));
  /* the boss at 1x: 6 frames */
  await until(() => SLICE.state().phase === 'boss', 60000); await p.evaluate(() => SLICE.test.fast(1)); rep.reached.boss = (await st()).phase === 'boss';
  { /* event-driven: stage 1, stage change, stage 2 skill, stage 3 slam, crew down, death in 3 frames */
    const seen = {}, t0b = Date.now(); const T = {};
    const once = async (k, cond, delay, name) => { if (seen[k] || !cond) return; if (!T[k]) T[k] = Date.now(); if (Date.now() - T[k] >= delay) { seen[k] = 1; await shot(name); } };
    while (Date.now() - t0b < 90000) {
      const q = await p.evaluate(() => { const s = SLICE.state(); return { ph: s.phase, b: SLICE.test.boss(), crew: SLICE.test.crew(), ci: SLICE.test.clipInfo(), clip: !!s.clip }; });
      const el = Date.now() - t0b, B = q.b || {};
      await once('enter', el > 500, 0, 'b0-enter');
      await once('s1', el > 2600 && !q.ci && B.seg === 0, 0, 'b1-stage1');
      if (B.brk) rep.reached.break = true;
      await once('chg', B.st === 'roar', 320, 'b2-change');
      await once('skill', B.seg >= 1 && B.move === 'bell' && B.st === 'recover', 200, 'b3-skill');
      await once('slam', B.seg === 2 && B.move === 'slam' && B.st === 'tell', 1300, 'b4-slam');
      await once('crew', q.crew.some(c => c.down) && !q.ci, 350, 'b5-crewdown');
      if (q.ci && q.ci.death) { await once('d1', true, 120, 'b6-death1'); await once('d2', q.ci.dieT >= 0, 60, 'b7-death2'); await once('d3', q.ci.dieT >= 0, 520, 'b8-death3'); }
      if (q.ph === 'reward' && !q.ci) { rep.reached.reward = true; await p.waitForTimeout(450); await shot('b9-reward'); break; }
      await p.waitForTimeout(25);
    }
    rep.bossShots = Object.keys(seen);
  }
  rep.statsFirstSea = await p.evaluate(() => SLICE.test.stats());
  /* roll */
  rep.rollBefore = await p.evaluate(() => { const s = SLICE.state(); return { unlocked: s.roll.unlocked, cost: s.roll.cost, coins: s.coins, canAfford: s.roll.canAfford }; });
  await until(() => SLICE.state().phase === 'fight' && !SLICE.state().clip, 8000);
  rep.roll = await p.evaluate(() => SLICE.roll()); rep.reached.rollPhase = await until(() => SLICE.state().phase === 'roll', 4000); await p.waitForTimeout(1250); await shot('r-roll');
  rep.reached.rolled = await until(() => SLICE.state().cards[2].isNew, 4000); rep.newCard = (await st()).cards[2].name;
  /* MANUAL: every card tapped, the new one included */
  await p.evaluate(() => { SLICE.setAuto(false); SLICE.test.fast(2); }); rep.taps = {};
  for (const i of [2, 0, 1, 3]) { await until(i => SLICE.state().cards[i].ready && SLICE.test.foes().some(f => !f.dead && f.st === 'idle'), 40000, i); const r = await p.evaluate(i => SLICE.tap(i), i); await until(i => { const c = SLICE.state().clip; return c && c.card === i; }, 6000, i); await p.evaluate(() => SLICE.test.fast(1)); await p.waitForTimeout(420); await shot('m-card' + i); await p.evaluate(() => SLICE.test.fast(2)); rep.taps[i] = r; await until(() => !SLICE.state().clip, 6000); }
  rep.deadtap = await p.evaluate(() => SLICE.tap(0));
  /* drip mode, 2x, sizes */
  await p.evaluate(() => { SLICE.setAuto(true); SLICE.test.fast(1); SLICE.setWaveMode('drip'); SLICE.setSpeed(2); }); await p.waitForTimeout(4000); await shot('d-drip'); rep.reached.drip = (await st()).waveMode === 'drip' && (await st()).speed === 2;
  await p.evaluate(() => { SLICE.setWaveMode('together'); SLICE.setSpeed(1); });
  for (const n of [1, 2, 3]) { await p.evaluate(n => SLICE.setSize(n), n); await p.waitForTimeout(1500); await until(() => !SLICE.state().clip && SLICE.test.foes().filter(f => !f.dead && f.st !== 'walk').length >= 2, 15000); await shot('size' + n); }
  /* forced: second wind, pushed */
  await until(() => !SLICE.state().clip, 5000); await p.evaluate(() => SLICE.test.secondwind()); await p.waitForTimeout(250); await shot('x-secondwind'); rep.reached.secondwind = (await p.evaluate(() => SLICE.log().some(l => l.v === 'second_wind')));
  await p.waitForTimeout(1200); await until(() => !SLICE.state().clip, 5000); await p.evaluate(() => SLICE.test.pushed()); await p.waitForTimeout(600); await shot('x-pushed'); rep.reached.pushed = (await st()).phase === 'pushed';
  await until(() => SLICE.state().phase === 'fight', 4000); rep.afterPushed = await p.evaluate(() => { const s = SLICE.state(); return { hp: s.hero.hp, max: s.hero.max, wave: s.wave }; });
  /* run on to 120 game seconds (sea 2, second boss) at 4x */
  await p.evaluate(() => SLICE.test.fast(4)); await until(() => SLICE.state().t >= 120, 90000); await p.evaluate(() => SLICE.test.fast(1)); await p.waitForTimeout(3000);
  /* fps at 1x, measured over 5 s */
  await p.evaluate(() => SLICE.test.resetStats()); await p.waitForTimeout(5000); rep.fps = await p.evaluate(() => SLICE.test.stats()); await shot('z-end');
  rep.leak = await p.evaluate(() => ({ defs: Object.keys((DJ.DEFS && DJ.DEFS.p6) || {}).length, plans: Object.keys(SPLIT.plans || {}).length }));
  rep.bossLen = (await p.evaluate(() => SLICE.log().filter(l => l.e === 'bosslen').map(l => l.v))); rep.specials = await p.evaluate(() => { const o = {}; SLICE.log().forEach(l => { if (l.e === 'special') o[l.v] = (o[l.v] || 0) + 1; }); return o; });
  rep.final = await st(); rep.errors = await p.evaluate(() => SLICE.test.errors()); rep.bad = bad; rep.hud = await p.evaluate(() => !!(window.HUD && HUD.ready));
  const log = await p.evaluate(() => SLICE.log()); rep.log = log;
  const first = (e, f) => { const l = log.find(x => x.e === e && (!f || f(x))); return l ? l.t : null; };
  rep.firstKill = first('kill'); rep.firstCard = first('card'); rep.bossDead = first('boss_dead');
  const waves = log.filter(l => l.e === 'wave'); rep.waveLen = waves.slice(0, 6).map((w, i) => waves[i + 1] ? +(waves[i + 1].t - w.t).toFixed(1) : null);
  const pay = (l, strict) => l.e === 'kill' || l.e === 'payoff' || l.e === 'boss_dead' || l.e === 'reward' || (l.e === 'special' && (strict ? /^break$/ : /break|last_stand|levelup|rolled|punish/).test(l.v)) || (!strict && l.e === 'card');
  const gap = strict => { let g = 0, at = 0, prev = 0; log.forEach(l => { if (l.t > (rep.bossDead || 50) + 8) return; if (pay(l, strict)) { if (l.t - prev > g) { g = l.t - prev; at = prev; } prev = l.t; } }); return { gap: +g.toFixed(1), from: at }; };
  rep.gapNoCards = gap(true); rep.gapWithCards = gap(false);
  rep.clipShare = (() => { let on = 0; const cards = log.filter(l => l.e === 'card').length; return cards; })();
  fs.writeFileSync(path.join(__dirname, 'run-' + W + '.json'), JSON.stringify(rep, null, 1));
  const o = Object.assign({}, rep); delete o.log; delete o.final; console.log(JSON.stringify(o, null, 1)); console.log('final', JSON.stringify({ t: rep.final.t, wave: rep.final.wave, sea: rep.final.sea, lv: rep.final.lv, coins: rep.final.coins, best: rep.final.best }));
  await b.close();
})().catch(e => { console.error('RUN FAILED', e); process.exit(1); });
