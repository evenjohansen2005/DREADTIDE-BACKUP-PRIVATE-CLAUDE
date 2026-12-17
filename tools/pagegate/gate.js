/* tools/pagegate/gate.js: THE PAGE GATE, part A (shots + browser measurements). Brief 313-G, 2026-12-17, Opus 5.5 helper.
   Opens every game page at 1280x720 in three states (NEW = ?game=1 with no save, MID, RICH = saves written into localStorage before the page loads),
   and records per page x state: load time, page errors, failed requests, every piece of text on screen (DOM text AND canvas fillText/strokeText,
   with its size in screen px, its colour and its box), and a PNG still. measure.py then adds the image measurements (pixel grid, salience, contrast,
   primary buttons); pack.py makes the judge sheets. It changes no page file and taps nothing: a still is what a stranger sees.
   Usage (server 8765 serving docs/redesign/v3):  node tools/pagegate/gate.js <outdir> [page,page] [state,state]
   Writes <outdir>/<page>-<state>.png, <outdir>/saves.json and <outdir>/gate.json. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const BASE = process.env.GATE_BASE || 'http://127.0.0.1:8765/';
const OUT = process.argv[2] || 'pagegate-out'; fs.mkdirSync(OUT, { recursive: true });
const ONLY = (process.argv[3] || '').split(',').filter(Boolean), ONLYS = (process.argv[4] || '').split(',').filter(Boolean);
const PG = 'fxkit/pages/';
/* the pages, as SHELL.routes opens them (shared/shell.js), each with ?game=1 (the game). wait = ms after load before the still (entrance films settle). */
const PAGES = [
  { n: 'fight', u: PG + 'fight/lab/slice2/index.html?chest=2&game=1', wait: 5000 },
  { n: 'armory', u: PG + 'armory/index.html?game=1', wait: 3000 },
  { n: 'skills', u: PG + 'skills/index.html?game=1', wait: 3000 },
  { n: 'rolls', u: PG + 'rolls/index.html?game=1', wait: 3000 },
  { n: 'fishing', u: 'fxkit/sea/out/index.html?full=1&game=1', wait: 4000 },
  { n: 'crew', u: PG + 'crew/index.html?game=1', wait: 3000 },
  { n: 'daily', u: PG + 'daily/index.html?game=1', wait: 3500 },
  { n: 'pass', u: PG + 'pass/index.html?game=1', wait: 3000 },
  { n: 'store', u: PG + 'treasury/index.html?game=1', wait: 3000 },
  { n: 'ranks', u: PG + 'ranks/index.html?game=1', wait: 3000 },
  { n: 'guild', u: PG + 'guild/index.html?game=1', wait: 3000 }
];
const STATES = ['new', 'mid', 'rich'];
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---- the saves. Built from the live MODEL4 tables (weapon ids, names, damage), so every weapon is one the game knows. saveVersion 2 = state.js. ---- */
function saves(M) {
  const day = 864e5, now = Date.now();
  const w = (r, gi, from) => { const row = M.POOL[r], id = row[gi % row.length], g = gi % M.GRADES.length; return { id, name: M.NAMES[id] || id.toUpperCase(), rarity: r, grade: M.GRADES[g], plus: 0, stars: 0, power: Math.round(M.DMG[r] * M.GMUL[g]), from }; };
  const uniq = a => { const s = new Set(); return a.filter(x => !s.has(x.id) && s.add(x.id)); };
  const base = { name: 'K0RSAIR', rebirths: 0, gear: { hat: null, top: 'vest_red', weapon: 'cutlass', off: null, trinket: null }, look: { skin: 1, hair: 'spiky', hairCol: 'black' }, gemsBought: 0, saveVersion: 2, isNewGame: true, afkPerHour: 2900, fruitStore: [null], _t: now };
  const midW = uniq([{ id: 'rustcut', name: 'RUSTED CUTLASS', rarity: 0, grade: 'F', plus: 0, stars: 0, power: 48, from: 'start' }, w(0, 2, 'boss'), w(1, 1, 'boss'), w(2, 3, 'boss'), w(3, 2, 'boss')]);
  const mid = Object.assign({}, base, { level: 9, doubloons: 46200, gems: 185, pearls: 24, bossesBeaten: 3, weapons: midW, equipped: { weapon: midW[midW.length - 1].id },
    items: { roll_fruit: 1, luck_x2_15m: 1, lock: 1 }, hook: { chest: 3, boss: 3 },
    crew: { owned: { wren: { stars: 1, copies: 2 }, sorrel: { stars: 0, copies: 1 }, knox: { stars: 0, copies: 1 } }, deck: ['knox', 'wren'] },
    fruit: { id: 'salt', stars: 1 }, rollsFree: { fruit: 0, crew: 0 }, rollsPity: { fruit: 286, crew: 194 },
    rolls: { bloodline: 0, fruit: 1, style: 0, weapon: 0 }, guild: null });
  const richW = uniq([w(0, 0, 'start'), w(1, 4, 'boss'), w(2, 5, 'boss'), w(3, 4, 'boss'), w(3, 6, 'boss'), w(4, 3, 'boss'), w(4, 5, 'boss'), w(4, 6, 'key'), w(5, 4, 'boss'), w(5, 6, 'key'), w(6, 6, 'boss'), w(2, 1, 'boss'), w(1, 2, 'boss')]);
  richW.forEach(x => { x.plus = Math.min(10, x.rarity + 2); x.stars = Math.min(5, x.rarity); });
  const rich = Object.assign({}, base, { level: 64, doubloons: 8.4e6, gems: 12450, pearls: 930, bossesBeaten: 42, weapons: richW, equipped: { weapon: (richW.find(x => x.rarity === 6) || richW[richW.length - 1]).id },
    items: { roll_fruit: 14, roll_crew: 9, reroll: 6, key_ruby: 2, key_deepsea: 1, luck_x2_15m: 3, luck_x10_30m: 1, lock: 5, 'once:pass': 1 }, hook: { chest: 40, boss: 42 },
    crew: { owned: { wren: { stars: 5, copies: 9 }, sorrel: { stars: 3, copies: 4 }, knox: { stars: 4, copies: 5 }, vesper: { stars: 2, copies: 3 }, nettle: { stars: 1, copies: 2 }, kuroshio: { stars: 3, copies: 4 }, biscuit: { stars: 1, copies: 2 }, fathom: { stars: 0, copies: 1 }, marrow: { stars: 2, copies: 3 }, barnaby: { stars: 0, copies: 1 } }, deck: ['kuroshio', 'knox'] },
    fruit: { id: 'moonfall', stars: 4 }, fruitStore: [{ id: 'lantern', stars: 2 }], rollsFree: { fruit: 0, crew: 0 }, rollsPity: { fruit: 41, crew: 77 },
    daily: { streak: 12, total: 29, last: now - day, waited: false, dayOff: 0, crabDay: -1, playMin: 120, playGot: [true, true, true, false], titles: [] },
    rolls: { bloodline: 2, fruit: 4, style: 1, weapon: 2 }, guild: { seed: 5202, name: '', n: 24, rank: 57, solo: false } });
  return { mid, rich };
}

/* recorder injected before any page script: canvas text and its size on screen */
function recorder() {
  window.__gate = { rec: false, items: [] };
  const P = CanvasRenderingContext2D.prototype;
  ['fillText', 'strokeText'].forEach(fn => { const o = P[fn]; P[fn] = function (t, x, y) {
    try { const G = window.__gate; if (G.rec && this.canvas && this.canvas.isConnected && String(t).trim() && G.items.length < 8000 && this.globalAlpha > 0.4) {
      const cv = this.canvas, b = cv.getBoundingClientRect(), kx = b.width / cv.width, ky = b.height / cv.height, m = this.getTransform();
      const px = parseFloat((/(\d+(?:\.\d+)?)px/.exec(this.font) || [0, 10])[1]) * Math.abs(m.d || 1) * ky;
      const wdt = this.measureText(String(t)).width * Math.abs(m.a || 1) * kx, X = b.left + (m.a * x + m.c * y + m.e) * kx, Y = b.top + (m.b * x + m.d * y + m.f) * ky;
      const al = this.textAlign, bl = this.textBaseline, x0 = al === 'center' ? X - wdt / 2 : (al === 'right' || al === 'end') ? X - wdt : X, y0 = bl === 'top' ? Y : bl === 'middle' ? Y - px / 2 : Y - px * 0.8;
      G.items.push({ t: String(t).slice(0, 80), px: Math.round(px * 10) / 10, col: String(fn === 'fillText' ? this.fillStyle : this.strokeStyle), stroke: fn === 'strokeText', box: [Math.round(x0), Math.round(y0), Math.round(wdt), Math.round(px)] }); } } catch (e) { }
    return o.apply(this, arguments); }; });
}

/* DOM text on screen: visible, uncovered text nodes with their size on screen */
function domText() {
  const out = [], tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n; while ((n = tw.nextNode())) { const s = n.textContent.trim(); if (!s) continue; const e = n.parentElement; if (!e || /^(SCRIPT|STYLE)$/.test(e.tagName)) continue; const cs = getComputedStyle(e);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    let op = 1; for (let a = e; a; a = a.parentElement) op *= +getComputedStyle(a).opacity; if (op < 0.4) continue;
    const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 2 || b.height < 2 || b.right < 0 || b.bottom < 0 || b.left > innerWidth || b.top > innerHeight) continue;
    const k = e.offsetWidth ? e.getBoundingClientRect().width / e.offsetWidth : 1, top = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, b.left + b.width / 2)), Math.min(innerHeight - 1, Math.max(0, b.top + b.height / 2)));
    if (top && !(top === e || e.contains(top) || top.contains(e))) continue;   /* covered by something else */
    out.push({ t: s.slice(0, 80), px: Math.round(parseFloat(cs.fontSize) * k * 10) / 10, col: cs.color, stroke: (parseFloat(cs.webkitTextStrokeWidth) > 0) || cs.textShadow !== 'none', box: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)], dom: 1 }); }
  return out;
}

(async () => {
  const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  /* phase 0: the weapon tables of the live game */
  const c0 = await br.newContext({ viewport: { width: 1280, height: 720 } }); const p0 = await c0.newPage();
  await p0.goto(BASE + PG + 'armory/index.html?game=1', { waitUntil: 'load' }); await sleep(800);
  const M = await p0.evaluate(() => ({ POOL: MODEL4.POOL, NAMES: MODEL4.NAMES, DMG: MODEL4.DMG, GMUL: MODEL4.GMUL, GRADES: MODEL4.GRADES })); await c0.close();
  const SV = saves(M); fs.writeFileSync(path.join(OUT, 'saves.json'), JSON.stringify(SV, null, 1));
  const res = fs.existsSync(path.join(OUT, 'gate.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'gate.json'))) : {};
  for (const pg of PAGES) { if (ONLY.length && !ONLY.includes(pg.n)) continue;
    for (const st of STATES) { if (ONLYS.length && !ONLYS.includes(st)) continue;
      const ctx = await br.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(recorder);
      if (st !== 'new') await ctx.addInitScript(s => { try { if (!sessionStorage.getItem('__gateSeeded')) { localStorage.setItem('shellPlayer', s); sessionStorage.setItem('shellPlayer', s); sessionStorage.setItem('__gateSeeded', '1'); } } catch (e) { } }, JSON.stringify(SV[st]));
      const p = await ctx.newPage(), R = { page: pg.n, state: st, url: BASE + pg.u, errors: [], failed: [], console: [] };
      p.on('pageerror', e => R.errors.push(String(e.message || e).slice(0, 200)));
      p.on('console', m => { if (m.type() === 'error') R.console.push(m.text().slice(0, 200)); });
      p.on('requestfailed', q => { const u = q.url(); if (!/favicon/.test(u)) R.failed.push(u.replace(BASE, '') + ' ' + ((q.failure() || {}).errorText || '')); });
      p.on('response', q => { if (q.status() >= 400 && !/favicon/.test(q.url())) R.failed.push(q.url().replace(BASE, '') + ' ' + q.status()); });
      const t0 = Date.now();
      try { await p.goto(R.url, { waitUntil: 'load', timeout: 20000 }); } catch (e) { R.errors.push('goto ' + e.message.slice(0, 120)); }
      R.loadMs = Date.now() - t0;
      R.nav = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return n ? { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) } : null; }).catch(() => null);
      await sleep(pg.wait);
      /* record one second of canvas text (pages redraw every frame), then the still */
      await p.evaluate(() => { window.__gate.items = []; window.__gate.rec = true; }).catch(() => { });
      await sleep(1000);
      const canvasText = await p.evaluate(() => { window.__gate.rec = false; return window.__gate.items; }).catch(() => []);
      const shot = path.join(OUT, `${pg.n}-${st}.png`); await p.screenshot({ path: shot });
      R.dom = await p.evaluate(domText).catch(e => [{ err: String(e) }]);
      const seen = new Map(); canvasText.forEach(x => seen.set(x.t + '@' + x.box[0] + ',' + x.box[1], x)); R.canvas = Array.from(seen.values());
      R.shell = await p.evaluate(() => window.SHELL && SHELL.test && SHELL.test.state ? (s => ({ next: s.next, sign: s.sign, badges: s.badges }))(SHELL.test.state()) : null).catch(() => null);
      R.player = await p.evaluate(() => window.PLAYER ? { newGame: PLAYER.isNewGame, weapons: PLAYER.weapons && PLAYER.weapons.length, doubloons: PLAYER.doubloons, level: PLAYER.level, streak: PLAYER.daily && PLAYER.daily.streak } : null).catch(() => null);
      R.shot = shot; res[pg.n + '-' + st] = R;
      console.log(`${pg.n}-${st}: load ${R.loadMs} ms, errors ${R.errors.length}, failed ${R.failed.length}, text ${R.canvas.length}c+${R.dom.length}d, player ${JSON.stringify(R.player)}`);
      await ctx.close();
      fs.writeFileSync(path.join(OUT, 'gate.json'), JSON.stringify(res, null, 1));
    } }
  await br.close();
})();
