/* Brief 067 check, desk only (1280x720). Usage, from /home/user/Ny mappe (preview server on 8765):
     node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run2.js
   Plays 70 game seconds on AUTO (pictures are taken on the way with the game frozen, so game time is not disturbed),
   then 20 s of real mouse clicks on the four cards, AUTO and 1x/2x. Prints the numbers; writes run2.json and the pictures
   r2-rest (live), r2-gaps, r2-strip-captain, r2-strip-dash, r2-strip-gun, r2-strip-lob, r2-strip-reach, r2-boss (.png) into this folder (16 frames, 75 ms apart).
   Strip frames are exactly 75 game-ms apart: the game is frozen and stepped by SLICE.test.adv(75) between screenshots. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const HERE = __dirname, TMP = path.join(HERE, 'shots2'); fs.mkdirSync(TMP, { recursive: true });
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html';
const BAND = { x: 0, y: 92, width: 1280, height: 424 }, NF = 16, STEP = 75;   // fix round: 16 frames 75 ms apart, so a whole attack fits
/* Brief 071: `node run2.js boss` opens the page with ?boss=1 (straight to the boss wave) and checks the Warden instead (bossRun below). */
if (process.argv[2] === 'boss') { bossRun().catch(e => { console.error('RUN FAILED', e); process.exit(1); }); } else if (process.argv[2] === 'bosssheet') { sheetRun().catch(e => { console.error('RUN FAILED', e); process.exit(1); }); } else if (process.argv[2] === 'defeat') { defeatRun().catch(e => { console.error('RUN FAILED', e); process.exit(1); }); } else if (process.argv[2] === 'effects') { effectsRun().catch(e => { console.error('RUN FAILED', e); process.exit(1); }); } else if (process.argv[2] === 'wire') { wireRun().catch(e => { console.error('RUN FAILED', e); process.exit(1); }); } else if (process.argv[2] === 'lanea') { laneARun().catch(e => { console.error('RUN FAILED', e); process.exit(1); }); } else if (process.argv[2] === 'danger') { dangerRun().catch(e => { console.error('RUN FAILED', e); process.exit(1); }); } else if (process.argv[2] === 'pace') { paceRun().catch(e => { console.error('RUN FAILED', e); process.exit(1); }); } else
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  const bad = { pageerror: [], console: [], failed: [] };
  p.on('pageerror', e => bad.pageerror.push(String(e.message)));
  p.on('console', m => { if (m.type() === 'error') bad.console.push(m.text().slice(0, 300)); });
  p.on('requestfailed', r => bad.failed.push(r.url())); p.on('response', r => { if (r.status() >= 400) bad.failed.push(r.status() + ' ' + r.url()); });
  const ev = (f, a) => p.evaluate(f, a); const T = () => ev(() => SLICE.state().t);
  const until = async (fn, ms, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 20 }); return true; } catch (e) { return false; } };
  const rep = { pics: {}, gaps: {} };
  await p.goto(URL); await until(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready, 10000);
  await p.mouse.move(5, 300);
  const strip = async (name, key, skip, labels) => {   // freeze at the start of the move, skip ms, then 12 frames 50 ms apart
    await ev(() => SLICE.setAuto(false));   // no card clip may cut into the strip
    await ev(k => SLICE.test.holdOn(k), key);
    const ok = await until(() => SLICE.test.held(), 25000); if (!ok) { await ev(() => { SLICE.test.holdOn(null); SLICE.setAuto(true); }); rep.pics[name] = 'missed'; return; }
    if (skip) await ev(ms => SLICE.test.adv(ms), skip); const files = [];
    for (let i = 0; i < NF; i++) { const f = path.join(TMP, name + '-' + i + '.png'); await p.screenshot({ path: f, clip: BAND }); files.push(f); await ev(ms => SLICE.test.adv(ms), STEP); }
    rep.pics[name] = { at: await T(), from_ms: skip, states: await ev(() => SLICE.test.atkState()) };
    await ev(() => { SLICE.test.hold(false); SLICE.setAuto(true); });
    execFileSync('python3', [path.join(HERE, 'sheet2.py'), path.join(HERE, name + '.png'), skip + ':' + STEP, ...files]);
  };
  /* wave 2 (a wave of three: MELEE, GUN, LOB): at rest, the three gaps */
  await until(() => SLICE.state().wave >= 2 && SLICE.test.rest(), 30000); await ev(() => SLICE.test.hold(true));   // LIVE: nothing is cleared
  await p.screenshot({ path: path.join(HERE, 'r2-rest.png') }); rep.gaps.restMID = await ev(() => SLICE.test.gap()); rep.pics['r2-rest'] = await T();
  const gf = [];
  for (const n of ['NEAR', 'MID', 'FAR']) { rep.gaps[n] = await ev(n => { return SLICE.test.gapNow(n); }, n); const f = path.join(TMP, 'gap-' + n + '.png'); await p.screenshot({ path: f, clip: BAND }); gf.push(f); }
  execFileSync('python3', [path.join(HERE, 'sheet2.py'), path.join(HERE, 'r2-gaps.png'), 'gaps', ...gf]);
  await ev(() => SLICE.test.gapNow('MID'));   // back to the default
  await ev(() => SLICE.test.hold(false));
  /* motion strips */
  await strip('r2-strip-captain', 'captain', 0);
  await strip('r2-strip-dash', 'MELEE', 0);
  await strip('r2-strip-gun', 'GUN', 0);
  await strip('r2-strip-reach', 'REACH', 0);
  await strip('r2-strip-lob', 'LOB', 0);
  /* the boss at rest with our group */
  const bossOk = await until(() => SLICE.test.bossRest(), 60000);
  if (bossOk) { await ev(() => SLICE.test.hold(true)); await p.screenshot({ path: path.join(HERE, 'r2-boss.png') }); rep.pics['r2-boss'] = await T(); await ev(() => SLICE.test.hold(false)); } else rep.pics['r2-boss'] = 'missed';
  /* the rest of 70 s on AUTO */
  await until(() => SLICE.state().t >= 70, 120000); rep.autoEnd = await T();
  /* 20 s of real clicks: the four cards, AUTO and 1x/2x */
  const R = await ev(() => HUD.rects()); const click = async k => { const r = R[k]; await p.mouse.click(r.x + r.w / 2, r.y + r.h / 2); };
  const seq = ['auto', 'card0', 'card1', 'card2', 'card3', 'speed', 'card0', 'card1', 'card2', 'card3', 'speed', 'auto', 'card0', 'card1', 'card2', 'card3'];
  const t0 = Date.now(), cl = []; let i = 0;
  while (Date.now() - t0 < 20000) { const k = seq[i++ % seq.length]; await click(k); cl.push(k); await p.waitForTimeout(1200); }
  rep.clicks = cl.length; rep.afterClicks = await ev(() => ({ auto: SLICE.state().auto, speed: SLICE.state().speed }));
  /* numbers */
  const log = await ev(() => SLICE.log()); rep.errors = await ev(() => SLICE.test.errors()); rep.counts = await ev(() => SLICE.test.counts());
  const first = (e, f) => { const l = log.find(x => x.e === e && (!f || f(x))); return l ? l.t : null; };
  rep.firstKill = first('kill'); rep.firstCard = first('card');
  const waves = log.filter(l => l.e === 'wave'); rep.waves = waves.map(w => { const c = log.find(l => l.e === 'payoff' && l.v === 'cleared' && l.t > w.t); return { n: w.v, start: w.t, len: c ? +(c.t - w.t).toFixed(1) : null }; });
  const w3 = rep.waves.filter(w => w.n % 5 === 2 || w.n % 5 === 3); rep.waveOfThreeLen = w3.map(w => w.len);
  rep.bossLen = log.filter(l => l.e === 'bosslen').map(l => l.v);
  const pay = l => l.e === 'kill' || l.e === 'reward' || (l.e === 'special' && l.v === 'break') || (l.e === 'payoff');
  let g = 0, at = 0, prev = 0; log.forEach(l => { if (l.t > 70) return; if (pay(l)) { if (l.t - prev > g) { g = l.t - prev; at = prev; } prev = l.t; } }); rep.longestNoPayoff = { s: +g.toFixed(1), from: at };
  rep.cardsFired = log.filter(l => l.e === 'card').length; rep.bad = bad; rep.final = await ev(() => { const s = SLICE.state(); return { t: s.t, wave: s.wave, sea: s.sea, coins: s.coins, lv: s.lv }; });
  fs.writeFileSync(path.join(HERE, 'run2.json'), JSON.stringify(Object.assign({ log }, rep), null, 1));
  console.log(JSON.stringify({
    pageErrors: bad.pageerror.length, consoleErrors: bad.console.length, failedRequests: bad.failed.length, loopErrors: rep.errors.length,
    firstKill_s: rep.firstKill, firstCard_s: rep.firstCard, waveOfThreeLen_s: rep.waveOfThreeLen, bossLen_s: rep.bossLen, longestNoKillBreakReward_s: rep.longestNoPayoff,
    restGapMID_px: rep.gaps.restMID && rep.gaps.restMID.gap, gapNEAR: rep.gaps.NEAR && rep.gaps.NEAR.gap, gapMID: rep.gaps.MID && rep.gaps.MID.gap, gapFAR: rep.gaps.FAR && rep.gaps.FAR.gap,
    counts: rep.counts, cardsFired: rep.cardsFired, clicks: rep.clicks, afterClicks: rep.afterClicks, pics: rep.pics, waves: rep.waves, final: rep.final, bad }, null, 1));
  await b.close();
})().catch(e => { console.error('RUN FAILED', e); process.exit(1); });

/* ------------------------------------------------------------ brief 071: THE HARBOUR WARDEN. Usage (from /home/user/Ny mappe, server on 8765):
     node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run2.js boss        (about 2.5 min)
   Fight 1 and fight 2 play on AUTO untouched (pictures are taken with the game frozen, so game time is not disturbed):
     b1-rest.png = b1-stage1.png (live, stage 1 idle), b1-stage2.png, b1-stage3.png (live, the first idle moment of each stage),
     b1-strip-death.png (fight 1's death, from its first ms). Fight 3 is for pictures only: the moves are forced for the strips
     b1-strip-swing / -reach / -slam (16 frames, 75 game-ms apart, fight band), then each of the four cards is fired once at the Warden.
   Prints: errors, failed requests, per fight length / longest lull / moves used / lowest HP / crew downs, the landing distances (anchor crown
   to the target's body centre at each damage frame, max must be under 10 px) and the card check. Numbers also in run2-boss.json. */
async function bossRun() {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  const bad = { pageerror: [], console: [], failed: [] };
  p.on('pageerror', e => bad.pageerror.push(String(e.message)));
  p.on('console', m => { if (m.type() === 'error') bad.console.push(m.text().slice(0, 300)); });
  p.on('requestfailed', r => bad.failed.push(r.url())); p.on('response', r => { if (r.status() >= 400) bad.failed.push(r.status() + ' ' + r.url()); });
  const ev = (f, a) => p.evaluate(f, a);
  const until = async (fn, ms, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 20 }); return true; } catch (e) { return false; } };
  const nFights = () => ev(() => SLICE.log().filter(l => l.e === 'bosslen').length);
  const rep = { pics: {} };
  await p.goto(URL + '?boss=1'); await until(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready && window.WARDEN && WARDEN.ready, 15000);
  await p.mouse.move(5, 300);
  const still = async (names) => { await ev(() => SLICE.test.hold(true)); for (const n of names) await p.screenshot({ path: path.join(HERE, n) }); await ev(() => SLICE.test.hold(false)); };
  const strip = async (name, key, skip, force, wait) => {   // freeze the game the moment the move starts, then 16 frames 75 game-ms apart
    if (force) await ev(m => SLICE.test.bossNext(m), force);
    await ev(k => SLICE.test.holdOn(k), key);
    if (!await until(() => SLICE.test.held(), wait || 30000)) { await ev(() => SLICE.test.holdOn(null)); rep.pics[name] = 'missed'; return; }
    if (skip) await ev(ms => SLICE.test.adv(ms), skip); const files = [];
    for (let i = 0; i < NF; i++) { const f = path.join(TMP, name + '-' + i + '.png'); await p.screenshot({ path: f, clip: BAND }); files.push(f); await ev(ms => SLICE.test.adv(ms), STEP); }
    rep.pics[name] = { from_ms: skip, w: await ev(() => SLICE.test.warden().move) };
    await ev(() => SLICE.test.hold(false));
    execFileSync('python3', [path.join(HERE, 'sheet2.py'), path.join(HERE, name + '.png'), skip + ':' + STEP, ...files]);
  };
  /* fight 1: the stage pictures (live), then its death */
  for (const sg of [0, 1, 2]) { const ok = await until(s => { if (!SLICE.test.bossIdle(s)) return false; SLICE.test.hold(true); return true; }, 45000, sg); if (ok) { await p.waitForTimeout(60); await still(sg === 0 ? ['b1-rest.png', 'b1-stage1.png'] : ['b1-stage' + (sg + 1) + '.png']); } rep.pics['b1-stage' + (sg + 1)] = ok ? 'ok' : 'missed'; }
  await strip('b1-strip-death', 'B:death', 0, null, 60000);
  /* fight 2: untouched */
  await until(() => SLICE.log().filter(l => l.e === 'bosslen').length >= 2, 90000);
  /* fight 3: forced moves for the strips, then the card check */
  await until(() => SLICE.test.bossIdle(0), 30000);
  await strip('b1-strip-swing', 'B:swing', 0, 'swing');
  await strip('b1-strip-reach', 'B:reach', 0, 'reach');
  await strip('b1-strip-slam', 'B:slam', 300, 'slam');
  rep.cards = [];
  for (let i = 0; i < 4; i++) {
    const ok = await until(i => SLICE.test.cardBoss(i), 20000, i);
    if (!ok) { rep.cards.push({ card: i, fired: false }); continue; }
    for (let k = 0; k < 4; k++) { await p.waitForTimeout(330); await p.screenshot({ path: path.join(TMP, 'card' + i + '-' + k + '.png') }); }
    await until(() => !SLICE.state().clip, 8000);
  }
  /* numbers */
  const log = await ev(() => SLICE.log()); rep.errors = await ev(() => SLICE.test.errors()); rep.wardenErrors = await ev(() => WARDEN.errors());
  const ins = log.filter(l => l.e === 'boss_in').map(l => l.t), lens = log.filter(l => l.e === 'bosslen');
  rep.fights = lens.slice(0, 2).map((L, k) => {
    const t0 = ins[k], t1 = L.t, inF = log.filter(l => l.t >= t0 && l.t <= t1);
    const ev2 = inF.filter(l => l.e === 'hit' || l.e === 'hurt' || l.e === 'crewhurt' || l.e === 'reward' || (l.e === 'special' && l.v === 'break'));
    let g = 0, at = t0, prev = t0; ev2.forEach(l => { if (l.t - prev > g) { g = l.t - prev; at = prev; } prev = l.t; });
    const moves = {}; inF.filter(l => l.e === 'bmove').forEach(l => { moves[l.v] = (moves[l.v] || 0) + 1; });
    const land = inF.find(l => l.e === 'special' && l.v === 'boss_land'), first = inF.find(l => l.e === 'bmove');
    const mn = inF.find(l => l.e === 'bossmin');
    return { len_s: L.v, lull_s: +g.toFixed(2), lullFrom: +(at - t0).toFixed(2), moves, firstMoveAfterLanding_s: land && first ? +(first.t - land.t).toFixed(2) : null,
      lowestHP: mn ? mn.v : null, crewDowns: inF.filter(l => l.e === 'special' && l.v === 'crew_down').length, pushed: inF.filter(l => l.e === 'special' && l.v === 'pushed').length,
      cards: inF.filter(l => l.e === 'card').length, death: (inF.find(l => l.e === 'special' && /^death_/.test(l.v)) || {}).v };
  });
  const lands = log.filter(l => l.e === 'land').map(l => l.v); rep.landing = { n: lands.length, max_px: lands.length ? Math.max(...lands) : null, detail: await ev(() => SLICE.test.land()) };
  rep.cardCheck = log.filter(l => l.e === 'clipcheck').map(l => JSON.parse(l.v));
  rep.bad = bad;
  fs.writeFileSync(path.join(HERE, 'run2-boss.json'), JSON.stringify(Object.assign({ log }, rep), null, 1));
  console.log(JSON.stringify({ pageErrors: bad.pageerror.length, consoleErrors: bad.console.length, failedRequests: bad.failed.length, loopErrors: rep.errors.length, wardenErrors: rep.wardenErrors.length,
    fights: rep.fights, landing: { n: rep.landing.n, max_px: rep.landing.max_px }, cardCheck: rep.cardCheck, cardsFired: rep.cards, pics: rep.pics, bad }, null, 1));
  await b.close();
}

/* ------------------------------------------------------------ brief 073: the action token and the band. Usage (from /home/user/Ny mappe, server on 8765):
     node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run2.js pace        (about 2 min)
   90 game seconds on AUTO from wave 1. Every main action is logged (mainS/mainE); an overlap is any main action that starts while another holds the token.
   Pictures (taken with the game frozen): p1-rest.png (live, wave 2 at rest), p1-strip-enemy-attack.png (16 frames 75 ms from the first ms of a MELEE tell),
   p1-strip-band.png (12 frames 50 ms from the moment a card fires). Numbers also in run2-pace.json. */
async function paceRun() {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  const bad = { pageerror: [], console: [], failed: [] };
  p.on('pageerror', e => bad.pageerror.push(String(e.message)));
  p.on('console', m => { if (m.type() === 'error') bad.console.push(m.text().slice(0, 300)); });
  p.on('requestfailed', r => bad.failed.push(r.url())); p.on('response', r => { if (r.status() >= 400) bad.failed.push(r.status() + ' ' + r.url()); });
  const ev = (f, a) => p.evaluate(f, a);
  const until = async (fn, ms, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 20 }); return true; } catch (e) { return false; } };
  const rep = { pics: {} };
  await p.goto(URL); await until(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready, 15000); await p.mouse.move(5, 300);
  const strip = async (name, key, n, step) => {
    await ev(k => SLICE.test.holdOn(k), key);
    if (!await until(() => SLICE.test.held(), 40000)) { await ev(() => SLICE.test.holdOn(null)); rep.pics[name] = 'missed'; return; }
    const files = []; for (let i = 0; i < n; i++) { const f = path.join(TMP, name + '-' + i + '.png'); await p.screenshot({ path: f, clip: BAND }); files.push(f); await ev(ms => SLICE.test.adv(ms), step); }
    rep.pics[name] = { at: await ev(() => SLICE.state().t) }; await ev(() => SLICE.test.hold(false));
    execFileSync('python3', [path.join(HERE, 'sheet2.py'), path.join(HERE, name + '.png'), '0:' + step, ...files]);
  };
  /* wave 2 at rest (live) */
  const restOk = await until(() => { if (!(SLICE.state().wave >= 2 && SLICE.test.rest())) return false; SLICE.test.hold(true); return true; }, 40000);
  if (restOk) { await p.waitForTimeout(60); await p.screenshot({ path: path.join(HERE, 'p1-rest.png') }); await ev(() => SLICE.test.hold(false)); } rep.pics['p1-rest'] = restOk ? 'ok' : 'missed';
  await strip('p1-strip-enemy-attack', 'MELEE', 16, 75);
  await strip('p1-strip-band', 'band', 12, 50);
  await until(() => SLICE.state().t >= 90, 180000);
  const log = await ev(() => SLICE.log()); rep.errors = await ev(() => SLICE.test.errors());
  const L = log.filter(l => l.t <= 90);
  /* main actions: no two may overlap */
  let open = null, overlaps = L.filter(l => l.e === 'overlap').length, mains = 0, gaps = []; let lastEnd = null;
  L.forEach(l => { if (l.e === 'mainS') { if (open) overlaps++; open = l; mains++; if (lastEnd) gaps.push({ from: lastEnd.t, to: l.t, s: +(l.t - lastEnd.t).toFixed(2) }); } if (l.e === 'mainE') { open = null; lastEnd = l; } });
  const waveT = L.filter(l => l.e === 'wave').map(l => l.t), bossT = L.filter(l => l.e === 'boss_in' || /^stage_|^break$|^boss_land$/.test(l.v || '')).map(l => l.t);
  const inner = gaps.filter(g => !waveT.some(t => t >= g.from && t <= g.to + 0.01));
  const longest = inner.reduce((m, g) => g.s > m.s ? g : m, { s: 0 });
  const waves = L.filter(l => l.e === 'wave').map(w => { const end = L.find(l => l.t >= w.t && ((l.e === 'payoff' && l.v === 'cleared') || l.e === 'bosslen'));
    const inW = L.filter(l => l.t >= w.t && (!end || l.t <= end.t)); const wm = end ? L.find(l => l.e === 'wavemin' && l.t === end.t) : null;
    return { n: w.v, start: w.t, len: end ? +(end.t - w.t).toFixed(1) : null, capLowest: wm ? wm.v : (L.find(l => l.e === 'bossmin' && end && l.t === end.t) || {}).v, crewLost: inW.filter(l => l.e === 'crewhurt').reduce((s, l) => s + l.v, 0), crewDowns: inW.filter(l => l.e === 'special' && l.v === 'crew_down').length, pushed: inW.filter(l => l.e === 'special' && l.v === 'pushed').length }; });
  const kill = L.find(l => l.e === 'kill');
  rep.out = { pageErrors: bad.pageerror.length, consoleErrors: bad.console.length, failedRequests: bad.failed.length, loopErrors: rep.errors.length,
    mainActions: mains, overlaps, longestNoMain_s: longest.s, longestFrom: longest.from, firstKill_s: kill ? kill.t : null, waves,
    bands: { full: L.filter(l => l.e === 'band' && l.v === 'full').length, short: L.filter(l => l.e === 'band' && l.v === 'short').length },
    bossLen: L.filter(l => l.e === 'bosslen').map(l => l.v), pics: rep.pics, bad };
  fs.writeFileSync(path.join(HERE, 'run2-pace.json'), JSON.stringify(Object.assign({ log }, rep.out), null, 1));
  console.log(JSON.stringify(rep.out, null, 1));
  await b.close();
}

/* ------------------------------------------------------------ the old boss must never show: two boss fights (?boss=1); the game is frozen at every card use and every
   stage change and stepped 100 ms at a time; each frame (boss half of the band, 1/3 size) goes on p1-boss-stagechange.png.  node .../run2.js bosssheet */
async function sheetRun() {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })).newPage();
  const bad = []; p.on('pageerror', e => bad.push(String(e.message))); p.on('console', m => { if (m.type() === 'error') bad.push(m.text().slice(0, 200)); });
  const ev = (f, a) => p.evaluate(f, a);
  const until = async (fn, ms, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 20 }); return true; } catch (e) { return false; } };
  await p.goto(URL + '?boss=1'); await until(() => window.SLICE && SLICE.ready && window.WARDEN && WARDEN.ready, 15000);
  await ev(() => SLICE.test.holdEvery(true)); const files = [], labels = []; let events = 0;
  while ((await ev(() => SLICE.log().filter(l => l.e === 'bosslen').length)) < 2) {
    if (!await until(() => SLICE.test.held() || SLICE.log().filter(l => l.e === 'bosslen').length >= 2, 60000)) break;
    const why = await ev(() => SLICE.test.heldWhy()); if (!why) break; events++;
    for (let k = 0; k < 26; k++) { const f = path.join(TMP, 'sheet-' + files.length + '.png'); await p.screenshot({ path: f, clip: { x: 520, y: 92, width: 760, height: 424 } }); files.push(f); labels.push(why + ' +' + (k * 100)); await ev(() => SLICE.test.adv(100)); if (k >= 9 && !(await ev(() => SLICE.test.busyNow()))) break; }
    await ev(() => SLICE.test.hold(false));
  }
  fs.writeFileSync(path.join(TMP, 'sheet-labels.json'), JSON.stringify(labels));
  execFileSync('python3', ['-c', `
import json,sys
from PIL import Image, ImageDraw
L=json.load(open(sys.argv[1])); fs=sys.argv[3:]; W,H=253,141; C=16; R=(len(fs)+C-1)//C
S=Image.new('RGB',(C*W,R*(H+12)),'#05070F'); d=ImageDraw.Draw(S)
for i,f in enumerate(fs):
  im=Image.open(f).convert('RGB').resize((W,H)); x,y=(i%C)*W,(i//C)*(H+12); S.paste(im,(x,y+12)); d.text((x+2,y),L[i],fill='#FFFFFF')
S.save(sys.argv[2]); print(len(fs))`, path.join(TMP, 'sheet-labels.json'), path.join(HERE, 'p1-boss-stagechange.png'), ...files]);
  console.log(JSON.stringify({ events, frames: files.length, errors: bad.length, bad: bad.slice(0, 3), loop: await ev(() => SLICE.test.errors().slice(0, 2)) }));
  await b.close();
}

/* ------------------------------------------------------------ brief 075: the DEFEAT screen. `node .../run2.js defeat` opens ?defeat=1 (AUTO):
   L at wave 3, then L at the boss (wave 5), then MANUAL: L, 8 s untouched, a real click on HOP BACK IN. Asserts: the panel within 1.5 s of the killing blow,
   the six rows end on the STATS readout's numbers (taken at the blow), the countdown reaches 0 and the run restarts at the first wave of the current sea
   with full HP; in MANUAL the panel stays 8 s and a click continues. Pictures: d1-fall, d1-panel-tally, d1-panel-done-auto, d1-panel-newbest. Numbers: run2-defeat.json */
async function defeatRun() {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })).newPage();
  const bad = { pageerror: [], console: [], failed: [] };
  p.on('pageerror', e => bad.pageerror.push(String(e.message))); p.on('console', m => { if (m.type() === 'error') bad.console.push(m.text().slice(0, 300)); });
  p.on('requestfailed', r => bad.failed.push(r.url())); p.on('response', r => { if (r.status() >= 400) bad.failed.push(r.status() + ' ' + r.url()); });
  const ev = (f, a) => p.evaluate(f, a);
  const until = async (fn, ms, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 20 }); return true; } catch (e) { return false; } };
  await p.goto(URL + '?defeat=1'); await until(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready && window.DEFEAT, 15000); await p.mouse.move(5, 300);
  await ev(() => { window.__D = []; SLICE.on('defeat', function (d) { var o = { t: performance.now(), stats: HUD.extra.stats(), sum: d, shownAt: null }; window.__D.push(o); (function poll() { var s = DEFEAT.state(); if (s && s.shown && !o.shownAt) o.shownAt = performance.now(); if (!o.shownAt) requestAnimationFrame(poll); })(); }); });
  const fmtT = s => { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }, fmtN = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const rep = { cases: [] };
  async function one(label, pics) {
    const k = await ev(() => window.__D.length); await p.keyboard.press('l');
    const hit = await until(k => window.__D.length > k, 60000, k); if (!hit) { rep.cases.push({ label, ok: false, why: 'no killing blow in 60 s' }); return null; }
    const st0 = Date.now();
    if (pics && pics.fall) { await p.waitForTimeout(650); await p.screenshot({ path: path.join(HERE, 'd1-fall.png') }); }
    await until(k => window.__D[k].shownAt, 4000, k);
    if (pics && pics.tally) { await p.waitForTimeout(800); await p.screenshot({ path: path.join(HERE, 'd1-panel-tally.png') }); }
    const auto = await ev(() => SLICE.state().auto);
    if (auto) { await until(() => { const s = DEFEAT.state(); return s && s.phase === 'count'; }, 15000); if (pics && pics.newbest) await p.screenshot({ path: path.join(HERE, 'd1-panel-newbest.png') }); await p.waitForTimeout(1300); if (pics && pics.auto) await p.screenshot({ path: path.join(HERE, 'd1-panel-done-auto.png') }); }
    let manualHeld = null; if (!auto) { await p.waitForTimeout(8000); manualHeld = await ev(() => SLICE.test.phase() === 'defeat' && DEFEAT.state() && DEFEAT.state().shown); }
    const D = await ev(k => { const o = window.__D[k], s = DEFEAT.state(); return { blowToPanel_ms: Math.round(o.shownAt - o.t), rows: s && s.rows, stats: o.stats, sum: { wave: o.sum.wave, newBest: o.sum.newBest, prevBest: o.sum.prevBest, by: o.sum.by.name + ' ' + o.sum.by.kind } }; }, k);
    const want = [fmtT(D.stats.time ? (+D.stats.time.split(':')[0]) * 60 + (+D.stats.time.split(':')[1]) : 0), null, null, fmtN(D.stats.dealt), fmtN(D.stats.big), fmtN(D.stats.skills)];
    const rowsOk = D.rows && D.rows[3] === want[3] && D.rows[4] === want[4] && D.rows[5] === want[5] && (+D.rows[1].replace(/,/g, '') + +D.rows[2].replace(/,/g, '')) === D.stats.kills && D.rows[0] === D.stats.time;
    if (!auto) { const r = await ev(() => DEFEAT.rect()); await p.mouse.click(r.x + r.w / 2, r.y + r.h / 2); }
    const sea = await ev(() => SLICE.state().sea), back = await until(() => SLICE.test.phase() !== 'defeat', 12000);
    await until(() => SLICE.state().wave > 0 && SLICE.log().slice(-40).some(l => l.e === 'wave'), 3000); await p.waitForTimeout(300);
    const after = await ev(() => { const s = SLICE.state(); return { wave: s.wave, hp: s.hero.hp, max: s.hero.max, crew: s.crew.map(c => c.hp + '/' + c.max), cards: s.cards.map(c => Math.round(c.charge * 100)) }; });
    const c = { label, auto, ...D, rowsOk, want, manualHeld8s: manualHeld, restarted: back, restartWave: after.wave, wantWave: (sea - 1) * 5 + 1, fullHp: after.hp === after.max, after, took_s: (Date.now() - st0) / 1000 };
    c.ok = D.blowToPanel_ms <= 1500 && rowsOk && back && after.wave === c.wantWave && c.fullHp && (auto || manualHeld); rep.cases.push(c); return c;
  }
  await until(() => SLICE.state().wave >= 3, 60000);
  await one('auto wave 3', { fall: true, tally: true, auto: true });
  await until(() => SLICE.state().boss && SLICE.test.boss() && SLICE.test.boss().st === 'idle', 90000);
  await one('auto boss', { newbest: true });
  await ev(() => SLICE.setAuto(false)); await until(() => SLICE.state().wave >= 2, 30000);
  await one('manual', {});
  rep.errors = await ev(() => SLICE.test.errors()); rep.bad = bad;
  fs.writeFileSync(path.join(HERE, 'run2-defeat.json'), JSON.stringify(rep, null, 1));
  console.log(JSON.stringify({ pageErrors: bad.pageerror.length, consoleErrors: bad.console.length, failedRequests: bad.failed.length, loopErrors: rep.errors.length,
    cases: rep.cases.map(c => ({ label: c.label, ok: c.ok, blowToPanel_ms: c.blowToPanel_ms, rowsOk: c.rowsOk, rows: c.rows, stats: c.stats, restarted: c.restarted, restartWave: c.restartWave, wantWave: c.wantWave, fullHp: c.fullHp, manualHeld8s: c.manualHeld8s, by: c.sum && c.sum.by, newBest: c.sum && c.sum.newBest })) }, null, 1));
  await b.close();
}

/* ------------------------------------------------------------ brief 078: the four hit-clarity effects. Usage (from /home/user/Ny mappe, server on 8765):
     node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run2.js effects      (about 2 min)
   90 game seconds on AUTO from wave 1. Prints: page/console/request/loop errors; the most damage numbers on screen at one moment (+ the group total);
   how often each ladder step was used; gold finishes sent / reached the counter; feel() calls vs hit+hurt events; fps.
   Pictures (game frozen): e1-ladder.png (two number sizes at once), e1-strip-finish.png (12 frames 50 ms from a kill), e1-intent.png (a MELEE tell), e1-rest.png (live). */
async function effectsRun() {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  const bad = { pageerror: [], console: [], failed: [] };
  p.on('pageerror', e => bad.pageerror.push(String(e.message)));
  p.on('console', m => { if (m.type() === 'error') bad.console.push(m.text().slice(0, 300)); });
  p.on('requestfailed', r => bad.failed.push(r.url())); p.on('response', r => { if (r.status() >= 400) bad.failed.push(r.status() + ' ' + r.url()); });
  const ev = (f, a) => p.evaluate(f, a);
  const until = async (fn, ms, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 20 }); return true; } catch (e) { return false; } };
  const rep = { pics: {} };
  await p.goto(URL); await until(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready, 15000); await p.mouse.move(5, 300);
  await ev(() => { window.__E = { hit: 0, hurt: 0, feel0: SLICE.test.effects().feel, ev0: 0 }; SLICE.on('hit', () => __E.hit++); SLICE.on('hurt', () => __E.hurt++); });
  /* 1. two number sizes at once (live, frozen on the frame) */
  const ladOk = await until(() => { const e = SLICE.test.effects(); const st = {}; e.live.forEach(n => { if (!n.gold) st[n.step] = 1; }); if (Object.keys(st).length < 2 || SLICE.state().t < 2) return false; SLICE.test.hold(true); return true; }, 60000);
  if (ladOk) { rep.pics['e1-ladder'] = await ev(() => ({ t: SLICE.state().t, live: SLICE.test.effects().live })); await p.waitForTimeout(80); await p.screenshot({ path: path.join(HERE, 'e1-ladder.png') }); await ev(() => SLICE.test.hold(false)); } else rep.pics['e1-ladder'] = 'missed';
  /* 2. a kill: 12 frames 50 ms apart (gold, hold, flight to the counter) */
  await ev(() => { window.__K = 0; SLICE.on('kill', () => { if (!window.__K && SLICE.state().t > 3 && !SLICE.state().boss) { window.__K = 1; SLICE.test.hold(true); } }); });
  if (await until(() => window.__K === 1 && SLICE.test.held(), 60000)) {
    const files = []; for (let i = 0; i < 16; i++) { const f = path.join(TMP, 'fin-' + i + '.png'); await p.screenshot({ path: f, clip: { x: 0, y: 0, width: 1280, height: 560 } }); files.push(f); await ev(ms => SLICE.test.adv(ms), 50); }
    rep.pics['e1-strip-finish'] = await ev(() => ({ t: SLICE.state().t, gold: SLICE.test.effects().goldIn, target: HUD.target('coins') }));
    await ev(() => SLICE.test.hold(false));
    execFileSync('python3', ['-c', `
import sys
from PIL import Image, ImageDraw
fs=sys.argv[2:]; ims=[Image.open(f).convert('RGB') for f in fs]; w,h=ims[0].size; C=4; R=(len(ims)+C-1)//C
S=Image.new('RGB',(C*w+(C-1)*6,R*h+(R-1)*6),'#FFFFFF'); d=ImageDraw.Draw(S)
for i,im in enumerate(ims):
  X,Y=(i%C)*(w+6),(i//C)*(h+6); S.paste(im,(X,Y)); d.rectangle([X,Y,X+80,Y+18],fill='#05070F'); d.text((X+4,Y+4),'+%d ms'%(i*50),fill='#FFFFFF')
S.save(sys.argv[1]); print(sys.argv[1], S.size)`, path.join(HERE, 'e1-strip-finish.png'), ...files]);
  } else rep.pics['e1-strip-finish'] = 'missed';
  /* 3. an enemy tell with the intent number and the blinking bar */
  await ev(() => SLICE.test.holdOn('MELEE'));
  if (await until(() => SLICE.test.held(), 60000)) {
    await ev(() => SLICE.test.adv(200)); for (let k = 0; k < 8; k++) { const on = await ev(() => (Math.floor(SLICE.state().t * 1000 / 120) & 1) === 0); if (on) break; await ev(() => SLICE.test.adv(20)); }
    rep.pics['e1-intent'] = await ev(() => ({ t: SLICE.state().t, intents: SLICE.test.effects().intents })); await p.screenshot({ path: path.join(HERE, 'e1-intent.png') });
    await ev(() => SLICE.test.hold(false));
  } else { await ev(() => SLICE.test.holdOn(null)); rep.pics['e1-intent'] = 'missed'; }
  /* 4. live, nothing frozen */
  await until(() => SLICE.state().t >= 60, 120000); await p.screenshot({ path: path.join(HERE, 'e1-rest.png') }); rep.pics['e1-rest'] = await ev(() => SLICE.state().t);
  await until(() => SLICE.state().t >= 75, 180000); await p.screenshot({ path: path.join(HERE, 'e2-rest.png') }); rep.pics['e2-rest'] = await ev(() => SLICE.state().t);
  await until(() => SLICE.state().t >= 90, 180000);
  const E = await ev(() => { const e = SLICE.test.effects(); return { e, hit: __E.hit, hurt: __E.hurt, feel: e.feel - __E.feel0, stats: SLICE.test.stats(), errors: SLICE.test.errors(), wave: SLICE.state().wave, foesMax: 3 }; });
  rep.out = { pageErrors: bad.pageerror.length, consoleErrors: bad.console.length, failedRequests: bad.failed.length, loopErrors: E.errors.length, reachedWave: E.wave,
    numbersOnScreenMax: E.e.numMax, numbersMaxAt_s: E.e.numMaxAt, limit: '3 enemies + 3 ours = 6, + 1 group total',
    ladderSteps_numbers: { '<10%': E.e.ladder[0], '10-25%': E.e.ladder[1], '25-50%': E.e.ladder[2], '>50%/kill': E.e.ladder[3] },
    feelSteps: { s1: E.e.feelStep[0], s2: E.e.feelStep[1], s3: E.e.feelStep[2], s4: E.e.feelStep[3] },
    goldSent: E.e.goldOut, goldReachedCounter: E.e.goldIn, feelCalls: E.feel, hitEvents: E.hit, hurtEvents: E.hurt, hitPlusHurt: E.hit + E.hurt,
    meleeBlowsAtCaptain: E.e.meleeCap, counters: E.e.counter, dodges: E.e.dodge, guards: E.e.guard, guardsStarted: E.e.guardGo, guardChances: E.e.guardTry, finishingCuts: E.e.fincut,
    intents: E.e.intent, intentShattered: E.e.shatter, fps: E.stats.fps, frameMaxMs: Math.round(E.stats.frameMax), pics: rep.pics, bad };
  /* after the 90 counted seconds: strips of the three picks and the shatter (their odds are raised ONLY here, for the pictures) */
  const sheet16 = (out, files) => execFileSync('python3', [path.join(HERE, 'sheet2.py'), out, '0:50', ...files]);
  const estrip = async (name, key, knobs) => {
    await ev(([k, kn]) => { window.__KN0 = {}; Object.keys(kn).forEach(q => { __KN0[q] = SLICE.knobs[q]; SLICE.knobs[q] = kn[q]; }); if (SLICE.test.phase() === 'defeat') SLICE.hopBackIn(); SLICE.test.holdOn(k); }, [key, knobs || {}]);
    const ok = await until(() => { if (SLICE.test.phase() === 'defeat') SLICE.hopBackIn(); return SLICE.test.held(); }, 90000);
    await ev(() => { Object.keys(window.__KN0 || {}).forEach(q => { SLICE.knobs[q] = __KN0[q]; }); });
    if (!ok) { await ev(() => SLICE.test.holdOn(null)); rep.pics[name] = 'missed'; return null; }
    const files = []; for (let i = 0; i < 16; i++) { const f = path.join(TMP, name + '-' + i + '.png'); await p.screenshot({ path: f, clip: BAND }); files.push(f); await ev(ms => SLICE.test.adv(ms), 50); }
    rep.pics[name] = { t: await ev(() => SLICE.state().t) }; await ev(() => SLICE.test.hold(false)); return files;
  };
  let fl = await estrip('e2-strip-counter', 'counter', { dodge: 1, counterP: 1 }); if (fl) sheet16(path.join(HERE, 'e2-strip-counter.png'), fl);
  fl = await estrip('e2-strip-guard', 'guard', { guardP: 1, guardCd: 0 }); if (fl) sheet16(path.join(HERE, 'e2-strip-guard.png'), fl);
  fl = await estrip('e2-strip-finishcut', 'fincut', {}); if (fl) sheet16(path.join(HERE, 'e2-strip-finishcut.png'), fl);
  await ev(() => { SLICE.knobs.dodge = 1; SLICE.knobs.counterP = 1; SLICE.test.holdOn('shatter'); });
  if (await until(() => SLICE.test.held(), 60000)) { await ev(() => SLICE.test.adv(100)); await p.screenshot({ path: path.join(HERE, 'e1-shatter.png') }); rep.pics['e1-shatter'] = await ev(() => SLICE.state().t); await ev(() => SLICE.test.hold(false)); } else rep.pics['e1-shatter'] = 'missed';
  await ev(() => { SLICE.knobs.dodge = 0.25; SLICE.knobs.counterP = 0.8; });
  rep.out.pics = rep.pics; rep.out.errorsAfterStrips = await ev(() => SLICE.test.errors().length); rep.out.bad = bad;
  fs.writeFileSync(path.join(HERE, 'run2-effects.json'), JSON.stringify(rep.out, null, 1));
  console.log(JSON.stringify(rep.out, null, 1));
  await b.close();
}

/* ------------------------------------------------------------ brief 080 lane A: MOBS MUST HURT. Usage (from /home/user/Ny mappe, server on 8765):
     node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run2.js danger [runs=10] [speed=4]
   N AUTO runs from wave 1 to the end of wave 10 (wave 8 + the second boss, for its length) at 4x (SLICE.test.fast), 5 pages at a time. Per run and wave: the captain's lowest HP (share of max, before a
   second wind), deaths (the run hops back in at once and goes on), boss seconds and move counts, heavy blows (wave, dmg share of max).
   Prints the danger table (per wave: min / median / max of the lowest HP over the runs) and writes run2-danger.json. */
async function dangerRun() {
  const N = +(process.argv[3] || 10), SPD = +(process.argv[4] || 4), PAR = 5;
  const b = await chromium.launch(); const runs = [];
  async function one(k) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }); const p = await ctx.newPage(); const bad = [];
    p.on('pageerror', e => bad.push(String(e.message))); p.on('console', m => { if (m.type() === 'error') bad.push(m.text().slice(0, 200)); });
    const ev = (f, a) => p.evaluate(f, a);
    const until = async (fn, ms, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 100 }); return true; } catch (e) { return false; } };
    await p.goto(URL); await until(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready, 15000);
    await ev(spd => { const R = window.__R = { waves: [], deaths: [], bosses: [], heavy: [], done: false }; let cur = null, boss = null;
      const st = () => SLICE.state(), fr = () => { const s = st(); return s.hero.hp / s.hero.max; };
      const open = n => { cur = { n, sea: st().sea, min: fr(), t: st().t }; R.waves.push(cur); };
      open(st().wave);
      SLICE.on('wave', d => open(d.n));
      SLICE.on('hurt', d => { if (d.target === 'captain' && cur) cur.min = Math.min(cur.min, fr()); });
      SLICE.on('heavy', d => R.heavy.push({ wave: st().wave, share: d.share, by: d.by }));
      SLICE.on('defeat', d => { R.deaths.push({ wave: d.wave, by: d.by && d.by.name }); if (cur) cur.died = true; setTimeout(() => SLICE.hopBackIn(), 50); });
      SLICE.on('boss_in', () => { boss = { sea: st().sea, t0: st().t, moves: 0 }; });
      SLICE.on('boss_move', () => { if (boss) boss.moves++; });
      SLICE.on('boss_dead', () => { if (boss) { boss.s = +(st().t - boss.t0).toFixed(1); R.bosses.push(boss); boss = null; } });
      SLICE.on('cleared', d => { if (d.n >= 10) R.done = true; });
      SLICE.test.fast(spd); }, SPD);
    const ok = await until(() => window.__R.done, 400000);
    const R = await ev(() => Object.assign(window.__R, { errors: SLICE.test.errors().length, t: SLICE.state().t }));
    R.ok = ok; R.bad = bad.length; runs[k] = R; console.error('run', k, ok ? 'done' : 'TIMEOUT', 'game s', R.t, 'deaths', R.deaths.length);
    await ctx.close();
  }
  for (let i = 0; i < N; i += PAR) await Promise.all(Array.from({ length: Math.min(PAR, N - i) }, (_, j) => one(i + j)));
  const table = {};
  runs.forEach(R => R.waves.forEach(w => { if (w.n > 10) return; (table[w.n] = table[w.n] || []).push(+w.min.toFixed(3)); }));
  const med = a => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  const rows = Object.keys(table).map(n => ({ wave: +n, runs: table[n].length, lowest: Math.min(...table[n]), median: med(table[n]), highest: Math.max(...table[n]) }));
  const bosses = runs.flatMap(R => R.bosses), deaths = runs.flatMap(R => R.deaths);
  const out = { runs: N, speed: SPD, table: rows, deaths: deaths.length, deathWaves: deaths.map(d => d.wave), deadBeforeWave6: deaths.filter(d => d.wave < 6).length,
    boss1: bosses.filter(x => x.sea === 1).map(x => x.s + ' s / ' + x.moves + ' moves'), boss2: bosses.filter(x => x.sea === 2).map(x => x.s + ' s / ' + x.moves + ' moves'),
    heavy: runs.flatMap(R => R.heavy).length, heavyShare: [...new Set(runs.flatMap(R => R.heavy).map(h => h.share))].sort(), loopErrors: runs.reduce((s, R) => s + (R.errors || 0), 0), pageErrors: runs.reduce((s, R) => s + (R.bad || 0), 0), timeouts: runs.filter(R => !R.ok).length };
  fs.writeFileSync(path.join(HERE, 'run2-danger.json'), JSON.stringify(Object.assign({ out }, { runs }), null, 1));
  console.log(JSON.stringify(out, null, 1));
  await b.close();
}

/* ------------------------------------------------------------ brief 080 lane A: the plug-in contract and the pictures. Usage (from /home/user/Ny mappe, server on 8765):
     node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run2.js lanea      (about 2 min)
   1. CONTRACT: stand-in EXT.death / EXT.arrive / EXT.world modules (injected by this script, not files) on a run to the end of the first sail:
      counts every call, every death cause, the sail phase; then a second page whose three modules THROW: they must be switched off and the fight goes on (0 loop errors).
   2. PICTURES (game frozen, 16 frames 50 game-ms apart, crop 760 x 400): a-strip-skill.png (a card from its first ms), a-strip-dash.png (the captain's basic),
      a-strip-heavy.png (the heavy blow from its tell), a-defeat.png (the panel with NEW BEST over an old best). Numbers: run2-lanea.json */
const STUB = `window.EXT = { death: { n: 0, causes: {}, pick: function (i) { this.n++; this.causes[i.cause] = (this.causes[i.cause] || 0) + 1; if (typeof i.body !== 'function') throw new Error('no body');
    return { ms: 600, slow: i.cause === 'last' ? { k: 0.3, ms: 350 } : null, draw: function (c, t, info) { var u = t / 600; info.body(c, info.x, info.feetY, { pose: 'hurt', rot: -1.4 * u, alpha: 1 - u, tint: u < 0.2 ? '#FFFFFF' : null, clip: u > 0.5 ? [0, 0.4, 1, 1] : null }); EXT.death.drawn++; } }; }, drawn: 0 },
  arrive: { n: 0, drawn: 0, pick: function (i) { this.n++; return { ms: 700, at: function (u) { EXT.arrive.drawn++; return { x: i.shipRail.x + (i.slotX - i.shipRail.x) * u, y: i.shipRail.y + (i.feetY - i.shipRail.y) * u - Math.sin(u * Math.PI) * 80, rot: 0, pose: u < 1 ? 'hurt' : 'idle' }; },
    extra: function (c, u) { c.strokeStyle = 'rgba(40,20,10,0.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(i.shipRail.x, 120); c.lineTo(i.shipRail.x + (i.slotX - i.shipRail.x) * u, i.shipRail.y + (i.feetY - i.shipRail.y) * u - 120); c.stroke(); } }; } },
  world: { calls: { back: 0, deck: 0, front: 0, sail: 0 }, ev: {}, phases: {}, sea: [], back: function (c, t, s) { this.calls.back++; this.phases[s.phase] = 1; }, deck: function () { this.calls.deck++; }, front: function () { this.calls.front++; },
    event: function (n) { this.ev[n] = (this.ev[n] || 0) + 1; }, sail: function (c, u, a, b) { this.calls.sail++; this.sea = [a, b]; c.fillStyle = 'rgb(' + Math.round(60 + 80 * u) + ',40,90)'; c.fillRect(0, 0, 1280, 720); } } };`;
const BAD = `window.EXT = { death: { pick: function () { throw new Error('death boom'); } }, arrive: { pick: function () { return { ms: 500, at: function () { throw new Error('arrive boom'); } }; } }, world: { back: function () { throw new Error('world boom'); } } };`;
async function laneARun() {
  const b = await chromium.launch(); const rep = { pics: {} };
  const page = async (init, q) => { const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })).newPage(); const bad = [];
    p.on('pageerror', e => bad.push(String(e.message))); p.on('console', m => { if (m.type() === 'error') bad.push(m.text().slice(0, 200)); });
    if (init) await p.addInitScript(init); await p.goto(URL + (q || '')); await p.waitForFunction(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready, null, { timeout: 15000 }); await p.mouse.move(5, 300); return { p, bad }; };
  const until = async (p, fn, ms, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 50 }); return true; } catch (e) { return false; } };
  /* 1a. the contract with working stand-ins: AUTO at 4x through the first boss and the sail into wave 6 */
  { const { p, bad } = await page(STUB); await p.evaluate(() => SLICE.test.fast(4));
    const ok = await until(p, () => SLICE.state().wave >= 6 && SLICE.log().some(l => l.v === 'sail'), 240000);
    rep.contract = await p.evaluate(() => { const X = window.EXT, L = SLICE.log(); return { deathPicks: X.death.n, causes: X.death.causes, deathDrawCalls: X.death.drawn, arrivePicks: X.arrive.n, arriveAtCalls: X.arrive.drawn, world: X.world.calls, worldPhases: Object.keys(X.world.phases), sailSeas: X.world.sea,
      events: Object.keys(X.world.ev).sort(), xdeathLogged: L.filter(l => l.e === 'xdeath').length, extOff: L.filter(l => l.e === 'ext_off').map(l => l.v), loopErrors: SLICE.test.errors().length, wave: SLICE.state().wave }; });
    rep.contract.reachedSail = ok; rep.contract.pageErrors = bad.length; await p.close(); }
  /* 1b. modules that throw: switched off, the fight goes on */
  { const { p, bad } = await page(BAD); await p.evaluate(() => SLICE.test.fast(4));
    const ok = await until(p, () => SLICE.state().wave >= 3, 90000);
    rep.throwing = await p.evaluate(() => ({ extOff: SLICE.log().filter(l => l.e === 'ext_off').map(l => l.v), loopErrors: SLICE.test.errors().length, wave: SLICE.state().wave, kills: SLICE.log().filter(l => l.e === 'kill').length }));
    rep.throwing.reachedWave3 = ok; rep.throwing.pageErrors = bad.length; await p.close(); }
  /* 2. pictures on the plain page (no modules) */
  const { p, bad } = await page(null);
  const ev = (f, a) => p.evaluate(f, a);
  const sheet = (out, files, crop, step) => execFileSync('python3', ['-c', `
import sys
from PIL import Image, ImageDraw
out=sys.argv[1]; x,y,w,h=[int(v) for v in sys.argv[2].split(',')]; sk,st=[int(v) for v in sys.argv[3].split(':')]; fs=sys.argv[4:]; C=4; R=(len(fs)+C-1)//C
S=Image.new('RGB',(C*w+(C-1)*6,R*h+(R-1)*6),'#FFFFFF'); d=ImageDraw.Draw(S)
for i,f in enumerate(fs):
  im=Image.open(f).convert('RGB').crop((x,y,x+w,y+h)); X,Y=(i%C)*(w+6),(i//C)*(h+6); S.paste(im,(X,Y)); d.rectangle([X,Y,X+74,Y+16],fill='#05070F'); d.text((X+4,Y+3),'+%d ms'%(sk+i*st),fill='#FFFFFF')
S.save(out); print(out,S.size)`, out, crop.join(','), String(step), ...files]);
  const strip = async (name, key, crop, skip, setup) => {
    await ev(() => SLICE.setAuto(false)); if (setup) await ev(setup);
    await ev(k => SLICE.test.holdOn(k), key);
    if (!await until(p, () => SLICE.test.held(), 60000)) { await ev(() => { SLICE.test.holdOn(null); SLICE.setAuto(true); }); rep.pics[name] = 'missed'; return; }
    if (skip) await ev(ms => SLICE.test.adv(ms), skip);
    const files = []; for (let i = 0; i < 16; i++) { const f = path.join(TMP, name + '-' + i + '.png'); await p.screenshot({ path: f }); files.push(f); await ev(ms => SLICE.test.adv(ms), 50); }
    rep.pics[name] = { at: await ev(() => SLICE.state().t), from_ms: skip || 0 }; await ev(() => { SLICE.test.hold(false); SLICE.setAuto(true); });
    sheet(path.join(HERE, name + '.png'), files, crop, (skip || 0) + ':50'); };
  await until(p, () => SLICE.state().wave >= 2 && SLICE.test.rest(), 30000);
  await strip('a-strip-dash', 'captain', [260, 160, 760, 400], 0);
  await strip('a-strip-heavy', 'heavy', [260, 160, 760, 400], 0);
  await ev(() => SLICE.setAuto(true)); await strip('a-strip-skill', 'band', [300, 160, 760, 400], 650, () => { SLICE.setAuto(true); });
  /* the defeat panel with NEW BEST over an old best: a first defeat at wave 2+, then one a wave later */
  await ev(() => SLICE.setAuto(true));
  let w0 = 1;
  for (let k = 0; k < 2; k++) {
    await until(p, w => SLICE.state().wave >= w + 1 && !SLICE.state().clip && SLICE.test.phase() !== 'defeat', 120000, w0); w0 = await ev(() => SLICE.state().wave);
    const n0 = await ev(() => SLICE.log().filter(l => l.v === 'defeat').length); await p.keyboard.press('l');
    await until(p, n0 => SLICE.log().filter(l => l.v === 'defeat').length > n0, 60000, n0);
    if (k === 1) { await until(p, () => { const s = DEFEAT.state(); return s && s.phase === 'count'; }, 15000); await p.waitForTimeout(600); await p.screenshot({ path: path.join(HERE, 'a-defeat.png') });
      rep.pics['a-defeat'] = await ev(() => { const s = DEFEAT.state(); const r = q => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom) }; };
        return { newBest: s.s.newBest, prevBest: s.s.prevBest, btn: r('.d-btn'), crew: [...document.querySelectorAll('.d-mate')].map(e => { const b = e.getBoundingClientRect(); return { b: Math.round(b.bottom), r: Math.round(b.right) }; }), stamp: r('.d-stamp'), best: r('.d-best'), gear: (() => { const e = document.querySelector('.x-gear span'); return e ? getComputedStyle(e).fontSize : null; })() }; }); }
    else { await until(p, () => { const s = DEFEAT.state(); return s && s.phase === 'count'; }, 15000); await ev(() => DEFEAT.click()); await until(p, () => SLICE.test.phase() !== 'defeat', 10000); }
  }
  rep.loopErrors = await ev(() => SLICE.test.errors()); rep.pageErrors = bad;
  fs.writeFileSync(path.join(HERE, 'run2-lanea.json'), JSON.stringify(rep, null, 1)); console.log(JSON.stringify(rep, null, 1)); await b.close();
}

/* ------------------------------------------------------------ brief 080 wiring round (lane A): the three modules (cast2.js, deaths.js, world.js) in the real fight.
   node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run2.js wire      (about 4 min)
   1. 90 game s AUTO at 1x untouched: rare deaths (by key and cause), arrivals by kind, sails, blocks, module errors.
   2. Pictures (game frozen, 50 game-ms apart unless stated, crops 760 x 400 tiled 4 x 4): x-strip-arrive (a wave arriving, from +100 ms), x-strip-dash (the captain's basic),
      x-strip-death-launch / x-strip-death-bones (SLICE.test.death(4) / (7) on the front enemy), x-lineup (one still: the three new types on deck),
      x-strip-sail (16 frames 200 ms apart over the 3 s), x-night (wave 1 at rest beside the boss wave at rest). Numbers: run2-wire.json */
async function wireRun() {
  const b = await chromium.launch(); const rep = { pics: {} };
  const page = async q => { const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })).newPage(); const bad = [];
    p.on('pageerror', e => bad.push(String(e.message))); p.on('console', m => { if (m.type() === 'error') bad.push(m.text().slice(0, 200)); });
    await p.goto(URL + (q || '')); await p.waitForFunction(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready, null, { timeout: 15000 }); await p.mouse.move(5, 300); return { p, bad }; };
  const until = async (p, fn, ms, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 20 }); return true; } catch (e) { return false; } };
  const sheet = (out, files, crop, lab) => execFileSync('python3', ['-c', `
import sys,json
from PIL import Image, ImageDraw
out=sys.argv[1]; x,y,w,h=[int(v) for v in sys.argv[2].split(',')]; L=json.loads(sys.argv[3]); fs=sys.argv[4:]; C=4; R=(len(fs)+C-1)//C
S=Image.new('RGB',(C*w+(C-1)*6,R*h+(R-1)*6),'#FFFFFF'); d=ImageDraw.Draw(S)
for i,f in enumerate(fs):
  im=Image.open(f).convert('RGB').crop((x,y,x+w,y+h)); X,Y=(i%C)*(w+6),(i//C)*(h+6); S.paste(im,(X,Y)); d.rectangle([X,Y,X+84,Y+16],fill='#05070F'); d.text((X+4,Y+3),L[i],fill='#FFFFFF')
S.save(out); print(out,S.size)`, out, crop.join(','), JSON.stringify(lab), ...files]);
  const frames = async (p, name, n, step, crop, skip) => { const ev = (f, a) => p.evaluate(f, a); if (skip) await ev(ms => SLICE.test.adv(ms), skip); const files = [], lab = [];
    for (let i = 0; i < n; i++) { const f = path.join(TMP, name + '-' + i + '.png'); await p.screenshot({ path: f }); files.push(f); lab.push('+' + ((skip || 0) + i * step) + ' ms'); await ev(ms => SLICE.test.adv(ms), step); }
    sheet(path.join(HERE, name + '.png'), files, crop, lab); };
  /* 1. 90 s untouched */
  { const { p, bad } = await page(); await until(p, () => SLICE.state().t >= 90, 200000);
    rep.auto90 = await p.evaluate(() => { const L = SLICE.log().filter(l => l.t <= 90), by = (e) => { const o = {}; L.filter(l => l.e === e).forEach(l => { o[l.v] = (o[l.v] || 0) + 1; }); return o; };
      return { rareDeaths: L.filter(l => l.e === 'xdeath').length, deathByCause: by('xdeath'), arrivals: by('arrive'), sails: L.filter(l => l.v === 'sail').length, blocks: L.filter(l => l.e === 'block').length, heavy: L.filter(l => l.e === 'heavy').length,
        kills: L.filter(l => l.e === 'kill').length, wave: SLICE.state().wave, extErrors: SLICE.test.extErrors(), loopErrors: SLICE.test.errors().length }; });
    rep.auto90.pageErrors = bad.length; await p.context().close(); }
  /* 2. pictures */
  const { p, bad } = await page(); const ev = (f, a) => p.evaluate(f, a);
  await ev(() => SLICE.setAuto(false));
  await ev(() => SLICE.test.holdOn('arrive')); if (await until(p, () => SLICE.test.held(), 30000)) { await frames(p, 'x-strip-arrive', 16, 50, [480, 120, 800, 420], 100); rep.pics['x-strip-arrive'] = await ev(() => SLICE.state().wave); await ev(() => SLICE.test.hold(false)); } else rep.pics['x-strip-arrive'] = 'missed';
  /* wave 1 at rest for x-night */
  await until(p, () => SLICE.state().wave >= 2 && SLICE.test.rest(), 30000);
  await ev(() => SLICE.test.holdOn('captain')); if (await until(p, () => SLICE.test.held(), 30000)) { await frames(p, 'x-strip-dash', 16, 50, [240, 120, 760, 420], 0); await ev(() => SLICE.test.hold(false)); }
  for (const [n, key] of [[4, 'launch'], [7, 'bones']]) {
    const ok = await until(p, n => { const st = SLICE.state(); if (st.clip || st.boss || SLICE.test.phase() !== 'fight' || !SLICE.test.foes().some(f => !f.dead && f.tier !== 'boss' && f.st === 'idle')) return false; SLICE.test.hold(true); const r = SLICE.test.death(n); if (!r) { SLICE.test.hold(false); return false; } return true; }, 60000, n);
    if (ok) { await frames(p, 'x-strip-death-' + key, 16, 50, key === 'launch' ? [480, 92, 800, 424] : [480, 120, 760, 420], 0); rep.pics['x-strip-death-' + key] = 'ok'; } else rep.pics['x-strip-death-' + key] = 'missed'; await ev(() => SLICE.test.hold(false)); }
  await until(p, () => !SLICE.state().clip && !SLICE.state().boss, 60000);
  await ev(() => SLICE.test.hold(true)); rep.pics['x-lineup'] = await ev(() => SLICE.test.lineup()); await ev(() => SLICE.test.adv(400)); await p.screenshot({ path: path.join(HERE, 'x-lineup.png') }); await ev(() => SLICE.test.hold(false));
  await ev(() => { SLICE.setAuto(true); SLICE.test.jump(1); }); await until(p, () => SLICE.state().wave === 1 && SLICE.test.rest(), 30000); await ev(() => SLICE.test.hold(true)); await p.screenshot({ path: path.join(TMP, 'night-1.png') }); await ev(() => SLICE.test.hold(false));
  await ev(() => { SLICE.test.fast(4); SLICE.test.jump(5); }); const bo = await until(p, () => SLICE.test.bossRest() && SLICE.state().t > 0, 60000);
  if (bo) { await ev(() => SLICE.test.hold(true)); await ev(() => SLICE.test.adv(1600)); await p.screenshot({ path: path.join(TMP, 'night-5.png') }); await ev(() => SLICE.test.hold(false));
    execFileSync('python3', ['-c', `
import sys
from PIL import Image, ImageDraw
a=Image.open(sys.argv[2]).convert('RGB'); b=Image.open(sys.argv[3]).convert('RGB'); S=Image.new('RGB',(2566,720),'#FFFFFF'); S.paste(a,(0,0)); S.paste(b,(1286,0)); d=ImageDraw.Draw(S)
for X,t in ((0,'WAVE 1'),(1286,'BOSS WAVE')): d.rectangle([X,0,X+90,16],fill='#05070F'); d.text((X+4,3),t,fill='#FFFFFF')
S.save(sys.argv[1])`, path.join(HERE, 'x-night.png'), path.join(TMP, 'night-1.png'), path.join(TMP, 'night-5.png')]); rep.pics['x-night'] = 'ok'; } else rep.pics['x-night'] = 'missed';
  await ev(() => { SLICE.test.fast(4); SLICE.test.holdOn('sail'); }); if (await until(p, () => { if (SLICE.test.phase() === 'defeat') { SLICE.hopBackIn(); SLICE.test.jump(5); SLICE.test.holdOn('sail'); } return SLICE.test.held(); }, 240000)) { await ev(() => SLICE.test.fast(1)); await frames(p, 'x-strip-sail', 16, 200, [0, 0, 1280, 720], 0); rep.pics['x-strip-sail'] = 'ok'; await ev(() => SLICE.test.hold(false)); } else rep.pics['x-strip-sail'] = 'missed';
  rep.loopErrors = await ev(() => SLICE.test.errors()); rep.extErrors = await ev(() => SLICE.test.extErrors()); rep.pageErrors = bad;
  fs.writeFileSync(path.join(HERE, 'run2-wire.json'), JSON.stringify(rep, null, 1)); console.log(JSON.stringify(rep, null, 1)); await b.close();
}
