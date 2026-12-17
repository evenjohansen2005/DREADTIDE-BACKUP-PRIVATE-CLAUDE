/* pages/crew/check.js: the robot + the stills. From /home/user/Ny mappe, preview server on 8765:
     node docs/redesign/v3/fxkit/pages/crew/check.js
   REAL mouse clicks on every hit box the page reports (deck mates, slots, every roster chip, card, stats, buttons, BIG, X, outside, Escape), then a 150-click fuzz.
   A click passes when the state or the sign changed (no dead taps). Writes check.json and shots/*.png. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const HERE = __dirname, U = 'http://127.0.0.1:' + (process.env.PORT || 8765) + '/fxkit/pages/crew/index.html';
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })).newPage();
  const bad = { pageerror: [], console: [], failed: [] }, rep = { clicks: 0, dead: [], fails: [] };
  p.on('pageerror', e => bad.pageerror.push(String(e.message))); p.on('console', m => { if (m.type() === 'error') bad.console.push(m.text().slice(0, 300)); }); p.on('requestfailed', r => bad.failed.push(r.url())); p.on('response', r => { if (r.status() >= 400) bad.failed.push(r.status() + ' ' + r.url()); });
  const open = async q => { await p.goto(U + '?fast=1&fresh=1' + (q || '')); await p.waitForFunction(() => window.READY, null, { timeout: 20000 }); await p.evaluate(() => { if (window.SHELL && SHELL.test) SHELL.test.noNav = true; }); await p.waitForTimeout(250); };
  const st = () => p.evaluate(() => PAGE_CREW.test.state()), hits = () => p.evaluate(() => PAGE_CREW.test.hits());
  const shot = n => p.screenshot({ path: path.join(HERE, 'shots', n + '.png') });
  const tap = async name => { const h = (await hits()).filter(x => x.name === name).pop(); if (!h) { rep.fails.push('no hit box ' + name); return null; } const a = await st();
    if (name === 'big-outside') await p.mouse.click(14, 60 + 290); else await p.mouse.click(h.x, 60 + h.y); rep.clicks++; const z = await st(); const same = a.sel === z.sel && String(a.deck) === String(z.deck) && a.big === z.big && a.sign === z.sign; if (same && z.clicks === a.clicks) rep.dead.push(name + ' (click not received)'); return { a, z, same }; };
  const want = (ok, what) => { if (!ok) rep.fails.push(what); };
  fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true });
  await open(); await shot('main');
  /* every roster chip selects its mate; a second tap on an owned one opens BIG */
  const ids = await p.evaluate(() => PAGE_CREW.test.ids);
  for (const id of ids) { await tap('chip:' + id); want((await st()).sel === id, 'chip ' + id + ' did not select'); }
  await tap('chip:knox'); await shot('sel_knox'); let r = await tap('chip:knox'); want(r.z.big === 'knox', 'second tap on a chip did not open BIG'); await shot('big_knox');
  r = await tap('big-x'); want(r.z.big === null, 'X did not close'); await tap('card'); want((await st()).big === 'knox', 'card did not open BIG'); r = await tap('big-outside'); want(r.z.big === null, 'outside did not close');
  await tap('BIG'); await p.keyboard.press('Escape'); want((await st()).big === null, 'Escape did not close');
  /* deck changes */
  r = await tap('A'); want(r.z.deck[1] === 'knox', 'PUT ON DECK did not replace the mate behind'); await shot('deck_knox_behind');
  r = await tap('B'); want(r.z.deck[0] === 'knox', 'GO IN FRONT did not swap'); await shot('deck_knox_front');
  r = await tap('B'); want(!!r.z.sign, 'IN FRONT (already) gave no answer'); r = await tap('A'); want(r.z.deck[0] === null, 'REST did not empty the slot'); await shot('deck_empty_slot');
  await tap('chip:vesper'); r = await tap('empty0'); want(r.z.deck[0] === 'vesper', 'empty slot did not take the selected mate');
  /* locked slots, you, counter, stats, bond answer with a sign */
  for (const n of ['slot3', 'slot4', 'you', 'count', 'bond', 'stats']) { r = await tap(n); want(!!r.z.sign && !r.same, n + ' gave no answer'); if (n === 'slot4') await shot('slot_pass_sign'); }
  for (const n of ['move', 'avenge']) { r = await tap(n); want(!!r.z.big, n + ' did not open BIG'); await tap('big-x'); }
  /* a mate you do not have */
  await tap('chip:marrow'); await shot('sel_not_found'); r = await tap('A'); want(/ROLLS/.test(r.z.sign || ''), 'ROLL FOR IT gave no answer'); r = await tap('B'); want(!!r.z.sign, 'IN FRONT on a missing mate gave no answer');
  /* deck mate: tap selects, tap again opens BIG */
  const d = (await st()).deck[1]; await tap('deck:' + d); want((await st()).sel === d, 'deck tap did not select'); r = await tap('deck:' + d); want(r.z.big === d, 'second deck tap did not open BIG'); await tap('big-x');
  /* BIG stills for every mate */
  for (const id of ids) { await open('&big=' + id); await shot('big_' + id); }
  await open('&sel=biscuit'); await shot('sel_biscuit'); await open('&deck=barnaby,nettle&sel=barnaby'); await shot('deck_barnaby_nettle'); await open('&deck=knox,vesper&sel=nettle'); await shot('deck_knox_vesper');
  /* fuzz: 150 clicks anywhere in the body; no error may appear */
  await open(); let s = 7; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; for (let i = 0; i < 150; i++) { await p.mouse.click(4 + rnd() * 1272, 64 + rnd() * 576); rep.clicks++; }
  /* live (no fast): the idle runs, measure the frame rate for 2 s */
  await p.goto(U); await p.waitForFunction(() => window.READY); const fps = await p.evaluate(() => new Promise(ok => { let n = 0; const t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else ok(Math.round(n / 2)); })(); })); await p.waitForTimeout(300); await shot('live');
  const out = { fails: rep.fails, dead: rep.dead, clicks: rep.clicks, errors: bad, fps }; fs.writeFileSync(path.join(HERE, 'check.json'), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out)); await b.close(); })();
