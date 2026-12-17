// Brief 064 step MEASURE. One variant per call, one browser at a time.
// usage (from "/home/user/Ny mappe"): node docs/reviews/fightcore-gen1/tools/measure.js <letter> <framesDir>
// Writes docs/reviews/fightcore-gen1/raw/<l>.json and screenshots into <framesDir>/<l>/.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const L = process.argv[2];
const FR = path.join(process.argv[3], L);
fs.mkdirSync(FR, { recursive: true });
const OUT = path.join(__dirname, '..', 'raw');
fs.mkdirSync(OUT, { recursive: true });
const URL = `http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/${L}/index.html`;

// Per-variant reading of CORE2 (from each NOTES.md and the code; see NUMBERS.md "clocks").
// clock(): the page's own clock in the same base as its log field `tf` (seconds).
const CFG = {
  a: { clock: 's.t', tf: 't', hp: 's.hp' },
  b: { clock: 's.t/1000', tf: 't', hp: 's.hp' },
  c: { clock: 's.t', tf: 't', hp: 's.hero', max: 's.heroMax' },
  d: { clock: 's.T/1000', tf: 'g', hp: 's.heroHp' },
  e: { clock: 's.gt', tf: 'g', hp: 's.hp' },
  f: { clock: 's.t', tf: 't', hp: 's.heroHp' },
  g: { clock: 's.t', tf: 't', hp: 's.hp' },
  h: { clock: 'performance.now()/1000 - (lg.length ? lg[0].t : 0)', tf: 't', hp: 's.hp', rel: true },
  i: { clock: 's.t', tf: 't', hp: 's.heroHp' },
  j: { clock: 's.t', tf: 't', hp: 's.hp' },
  k: { clock: 's.t', tf: 't', hp: 's.hero.hp', max: 's.hero.max' },
  l: { clock: 's.t', tf: 't', hp: 's.heroHp' },
}[L];

const snapFn = `(() => { const C = window.CORE2; if (!C || !C.ready) return null; let s; try { s = C.state(); } catch (e) { return { err: String(e) }; }
  const lg = C.log ? C.log() : [];
  const K = C.KN || C.kn || {};
  let hp = null, max = null; try { hp = ${CFG.hp}; } catch (e) {} try { max = ${CFG.max || 'null'}; } catch (e) {}
  if (max == null) max = K.heroMax || K.heroHp || null;
  const cards = (s.cards || []).map(c => ({ full: c.ready === true || (c.fill ?? c.charge ?? c.ch ?? c.v ?? 0) >= 0.999, val: c.ready === undefined ? (c.fill ?? c.charge ?? c.ch ?? c.v) : (c.ready ? 1 : 0), q: !!c.queued }));
  const boss = !!(s.boss) || /boss/i.test(String(s.mode || '')) || /boss/i.test(String(s.phase || ''));
  return { clock: ${CFG.clock}, n: lg.length, hp, max, cards, boss, auto: s.auto, mode: s.mode || s.phase || null };
})()`;

function attach(page, errs, tag) {
  page.on('pageerror', e => errs.push({ run: tag, kind: 'pageerror', msg: String(e.message || e).slice(0, 300) }));
  page.on('console', m => { if (m.type() === 'error') errs.push({ run: tag, kind: 'console', msg: m.text().slice(0, 300) }); });
  page.on('requestfailed', r => errs.push({ run: tag, kind: 'requestfailed', msg: r.url() + ' ' + (r.failure() && r.failure().errorText) }));
  page.on('response', r => { if (r.status() >= 400) errs.push({ run: tag, kind: 'http' + r.status(), msg: r.url() }); });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const res = { letter: L, cfg: CFG, errors: [], pics: {} };
  const browser = await chromium.launch();

  // ---- RUN 1: start burst (visible-movement time + first5 frames), 1280x720
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage(); attach(page, res.errors, 'start');
    const t0 = Date.now(); const shots = [];
    await page.goto(URL, { waitUntil: 'commit' });
    let readyAt = null;
    while (Date.now() - t0 < 9000) {
      const t = Date.now() - t0;
      const f = path.join(FR, `s_${String(shots.length).padStart(3, '0')}.png`);
      try { await page.screenshot({ path: f }); shots.push({ t: (t + (Date.now() - t0)) / 2, f }); } catch (e) { await sleep(50); }
      if (readyAt === null) { try { if (await page.evaluate('!!(window.CORE2 && window.CORE2.ready)')) readyAt = Date.now() - t0; } catch (e) {} }
    }
    res.startShots = shots; res.readyMsRun1 = readyAt;
    await ctx.close();
  }

  if (process.env.START_ONLY) { await browser.close(); const p = path.join(OUT, `${L}.json`); const old = JSON.parse(fs.readFileSync(p)); old.startShots = res.startShots; old.readyMsRun1 = res.readyMsRun1; old.errors = old.errors.filter(e => e.run !== 'start').concat(res.errors); fs.writeFileSync(p, JSON.stringify(old, null, 1)); console.log(L, 'start-only done'); return; }
  // ---- RUN 2: AUTO, 100 page seconds measured (pictures may continue to 150 s for boss/reward)
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage(); attach(page, res.errors, 'auto');
    const t0 = Date.now();
    await page.goto(URL, { waitUntil: 'commit' });
    let s = null;
    while (!(s = await page.evaluate(snapFn).catch(() => null)) && Date.now() - t0 < 60000) await sleep(100);
    res.readyMsRun2 = Date.now() - t0;
    let minHp = null, maxHp = null, hpMaxKnown = null, samples = 0, bossSeenAt = null, bossBuf = null, bossLow = null;
    const want = [8, 15, 25]; const taken = {};
    let lastBossShot = -9, rewardAt = null, bossDeadAt = null, lastLog = [];
    const shot = async name => { const f = path.join(FR, `m_${name}.png`); await page.screenshot({ path: f }); return f; };
    while (true) {
      s = await page.evaluate(snapFn).catch(() => null);
      if (!s || s.err) { await sleep(250); if (Date.now() - t0 > 240000) break; continue; }
      const c = s.clock;
      if (c <= 100 && s.hp != null) { samples++; minHp = minHp == null ? s.hp : Math.min(minHp, s.hp); maxHp = maxHp == null ? s.hp : Math.max(maxHp, s.hp); }
      if (s.max) hpMaxKnown = s.max;
      for (const w of want) if (!taken[w] && c >= w) { taken[w] = { at: c, f: await shot('t' + w) }; }
      if (s.boss && bossSeenAt == null) { bossSeenAt = c; taken.bossIn = { at: c, f: await shot('bossin') }; lastBossShot = c; }
      const lg = await page.evaluate('window.CORE2.log()');
      const dead = lg.find(e => e.e === 'boss_dead'); const rew = lg.find(e => e.e === 'reward');
      if (s.boss && !dead && c - lastBossShot >= 1.5) { const f = path.join(FR, `m_boss_${Math.round(c * 10)}.png`); await page.screenshot({ path: f }); bossBuf = { at: c, f }; lastBossShot = c; }
      if (dead && bossDeadAt == null) { bossDeadAt = c; bossLow = bossBuf; }
      if (rew && rewardAt == null) { rewardAt = c; await sleep(700); const c2 = (await page.evaluate(snapFn)).clock; taken.reward = { at: c2, f: await shot('reward') }; }
      lastLog = lg;
      if (c >= 100 && (taken.reward || c >= 150)) break;
      if (Date.now() - t0 > 260000) { res.autoTimedOut = true; break; }
      await sleep(250);
    }
    if (bossLow) taken.bossLow = bossLow;
    res.autoEndClock = s && s.clock; res.autoWallS = (Date.now() - t0) / 1000;
    res.log = lastLog; res.hp = { min: minHp, maxSeen: maxHp, maxKnown: hpMaxKnown, samples };
    res.pics.minute = taken; res.bossSeenAt = bossSeenAt;
    await ctx.close();
  }

  // ---- RUN 3: MANUAL 40 page seconds, tap each card when full
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage(); attach(page, res.errors, 'manual');
    const t0 = Date.now();
    await page.goto(URL, { waitUntil: 'commit' });
    let s = null;
    while (!(s = await page.evaluate(snapFn).catch(() => null)) && Date.now() - t0 < 60000) await sleep(100);
    await page.evaluate('window.CORE2.auto(false)');
    const startC = s.clock; const taps = []; const busy = {};
    let autoFlag = null;
    while (true) {
      s = await page.evaluate(snapFn).catch(() => null);
      if (!s) { await sleep(150); continue; }
      autoFlag = s.auto;
      if (s.clock - startC >= 40) break;
      for (let i = 0; i < s.cards.length; i++) {
        if (!s.cards[i].full || busy[i]) continue;
        const before = s.n; const tapC = s.clock;
        await page.evaluate(`window.CORE2.tap(${i})`);
        busy[i] = true;
        const rec = { card: i, at: +(tapC - startC).toFixed(2), effect: null, mode: s.mode, boss: s.boss };
        taps.push(rec);
        // judge the tap after ~2 s real
        (async () => {
          const tw = Date.now();
          for (let k = 0; k < 30; k++) {
            await sleep(200);
            const r = await page.evaluate(`(() => { const lg = window.CORE2.log().slice(${before}); const s = ${snapFn}; return { card: lg.filter(e => e.e === 'card').map(e => e.v), cv: s && s.cards[${i}] }; })()`).catch(() => null);
            if (!r) continue;
            if (r.cv && (!r.cv.full || r.cv.q)) { rec.effect = r.cv.q ? 'queued' : 'fired (charge dropped)'; rec.cardEvents = r.card; rec.latencyS = (Date.now() - tw) / 1000; break; }
          }
          if (!rec.effect) rec.effect = 'NOTHING';
          // stay busy until card no longer full (or 3 s)
          for (let k = 0; k < 15; k++) { const r = await page.evaluate(snapFn).catch(() => null); if (r && !r.cards[i].full) break; await sleep(200); }
          busy[i] = false;
        })();
      }
      await sleep(150);
    }
    await sleep(2500);
    const lg = await page.evaluate('window.CORE2.log()');
    res.manual = { startClock: startC, taps, log: lg, autoStateAfter: autoFlag, cardEvents: lg.filter(e => (e[CFG.tf] ?? e.t) >= startC && e.e === 'card').length, logLen: lg.length };
    await ctx.close();
  }

  // ---- RUN 4: phone 844x390, frame at ~20 page seconds
  {
    const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } });
    const page = await ctx.newPage(); attach(page, res.errors, 'phone');
    const t0 = Date.now();
    await page.goto(URL, { waitUntil: 'commit' });
    let s = null;
    while (Date.now() - t0 < 90000) { s = await page.evaluate(snapFn).catch(() => null); if (s && s.clock >= 20) break; await sleep(200); }
    const f = path.join(FR, 'phone.png'); await page.screenshot({ path: f });
    res.pics.phone = { at: s && s.clock, f };
    await ctx.close();
  }

  await browser.close();
  fs.writeFileSync(path.join(OUT, `${L}.json`), JSON.stringify(res, null, 1));
  console.log(L, 'done', res.errors.length, 'errors');
})().catch(e => { console.error(L, 'FAILED', e); process.exit(1); });
