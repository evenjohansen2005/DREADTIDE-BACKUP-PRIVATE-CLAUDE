/* CORE2 A "LANE": the gate run + the pictures. From the repo root:
     node docs/redesign/v3/fxkit/pages/fight/lab/core2/a/run.js            (both runs of 150 s + pictures, ~6 min)
     node docs/redesign/v3/fxkit/pages/fight/lab/core2/a/run.js pics       (pictures only)
   Needs the preview server on 127.0.0.1:8765 serving docs/redesign/v3. Writes first5.png, sizes.png, boss.png, phone.png and run.json here. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/a/index.html', HERE = __dirname;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function open(b, w, h) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const bad = { pageerror: [], consoleError: [], requestFailed: [] };
  p.on('pageerror', e => bad.pageerror.push(e.message)); p.on('console', m => { if (m.type() === 'error') bad.consoleError.push(m.text()); }); p.on('requestfailed', r => bad.requestFailed.push(r.url()));
  await p.goto(URL); await p.waitForFunction(() => window.CORE2 && window.CORE2.ready, null, { timeout: 120000 });
  return { p, bad };
}
async function clickD(p, x, y) { const s = await p.evaluate(() => ({ w: innerWidth, h: innerHeight, d: CORE2.dims() })); await p.mouse.click(x / s.d.DW * s.w, y / s.d.DH * s.h); }
async function clickRect(p, name, i) { const r = await p.evaluate(([n, k]) => { const q = CORE2.rect(n); return k === undefined ? q : q[k]; }, [name, i]); await clickD(p, r.x + r.w / 2, r.y + r.h / 2); }

function metrics(log, endT) {
  const kills = log.filter(e => e.e === 'kill').map(e => e.t), cards = log.filter(e => e.e === 'card').map(e => e.t);
  const gap = (ts) => { let g = 0, last = 0; ts.concat([endT]).forEach(t => { g = Math.max(g, t - last); last = t; }); return +g.toFixed(2); };
  const per10 = []; for (let s = 0; s < endT; s += 10) per10.push(kills.filter(t => t >= s && t < s + 10).length);
  return { firstKillAfter0: kills.find(t => t > 0), firstCard: cards[0], firstBossDead: (log.find(e => e.e === 'boss_dead') || {}).t, firstReward: (log.find(e => e.e === 'reward') || {}).t,
    kills: kills.length, killsPer10s: per10, longestNoKill: gap(kills), longestNoCard: gap(cards), cards: cards.length, finishers: log.filter(e => e.v === 'finisher').length,
    secondWinds: log.filter(e => e.v === 'second_wind').length, hurts: log.filter(e => e.e === 'hurt').length, specials: log.filter(e => e.e === 'special').length,
    specialKinds: [...new Set(log.filter(e => e.e === 'special').map(e => String(e.v).split(':')[0]))], waves: log.filter(e => e.e === 'wave').length };
}

async function run(b, w, h, shots) {
  const { p, bad } = await open(b, w, h), t0 = Date.now(), el = () => (Date.now() - t0) / 1000, notes = [];
  const at = async (s) => { while (el() < s) await sleep(50); };
  const phone = [];
  await at(3); if (shots) phone.push(await p.screenshot());
  await at(8); notes.push(['tap charging card 3', await p.evaluate(() => CORE2.state().cards[3].fill)]); await clickRect(p, 'cards', 3);
  await at(12); { const f = await p.evaluate(() => { const s = CORE2.state(), C = s.cam; const q = s.foes.find(f => f.state !== 'enter'); return q ? { x: (q.x - C.left) * C.k, y: (126 - 28 - C.top) * C.k } : null; }); if (f) { await clickD(p, f.x, f.y); notes.push(['tap enemy', await p.evaluate(() => CORE2.state().lastTap)]); } }
  await at(20); if (shots) phone.push(await p.screenshot());
  await at(42); if (shots) phone.push(await p.screenshot());
  await at(50); await clickRect(p, 'size'); notes.push(['size button', await p.evaluate(() => CORE2.state().size)]);
  await at(62); await clickRect(p, 'auto'); notes.push(['auto button', await p.evaluate(() => CORE2.state().auto)]);
  let manualTaps = 0; while (el() < 85) { const s = await p.evaluate(() => CORE2.state()); const i = s.cards.findIndex(c => c.fill >= 1); if (i >= 0 && !s.clip) { await clickRect(p, 'cards', i); manualTaps++; await sleep(400); } await sleep(250); }
  notes.push(['manual card taps', manualTaps]);
  await clickRect(p, 'auto'); notes.push(['auto back', await p.evaluate(() => CORE2.state().auto)]);
  await at(95); if (shots) phone.push(await p.screenshot());
  await at(100); await p.keyboard.press('3'); notes.push(['key 3', await p.evaluate(() => CORE2.state().size)]);
  await at(120); await clickRect(p, 'speed'); notes.push(['2x', await p.evaluate(() => CORE2.state().speed)]);
  await at(135); await clickRect(p, 'speed'); notes.push(['1x', await p.evaluate(() => CORE2.state().speed)]);
  await at(150);
  const st = await p.evaluate(() => { const s = CORE2.state(); delete s.cam; return s; }), log = await p.evaluate(() => CORE2.log());
  await p.close();
  return { viewport: w + 'x' + h, realSeconds: +el().toFixed(1), gameSeconds: st.t, bad: { pageerror: bad.pageerror.length, consoleError: bad.consoleError.length, requestFailed: bad.requestFailed.length, list: bad }, state: st, metrics: metrics(log, st.t), notes, log, phone };
}

async function grid(b, bufs, cols, cw, ch, out) {
  const p = await b.newPage({ viewport: { width: 400, height: 300 } });
  const data = await p.evaluate(async ([imgs, cols, cw, ch]) => { const rows = Math.ceil(imgs.length / cols), c = document.createElement('canvas'); c.width = cols * cw + (cols + 1) * 6; c.height = rows * ch + (rows + 1) * 6; const g = c.getContext('2d'); g.fillStyle = '#06040C'; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < imgs.length; i++) { const im = new Image(); im.src = 'data:image/png;base64,' + imgs[i]; await im.decode(); g.drawImage(im, 6 + (i % cols) * (cw + 6), 6 + Math.floor(i / cols) * (ch + 6), cw, ch); }
    return c.toDataURL('image/png').split(',')[1]; }, [bufs.map(x => x.toString('base64')), cols, cw, ch]);
  fs.writeFileSync(path.join(HERE, out), Buffer.from(data, 'base64')); await p.close();
}

async function pics(b) {
  const { p, bad } = await open(b, 1280, 720);
  await p.evaluate(() => CORE2.pause(true));
  // first5: 12 frames over seconds 0-5
  const f5 = []; let cur = 0; for (let i = 0; i < 12; i++) { const t = Math.round(i * 5000 / 11); await p.evaluate(ms => CORE2.advance(ms), t - cur); cur = t; f5.push(await p.screenshot()); }
  await grid(b, f5, 4, 640, 360, 'first5.png');
  // sizes: the same moment at the three sizes
  await p.evaluate(ms => CORE2.advance(ms), 17000 - cur); cur = 17000; const sz = [];
  for (const n of [1, 2, 3]) { await p.evaluate(n => { CORE2.size(n); CORE2.advance(0); }, n); sz.push(await p.screenshot()); }
  await p.evaluate(() => { CORE2.size(1); }); await grid(b, sz, 3, 640, 360, 'sizes.png');
  // boss: entrance, telegraph, beam, break
  const bs = []; const step = async (cond, max) => { for (let i = 0; i < max; i++) { if (await p.evaluate(cond)) return true; await p.evaluate(() => CORE2.advance(50)); } return false; };
  await step(() => CORE2.state().boss && CORE2.state().boss.phase === 'enter', 2000); await p.evaluate(() => CORE2.advance(2000)); bs.push(await p.screenshot());
  await step(() => CORE2.state().boss && CORE2.state().boss.phase === 'tell', 2000); await p.evaluate(() => CORE2.advance(800)); bs.push(await p.screenshot()); await p.evaluate(() => CORE2.advance(400)); bs.push(await p.screenshot());
  await step(() => CORE2.state().boss && CORE2.state().boss.phase === 'die', 4000); await p.evaluate(() => CORE2.advance(2200)); bs.push(await p.screenshot());
  await step(() => CORE2.state().clip && CORE2.state().clip.key === 'm6/sky_tear', 400); await p.evaluate(() => CORE2.advance(3600)); bs.push(await p.screenshot());
  await step(() => CORE2.state().phase === 'newskill', 400); await p.evaluate(() => CORE2.advance(700)); bs.push(await p.screenshot());
  await grid(b, bs, 3, 640, 360, 'boss.png');
  const errs = await p.evaluate(() => CORE2.state().errors); await p.close(); return { bad: { pageerror: bad.pageerror.length, consoleError: bad.consoleError.length, requestFailed: bad.requestFailed.length }, errs };
}

(async () => {
  const b = await chromium.launch(); const out = {};
  out.pics = await pics(b);
  if (process.argv[2] !== 'pics') {
    const a = await run(b, 1280, 720, false), c = await run(b, 844, 390, true);   /* one at a time: two software-rendered pages at once halved the frame rate */
    await grid(b, c.phone, 2, 844, 390, 'phone.png'); delete c.phone; delete a.phone;
    out.desktop = a; out.phone = c;
    const brief = r => ({ viewport: r.viewport, real: r.realSeconds, game: r.gameSeconds, bad: [r.bad.pageerror, r.bad.consoleError, r.bad.requestFailed], appErrors: r.state.errors.length + r.state.peopleErrors.length + r.state.m2Errors.length, cardsBySlot: r.state.cardsBySlot, bosses: r.state.bossesDead, sizesUsed: r.state.sizesUsed, fps: r.state.fps, m: r.metrics, notes: r.notes });
    console.log(JSON.stringify([brief(a), brief(c)], null, 1));
  }
  console.log(JSON.stringify(out.pics));
  fs.writeFileSync(path.join(HERE, 'run.json'), JSON.stringify(out, null, 1)); await b.close();
})();
