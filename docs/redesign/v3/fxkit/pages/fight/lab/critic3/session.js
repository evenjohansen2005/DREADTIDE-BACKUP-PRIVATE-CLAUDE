/* critic3: one real-time play session. node session.js <auto|parry|kid|bossauto|bosstap|boss2auto|boss2tap> [seconds]
   Real browser, real mouse clicks on the page, real clock (no test.fast). State is only READ through PAGE_FIGHT.test.state(). */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const kind = process.argv[2] || 'auto', SEC = +(process.argv[3] || 200);
const out = path.join(__dirname, kind); fs.mkdirSync(out, { recursive: true });
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/index.html';
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto(URL); await pg.waitForFunction('window.PAGE_FIGHT && PAGE_FIGHT.test.state()'); await pg.waitForTimeout(600);
  const st = () => pg.evaluate('PAGE_FIGHT.test.state()');
  const box = await pg.locator('#fgBtn').boundingBox();
  const clickBtn = () => pg.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const isBoss = /^boss/.test(kind), tapper = kind === 'parry' || /tap$/.test(kind);
  if (isBoss) { await pg.evaluate(/^boss2/.test(kind) ? 'PAGE_FIGHT.test.boss(2)' : 'PAGE_FIGHT.test.boss()'); }
  const carry = { kills: 0, beli: 0 }; const ev = [], t0 = Date.now(); let prev = await st(), lastShot = -99, shots = 0, clicks = 0, whiteSince = 0, react = 0, nextKid = 0, done = false, endAt = 0;
  const E = (type, x) => { ev.push({ t: +((Date.now() - t0) / 1000).toFixed(2), type, x: x === undefined ? null : x }); };
  E('start', prev.mode);
  while (!done) {
    const now = (Date.now() - t0) / 1000; let s; try { s = await st(); if (!s) throw 0; } catch (e) { await pg.waitForTimeout(700); E('LEFT_PAGE', pg.url().split('/').slice(-2).join('/')); await pg.screenshot({ path: path.join(out, 'left_' + Math.round(now) + '.png') }); carry.kills += prev.total; carry.beli += prev.stats.beli; await pg.goto(URL); await pg.waitForFunction('window.PAGE_FIGHT && PAGE_FIGHT.test.state()'); await pg.waitForTimeout(500); prev = await st(); continue; }
    if (s.mode !== prev.mode) E('mode:' + s.mode, s.foe && s.foe.id);
    if (s.total > prev.total) E('kill', s.total);
    if (s.island !== prev.island) E('island', s.island);
    if (s.stats.parries > prev.stats.parries) E('parry');
    if (s.stats.supers > prev.stats.supers) E(s.stats.tapSupers > prev.stats.tapSupers ? 'superTapped' : 'superAuto');
    if (s.stats.hitsTaken > prev.stats.hitsTaken) E('hitTaken', s.hero.hp);
    if (s.stats.crew > prev.stats.crew) E('crew');
    if (s.tell && !prev.tell) E('tell');
    if (s.foe && (!prev.foe || s.foe.max !== prev.foe.max || s.foe.id !== prev.foe.id) && !s.foe.boss) { const rich = s.foe.bounty > 3000 * Math.pow(1.7, 0) && s.foe.bounty > (s.island === 1 ? 2500 : 4300); E(rich ? 'spawnRich' : 'spawn', s.foe.id + ' ' + s.foe.max + 'hp $' + s.foe.bounty); }
    if (s.next && !prev.next) E('nextHint');
    if (s.card !== prev.card) E('card', s.card);
    if (s.foe && s.foe.phase === 2 && prev.foe && prev.foe.phase !== 2) E('phase2');
    if (s.rally && (!prev.rally || s.rally.n !== prev.rally.n)) E('rallyBall', s.rally.n);
    if (s.hold && !prev.hold) E('teachHold');
    /* input */
    if (tapper) { if (s.white) { if (!whiteSince) { whiteSince = Date.now(); react = 200 + Math.random() * 130; } if (Date.now() - whiteSince >= react) { await clickBtn(); clicks++; whiteSince = 0; await pg.waitForTimeout(60); } } else whiteSince = 0; }
    if (kind === 'kid' && now >= nextKid) { const r = Math.random(); if (r < 0.6) await pg.mouse.click(200 + Math.random() * 880, 150 + Math.random() * 400); else await clickBtn(); clicks++; nextKid = now + (Math.random() < 0.3 ? 0.12 + Math.random() * 0.2 : 0.5 + Math.random() * 2.6); }
    if (now - lastShot >= 10) { lastShot = now; await pg.screenshot({ path: path.join(out, 's' + String(Math.round(now)).padStart(3, '0') + '.png') }); shots++; }
    prev = s;
    if (isBoss) { if (!endAt && (s.mode === 'reward' || s.mode === 'defeat')) { endAt = now + 2.5; E('bossEnd', { mode: s.mode, bossTime: s.bossTime, hero: s.hero.hp, heroMax: s.hero.max }); } if ((endAt && now > endAt) || now > 90) { await pg.screenshot({ path: path.join(out, 'end.png') }); done = true; } }
    else if (now >= SEC) done = true;
    await pg.waitForTimeout(25);
  }
  const fin = await st(), dur = (Date.now() - t0) / 1000;
  const fps = await pg.evaluate('PAGE_FIGHT.test.fps()');
  fs.writeFileSync(path.join(out, 'log.json'), JSON.stringify({ kind, dur, carry, clicks, shots, errs, fps, final: fin, ev }, null, 1));
  console.log(kind, 'dur', dur.toFixed(1), 'kills', fin.total, 'beli', fin.stats.beli, 'clicks', clicks, 'stats', JSON.stringify(fin.stats).slice(0, 160), 'island', fin.island, 'lost', fin.lost, 'bossTimes', fin.bossTimes, 'fps', fps, 'errs', errs.length);
  await b.close();
})();
