/* THE LEAVE LOG robot, RUN 2 rules (brief 320-L). A copy of leave.js (which stays as run 1 played it) with these changes:
   - the chest end card: presses the BIG button (852,652; the card is honest now: on a downgrade the big one is KEEP);
   - taps lit cards (class rdy) and TAP NOW (class tn, logged as such);
   - TRAIN: when the TRAIN button is lit (and no chest is on), opens it and buys the cheapest affordable row, then DAMAGE if still affordable;
     on a defeat whose TRAIN box is lit, the same from the box, then HOP BACK IN;
   - CURIOUS player: every ~3 min (not in a boss, chest or defeat) follows a dock badge if one is on: looks at the page 15-20 s,
     presses its one gold button if it has one, comes back to FIGHT. Every page visit is logged. (The 20 s NO PROMPT dock rule of run 1 stays.)
   - logs the new kinds: the opening promise, AUTO UNLOCKED, each goal on the goal sign, TRAIN lit / buys / spent, crates, iron.
   Usage: node tools/playtest/leave2.js <outDir> [minutes=30] [base=http://127.0.0.1:8783/]
          node tools/playtest/leave2.js --metrics <runDir> <metrics.json>
   SLICE/PLAYER/SHELL/CHEST2/TRAIN/POPS are read for LOGGING and to find a visible prompt, never to skip. */
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node-tools/node_modules/playwright')); }
const fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || 'leave-out'), MIN = +(process.argv[3] || 30), BASE = process.argv[4] || 'http://127.0.0.1:8783/';
const ENTRY = 'fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1';
const FR = path.join(OUT, 'frames'), EV = path.join(OUT, 'events'), VID = path.join(OUT, 'video');
const NEWKINDS = /^(goal |TRAIN|train |crate|iron|promise|auto unlocked)/;   /* kinds run 1 could not have seen (for a like-for-like count) */

if (process.argv[2] === '--metrics') {
  const R = JSON.parse(fs.readFileSync(path.join(process.argv[3], 'run.json'))), ev = fs.readFileSync(path.join(process.argv[3], 'events.ndjson'), 'utf8').trim().split('\n').map(JSON.parse);
  const endT = ev[ev.length - 1].t, mins = endT / 60000, open = (ev.find(e => e.type === 'first' && e.what === 'page:fight') || { t: 0 }).t;
  const firsts = Object.entries(R.firsts).map(([what, t]) => ({ what, t })).sort((a, b) => a.t - b.t);
  const sec = x => +(x / 1000).toFixed(1);
  const gapsOf = list => { const g = list.slice(1).map((f, i) => ({ atS: sec(list[i].t), s: sec(f.t - list[i].t), next: f.what })); if (list.length) g.push({ atS: sec(list[list.length - 1].t), s: sec(endT - list[list.length - 1].t), next: '(end of run)' }); return g; };
  const per5 = list => { const o = []; for (let m = 0; m < Math.ceil(mins / 5); m++) o.push(list.filter(f => f.t >= m * 300000 && f.t < (m + 1) * 300000).length); return o; };
  const news = []; firsts.forEach(f => { if (!news.length || f.t - news[news.length - 1].t > 1500) news.push({ t: f.t, what: [f.what] }); else news[news.length - 1].what.push(f.what); });
  const gaps = news.slice(1).map((n, i) => ({ from: news[i].t, to: n.t, s: +((n.t - news[i].t) / 1000).toFixed(1), what: n.what.join(' + ') })); gaps.push({ from: news[news.length - 1].t, to: endT, s: +((endT - news[news.length - 1].t) / 1000).toFixed(1), what: '(end of run, nothing new)' });
  const longest = gaps.reduce((a, g) => g.s > a.s ? g : a, { s: 0 });
  const rewards = ev.filter(e => e.type === 'reward'), coinSum = rewards.reduce((a, e) => a + (e.n || 0), 0);
  const choiceMs1 = R.chests.reduce((a, c) => a + (c.endAt ? c.ms - (c.endAt - c.t0) : 0), 0) + R.pageVisits.filter(v => v.offers.length > 1).reduce((a, v) => a + v.ms, 0);
  const strict = firsts.filter(f => !/^(wave |sea |boss stage)/.test(f.what)), like1 = strict.filter(f => !NEWKINDS.test(f.what));
  const M = { runMinutes: +mins.toFixed(2), firstTapS: R.taps.length ? sec(R.taps[0].t - open) : null, firstTapFromLoadS: R.taps.length ? sec(R.taps[0].t) : null, firstTapWhy: R.taps.length ? R.taps[0].why : null,
    newThings: news.map(n => ({ atS: sec(n.t), what: n.what })), gapsBetweenNewS: gaps.map(g => ({ atS: sec(g.from), s: g.s, next: g.what })), longestNothingNew: { fromS: sec(longest.from), toS: sec(longest.to), s: longest.s, endedBy: longest.what },
    medianGapS: gaps.map(g => g.s).sort((a, b) => a - b)[Math.floor(gaps.length / 2)],
    rewardsPerMin: +(rewards.length / mins).toFixed(1), fightCoinsPerMin: Math.round(coinSum / mins), doubloonsPerMinWallet: R.wallet.length > 1 ? Math.round((R.wallet[R.wallet.length - 1].doubloons - R.wallet[0].doubloons) / (R.wallet.length - 1)) : null,
    tapsPerMin: +(R.taps.length / mins).toFixed(1), tapsByWhy: R.taps.reduce((a, t) => { const k = t.why.replace(/^card .*/, 'card').replace(/^TAP NOW .*/, 'TAP NOW').replace(/^dock .*/, 'dock').replace(/^train buy .*/, 'train buy'); a[k] = (a[k] || 0) + 1; return a; }, {}),
    pctTimeRealChoice: +(100 * choiceMs1 / endT).toFixed(1), choiceDefinition: 'RUN 1 definition: time on the chest end card (2 buttons) + time on pages offering 2+ different actions; tapping lit cards is not counted',
    pctTimeTrainLit: +(100 * (R.trainLitMs || 0) / endT).toFixed(1), pctTimeChoiceWithTrain: +(100 * (choiceMs1 + (R.trainLitMs || 0)) / endT).toFixed(1), trainLitDefinition: 'time with the TRAIN button lit outside a chest (spend now or save, and which row): added to the run 1 definition',
    waves: R.waves.map(w => ({ sea: w.sea, n: w.n, s: sec(w.ms || 0), cleared: !!w.cleared })), bosses: R.bosses.map(b => ({ sea: b.sea, s: sec(b.ms), won: b.won })),
    chests: R.chests.map(c => ({ atS: sec(c.t0), revealToEndCardS: c.endAt ? sec(c.endAt - c.t0) : null, revealToBackInFightS: sec(c.ms), plan: c.plan, big: c.big || null })), pageVisits: R.pageVisits.map(v => ({ page: v.page, why: v.why, atS: sec(v.t0), s: sec(v.ms), offers: v.offers, pressed: v.pressed || null })),
    walletPerMinute: R.wallet, noPrompt: R.noPrompt.map(n => ({ atS: sec(n.t0), s: sec(n.ms), then: n.then || '' })), errors: R.errs.length, errorSamples: R.errs.slice(0, 5),
    train: { buys: R.trainBuys, spent: R.trainBuys.reduce((a, b) => a + (b.cost || 0), 0) }, defeats: ev.filter(e => e.type === 'ev_defeat').length, crates: R.crates || 0, iron: R.ironN || 0 };
  M.strictNew = { rule: 'wave N / sea N / boss stage are NOT new', count: strict.length, per5min: per5(strict), list: strict.map(f => ({ atS: sec(f.t), what: f.what })), gaps: gapsOf(strict) }; M.strictNew.longest = M.strictNew.gaps.reduce((a, g) => g.s > a.s ? g : a, { s: 0 });
  M.strictLikeRun1 = { rule: 'strict, AND without the kinds run 1 could not log (goal text, TRAIN, crate, iron, promise, auto unlocked)', count: like1.length, per5min: per5(like1), gaps: gapsOf(like1) }; M.strictLikeRun1.longest = M.strictLikeRun1.gaps.reduce((a, g) => g.s > a.s ? g : a, { s: 0 });
  const bt = R.chests.map(c => c.t0); M.chestEveryS = bt.slice(1).map((t, i) => sec(t - bt[i]));
  fs.writeFileSync(process.argv[4], JSON.stringify(M, null, 1)); console.log(JSON.stringify({ firstTapS: M.firstTapS, longest: M.longestNothingNew, strictLongest: M.strictNew.longest, like1Longest: M.strictLikeRun1.longest, chests: M.chests.length, chestEveryS: M.chestEveryS, spent: M.train.spent, visits: M.pageVisits.length, defeats: M.defeats }));
  process.exit(0);
}
[OUT, FR, EV, VID].forEach(d => fs.mkdirSync(d, { recursive: true }));
const DOCK = ['armory', 'skills', 'rerolls', 'fishing', 'more'];
const sleep = ms => new Promise(r => setTimeout(r, ms)), CUR = +(process.env.CURIOUS_MS || 180000);   /* the curious player's badge interval (tests: CURIOUS_MS) */

(async () => {
  const b = await chromium.launch({ args: ['--mute-audio', '--autoplay-policy=user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, recordVideo: { dir: VID, size: { width: 1280, height: 720 } } });
  const p = await ctx.newPage(); const T0 = Date.now(), END = T0 + MIN * 60000, now = () => Date.now() - T0;
  const log = [], taps = [], frames = [], errs = [], firsts = {}, wallet = [], pageVisits = [], noPrompt = [], trainBuys = [];
  const L = (type, o) => { const e = Object.assign({ t: now(), type }, o || {}); log.push(e); fs.appendFileSync(path.join(OUT, 'events.ndjson'), JSON.stringify(e) + '\n'); return e; };
  const first = (k, o) => { if (firsts[k]) return false; firsts[k] = now(); L('first', Object.assign({ what: k }, o || {})); return true; };
  p.on('pageerror', e => errs.push({ t: now(), e: String(e).slice(0, 300) })); p.on('console', m => { if (m.type() === 'error') errs.push({ t: now(), e: 'console ' + m.text().slice(0, 300) }); });
  let shotBusy = false, lastEvShot = -9999, pageId = 'fight';
  const shot = async (kind, tag) => { if (shotBusy) return null; shotBusy = true; try { const t = now(), f = (kind === 'f' ? FR : EV) + '/' + String(t).padStart(8, '0') + '-' + (tag || kind).replace(/[^a-z0-9_-]/gi, '_').slice(0, 40) + '.jpg';
      await p.screenshot({ path: f, type: 'jpeg', quality: 80 }); frames.push({ t, kind, tag, file: path.relative(OUT, f), page: pageId }); return f; } catch (e) { return null; } finally { shotBusy = false; } };
  const evShot = async tag => { if (now() - lastEvShot < 900) return; lastEvShot = now(); await shot('e', tag); };
  let nextFrame = 0; const tick = async () => { if (now() >= nextFrame) { nextFrame = now() + (now() < 30000 ? 1000 : 5000); await shot('f', 'tick'); } };   /* 1 frame a second for the first 30 s (the load and the opening promise) */
  const click = async (x, y, why) => { await p.mouse.move(x, y, { steps: 4 }); await p.mouse.click(x, y); taps.push({ t: now(), x: Math.round(x), y: Math.round(y), why, page: pageId }); L('tap', { why, x: Math.round(x), y: Math.round(y) }); };
  const boxOf = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (!r.width || cs.visibility === 'hidden' || cs.display === 'none') return null; return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height }; }, sel).catch(() => null);

  const hookFight = async () => {
    /* only wait until SLICE can be read (a player sees and taps the fight as soon as it draws; run 1 waited for CHEST2 too, which hid the first ~10 s here) */
    const tw = now(); while (now() - tw < 45000) { if (await p.evaluate(() => !!(window.SLICE && SLICE.on && SLICE.state && document.querySelector('.h-card'))).catch(() => false)) break; await sleep(200); await tick(); }
    await p.evaluate(() => { if (window.__lv) return; window.__lv = []; const push = (n, d) => window.__lv.push({ n, at: Date.now(), d: JSON.parse(JSON.stringify(d || {}, (k, v) => typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean' || (v && typeof v === 'object') ? v : undefined)) });
      ['wave', 'cleared', 'kill', 'levelup', 'reward', 'sail', 'defeat', 'hopback', 'crewdown', 'crewup', 'laststand', 'secondwind', 'boss_dead', 'coin', 'locked', 'thunder', 'autounlock', 'autolocked', 'promise', 'promise_end', 'wavecleared'].forEach(n => { try { SLICE.on(n, d => push(n, d)); } catch (e) { } });
      try { if (window.TRAIN && TRAIN.on) TRAIN.on((n, d) => push('train_' + n, typeof d === 'object' ? d : { v: d })); } catch (e) { } }).catch(() => { });
  };
  const wallets = () => p.evaluate(() => { const P = window.PLAYER || {}; return { doubloons: P.doubloons, beli: P.beli, gems: P.gems, pearls: P.pearls, weapons: (P.weapons || []).map(w => w.id + ':' + w.rarity + ':' + w.grade + ':' + w.stars), equipped: P.equipped && P.equipped.weapon, crew: P.crew ? Object.keys(P.crew.owned || {}) : [], fruit: P.fruit ? P.fruit.id : null, items: P.items ? Object.keys(P.items).filter(k => P.items[k]).map(k => k + ':' + P.items[k]) : [], level: P.level, training: P.training || null }; }).catch(() => null);
  const badges = () => p.evaluate(() => Array.from(document.querySelectorAll('.sh-tab')).map(t => { const b = t.querySelector('.sh-bdg'); return { id: t.getAttribute('data-p'), on: !!(b && b.classList.contains('on')), n: b ? b.textContent : '' }; })).catch(() => []);
  const tabClick = async id => { const bx = await p.locator('.sh-tab[data-p="' + id + '"]').boundingBox().catch(() => null); if (!bx) { L('warn', { what: 'no tab ' + id }); return false; }
    const from = pageId, t0 = now(); if (id === 'more') { await click(bx.x + bx.width / 2, bx.y + bx.height * .6, 'dock more'); await sleep(800); return 'drawer'; }
    try { await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 20000 }), click(bx.x + bx.width / 2, bx.y + bx.height * .6, 'dock ' + id)]); } catch (e) { L('warn', { what: 'no navigation on tab ' + id }); return false; }
    pageId = id; L('page', { from, to: id, loadMs: now() - t0 }); first('page:' + id); return true; };

  let prev = null, lastPrompt = now(), cardSeen = {}, chest = null, chests = [], waves = [], bosses = [], curWave = null, curBoss = null, dockI = 0, lastWal = null, walMin = -1, rdySince = {}, triedLock = false;
  let lastCurious = now(), lastGoal = '', popsSeen = { made: 0, iron: 0 }, crates = 0, ironN = 0, trainLitMs = 0, lastLoop = now(), defBought = false, trainTry = 0;

  await p.goto(BASE + ENTRY); L('open', { url: ENTRY }); await hookFight(); await shot('e', 'open'); first('page:fight');

  /* the TRAIN panel is open: the cheapest affordable row, then DAMAGE if still affordable */
  async function buyRows(where) {
    const rows = async () => p.evaluate(() => Array.from(document.querySelectorAll('.tr-panel .tr-row, .tr-row')).filter(e => e.getBoundingClientRect().width > 0).map(e => { const b = e.querySelector('.tr-buy'), r = b.getBoundingClientRect(); return { k: e.getAttribute('data-k'), ok: b.classList.contains('ok'), x: r.x + r.width / 2, y: r.y + r.height / 2, cost: window.TRAIN ? TRAIN.cost(e.getAttribute('data-k')) : 0 }; })).catch(() => []);
    let rs = await rows(); L('train_panel', { where, rows: rs.map(r => r.k + ':' + r.cost + (r.ok ? ':ok' : '')) }); await shot('e', 'train-panel-' + where);
    const ok = rs.filter(r => r.ok).sort((a, b) => a.cost - b.cost); let n = 0;
    if (ok.length) { await click(ok[0].x, ok[0].y, 'train buy ' + ok[0].k + ' ' + ok[0].cost); n++; await sleep(700); await evShot('train-buy'); }
    rs = await rows(); const d = rs.find(r => r.k === 'dmg' && r.ok); if (d) { await click(d.x, d.y, 'train buy dmg ' + d.cost); n++; await sleep(700); }
    return n;
  }

  async function visitPage(id, why, already) {
    const t0 = now(); L('visit_start', { page: id, why }); let pressed = null;
    if (!already) { const r = await tabClick(id); if (!r) return; if (r === 'drawer') { /* MORE: the drawer; follow its badged tile, else the first open tile */
        const tile = await p.evaluate(() => { const t = Array.from(document.querySelectorAll('.sh-tile')).find(e => { const b = e.querySelector('.sh-bdg'); return b && b.classList.contains('on'); }); if (!t) return null; const r = t.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, tx: (t.innerText || '').replace(/\s+/g, ' ').slice(0, 40) }; }).catch(() => null);
        await shot('e', 'more-drawer'); L('drawer', { tile: tile && tile.tx });
        if (!tile) { await p.keyboard.press('Escape').catch(() => { }); await click(640, 200, 'close drawer'); pageVisits.push({ page: 'more(drawer)', why, t0, ms: now() - t0, offers: [] }); return; }
        try { await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 20000 }), click(tile.x, tile.y, 'tile ' + tile.tx)]); id = 'more:' + tile.tx; pageId = id; L('page', { from: 'fight', to: id }); first('page:' + id); } catch (e) { L('warn', { what: 'drawer tile did not navigate' }); await shot('e', 'drawer-popup'); await sleep(4000); await p.keyboard.press('Escape').catch(() => { }); pageVisits.push({ page: 'more:' + tile.tx + '(popup)', why, t0, ms: now() - t0, offers: [] }); return; } } }
    else { pageId = id; L('page', { from: 'fight', to: id, via: why }); first('page:' + id); }
    await sleep(2500); await shot('e', 'page-' + id);
    /* the page's ONE gold button: a pointer/button element, gold/yellow fill or an action word, the biggest wins */
    const found = await p.evaluate(() => { const out = []; const W = /^(FREE|CLAIM|ROLL|ROLL 1|EQUIP|EQUIP NOW|COLLECT|OPEN|FISH|CAST|GO|START|TAP|NEXT|CONTINUE|OK|GOT IT|EAT IT|PLAY|BUY|UPGRADE|FORGE|TEMPER|SPIN|PULL|GET)\b/i;
      const gold = c => { const m = /rgba?\((\d+), (\d+), (\d+)/.exec(c || ''); if (!m) return false; const r = +m[1], g = +m[2], b = +m[3]; return r > 200 && g > 100 && b < 110; };
      document.querySelectorAll('button,div,a,span,b').forEach(e => { if (e.closest('.sh-dock') || e.closest('.sh-top')) return; const r = e.getBoundingClientRect(); if (r.width < 40 || r.height < 24 || r.width > 700 || r.y > 640) return; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.2) return;
        const tx = (e.innerText || '').trim().replace(/\s+/g, ' '); if (!tx || tx.length > 30) return; const ptr = cs.cursor === 'pointer' || e.tagName === 'BUTTON'; if (!ptr) return; const g = gold(cs.backgroundColor); if (W.test(tx) || g) out.push({ tx, x: r.x + r.width / 2, y: r.y + r.height / 2, a: r.width * r.height, gold: g, w: W.test(tx) }); });
      const seen = {}; return out.filter(o => { if (seen[o.tx]) return false; seen[o.tx] = 1; return true; }).sort((a, b) => ((b.gold && b.w) - (a.gold && a.w)) || (b.gold - a.gold) || (b.a - a.a)).slice(0, 6); }).catch(() => []);
    L('page_offers', { page: id, offers: found.map(f => f.tx + (f.gold ? ' (gold)' : '')) });
    /* canvas pages (rolls, daily, ...) draw their buttons: the biggest gold block on the screen is the gold button (tools/playtest/goldbtn.py) */
    const goldPx = async () => { const f = path.join(OUT, 'gold.png'); try { await p.screenshot({ path: f }); const r = require('child_process').spawnSync('python3', [path.join(__dirname, 'goldbtn.py'), f], { encoding: 'utf8' }); return JSON.parse(r.stdout.trim() || 'null'); } catch (e) { return null; } };
    const pick = async () => { const d = found.filter(f => f.gold); if (d.length) return { x: d[0].x, y: d[0].y, tx: d[0].tx }; const g = await goldPx(); return g ? { x: g.x, y: g.y, tx: 'gold block ' + g.w + 'x' + g.h + ' @' + g.x + ',' + g.y } : null; };
    let g = await pick(); if (!g) L('noprompt_page', { page: id });
    if (g) { pressed = g.tx; await click(g.x, g.y, id + ': ' + g.tx); first('pressed ' + id + ': ' + g.tx.slice(0, 24)); await sleep(3000); await shot('e', id + '-pressed'); }
    /* follow through what the press started (a roll show, a reveal): up to 2 more gold presses, or one tap on the screen, while looking */
    let more = 0; const stay = 15000 + Math.random() * 5000; while (now() - t0 < stay) { await sleep(1500); await tick();
      if (pressed && more < 2) { const g2 = await goldPx(); if (g2) { more++; await click(g2.x, g2.y, id + ': follow-up gold block @' + g2.x + ',' + g2.y); await sleep(2500); await shot('e', id + '-follow' + more); } else if (more === 0) { more = 1; await click(640, 330, id + ': tap the screen (show)'); } } }
    const w = await wallets(); L('wallet', { page: id, w });
    pageVisits.push({ page: id, why, t0, ms: now() - t0, offers: found.map(f => f.tx), pressed });
    if (!(await tabClick('fight'))) { await p.goto(BASE + ENTRY).catch(() => { }); pageId = 'fight'; L('page', { to: 'fight', via: 'goto (no FIGHT tab)' }); }
    await hookFight(); L('visit_end', { page: id, ms: now() - t0 }); await shot('e', 'back-fight'); lastPrompt = now(); prev = null;
  }

  while (Date.now() < END) {
    await sleep(250); const dtL = now() - lastLoop; lastLoop = now();
    await tick();
    if (pageId !== 'fight') { if (!(await tabClick('fight'))) { await p.goto(BASE + ENTRY); pageId = 'fight'; } await hookFight(); continue; }
    let s; try { s = await p.evaluate(() => { const s = SLICE.state(), c = window.CHEST2 && CHEST2.state ? CHEST2.state() : {}, hud = document.getElementById('hud'), d = window.DEFEAT && DEFEAT.state ? DEFEAT.state() : null;
      const cards = Array.from(document.querySelectorAll('.h-card')).map(e => { const r = e.getBoundingClientRect(); return { rdy: e.classList.contains('rdy'), lock: e.classList.contains('lock'), tn: e.classList.contains('tn'), x: r.x + r.width / 2, y: r.y + r.height / 2, tx: (e.innerText || '').replace(/\s+/g, ' ').trim() }; });
      const ev = (window.__lv || []).splice(0); const cl = document.getElementById('c2-claim') || document.querySelector('[data-k="c2-claim"]'); const cr = cl ? cl.getBoundingClientRect() : null;
      const T = window.TRAIN && !TRAIN.stub ? TRAIN.state() : null, tb = document.querySelector('.tr-btn'), tbr = tb ? tb.getBoundingClientRect() : null, db = document.querySelector('.tr-dbox.on .tr-dbtn'), dbr = db ? db.getBoundingClientRect() : null;
      return { st: { t: s.t, phase: s.phase, sea: s.sea, wave: s.wave, bossIn: s.bossIn, coins: s.coins, lv: s.lv, hp: s.hero.hp, hpMax: s.hero.max, auto: s.auto, autoLocked: s.autoLocked, promise: s.promise, boss: s.boss ? { name: s.boss.name, hp: s.boss.hp, max: s.boss.max, seg: s.boss.seg } : null, cardNames: s.cards.map(c => c.slot + ':' + c.name + (c.locked ? '(locked)' : '')), crew: s.crew.map(c => c.id + (c.down ? ':down' : '')), goal: typeof s.goal === 'string' ? s.goal : JSON.stringify(s.goal) },
        cards, ev, claim: hud && hud.classList.contains('c2-claimon') && cr ? { x: cr.x + cr.width / 2, y: cr.y + cr.height / 2 } : null,
        c2: { active: c.active, phase: c.phase, plan: c.plan, rv: c.rv, decide: c.decide }, defeat: d, defRect: window.DEFEAT && DEFEAT.rect ? DEFEAT.rect() : null,
        train: T ? { lit: T.lit, open: T.open, wallet: T.wallet, levels: T.levels, cost: T.cost, defeatShown: T.defeatShown, line: T.defeatLine } : null, trBtn: tbr && tbr.width && getComputedStyle(tb).visibility !== 'hidden' ? { x: tbr.x + tbr.width / 2, y: tbr.y + tbr.height / 2 } : null,
        dBtn: dbr && dbr.width ? { x: dbr.x + dbr.width / 2, y: dbr.y + dbr.height / 2, lit: !!document.querySelector('.tr-dbox.on.lit') } : null, pops: window.POPS ? POPS.state() : null }; }); }
    catch (e) { L('warn', { what: 'state read failed ' + String(e).slice(0, 120) });
      /* a tap took us OFF the fight (e.g. a button that opens another page): log it as a page visit, look like a player, come back */
      const where = await p.evaluate(() => location.pathname).catch(() => ''); if (where && !/slice2/.test(where)) { const id = (/pages\/([a-z]+)\//.exec(where) || [])[1] || where, lt = taps[taps.length - 1];
        L('nav_away', { to: where, afterTap: lt ? lt.why + ' @' + lt.t : null }); first('sent to page ' + id); await visitPage(id, 'sent here by the tap: ' + (lt ? lt.why : '?'), true); continue; }
      await sleep(1000); await hookFight(); continue; }
    const st = s.st;
    for (const e of s.ev) { const t = e.at - T0; if (e.n === 'coin') { L('reward', { kind: 'coins', n: e.d.n, at: t }); continue; }
      L('ev_' + e.n, Object.assign({ at: t }, e.d)); if (['levelup', 'wave', 'boss_dead', 'cleared', 'sail', 'defeat', 'autounlock', 'promise', 'train_buy', 'train_lit'].includes(e.n)) await evShot(e.n + (e.d.n || e.d.lv || ''));
      if (e.n === 'kill' && e.d.rare) first('rare death'); if (e.n === 'levelup') first('level ' + e.d.lv);
      if (e.n === 'promise') first('promise (opening shot)'); if (e.n === 'promise_end') L('promise_end', { skipped: e.d.skipped }); if (e.n === 'autounlock') first('auto unlocked'); if (e.n === 'autolocked') first('auto locked tip');
      if (e.n === 'train_lit') first('TRAIN lit'); if (e.n === 'train_buy') { trainBuys.push({ t, k: e.d.k, lv: e.d.lv, cost: e.d.cost, how: e.d.how }); first('train ' + e.d.k + ' LV ' + e.d.lv); }
      if (e.n === 'wave') { if (curWave) { curWave.ms = t - curWave.t0; waves.push(curWave); } curWave = { n: e.d.n, sea: st.sea, t0: t }; first('wave ' + e.d.n); }
      if (e.n === 'cleared' && curWave) { curWave.ms = t - curWave.t0; curWave.cleared = true; waves.push(curWave); curWave = null; }
      if (e.n === 'boss_dead' && curBoss) { curBoss.ms = t - curBoss.t0; curBoss.won = true; bosses.push(curBoss); curBoss = null; }
      if (e.n === 'defeat') { defBought = false; if (curBoss) { curBoss.ms = t - curBoss.t0; curBoss.won = false; bosses.push(curBoss); curBoss = null; } first('defeat'); } }
    if (st.boss && !curBoss && (!prev || !prev.boss)) { curBoss = { name: st.boss.name, sea: st.sea, t0: now() }; L('boss_start', { name: st.boss.name, sea: st.sea }); first('boss ' + st.boss.name); await evShot('boss-start'); }
    if (prev && prev.phase !== st.phase) L('phase', { from: prev.phase, to: st.phase });
    if (st.phase === 'promise' || st.promise !== null && st.promise !== undefined) { if (first('promise (opening shot)')) await evShot('promise'); }
    if (prev && st.sea !== prev.sea) first('sea ' + st.sea);
    st.cardNames.forEach(n => { if (!cardSeen[n]) { cardSeen[n] = 1; first('card ' + n); } });
    if (st.boss && st.boss.seg !== undefined) first('boss stage ' + st.boss.seg);
    if (st.goal && st.goal !== lastGoal) { L('goal', { from: lastGoal, to: st.goal }); lastGoal = st.goal; first('goal ' + st.goal.slice(0, 60)); }
    if (s.pops) { if (s.pops.made > popsSeen.made) { crates += s.pops.made - popsSeen.made; L('crate', { made: s.pops.made, paid: s.pops.paid }); first('crate'); } if (s.pops.iron > popsSeen.iron) { ironN += s.pops.iron - popsSeen.iron; L('iron', { iron: s.pops.iron }); first('iron'); } popsSeen = { made: s.pops.made, iron: s.pops.iron }; }
    if (s.train && s.train.lit && !s.c2.active) trainLitMs += Math.min(dtL, 2000);
    /* chest */
    if (s.c2.active && !chest) { chest = { t0: now(), plan: s.c2.plan }; L('chest_start', { plan: s.c2.plan }); first('chest'); await evShot('chest-start'); }
    if (chest && s.c2.plan && !chest.plan) chest.plan = s.c2.plan;
    if (chest && s.c2.rv && s.c2.rv.end && !chest.endAt) { chest.endAt = now(); chest.decide = s.c2.decide; L('chest_endcard', { ms: chest.endAt - chest.t0, plan: s.c2.plan, decide: s.c2.decide }); await evShot('chest-endcard'); }
    if (chest && !s.c2.active) { chest.ms = now() - chest.t0; chests.push(chest); L('chest_end', { ms: chest.ms, plan: chest.plan, endcardMs: chest.endAt ? chest.endAt - chest.t0 : null }); chest = null; await evShot('chest-back'); lastPrompt = now(); }
    if (!prev || Math.floor(now() / 4000) !== Math.floor((prev._t || 0) / 4000)) { const w = await wallets(); if (w) { const k = JSON.stringify(w); if (lastWal && k !== lastWal) { const o = JSON.parse(lastWal); L('wallet_change', { from: o, to: w }); ['doubloons', 'gems', 'pearls'].forEach(c => { if (w[c] !== o[c] && w[c] > 0) first('currency ' + c); }); if (w.weapons.length !== o.weapons.length) first('weapon ' + w.weapons[w.weapons.length - 1]); } lastWal = k;
      const m = Math.floor(now() / 60000); if (m !== walMin) { walMin = m; wallet.push({ min: m, doubloons: w.doubloons, beli: w.beli, gems: w.gems, pearls: w.pearls, fightCoins: st.coins, lv: st.lv, sea: st.sea, wave: st.wave, training: w.training, spent: trainBuys.reduce((a, b) => a + (b.cost || 0), 0) }); } } }
    st._t = now();
    let did = false;
    /* DEFEAT: the TRAIN box first if it is lit (once per defeat), then HOP BACK IN */
    if (s.defeat && s.dBtn && s.dBtn.lit && !defBought) { defBought = true; await sleep(900); await click(s.dBtn.x, s.dBtn.y, 'defeat TRAIN box'); await sleep(700); await buyRows('defeat'); did = true; }
    if (!did && s.defeat && s.defRect && s.defRect.w && /wait|paused/.test(s.defeat.phase || '')) { const r = s.defRect; await sleep(900); await click(r.x + r.w / 2, r.y + r.h / 2, 'HOP BACK IN'); did = true; }
    if (!did && s.claim) { await sleep(700); await click(s.claim.x, s.claim.y, 'CLAIM'); first('claim prompt'); did = true; await evShot('claim'); }
    if (!did && s.c2.rv && s.c2.rv.end && !s.c2.rv.choice && s.c2.phase === 'card') { await sleep(1800); await click(852, 652, 'BIG button' + (s.c2.decide && s.c2.decide.mode ? ' (' + s.c2.decide.mode + ')' : '')); if (chest && !chest.big) chest.big = s.c2.decide || true; did = true; }
    /* TRAIN lit: open, buy, close (not during a chest or a defeat) */
    if (!did && s.train && s.train.lit && s.trBtn && !s.c2.active && !s.defeat && st.phase !== 'promise' && now() > trainTry) { trainTry = now() + 4000;
      await click(s.trBtn.x, s.trBtn.y, 'TRAIN (lit)'); await sleep(600); const n = await buyRows('hud'); await click(700, 250, 'close TRAIN'); await sleep(300); did = true; if (!n) L('warn', { what: 'TRAIN lit but nothing bought' }); }
    if (!did) { for (let i = 0; i < s.cards.length; i++) { const c = s.cards[i]; if (c.rdy && !c.lock && c.y > 520 && c.y < 640 && !s.c2.active) { /* only a card at rest in its row (run 2 found taps on cards sliding out under the dock during the chest) */ /* the headless page reads at ~1-2 s per loop: a lit card is tapped on first sight after a 0.3-0.6 s human reaction (run 1 needed 2 sightings) */ await sleep(300 + Math.random() * 300); { await click(c.x, c.y, (c.tn ? 'TAP NOW ' : 'card ') + c.tx); rdySince[i] = 0; did = true; first('tapped a card'); if (c.tn) first('TAP NOW tapped'); break; } } else rdySince[i] = 0; } }
    if (!did && !triedLock && now() > 90000 && !s.c2.active && !st.boss) { const lk = s.cards.find(c => c.lock); if (lk) { triedLock = true; await click(lk.x, lk.y, 'locked card ' + lk.tx); await sleep(2500); await evShot('locked-card');
        const where = await p.evaluate(() => location.pathname).catch(() => ''); if (!/slice2/.test(where)) { const id = (/pages\/([a-z]+)\//.exec(where) || [])[1] || where; await visitPage(id, 'tapped the locked ROLL card', true); continue; } else L('locked_card_result', { stayed: true }); did = true; } }
    const anyPrompt = did || s.claim || (s.c2.rv && s.c2.rv.end) || s.cards.some(c => c.rdy && !c.lock) || s.c2.active || st.phase === 'promise';
    if (anyPrompt) { if (now() - lastPrompt > 20000) noPrompt.push({ t0: lastPrompt, ms: now() - lastPrompt }); lastPrompt = now(); }
    /* the CURIOUS player: a badge, every ~3 minutes */
    if (!did && !s.c2.active && !st.boss && !s.defeat && st.phase === 'fight' && now() - lastCurious > CUR) { const bd = (await badges()).filter(x => x.on && x.id !== 'fight'); lastCurious = now();
      L('curious', { badges: bd.map(x => x.id + ':' + x.n) }); const vc = id => pageVisits.filter(v => v.page.split(/[:(]/)[0] === id).length; bd.sort((a, b) => vc(a.id) - vc(b.id)); if (bd.length) { first('badge ' + bd[0].id); await visitPage(bd[0].id, 'badge ' + bd[0].n + ' (curious, every ~3 min)'); continue; } }
    if (!did && !s.c2.active && now() - lastPrompt > 20000) { noPrompt.push({ t0: lastPrompt, ms: now() - lastPrompt, then: 'dock' }); L('noprompt', { ms: now() - lastPrompt }); const id = DOCK[dockI++ % DOCK.length]; await visitPage(id, 'no prompt for 20 s'); continue; }
    prev = st;
  }
  if (curWave) { curWave.ms = now() - curWave.t0; curWave.open = true; waves.push(curWave); }
  const w = await wallets(); L('end', { w });
  const vpath = await p.video().path().catch(() => null); await ctx.close(); await b.close();
  fs.writeFileSync(path.join(OUT, 'run.json'), JSON.stringify({ base: BASE, entry: ENTRY, minutes: MIN, started: new Date(T0).toISOString(), video: vpath, firsts, taps, frames, waves, bosses, chests, wallet, pageVisits, noPrompt, errs, lastWallet: w, trainBuys, trainLitMs, crates, ironN }, null, 1));
  console.log('done', log.length, 'events', taps.length, 'taps', frames.length, 'frames', errs.length, 'errors'); process.exit(0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
