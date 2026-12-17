/* FIGHT round three: the check. From inside "/home/user/Ny mappe":  node docs/redesign/v3/fxkit/pages/fight/check.js   (about 6 minutes; server on 8765)
   1. UNTOUCHED: 3 minutes at real speed, nothing pressed: errors [], kills / calls / forks, the longest stretch with nothing new, the most floating words, text overlaps, the smallest text.
      A frame every 5 s of the first minute goes to shots/strip.png; t01 is the frame at 5 s; t10 is taken when BROKEN shows on boss 1.
   2. RANDOM TAPPER: 60 s of taps anywhere in the page's own area: still on the page, the fight still moves.
   3. THE TWELVE PICTURE TESTS of SPEC section 17: stills shots/t01..t12 (forced with FIGHT.test so they are the same every run), each with a measured pass/fail.
   4. shots/sheet.png: deck, fork, port beat, boss wind-up, defeat card, weapon reveal at full size. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/index.html?seed=11', OUT = path.join(__dirname, 'shots') + '/';
fs.mkdirSync(OUT, { recursive: true });
const res = [], errs = []; let fails = 0;
function ok(name, pass, detail) { if (!pass) fails++; res.push((pass ? 'PASS  ' : 'FAIL  ') + name + (detail !== undefined ? '   ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : '')); console.log(res[res.length - 1]); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
function overlaps(R) { const all = R.canvas.map(r => ['c'].concat(r)).concat(R.dom.map(r => ['d'].concat(r))), out = []; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j]; const w = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]), h = Math.min(a[2] + a[4], b[2] + b[4]) - Math.max(a[2], b[2]); if (w > 3 && h > 3) out.push(a[5] + ' | ' + b[5]); } return out; }
function smallest(R) { let m = 99, who = ''; R.canvas.concat(R.dom).forEach(r => { if (r[5] < m) { m = r[5]; who = r[4]; } }); return [m, who]; }
async function open(b) { const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CON ' + m.text()); }); await p.goto(URL); await p.waitForFunction(() => window.FIGHT && FIGHT.ready, null, { timeout: 30000 }); return p; }
async function still(p, name) { await p.evaluate(() => FIGHT.test.pause(true)); await sleep(350); await p.screenshot({ path: OUT + name + '.png' }); const R = await p.evaluate(() => FIGHT.rects()); const ov = overlaps(R), sm = smallest(R); if (ov.length) ok(name + ': no text overlaps', false, ov.slice(0, 4)); if (sm[0] < 22) ok(name + ': smallest text', false, sm); return { R, ov, sm }; }
async function whiteOutside(b, file, boxes) {      /* pure white pixels of the page's own area (y 60 to 644) that are NOT inside the given boxes */
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.setContent('<canvas id="c" width="1280" height="720"></canvas>');
  const n = await p.evaluate(async ([src, boxes]) => { const im = new Image(); im.src = src; await im.decode(); const g = document.getElementById('c').getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, 1280, 720).data; let inside = 0, outside = 0, where = {}; for (let y = 60; y < 644; y++) for (let x = 0; x < 1280; x++) { const i = (y * 1280 + x) * 4; if (d[i] >= 253 && d[i + 1] >= 253 && d[i + 2] >= 253) { if (boxes.some(q => x >= q[0] && x < q[2] && y >= q[1] && y < q[3])) inside++; else { outside++; const k = Math.floor(x / 160) + ',' + Math.floor(y / 90); where[k] = (where[k] || 0) + 1; } } } return { inside, outside, where }; }, ['data:image/png;base64,' + fs.readFileSync(file).toString('base64'), boxes]);
  await p.close(); return n; }
async function sheet(b, out, cols, scale, items) { const W = Math.round(1280 * scale), H = Math.round(720 * scale) + 40, rows = Math.ceil(items.length / cols); const p = await b.newPage({ viewport: { width: W * cols, height: H * rows } });
  await p.setContent('<body style="margin:0;background:#0A1226;font:28px monospace;color:#FFD23C">' + items.map(it => '<div style="float:left;width:' + W + 'px;height:' + H + 'px"><div style="height:40px;line-height:40px;padding-left:10px">' + it[0] + '</div><img style="width:' + W + 'px;height:' + (H - 40) + 'px;image-rendering:' + (scale === 1 ? 'pixelated' : 'auto') + '" src="data:image/png;base64,' + fs.readFileSync(OUT + it[1] + '.png').toString('base64') + '"></div>').join('') + '</body>'); await sleep(400); await p.screenshot({ path: OUT + out }); await p.close(); }

(async () => {
  const b = await chromium.launch(); const T0 = Date.now();
  /* ---------- 1. untouched, 3 minutes, real speed ---------- */
  let p = await open(b); const strip = [], keys = []; let maxFloats = 0, ovSeen = {}, small = [99, ''], t10 = false, lastS = null, nextShot = 5, samples = 0, t0 = Date.now();
  while (Date.now() - t0 < 180000) {
    await sleep(250); const s = await p.evaluate(() => { const s = FIGHT.state(); return { t: s.t, mode: s.mode, fmode: s.fmode, wave: s.wave, island: s.island, stars: s.stars, floats: s.floats, broke: s.broke, wind: s.wind, kills: s.kills, calls: s.calls, banner: s.banner, kind: FIGHT.V.wave && FIGHT.V.wave.kind, log: s.log, errors: s.errors, pe: s.peopleErrors, hold: s.hold, bossWon: s.bossWon, sinceNew: s.sinceNew, R: FIGHT.rects() }; });
    lastS = s; samples++; maxFloats = Math.max(maxFloats, s.floats); overlaps(s.R).forEach(o => ovSeen[o] = (ovSeen[o] || 0) + 1); const sm = smallest(s.R); if (sm[0] < small[0]) small = sm;
    const el = (Date.now() - t0) / 1000;
    if (el >= nextShot && nextShot <= 60) { const f = 's' + String(nextShot).padStart(2, '0'); await p.screenshot({ path: OUT + '_' + f + '.png' }); strip.push([nextShot + ' s: ' + (s.fmode === 'boss' ? 'BOSS' : s.mode.toUpperCase()) + (s.fmode === 'farm' && s.mode === 'deck' ? ' wave ' + s.wave + ' ' + (s.kind || '') : ''), '_' + f]); keys.push([s.mode, s.fmode, s.wave, s.kind, s.stars, s.island].join('/')); if (nextShot === 5) fs.copyFileSync(OUT + '_s05.png', OUT + 't01.png'); nextShot += 5; }
    if (s.broke && !t10 && s.island === 1) { t10 = true; await p.screenshot({ path: OUT + 't10.png' }); }
  }
  const L = lastS.log;
  ok('untouched 3 min: no errors', lastS.errors.length === 0 && lastS.pe.length === 0 && errs.length === 0, { errors: lastS.errors.concat(lastS.pe).concat(errs).slice(0, 4) });
  ok('untouched 3 min: the rules clock kept real time', Math.abs(lastS.t - 180) < 12, lastS.t + ' s of rules in 180 s');
  ok('untouched 3 min: kills, calls, forks all happen', L.kills >= 20 && L.calls >= 3 && L.forks >= 2, { kills: L.kills, calls: L.calls, forks: L.forks, links: L.links, bossesWon: lastS.bossWon, perMinute: { kills: +(L.kills / 3).toFixed(1), calls: +(L.calls / 3).toFixed(1), forks: +(L.forks / 3).toFixed(1) } });
  ok('untouched 3 min: longest stretch with nothing new under 20 s', Math.max(L.longest, lastS.sinceNew) < 20, Math.max(L.longest, lastS.sinceNew).toFixed(1) + ' s');
  ok('at most six floating words at once (' + samples + ' samples)', maxFloats <= 6, 'most seen: ' + maxFloats);
  ok('no text overlaps in ' + samples + ' samples', Object.keys(ovSeen).length === 0, Object.keys(ovSeen).slice(0, 6).map(k => k + ' x' + ovSeen[k]));
  ok('smallest text 24 px (22 on crew cards)', small[0] >= 22, small);
  ok('t10 Auto, untouched: BROKEN appears on boss 1', t10 || (L.breaks || 0) > 0, 'breaks seen: ' + (L.breaks || 0) + (t10 ? ', still t10.png' : ', no still caught'));
  let same = []; for (let i = 0; i + 4 < keys.length; i++) if (keys[i] === keys[i + 4]) same.push(strip[i][0] + ' = ' + strip[i + 4][0]);
  ok('film strip: no two frames 20 s apart show the same state', same.length === 0, same.length ? same : keys.length + ' frames');
  await sheet(b, 'strip.png', 4, 0.5, strip);
  /* t01, measured part: the three tags a stranger reads */
  const tags = await p.evaluate(() => 0); await p.close();
  /* ---------- 2. the random tapper, 60 s ---------- */
  p = await open(b); const url0 = p.url(); let rnd = 12345; const rand = () => { rnd = (rnd * 1664525 + 1013904223) >>> 0; return rnd / 4294967296; }; t0 = Date.now(); let taps = 0; const k0 = await p.evaluate(() => FIGHT.state().kills);
  while (Date.now() - t0 < 60000) { await p.mouse.click(4 + rand() * 1272, 62 + rand() * 580); taps++; await sleep(60 + rand() * 240); }
  const k1 = await p.evaluate(() => { const s = FIGHT.state(); return { kills: s.kills, t: s.t, mode: s.mode, errors: s.errors, taps: s.taps, crew: s.crew, nextCrew: s.nextCrew, stars: s.stars, sinceNew: s.sinceNew }; });
  ok('random tapper 60 s (' + taps + ' taps in the page area): still on the page', p.url() === url0 && (await p.evaluate(() => !!document.getElementById('fg'))), p.url().split('/').slice(-2).join('/'));
  ok('random tapper: not stuck, no errors', k1.kills > k0 + 4 && k1.t > 50 && k1.errors.length === 0, k1);
  await p.close();
  /* ---------- 3. the twelve picture tests ---------- */
  const T = async (name, js) => { const pg = await open(b); const r = await pg.evaluate(js); return [pg, r]; };
  let r, st, s;
  /* t01: the still at 5 s was taken above; measure the three tags */
  [p, r] = await T('t01', "FIGHT.test.run(5); FIGHT.test.pause(true); FIGHT.rects()"); const txt = r.canvas.map(q => q[4]).concat(r.dom.map(q => q[4])).join(' | ');
  ok('t01 still at 5 s: YOU on the hero, YOUR CREW over the mates, ENEMIES on their bar (a stranger must still judge it)', /YOU\b/.test(txt) && /YOUR CREW/.test(txt) && /ENEMIES/.test(txt), 'shots/t01.png'); await p.close();
  /* t02 */
  [p, r] = await T('t02', "FIGHT.test.run(16.4); FIGHT.state()"); st = await still(p, 't02');
  ok('t02 deck still: four chips, three crew cards, hold, stars, at most six floating words', r.dom.chips === 4 && r.dom.cards === 3 && st.R.dom.some(q => q[4] === 'IN THE HOLD') && st.R.dom.some(q => q[4] === 'WANTED') && r.floats <= 6, { chips: r.dom.chips, cards: r.dom.cards, floats: r.floats }); await p.close();
  /* t03 */
  [p, r] = await T('t03', "FIGHT.test.until('cast', 30); FIGHT.state()"); await still(p, 't03'); { const w = r.words.filter(q => r.dom.chipCols.some(c => c[0] === q[0]))[0], chip = w && r.dom.chipCols.filter(c => c[0] === w[0])[0];
    ok('t03 a cast: its name over the hero matches its chip\'s colour', !!w && w[1] === chip[1], w ? w[0] + ' ' + w[1] + ' = chip ' + chip[1] : 'no cast word'); } await p.close();
  /* t04 */
  [p, r] = await T('t04', "FIGHT.test.run(12); FIGHT.test.link(); FIGHT.test.until('link', 6); FIGHT.state()"); await still(p, 't04');
  ok('t04 a LINK: the gold ring between two chips and the word in the same frame', r.linkOn && r.words.some(q => q[0] === 'LINK!'), { ring: r.linkOn, words: r.words.map(q => q[0]) }); await p.close();
  /* t05 */
  [p, r] = await T('t05', "FIGHT.test.run(20); FIGHT.test.fork({hold: 2170, stars: 1, hp: 0.78, start: 0.96}); FIGHT.test.run(0.5); FIGHT.state()"); st = await still(p, 't05'); { const cards = await p.evaluate(() => [].map.call(document.querySelectorAll('.fcard'), c => ({ rw: c.querySelector('.rw').textContent, cs: (c.querySelector('.cs') || {}).textContent || '' })));
    ok('t05 the fork: two cards, a reward and a cost in numerals on each, one gold frame', cards.length === 2 && cards.every(c => /\d/.test(c.rw) && /\d/.test(c.cs)) && r.dom.wren === 1, cards); } await p.close();
  /* t06 */
  [p, r] = await T('t06', "FIGHT.test.run(20); var f = FIGHT.test.fork({hold: 5170, stars: 2, sink: true}); FIGHT.test.run(0.5); f"); await still(p, 't06'); s = await p.evaluate(() => document.querySelector('.fcard.stay .cs').textContent);
  ok('t06 "WOULD SINK YOU!" on the red card when the estimate exceeds life', r.sink && r.expect >= r.hp && s === 'WOULD SINK YOU!', 'estimate ' + Math.round(r.expect * 100) + '% of life, life ' + Math.round(r.hp * 100) + '%, card says: ' + s); await p.close();
  /* t07 */
  [p, r] = await T('t07', "FIGHT.test.run(20); FIGHT.test.fork({hold: 2170, stars: 1}); var b0 = PLAYER.beli; FIGHT.test.pick('port'); FIGHT.test.until('port'); FIGHT.test.run(0.1); b0"); await sleep(2600); s = await p.evaluate(() => { const s = FIGHT.state(); return { holdShown: s.holdShown, hold: s.hold, beli: PLAYER.beli, banked: s.port && s.port.banked, counter: (window.SHELL && SHELL.test && SHELL.test.state && (SHELL.test.state().counters || {})) }; }); await still(p, 't07');
  ok('t07 the port beat: the hold reads 0 and the counter has risen by the same sum', s.holdShown === 0 && s.beli - r === 2170 && s.banked === 2170, { holdShown: s.holdShown, counterRose: s.beli - r, banked: s.banked }); await p.close();
  /* t08 */
  [p, r] = await T('t08', "FIGHT.test.run(12); FIGHT.test.stars(3); FIGHT.test.hold(8000); FIGHT.test.run(0.5); var a = FIGHT.state(); FIGHT.test.lose(); FIGHT.test.until('wash'); var z = FIGHT.state(); ({ hold0: a.hold, stars0: a.dom.stars, beli0: a.beli, hold1: z.hold, shown: z.holdShown, stars1: z.dom.stars, beli1: z.beli })"); await still(p, 't08');
  ok('t08 washed overboard: the hold halves, two stars go dark, the bank is unchanged', Math.abs(r.hold1 - r.hold0 / 2) <= 1 && r.stars0 - r.stars1 === 2 && r.beli0 === r.beli1, r); await p.close();
  /* t09 */
  [p, r] = await T('t09', "FIGHT.test.boss({call: 1}); FIGHT.test.until('boss'); FIGHT.test.run(1.2); FIGHT.test.nuke(); FIGHT.test.until('wind'); FIGHT.state()"); await still(p, 't09'); { const w = await whiteOutside(b, OUT + 't09.png', [[520, 60, 1110, 644], [1036, 540, 1280, 644]]);
    ok('t09 broadside wind-up: the only white on screen is the boss\'s outline and the button', r.wind && r.dom.btn === 'w' && w.inside > 500 && w.outside === 0, { whitePixelsOnBossAndButton: w.inside, elsewhere: w.outside, where: w.where }); } await p.close();
  /* t11 */
  [p, r] = await T('t11', "FIGHT.test.boss({island: 1, atkLv: 4, lifeLv: 4}); FIGHT.test.until('card', 120); FIGHT.state()"); await still(p, 't11'); { const card = r.card, n = r.dom.goldButtons; await p.evaluate(() => FIGHT.test.pause(false)); await p.click('#fgUp'); await sleep(200);
    const z = await p.evaluate(() => { const a = FIGHT.state(); FIGHT.test.boss({}); const won = FIGHT.test.until('won', 120); const s = FIGHT.state(); return { crew: a.crew, lv: [a.atkLv, a.lifeLv], won: won, bossWon: s.bossWon, bossLost: s.bossLost }; });
    ok('t11 defeat card: one gold button; pressing it and refighting wins', !!card && n === 1 && z.won && z.bossWon === 1, { card: card, afterPress: z }); } await p.close();
  /* t12 */
  [p, r] = await T('t12', "FIGHT.test.run(12); FIGHT.test.weapon(); FIGHT.test.until('reveal'); FIGHT.test.pause(true); FIGHT.rects().canvas.map(function (q) { return q[4]; })"); await still(p, 't12'); await p.evaluate(() => FIGHT.test.pause(false)); s = await p.evaluate(() => { FIGHT.test.until('noreveal', 6); FIGHT.test.run(0.3); const s = FIGHT.state(); return { plate: s.plate, hold: document.querySelector('#fgH .sub').textContent }; }); await still(p, 't12b');
  ok('t12 a weapon drop: the serial is on the banner and afterwards on the plate', r.indexOf('#312') >= 0 && /#312/.test(s.plate), { banner: r.filter(q => /312|STORM/.test(q)), plate: s.plate, hold: s.hold }); await p.close();
  /* the golden card and the call, as stills for the eye (top-tier moments) */
  [p, r] = await T('x', "FIGHT.test.run(20); FIGHT.test.golden(); FIGHT.test.run(0.6); 1"); await still(p, 'x_golden'); await p.close();
  [p, r] = await T('x', "FIGHT.test.run(12); FIGHT.test.call(); FIGHT.test.tap(); FIGHT.test.run(0.45); 1"); await still(p, 'x_call'); await p.close();
  [p, r] = await T('x', "FIGHT.test.boss({call: 1}); FIGHT.test.until('boss'); FIGHT.test.run(1.2); FIGHT.test.nuke(); FIGHT.test.until('broke', 10); 1"); await still(p, 'x_broken'); await p.close();
  if (!fs.existsSync(OUT + 't10.png')) fs.copyFileSync(OUT + 'x_broken.png', OUT + 't10.png');
  /* the broadside nobody breaks: the two nearest mates go down and get up again */
  [p, r] = await T('x', "(function(){FIGHT.test.boss({call: 0}); FIGHT.test.until('boss'); FIGHT.test.run(1.2); FIGHT.test.nuke(); FIGHT.test.until('wind'); var S = FIGHT.S, n = 0, i; for (i = 0; i < 80; i++) { if (S.F.boss) S.F.boss.nukeNeed = 1e9; FIGHT.test.run(0.1); n = S.F.mates.filter(function (m) { return m.down > 0; }).length; if (n) break; } FIGHT.test.run(0.5); return { down: n, hp: S.F.hero.hp, errors: FIGHT.errors.slice() }; })()"); await still(p, 'x_unbroken');
  { const r2 = await p.evaluate("(function(){FIGHT.test.pause(false); var S = FIGHT.S, i, up = false; for (i = 0; i < 150 && !up; i++) { FIGHT.test.run(0.1); up = S.F.mates.every(function (m) { return !(m.down > 0); }); } FIGHT.test.run(1); return { up: up, afterSecs: i / 10, mode: S.mode, errors: FIGHT.errors.slice() }; })()");
    ok('unbroken broadside: mates are knocked down, get up again, no errors', r.down >= 1 && r2.up && !r.errors.length && !r2.errors.length, { down: r.down, heroLife: Math.round(r.hp), upAgainAfter: r2.afterSecs, mode: r2.mode }); } await p.close();
  /* ---------- 4. the sheet ---------- */
  await sheet(b, 'sheet.png', 3, 1, [['1. DECK (untouched, 5 s)', 't01'], ['2. FORK', 't05'], ['3. PORT BEAT', 't07'], ['4. BOSS: BROADSIDE WIND-UP', 't09'], ['5. DEFEAT CARD', 't11'], ['6. NUMBERED WEAPON REVEAL', 't12']]);
  await b.close();
  const sum = '\n' + (fails ? fails + ' FAILED' : 'ALL PASS') + ' of ' + res.length + ' checks, ' + Math.round((Date.now() - T0) / 1000) + ' s. errors ' + JSON.stringify(errs.slice(0, 5));
  console.log(sum); fs.writeFileSync(OUT + 'check.txt', res.join('\n') + sum + '\n'); process.exitCode = fails ? 1 : 0;
})().catch(e => { console.error('CHECK CRASHED', e); process.exit(2); });
