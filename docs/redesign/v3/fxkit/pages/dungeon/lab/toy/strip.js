/* strip.js: films and measures the dungeon toy. Run from the project root:
     node docs/redesign/v3/fxkit/pages/dungeon/lab/toy/strip.js [all|run|hands|boons|changed|end]
   Needs the preview server on 127.0.0.1:8765 (serving docs/redesign/v3).
   run     : a PLAYED run per concept (real mouse clicks on the skill icons whenever the window is open, real clicks on a boon), speed 2,
             a frame every 5 s -> strips/run_1.png, run_2.png, run_3.png and strips/run.png (all three stacked)
   hands   : a hands-off run per concept (no input at all), speed 4: seconds per floor, hit sizes, drops kept vs dropped
   boons   : each picker filmed in its home concept (A in 1, C in 2, B in 3), a real hover + click -> strips/boons_A.png, boons_B.png, boons_C.png
   changed : each boon's skill before vs after, same moment, same foes -> strips/changed.png
   end     : the sack bursts into the tally (rarest last) -> strips/end.png
   Numbers go to stdout and strips/numbers.json. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, 'strips'), URL = 'http://127.0.0.1:8765/fxkit/pages/dungeon/lab/toy/index.html';
const NAMES = ['1 THE STAIR (beat)', '2 THE MAELSTROM (aim)', '3 THE PLUNGE (catch)'];
const what = process.argv[2] || 'all';
const OUT = fs.existsSync(path.join(DIR, 'numbers.json')) ? JSON.parse(fs.readFileSync(path.join(DIR, 'numbers.json'))) : {};
function save(name, dataUrl) { fs.writeFileSync(path.join(DIR, name), Buffer.from(dataUrl.split(',')[1], 'base64')); console.log('wrote strips/' + name); }

async function open(b, q, errs) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(URL + q); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 90000 });
  await p.evaluate(() => { TOY.mute = true; });
  return p;
}

async function played(b, c) {
  const errs = [], p = await open(b, '?c=' + c, errs);
  await p.evaluate((t) => { TOY.speed(2); TOY.hold = true; TOY.film({ cols: 6, rows: 4, cw: 320, ch: 180, top: 40, every: 5000, first: 0, title: t + ' : a played run, a frame every 5 s (real clicks)' }); }, NAMES[c - 1]);
  const picks = [[0, 1], [2, 0], [1, 2]][c - 1];
  let clicks = 0, lastClick = 0, maxWords = 0, wordsSeen = new Set(), fpsMin = 999, fpsSamples = [], boonSeen = 0, t0 = Date.now(), lastBoonT = -1;
  while (Date.now() - t0 < 140000) {
    const s = await p.evaluate(() => { const s = TOY.state(); return { phase: s.phase, window: s.window, ready: s.ready, T: s.T, floor: s.floor, pickIdx: s.pickIdx, done: s.done, words: TOY.words() }; });
    maxWords = Math.max(maxWords, s.words.length); s.words.forEach(w => wordsSeen.add(w));
    if (s.done) break;
    const now = Date.now();
    if (s.phase === 'floor' && s.window && now - lastClick > 220) {
      const k = [2, 0, 1, 3].find(i => s.ready[i]);
      if (k !== undefined) { const tg = await p.evaluate(() => TOY.targets()); await p.mouse.click(tg.icons[k][0], tg.icons[k][1]); clicks++; lastClick = now; }
    }
    if (s.phase === 'boon' && s.pickIdx < 0) {
      if (lastBoonT < 0) lastBoonT = now;
      if (now - lastBoonT > 900) { const tg = await p.evaluate(() => TOY.targets()); const i = picks[boonSeen] || 0; if (tg.choices[i]) { await p.mouse.move(tg.choices[i][0], tg.choices[i][1]); await p.waitForTimeout(80); await p.mouse.click(tg.choices[i][0], tg.choices[i][1]); clicks++; boonSeen++; lastBoonT = -1; } }
    }
    if (Math.floor((now - t0) / 4000) !== Math.floor((now - t0 - 60) / 4000)) { const f = await p.evaluate(() => TOY.fps()); if (f.n > 100) { fpsSamples.push(f.avg); fpsMin = Math.min(fpsMin, f.avg); } }
    await p.waitForTimeout(35);
  }
  await p.waitForTimeout(1500);
  const st = await p.evaluate(() => TOY.state()), img = await p.evaluate(() => TOY.filmOut());
  save('run_' + c + '.png', img);
  const r = summarise(st); r.realClicks = clicks; r.pageClicksSeen = st.clicks; r.maxWordsInGame = maxWords; r.wordsSeen = [...wordsSeen]; r.fpsAvgMin = fpsMin; r.fpsAvgMean = +(fpsSamples.reduce((a, v) => a + v, 0) / Math.max(1, fpsSamples.length)).toFixed(1); r.errors = errs.concat(await p.evaluate(() => TOY.errors()));
  r.uiWords = await p.evaluate(() => TOY.uiWords());
  await p.close(); return { r, img };
}
function summarise(st) {
  const h = st.stats.hits, by = (f) => { const a = h.filter(f); return { n: a.length, avg: a.length ? Math.round(a.reduce((s, x) => s + x.dmg, 0) / a.length) : 0, digitPx: a.length ? +(a.reduce((s, x) => s + x.size, 0) / a.length * 5 * 5).toFixed(0) : 0 }; };
  return { floors: st.stats.floors, endT: +(st.T / 1000).toFixed(1), kills: st.stats.kills, escaped: st.stats.escaped, taps: st.stats.taps, perfect: st.stats.perfect, autoPicks: st.stats.autoPick, boons: st.boon,
    hitTappedPerfect: by(x => x.perfect), hitTappedPlain: by(x => x.tapped && !x.perfect), hitAuto: by(x => !x.tapped), dropped: st.dropped, kept: st.sack, inFlight: st.inFlight, byRarity: st.by };
}

async function hands(b, c, pace) {
  const errs = [], p = await open(b, '?c=' + c + '&pace=' + (pace || 'P1'), errs);
  await p.evaluate(() => { TOY.speed(4); TOY.hold = true; });
  const t0 = Date.now(); let st;
  while (Date.now() - t0 < 90000) { st = await p.evaluate(() => TOY.state()); if (st.done) break; await p.waitForTimeout(250); }
  const r = summarise(st); r.finished = st.done; r.errors = errs; await p.close(); return r;
}

async function boons(b, pk, c) {
  const errs = [], p = await open(b, '?c=' + c + '&pick=' + pk, errs);
  const cols = 6, cw = 320, ch = 180;
  await p.evaluate(({ cols, cw, ch, pk, c }) => { TOY.test.freeze(true); TOY.test.floor(1); TOY.test.advance(400); TOY.test.boon(); window.SH = document.createElement('canvas'); SH.width = cols * cw; SH.height = 2 * ch + 40; const x = SH.getContext('2d'); x.fillStyle = '#05070F'; x.fillRect(0, 0, SH.width, SH.height); x.fillStyle = '#FFF4D8'; x.font = "30px 'Jersey 25', monospace"; x.fillText('picker ' + pk + ' (shown in concept ' + c + '): appear, hover, real click, the change on the next floor', 10, 30); window.SN = 0; window.SNAP = (lab) => { const k = SN++; TOY.snapTo(SH.getContext('2d'), (k % cols) * cw, 40 + Math.floor(k / cols) * ch, cw, ch, lab); }; }, { cols, cw, ch, pk, c });
  let t = 0; const adv = async (ms, lab) => { t += ms; await p.evaluate(({ ms, lab }) => { TOY.test.advance(ms); SNAP(lab); }, { ms, lab: lab + ' ' + t + 'ms' }); };
  await adv(150, 'in'); await adv(300, 'in'); await adv(700, 'settled');
  let tg = await p.evaluate(() => TOY.targets()); await p.mouse.move(tg.choices[1][0], tg.choices[1][1]); await adv(60, 'hover');
  tg = await p.evaluate(() => TOY.targets()); await p.mouse.click(tg.choices[1][0], tg.choices[1][1]);
  const picked = await p.evaluate(() => TOY.state().pickIdx);
  await adv(120, 'click'); await adv(330, 'pick'); await adv(400, 'pick'); await adv(500, 'pick'); await adv(500, 'dive'); await adv(900, 'dive'); await adv(1600, 'next floor'); await adv(900, 'changed skill');
  const img = await p.evaluate(() => SH.toDataURL('image/png')); save('boons_' + pk + '.png', img);
  const words = await p.evaluate(() => TOY.words()); await p.close(); return { picked, words, errors: errs };
}

async function changed(b) {
  const errs = [], p = await open(b, '?c=1', errs);
  const cw = 480, ch = 270;
  await p.evaluate(({ cw, ch }) => { TOY.test.freeze(true); window.SH = document.createElement('canvas'); SH.width = 4 * cw; SH.height = 3 * ch + 80; const x = SH.getContext('2d'); x.fillStyle = '#05070F'; x.fillRect(0, 0, SH.width, SH.height); x.fillStyle = '#FFF4D8'; x.font = "30px 'Jersey 25', monospace"; x.fillText('each boon: BEFORE (left two)   |   AFTER (right two): same foes, same moments', 10, 30); x.fillText('BEFORE', 10, 70); x.fillText('AFTER', 2 * cw + 10, 70); x.fillStyle = '#FFD23C'; x.fillRect(2 * cw - 2, 40, 4, SH.height - 40); }, { cw, ch });
  const rows = [['split', 'fruit', [440, 640]], ['burn', 'weapon', [330, 900]], ['chain', 'light', [130, 175]]];
  for (let r = 0; r < 3; r++) {
    const [id, sk, times] = rows[r];
    for (let lv = 0; lv < 2; lv++) {
      let t = 0;
      await p.evaluate(({ id, sk, lv }) => { TOY.test.floor(2); TOY.test.advance(50); ['split', 'burn', 'chain'].forEach(k => TOY.test.setBoon(k, 0)); TOY.test.setBoon(id, lv); TOY.test.scene([150, 192]); TOY.test.advance(30); TOY.test.fire(sk, false); }, { id, sk, lv });
      for (let k = 0; k < 2; k++) { const ms = times[k] - t; t = times[k]; await p.evaluate(({ ms, k, lv, r, cw, ch, id, t }) => { TOY.test.advance(ms); TOY.snapTo(SH.getContext('2d'), (lv * 2 + k) * cw, 80 + r * ch, cw, ch, id.toUpperCase() + (lv ? ' after' : ' before') + ' +' + t + 'ms'); }, { ms, k, lv, r, cw, ch, id, t }); }
    }
  }
  const img = await p.evaluate(() => SH.toDataURL('image/png')); save('changed.png', img); await p.close(); return { errors: errs };
}

async function end(b) {
  const errs = [], p = await open(b, '?c=1', errs);
  const cols = 8, cw = 240, ch = 135, times = [200, 600, 1100, 1700, 2300, 2900, 3300, 3550, 3900, 4300, 4700, 5100, 5500, 6000, 6600, 7400];
  await p.evaluate(({ cols, cw, ch }) => { TOY.test.freeze(true); TOY.test.hold(true); TOY.test.floor(3); TOY.test.advance(100); TOY.test.end([31, 14, 8, 3, 1, 0]); window.SH = document.createElement('canvas'); SH.width = cols * cw; SH.height = 2 * ch + 40; const x = SH.getContext('2d'); x.fillStyle = '#05070F'; x.fillRect(0, 0, SH.width, SH.height); x.fillStyle = '#FFF4D8'; x.font = "26px 'Jersey 25', monospace"; x.fillText('the end: out of the whirlpool, the sack lands, bursts, every drop counted, rarest (legendary) last: colour climbs then holds, then the item', 10, 28); }, { cols, cw, ch });
  let t = 0;
  for (let k = 0; k < times.length; k++) { const ms = times[k] - t; t = times[k]; await p.evaluate(({ ms, k, cols, cw, ch, t }) => { TOY.test.advance(ms); TOY.snapTo(SH.getContext('2d'), (k % cols) * cw, 40 + Math.floor(k / cols) * ch, cw, ch, t + 'ms'); }, { ms, k, cols, cw, ch, t }); }
  const st = await p.evaluate(() => { const s = TOY.state(); return { kept: s.sack, dropped: s.dropped, by: s.by }; });
  const img = await p.evaluate(() => SH.toDataURL('image/png')); save('end.png', img); await p.close(); return { st, errors: errs };
}

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  const b = await chromium.launch();
  if (what === 'all' || what === 'run') {
    OUT.played = {}; const imgs = [];
    for (const c of [1, 2, 3]) { const { r, img } = await played(b, c); OUT.played[c] = r; imgs.push(img); console.log('PLAYED', NAMES[c - 1], JSON.stringify(r)); }
    const p = await b.newPage();
    const stack = await p.evaluate(async (imgs) => { const ls = await Promise.all(imgs.map(u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; }))); const c = document.createElement('canvas'); c.width = ls[0].width; c.height = ls.reduce((s, i) => s + i.height, 0); const x = c.getContext('2d'); let y = 0; ls.forEach(i => { x.drawImage(i, 0, y); y += i.height; }); return c.toDataURL('image/png'); }, imgs);
    save('run.png', stack); await p.close();
  }
  if (what === 'all' || what === 'hands') { OUT.hands = {}; for (const c of [1, 2, 3]) { OUT.hands[c] = await hands(b, c); console.log('HANDS-OFF', NAMES[c - 1], JSON.stringify(OUT.hands[c])); } OUT.handsP2 = {}; for (const c of [1, 2, 3]) { OUT.handsP2[c] = await hands(b, c, 'P2'); console.log('HANDS-OFF P2', c, JSON.stringify({ floors: OUT.handsP2[c].floors, endT: OUT.handsP2[c].endT, finished: OUT.handsP2[c].finished, dropped: OUT.handsP2[c].dropped, kept: OUT.handsP2[c].kept })); } }
  if (what === 'all' || what === 'boons') { OUT.boons = {}; for (const [pk, c] of [['A', 1], ['B', 3], ['C', 2]]) { OUT.boons[pk] = await boons(b, pk, c); console.log('BOONS', pk, JSON.stringify(OUT.boons[pk])); } }
  if (what === 'all' || what === 'changed') { OUT.changed = await changed(b); console.log('CHANGED', JSON.stringify(OUT.changed)); }
  if (what === 'all' || what === 'end') { OUT.end = await end(b); console.log('END', JSON.stringify(OUT.end)); }
  fs.writeFileSync(path.join(DIR, 'numbers.json'), JSON.stringify(OUT, null, 1));
  await b.close();
})();
