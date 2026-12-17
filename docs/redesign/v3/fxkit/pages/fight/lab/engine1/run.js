/* FIGHT ENGINE v1: the gate run (brief 066). For the default and each preset, 120 game seconds at 1280x720 and 844x390,
   with pageerror / console-error / failed-request listeners. AUTO 0-60 s, MANUAL 60-85 s (taps a full card when an enemy shows FINISH,
   or after 1.5 s; one tap on a charging card), AUTO again. The game runs at SPEED x real time (default 3; fps is the real frame rate).
   Usage (from "/home/user/Ny mappe"): node docs/redesign/v3/fxkit/pages/fight/lab/engine1/run.js [preset,preset,...] [--speed 3]
   Writes run.json next to this file and prints the table. Also: a cold load with the CPU slowed 4x (first frame on a slow machine). */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/engine1/index.html';
const args = process.argv.slice(2), sp = args.indexOf('--speed'), SPEED = sp >= 0 ? +args[sp + 1] : 3;
const only = args[0] && !args[0].startsWith('--') ? args[0].split(',') : null;
const PRESETS = only || ['default', 'drip', 'horde', 'laststand', 'close', 'calm', 'showtime'];
const SIZES = [[1280, 720], [844, 390]];

async function one(browser, preset, W, H) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H } }), page = await ctx.newPage();
  const err = { page: [], console: [], request: [] };
  page.on('pageerror', e => err.page.push(e.message));
  page.on('console', m => { if (m.type() === 'error') err.console.push(m.text()); });
  page.on('requestfailed', r => err.request.push(r.url()));
  page.on('response', r => { if (r.status() >= 400) err.request.push(r.status() + ' ' + r.url()); });
  await page.goto(URL + '?dev=0&preset=' + preset);
  await page.waitForFunction('window.FIGHT && FIGHT.ready', null, { timeout: 60000 });
  const firstFrame = await page.evaluate(() => FIGHT.firstFrameMs);
  await page.evaluate(s => FIGHT.speed(s), SPEED);
  let manualTapped = 0, chargeTap = false;
  for (;;) {
    const st = await page.evaluate(() => { const s = FIGHT.state(); return { t: s.time, cards: s.cards, auto: s.auto, fin: FIGHT.log().length }; });
    if (st.t >= 120) break;
    if (st.t >= 60 && st.t < 85 && st.auto) await page.evaluate(() => FIGHT.auto(false));
    if (st.t >= 85 && !st.auto) await page.evaluate(() => FIGHT.auto(true));
    if (st.t >= 60 && st.t < 85) {
      const r = await page.evaluate(() => { const s = FIGHT.state(); const fin = s.foes > 0; let did = 0;
        s.cards.forEach((c, i) => { if (c.v >= 1) { FIGHT.tap(i); did++; } }); if (!window.__ct) { const i = s.cards.findIndex(c => c.v < 0.9); if (i >= 0) { FIGHT.tap(i); window.__ct = 1; return did + 100; } } return did; });
      if (r >= 100) { chargeTap = true; manualTapped += r - 100; } else manualTapped += r;
      await page.waitForTimeout(1500 / SPEED);
    } else await page.waitForTimeout(250);
  }
  const res = await page.evaluate(() => { const s = FIGHT.state(); return { log: FIGHT.log(), st: { k: s.k, heroPct: s.heroPct, cover: s.cover, waveLows: s.waveLows, bossLows: s.bossLows, bossLow: s.bossLow, stats: s.stats, errors: s.errors, cards: s.cards, wave: s.wave, sea: s.sea, lanes: s.lanes } }; });
  await ctx.close();
  const L = res.log, first = e => { const x = L.find(q => q.e === e); return x ? x.t : null; };
  const pay = L.filter(q => q.e === 'payoff').map(q => q.t); let gap = 0, prev = 0, gapAt = 0; pay.concat([120]).forEach(t => { if (t - prev > gap) { gap = t - prev; gapAt = prev; } prev = t; });
  const fps = res.st.stats.fps.slice(2).sort((a, b) => a - b), med = fps.length ? fps[Math.floor(fps.length / 2)] : null;
  const bossLows = res.st.bossLows.concat(res.st.bossLow !== null && res.st.bossLow !== undefined ? [+(res.st.bossLow * 100).toFixed(1)] : []);
  return { preset, size: W + 'x' + H, firstFrameMs: firstFrame, firstKill: first('kill'), firstCard: first('card'), bossDead: first('boss_dead') || (L.find(q => q.e === 'kill' && /^BOSS/.test(q.v)) || {}).t || null,
    longestGap: +gap.toFixed(2), gapAt: +gapAt.toFixed(2), waveLow: res.st.waveLows.length ? Math.min(...res.st.waveLows) : null, waveLows: res.st.waveLows, bossLow: bossLows.length ? Math.min(...bossLows) : null,
    fpsMedian: med, fpsMin: fps[0], kills: L.filter(q => q.e === 'kill').length, cards: L.filter(q => q.e === 'card').length, finishers: L.filter(q => q.v === 'finisher' && q.e === 'special').length,
    secondWind: L.filter(q => q.v === 'second_wind' && q.e === 'special').length, specials: L.filter(q => q.e === 'special').length, manualTaps: manualTapped, chargeTap,
    waves: res.st.wave, sea: res.st.sea, heroPct: res.st.heroPct, k: res.st.k, frameCover: res.st.cover, errors: { page: err.page.length, console: err.console.length, request: err.request.length, engine: res.st.errors.length, detail: err.page.concat(err.console, err.request, res.st.errors).slice(0, 5) } };
}

(async () => {
  const browser = await chromium.launch(), out = [];
  for (const p of PRESETS) for (const [W, H] of SIZES) { const r = await one(browser, p, W, H); out.push(r); console.log(JSON.stringify(r)); }
  // a cold load on a slow machine: CPU slowed 4x (Chrome DevTools throttling), cache off
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  const t0 = Date.now(); await page.goto(URL + '?dev=0'); await page.waitForFunction('window.FIGHT && FIGHT.firstFrameMs !== null', null, { timeout: 60000 });
  const slow = await page.evaluate(() => ({ backdropAt: 0, firstFightFrameMs: FIGHT.firstFrameMs, lanesMs: FIGHT.lanesMs || null }));
  await page.waitForTimeout(3000); slow.after3s = await page.evaluate(() => ({ t: FIGHT.state().time, kills: FIGHT.log().filter(e => e.e === 'kill').length })); slow.wallMs = Date.now() - t0;
  await ctx.close(); await browser.close();
  fs.writeFileSync(path.join(__dirname, 'run.json'), JSON.stringify({ when: new Date().toISOString(), speed: SPEED, runs: out, slowLoad: slow }, null, 1));
  console.log('\n| preset | size | 1st frame ms | 1st kill s | 1st card s | boss dead s | longest no-payoff s | low HP wave % | low HP boss % | fps med/min | kills | cards | errors p/c/r |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  out.forEach(r => console.log(`| ${r.preset} | ${r.size} | ${r.firstFrameMs} | ${r.firstKill} | ${r.firstCard} | ${r.bossDead} | ${r.longestGap} (at ${r.gapAt}) | ${r.waveLow} | ${r.bossLow} | ${r.fpsMedian}/${r.fpsMin} | ${r.kills} | ${r.cards} | ${r.errors.page}/${r.errors.console}/${r.errors.request} |`));
  console.log('slow load (CPU x4):', JSON.stringify(slow));
})();
