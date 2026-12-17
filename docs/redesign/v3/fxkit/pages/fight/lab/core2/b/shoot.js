/* Brief 061 variant B: the scripted 150 s run + the pictures. Run from "/home/user/Ny mappe":
     node docs/redesign/v3/fxkit/pages/fight/lab/core2/b/shoot.js          (run at both sizes + pictures)
     node docs/redesign/v3/fxkit/pages/fight/lab/core2/b/shoot.js pics     (pictures only)
   Needs the preview server on 127.0.0.1:8765 serving docs/redesign/v3. Writes run-desk.json, run-phone.json and the PNGs into this folder. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/b/index.html', OUT = __dirname;
function watch(p) { const e = { pageerror: [], console: [], failed: [] }; p.on('pageerror', x => e.pageerror.push(x.message)); p.on('console', m => { if (m.type() === 'error') e.console.push(m.text()); }); p.on('requestfailed', r => e.failed.push(r.url())); return e; }
async function clickRect(p, r) { await p.mouse.click(r[0] + r[2] / 2, r[1] + r[3] / 2); }
function metrics(log, T) {
  const k = log.filter(x => x.e === 'kill').map(x => x.t), c = log.filter(x => x.e === 'card').map(x => x.t);
  function gap(a) { let g = 0, last = 0; a.concat([T]).forEach(t => { g = Math.max(g, t - last); last = t; }); return Math.round(g * 10) / 10; }
  const bd = log.find(x => x.e === 'boss_dead');
  return { firstKill: k[0], firstCard: c[0], bossDead: bd ? bd.t : null, kills: k.length, killsPer10s: Math.round(k.length / (T / 10) * 10) / 10, longestNoKill: gap(k), longestNoCard: gap(c), special: log.filter(x => x.e === 'special').length,
    specials: log.filter(x => x.e === 'special').reduce((o, x) => (o[x.v] = (o[x.v] || 0) + 1, o), {}), hurts: log.filter(x => x.e === 'hurt').length, rewards: log.filter(x => x.e === 'reward').map(x => x.v), waves: log.filter(x => x.e === 'wave').length };
}
async function run(vp, name) {
  const b = await chromium.launch(), p = await b.newPage({ viewport: vp }), e = watch(p), t0 = Date.now();
  await p.goto(URL); await p.waitForFunction(() => window.CORE2 && CORE2.ready, null, { timeout: 60000 });
  const readyMs = Date.now() - t0, start = Date.now(), taps = []; let manual = false;
  const at = s => (Date.now() - start) / 1000; const plan = [[20, 'key3'], [35, 'sizebtn'], [50, 'key2'], [60, 'manual'], [72, 'fighttap'], [100, 'auto'], [110, 'fast'], [125, 'slow'], [130, 'fighttap']]; let pi = 0;
  while (at() < 150) {
    if (pi < plan.length && at() >= plan[pi][0]) { const a = plan[pi++][1]; const B = await p.evaluate(() => CORE2.buttons());
      if (a === 'key3') await p.keyboard.press('3'); if (a === 'key2') await p.keyboard.press('2'); if (a === 'sizebtn') { await clickRect(p, B.size); }
      if (a === 'manual') { await clickRect(p, B.auto); manual = true; } if (a === 'auto') { await clickRect(p, B.auto); manual = false; }
      if (a === 'fast' || a === 'slow') await clickRect(p, B.speed);
      if (a === 'fighttap') { await p.mouse.click(vp.width * 0.6, vp.height * 0.45); taps.push(await p.evaluate(() => CORE2.state().lastDown)); } }
    if (manual) { const st = await p.evaluate(() => ({ c: CORE2.state().cards, r: CORE2.cards() })); for (let i = 0; i < 4; i++) if (st.c[i].charge >= 1 && !st.c[i].queued) { await clickRect(p, st.r[i]); taps.push(await p.evaluate(() => CORE2.state().lastDown)); break; } }
    await p.waitForTimeout(400);
  }
  const res = await p.evaluate(() => ({ log: CORE2.log(), state: CORE2.state() }));
  const T = res.log.length ? Math.max(150, res.log[res.log.length - 1].t) : 150;
  const out = { name, viewport: vp, readyMs, metrics: metrics(res.log, res.state.t / 1000), state: res.state, taps, errors: e, log: res.log };
  fs.writeFileSync(path.join(OUT, 'run-' + name + '.json'), JSON.stringify(out, null, 1));
  console.log(name, JSON.stringify({ readyMs, errors: [e.pageerror.length, e.console.length, e.failed.length], m: out.metrics, cards: res.state.cards.map(c => c.word + ':' + c.fires), sizes: res.state.sizesUsed, kills: res.state.kills, wave: res.state.wave, appErr: res.state.errors.length, taps: taps.map(x => x && x[2]) }));
  await b.close();
}
async function montage(p, files, cols, outName, w) {
  const data = files.map(f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64'));
  await p.setContent('<body style="margin:0;background:#000"><canvas id=c></canvas></body>');
  const png = await p.evaluate(async ({ data, cols, w }) => { const ims = await Promise.all(data.map(s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; })));
    const h = Math.round(w * ims[0].height / ims[0].width), rows = Math.ceil(ims.length / cols), c = document.getElementById('c'); c.width = cols * w + (cols - 1) * 6; c.height = rows * h + (rows - 1) * 6; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
    ims.forEach((im, i) => g.drawImage(im, (i % cols) * (w + 6), Math.floor(i / cols) * (h + 6), w, h)); return c.toDataURL('image/png'); }, { data, cols, w });
  fs.writeFileSync(path.join(OUT, outName), Buffer.from(png.split(',')[1], 'base64'));
}
async function pics() {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), e = watch(p), tmp = path.join(OUT, '_tmp'); fs.mkdirSync(tmp, { recursive: true });
  await p.goto(URL + '?hold=1'); await p.waitForFunction(() => window.CORE2 && CORE2.ready, null, { timeout: 60000 }); await p.evaluate(() => CORE2.step(0));
  const f5 = []; for (let i = 0; i < 12; i++) { const f = path.join(tmp, 'f' + i + '.png'); await p.screenshot({ path: f }); f5.push(f); await p.evaluate(() => CORE2.step(417)); }
  // sizes: the same moment at the three sizes (a frame inside a card skill)
  const sz = []; await p.evaluate(() => CORE2.step(700)); const pct = [];
  for (let n = 1; n <= 3; n++) { await p.evaluate(n => { CORE2.size(n); CORE2.snap(); }, n); const f = path.join(tmp, 's' + n + '.png'); await p.screenshot({ path: f }); sz.push(f);
    pct.push(await p.evaluate(() => { const s = CORE2.state(), h = DJ.spr(DJ.hero, 'idle', 0, false), d = h.getContext('2d').getImageData(0, 0, 200, 150).data; let top = 999, bot = -1; for (let y = 0; y < 150; y++) for (let x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3] > 100) { top = Math.min(top, y); bot = Math.max(bot, y); } return { size: s.size, setPct: s.heroPct, idleRows: bot - top + 1, visiblePct: Math.round((bot - top + 1) * s.camS / s.screenH * 1000) / 10 }; })); }
  await p.evaluate(() => { CORE2.size(2); CORE2.snap(); });
  // boss: step until the boss's tell, then its strike
  let guard = 0; while ((await p.evaluate(() => CORE2.state().mode)) !== 'boss' && guard++ < 400) await p.evaluate(() => CORE2.step(250));
  await p.evaluate(() => CORE2.step(3900)); const bf = []; for (const d of [0, 700, 500, 2200]) { await p.evaluate(d => CORE2.step(d), d); const f = path.join(tmp, 'b' + bf.length + '.png'); await p.screenshot({ path: f }); bf.push(f); }
  await montage(p, f5, 4, 'first5.png', 640); await montage(p, sz, 3, 'sizes.png', 640); await montage(p, bf, 2, 'boss.png', 640);
  const q = await b.newPage({ viewport: { width: 844, height: 390 } }); const e2 = watch(q); await q.goto(URL + '?hold=1'); await q.waitForFunction(() => window.CORE2 && CORE2.ready, null, { timeout: 60000 });
  await q.evaluate(() => CORE2.step(4400)); await q.screenshot({ path: path.join(tmp, 'p0.png') }); await q.evaluate(() => CORE2.step(7000)); await q.screenshot({ path: path.join(tmp, 'p1.png') });
  let g2 = 0; while ((await q.evaluate(() => CORE2.state().mode)) !== 'boss' && g2++ < 400) await q.evaluate(() => CORE2.step(250)); await q.evaluate(() => CORE2.step(4900)); await q.screenshot({ path: path.join(tmp, 'p2.png') });
  await q.evaluate(() => { CORE2.auto(false); CORE2.step(14000); }); await q.screenshot({ path: path.join(tmp, 'p3.png') });
  await montage(p, ['p0', 'p1', 'p2', 'p3'].map(n => path.join(tmp, n + '.png')), 2, 'phone.png', 844);
  console.log('pics', JSON.stringify({ sizes: pct, errors: [e.pageerror, e.console, e.failed, e2.pageerror, e2.console, e2.failed].map(a => a.length) }));
  fs.rmSync(tmp, { recursive: true }); await b.close();
}
(async () => { if (process.argv[2] !== 'pics') { await run({ width: 1280, height: 720 }, 'desk'); await run({ width: 844, height: 390 }, 'phone'); } await pics(); })();
