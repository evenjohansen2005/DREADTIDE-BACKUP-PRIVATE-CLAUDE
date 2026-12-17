/* THE LEAVE LOG robot (brief 310-B). Plays DREADTIDE like a NEW player for N minutes of real time and logs every event, tap and frame.
   Usage: node tools/playtest/leave.js <outDir> [minutes=30] [base=http://127.0.0.1:8781/]
   Serve a frozen copy of docs/redesign/v3 at <base> first (see tools/playtest/README.md).
   It only does what THE SCREEN asks: taps a skill card while it is lit (class rdy), CLAIM, EQUIP NOW, HOP BACK IN, dock tabs with a red badge;
   after 20 s with no prompt it tries the next dock tab. SLICE/PLAYER/SHELL/CHEST2 are read for LOGGING and to find a visible prompt, never to skip. */
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node-tools/node_modules/playwright')); }
const fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || 'leave-out'), MIN = +(process.argv[3] || 30), BASE = process.argv[4] || 'http://127.0.0.1:8781/';
const ENTRY = 'fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1';
const FR = path.join(OUT, 'frames'), EV = path.join(OUT, 'events'), VID = path.join(OUT, 'video');
if (process.argv[2] !== '--metrics') [OUT, FR, EV, VID].forEach(d => fs.mkdirSync(d, { recursive: true }));

/* METRICS mode: node tools/playtest/leave.js --metrics <runDir> <metrics.json> */
if (process.argv[2] === '--metrics') {
  const R = JSON.parse(fs.readFileSync(path.join(process.argv[3], 'run.json'))), ev = fs.readFileSync(path.join(process.argv[3], 'events.ndjson'), 'utf8').trim().split('\n').map(JSON.parse);
  const endT = ev[ev.length - 1].t, mins = endT / 60000, open = (ev.find(e => e.type === 'first' && e.what === 'page:fight') || { t: 0 }).t;
  const firsts = Object.entries(R.firsts).map(([what, t]) => ({ what, t })).sort((a, b) => a.t - b.t);
  const news = []; firsts.forEach(f => { if (!news.length || f.t - news[news.length - 1].t > 1500) news.push({ t: f.t, what: [f.what] }); else news[news.length - 1].what.push(f.what); });
  const gaps = news.slice(1).map((n, i) => ({ from: news[i].t, to: n.t, s: +((n.t - news[i].t) / 1000).toFixed(1), what: n.what.join(' + ') })); gaps.push({ from: news[news.length - 1].t, to: endT, s: +((endT - news[news.length - 1].t) / 1000).toFixed(1), what: '(end of run, nothing new)' });
  const longest = gaps.reduce((a, g) => g.s > a.s ? g : a, { s: 0 });
  const rewards = ev.filter(e => e.type === 'reward'), coinSum = rewards.reduce((a, e) => a + (e.n || 0), 0);
  const choiceMs = R.chests.reduce((a, c) => a + (c.endAt ? c.ms - (c.endAt - c.t0) : 0), 0) + R.pageVisits.filter(v => v.offers.length > 1).reduce((a, v) => a + v.ms, 0);
  const sec = x => +(x / 1000).toFixed(1);
  const M = { runMinutes: +mins.toFixed(2), firstTapS: R.taps.length ? sec(R.taps[0].t - open) : null, firstTapFromLoadS: R.taps.length ? sec(R.taps[0].t) : null,
    newThings: news.map(n => ({ atS: sec(n.t), what: n.what })), gapsBetweenNewS: gaps.map(g => ({ atS: sec(g.from), s: g.s, next: g.what })), longestNothingNew: { fromS: sec(longest.from), toS: sec(longest.to), s: longest.s, endedBy: longest.what },
    medianGapS: gaps.map(g => g.s).sort((a, b) => a - b)[Math.floor(gaps.length / 2)],
    rewardsPerMin: +(rewards.length / mins).toFixed(1), fightCoinsPerMin: Math.round(coinSum / mins), doubloonsPerMinWallet: R.wallet.length > 1 ? Math.round((R.wallet[R.wallet.length - 1].doubloons - R.wallet[0].doubloons) / (R.wallet.length - 1)) : null,
    tapsPerMin: +(R.taps.length / mins).toFixed(1), tapsByWhy: R.taps.reduce((a, t) => { const k = t.why.replace(/card .*/, 'card').replace(/dock .*/, 'dock'); a[k] = (a[k] || 0) + 1; return a; }, {}),
    pctTimeRealChoice: +(100 * choiceMs / endT).toFixed(1), choiceDefinition: 'time on the chest end card (EQUIP NOW vs KEEP) + time on pages offering 2+ different actions; tapping lit cards is not counted (tap all, no trade-off)',
    waves: R.waves.map(w => ({ sea: w.sea, n: w.n, s: sec(w.ms || 0), cleared: !!w.cleared })), bosses: R.bosses.map(b => ({ sea: b.sea, s: sec(b.ms), won: b.won })),
    chests: R.chests.map(c => ({ atS: sec(c.t0), revealToEndCardS: c.endAt ? sec(c.endAt - c.t0) : null, revealToBackInFightS: sec(c.ms), plan: c.plan })), pageVisits: R.pageVisits.map(v => ({ page: v.page, why: v.why, atS: sec(v.t0), s: sec(v.ms), offers: v.offers })),
    walletPerMinute: R.wallet, noPrompt: R.noPrompt.map(n => ({ atS: sec(n.t0), s: sec(n.ms), then: n.then || '' })), errors: R.errs.length, errorSamples: R.errs.slice(0, 5) };
  const strict = firsts.filter(f => !/^(wave |sea |boss stage)/.test(f.what)), sg = strict.slice(1).map((f, i) => ({ atS: sec(strict[i].t), s: sec(f.t - strict[i].t), next: f.what })); sg.push({ atS: sec(strict[strict.length - 1].t), s: sec(endT - strict[strict.length - 1].t), next: '(end of run)' });
  M.strictNew = { rule: 'wave N / sea N / boss stage numbers are NOT counted as new (same deck, same enemies, same boss)', list: strict.map(f => ({ atS: sec(f.t), what: f.what })), gaps: sg, longest: sg.reduce((a, g) => g.s > a.s ? g : a, { s: 0 }) };
  const bt = R.chests.map(c => c.t0); M.chestEveryS = bt.slice(1).map((t, i) => sec(t - bt[i]));
  fs.writeFileSync(process.argv[4], JSON.stringify(M, null, 1)); console.log(JSON.stringify({ firstTapS: M.firstTapS, longest: M.longestNothingNew, chests: M.chests.length, chestEveryS: M.chestEveryS, rewardsPerMin: M.rewardsPerMin, tapsPerMin: M.tapsPerMin }));
  process.exit(0);
}
const DOCK = ['armory', 'skills', 'rerolls', 'fishing', 'more'];
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch({ args: ['--mute-audio', '--autoplay-policy=user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, recordVideo: { dir: VID, size: { width: 1280, height: 720 } } });
  const p = await ctx.newPage(); const T0 = Date.now(), END = T0 + MIN * 60000, now = () => Date.now() - T0;
  const log = [], taps = [], frames = [], errs = [], firsts = {}, wallet = [], pageVisits = [], noPrompt = [];
  const L = (type, o) => { const e = Object.assign({ t: now(), type }, o || {}); log.push(e); fs.appendFileSync(path.join(OUT, 'events.ndjson'), JSON.stringify(e) + '\n'); return e; };
  const first = (k, o) => { if (firsts[k]) return false; firsts[k] = now(); L('first', Object.assign({ what: k }, o || {})); return true; };
  p.on('pageerror', e => errs.push({ t: now(), e: String(e).slice(0, 300) })); p.on('console', m => { if (m.type() === 'error') errs.push({ t: now(), e: 'console ' + m.text().slice(0, 300) }); });
  let shotBusy = false, lastEvShot = -9999, pageId = 'fight', fightReady = false;
  const shot = async (kind, tag) => { if (shotBusy) return null; shotBusy = true; try { const t = now(), f = (kind === 'f' ? FR : EV) + '/' + String(t).padStart(8, '0') + '-' + (tag || kind).replace(/[^a-z0-9_-]/gi, '_').slice(0, 40) + '.jpg';
      await p.screenshot({ path: f, type: 'jpeg', quality: 80 }); frames.push({ t, kind, tag, file: path.relative(OUT, f), page: pageId }); return f; } catch (e) { return null; } finally { shotBusy = false; } };
  const evShot = async tag => { if (now() - lastEvShot < 900) return; lastEvShot = now(); await shot('e', tag); };
  const click = async (x, y, why) => { await p.mouse.move(x, y, { steps: 4 }); await p.mouse.click(x, y); taps.push({ t: now(), x: Math.round(x), y: Math.round(y), why, page: pageId }); L('tap', { why, x: Math.round(x), y: Math.round(y) }); };

  /* in-page event tap on the fight's own emitter */
  const hookFight = async () => {
    fightReady = false;
    await p.waitForFunction(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready && window.CHEST2 && CHEST2.state().ready, null, { timeout: 45000 }).catch(() => L('warn', { what: 'fight not ready in 45 s' }));
    await p.evaluate(() => { if (window.__lv) return; window.__lv = []; ['wave', 'cleared', 'kill', 'levelup', 'reward', 'sail', 'defeat', 'hopback', 'crewdown', 'crewup', 'laststand', 'secondwind', 'boss_dead', 'coin', 'locked', 'thunder'].forEach(n => { try { SLICE.on(n, d => window.__lv.push({ n, at: Date.now(), d: JSON.parse(JSON.stringify(d || {}, (k, v) => typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean' || (v && typeof v === 'object') ? v : undefined)) })); } catch (e) { } }); }).catch(() => { });
    fightReady = true;
  };
  const wallets = () => p.evaluate(() => { const P = window.PLAYER || {}; return { doubloons: P.doubloons, gems: P.gems, pearls: P.pearls, weapons: (P.weapons || []).map(w => w.id + ':' + w.rarity + ':' + w.grade + ':' + w.stars), equipped: P.equipped && P.equipped.weapon, crew: P.crew ? Object.keys(P.crew.owned || {}) : [], fruit: P.fruit ? P.fruit.id : null, items: P.items ? Object.keys(P.items).filter(k => P.items[k]) : [], level: P.level }; }).catch(() => null);
  const badges = () => p.evaluate(() => Array.from(document.querySelectorAll('.sh-tab')).map(t => { const b = t.querySelector('.sh-bdg'); return { id: t.getAttribute('data-p'), on: !!(b && b.classList.contains('on')), n: b ? b.textContent : '' }; })).catch(() => []);
  const tabClick = async id => { const bx = await p.locator('.sh-tab[data-p="' + id + '"]').boundingBox().catch(() => null); if (!bx) return false;
    const from = pageId, t0 = now(); try { await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 20000 }), click(bx.x + bx.width / 2, bx.y + bx.height * .6, 'dock ' + id)]); } catch (e) { L('warn', { what: 'no navigation on tab ' + id }); return false; }
    pageId = id; L('page', { from, to: id, loadMs: now() - t0 }); first('page:' + id); return true; };

  /* the fight session state */
  let prev = null, lastPrompt = now(), lastNew = now(), cardSeen = {}, chest = null, chests = [], waves = [], bosses = [], curWave = null, curBoss = null, nextFrame = 0, dockI = 0, lastWal = null, walMin = -1, rdySince = {}, defeatSeen = 0, triedLock = false;
  const markNew = () => { lastNew = now(); };

  await p.goto(BASE + ENTRY); L('open', { url: ENTRY }); await hookFight(); await shot('e', 'open'); first('page:fight');

  async function visitPage(id, why, already) {
    const t0 = now(); L('visit_start', { page: id, why }); if (!already && !(await tabClick(id))) return; if (already) { pageId = id; L('page', { from: 'fight', to: id, via: why }); first('page:' + id); } await sleep(2500); await shot('e', 'page-' + id);
    /* what the page offers: lit, badged or plainly-worded buttons (not the dock) */
    const found = await p.evaluate(() => { const out = []; const W = /^(FREE|CLAIM|ROLL|ROLL 1|EQUIP|EQUIP NOW|COLLECT|OPEN|FISH|CAST|GO|START|TAP|NEXT|CONTINUE|OK|GOT IT|EAT IT|PLAY)\b/i;
      document.querySelectorAll('button,div,a,span,b').forEach(e => { if (e.closest('.sh-dock') || e.closest('.sh-top')) return; const r = e.getBoundingClientRect(); if (r.width < 30 || r.height < 18 || r.width > 700) return; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.2) return;
        const tx = (e.innerText || '').trim().replace(/\s+/g, ' '); if (!tx || tx.length > 30) return; const ptr = cs.cursor === 'pointer'; if (W.test(tx) && (ptr || e.tagName === 'BUTTON')) out.push({ tx, x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width }); });
      const seen = {}; return out.filter(o => { const k = o.tx; if (seen[k]) return false; seen[k] = 1; return true; }).slice(0, 6); }).catch(() => []);
    L('page_offers', { page: id, offers: found.map(f => f.tx) }); if (!found.length) L('noprompt_page', { page: id });
    for (const f of found.slice(0, 2)) { await click(f.x, f.y, id + ': ' + f.tx); await sleep(4500); await shot('e', id + '-' + f.tx); }
    const w = await wallets(); L('wallet', { page: id, w }); await sleep(2000);
    pageVisits.push({ page: id, why, t0, ms: now() - t0, offers: found.map(f => f.tx) });
    await tabClick('fight'); await hookFight(); L('visit_end', { page: id, ms: now() - t0 }); await shot('e', 'back-fight'); lastPrompt = now(); prev = null;
  }

  while (Date.now() < END) {
    await sleep(250);
    if (now() >= nextFrame) { nextFrame = now() + 5000; await shot('f', 'tick'); }
    if (pageId !== 'fight') { await tabClick('fight'); await hookFight(); continue; }
    let s; try { s = await p.evaluate(() => { const s = SLICE.state(), c = CHEST2.state(), hud = document.getElementById('hud'), d = window.DEFEAT && DEFEAT.state ? DEFEAT.state() : null;
      const cards = Array.from(document.querySelectorAll('.h-card')).map(e => { const r = e.getBoundingClientRect(); return { rdy: e.classList.contains('rdy'), lock: e.classList.contains('lock'), x: r.x + r.width / 2, y: r.y + r.height / 2, tx: (e.innerText || '').replace(/\s+/g, ' ').trim() }; });
      const ev = (window.__lv || []).splice(0); const cl = document.getElementById('c2-claim') || document.querySelector('[data-k="c2-claim"]'); const cr = cl ? cl.getBoundingClientRect() : null;
      return { st: { t: s.t, phase: s.phase, sea: s.sea, wave: s.wave, bossIn: s.bossIn, coins: s.coins, lv: s.lv, hp: s.hero.hp, hpMax: s.hero.max, auto: s.auto, boss: s.boss ? { name: s.boss.name, hp: s.boss.hp, max: s.boss.max, seg: s.boss.seg } : null, cardNames: s.cards.map(c => c.slot + ':' + c.name + (c.locked ? '(locked)' : '')), crew: s.crew.map(c => c.id + (c.down ? ':down' : '')), goal: s.goal },
        cards, ev, claim: hud && hud.classList.contains('c2-claimon') && cr ? { x: cr.x + cr.width / 2, y: cr.y + cr.height / 2 } : null,
        c2: { active: c.active, phase: c.phase, plan: c.plan, rv: c.rv }, defeat: d, defRect: window.DEFEAT && DEFEAT.rect ? DEFEAT.rect() : null, chip: (document.querySelector('.x-chipbtn + *') || {}).innerText || '' }; }); }
    catch (e) { L('warn', { what: 'state read failed ' + String(e).slice(0, 120) }); await sleep(1000); await hookFight(); continue; }
    const st = s.st;
    /* fight events from the game's own emitter */
    for (const e of s.ev) { const t = e.at - T0; if (e.n === 'coin') { L('reward', { kind: 'coins', n: e.d.n, at: t }); continue; }
      L('ev_' + e.n, Object.assign({ at: t }, e.d)); if (['levelup', 'wave', 'boss_dead', 'cleared', 'sail', 'defeat'].includes(e.n)) await evShot(e.n + (e.d.n || e.d.lv || ''));
      if (e.n === 'kill' && e.d.rare) { first('rare death'); markNew(); } if (e.n === 'levelup') { first('level ' + e.d.lv); markNew(); }
      if (e.n === 'wave') { if (curWave) { curWave.ms = t - curWave.t0; waves.push(curWave); } curWave = { n: e.d.n, sea: st.sea, t0: t }; first('wave ' + e.d.n); }
      if (e.n === 'cleared' && curWave) { curWave.ms = t - curWave.t0; curWave.cleared = true; waves.push(curWave); curWave = null; }
      if (e.n === 'boss_dead' && curBoss) { curBoss.ms = t - curBoss.t0; curBoss.won = true; bosses.push(curBoss); curBoss = null; }
      if (e.n === 'defeat') { if (curBoss) { curBoss.ms = t - curBoss.t0; curBoss.won = false; bosses.push(curBoss); curBoss = null; } first('defeat'); markNew(); } }
    if (st.boss && !curBoss && (!prev || !prev.boss)) { curBoss = { name: st.boss.name, sea: st.sea, t0: now() }; L('boss_start', { name: st.boss.name, sea: st.sea }); first('boss ' + st.boss.name); markNew(); await evShot('boss-start'); }
    if (prev && prev.phase !== st.phase) { L('phase', { from: prev.phase, to: st.phase }); }
    if (prev && st.sea !== prev.sea) { first('sea ' + st.sea); markNew(); }
    st.cardNames.forEach(n => { if (!cardSeen[n]) { cardSeen[n] = 1; if (first('card ' + n)) markNew(); } });
    if (st.boss && st.boss.seg !== undefined) first('boss stage ' + st.boss.seg);
    /* chest */
    if (s.c2.active && !chest) { chest = { t0: now(), plan: s.c2.plan }; L('chest_start', { plan: s.c2.plan }); first('chest'); markNew(); await evShot('chest-start'); }
    if (chest && s.c2.plan && !chest.plan) chest.plan = s.c2.plan;
    if (chest && s.c2.rv && s.c2.rv.end && !chest.endAt) { chest.endAt = now(); L('chest_endcard', { ms: chest.endAt - chest.t0, plan: s.c2.plan }); await evShot('chest-endcard'); }
    if (chest && !s.c2.active) { chest.ms = now() - chest.t0; chests.push(chest); L('chest_end', { ms: chest.ms, plan: chest.plan, endcardMs: chest.endAt ? chest.endAt - chest.t0 : null }); chest = null; await evShot('chest-back'); lastPrompt = now(); }
    /* wallets every few seconds and per minute */
    if (!prev || Math.floor(now() / 4000) !== Math.floor((prev._t || 0) / 4000)) { const w = await wallets(); if (w) { const k = JSON.stringify(w); if (lastWal && k !== lastWal) { const o = JSON.parse(lastWal); L('wallet_change', { from: o, to: w }); ['doubloons', 'gems', 'pearls'].forEach(c => { if (w[c] !== o[c] && w[c] > 0) first('currency ' + c); }); if (w.weapons.length !== o.weapons.length) { first('weapon ' + w.weapons[w.weapons.length - 1]); markNew(); } } lastWal = k;
      const m = Math.floor(now() / 60000); if (m !== walMin) { walMin = m; wallet.push({ min: m, doubloons: w.doubloons, gems: w.gems, pearls: w.pearls, fightCoins: st.coins, lv: st.lv, sea: st.sea, wave: st.wave }); } } }
    st._t = now();
    /* what the screen asks, in order */
    let did = false;
    if (s.defeat && s.defRect && s.defRect.w && /wait|paused/.test(s.defeat.phase || '') ) { const r = s.defRect; await sleep(900); await click(r.x + r.w / 2, r.y + r.h / 2, 'HOP BACK IN'); did = true; defeatSeen++; }
    if (!did && s.claim) { await sleep(700); await click(s.claim.x, s.claim.y, 'CLAIM'); first('claim prompt'); did = true; await evShot('claim'); }
    if (!did && s.c2.rv && s.c2.rv.end && !s.c2.rv.choice) { await sleep(1800); /* a player reads the card first */ await click(852, 652, 'EQUIP NOW'); did = true; }
    if (!did) { for (let i = 0; i < s.cards.length; i++) { const c = s.cards[i]; if (c.rdy) { if (!rdySince[i]) rdySince[i] = now(); if (now() - rdySince[i] > 450 + Math.random() * 450) { await click(c.x, c.y, 'card ' + c.tx); rdySince[i] = 0; did = true; first('tapped a card'); break; } } else rdySince[i] = 0; } }
    /* a curious new player taps the locked FRUIT card that says ROLL, once, after 90 s */
    if (!did && !triedLock && now() > 90000 && !s.c2.active && !st.boss) { const lk = s.cards.find(c => c.lock); if (lk) { triedLock = true; await click(lk.x, lk.y, 'locked card ' + lk.tx); await sleep(2500); await evShot('locked-card');
        const where = await p.evaluate(() => location.pathname).catch(() => ''); if (!/slice2/.test(where)) { const id = (/pages\/([a-z]+)\//.exec(where) || [])[1] || where; await visitPage(id, 'tapped the locked ROLL card', true); continue; } else L('locked_card_result', { stayed: true }); did = true; } }
    const anyPrompt = did || s.claim || (s.c2.rv && s.c2.rv.end) || s.cards.some(c => c.rdy) || s.c2.active;
    if (anyPrompt) { if (now() - lastPrompt > 20000) { noPrompt.push({ t0: lastPrompt, ms: now() - lastPrompt }); } lastPrompt = now(); }
    /* a red badge on the dock is a prompt */
    if (!did && !s.c2.active && !st.boss) { const bd = (await badges()).filter(x => x.on && x.id !== 'fight'); if (bd.length) { first('badge ' + bd[0].id); lastPrompt = now(); await visitPage(bd[0].id, 'badge ' + bd[0].n); continue; } }
    if (!did && !s.c2.active && now() - lastPrompt > 20000) { noPrompt.push({ t0: lastPrompt, ms: now() - lastPrompt, then: 'dock' }); L('noprompt', { ms: now() - lastPrompt }); const id = DOCK[dockI++ % DOCK.length]; await visitPage(id, 'no prompt for 20 s'); continue; }
    prev = st;
  }
  if (curWave) { curWave.ms = now() - curWave.t0; curWave.open = true; waves.push(curWave); }
  const w = await wallets(); L('end', { w });
  const vpath = await p.video().path().catch(() => null); await ctx.close(); await b.close();
  fs.writeFileSync(path.join(OUT, 'run.json'), JSON.stringify({ base: BASE, entry: ENTRY, minutes: MIN, started: new Date(T0).toISOString(), video: vpath, firsts, taps, frames, waves, bosses, chests, wallet, pageVisits, noPrompt, errs, lastWallet: w }, null, 1));
  console.log('done', log.length, 'events', taps.length, 'taps', frames.length, 'frames', errs.length, 'errors'); process.exit(0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
