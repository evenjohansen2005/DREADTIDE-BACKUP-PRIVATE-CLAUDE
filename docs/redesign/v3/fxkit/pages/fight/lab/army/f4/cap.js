// f4 capture: the REAL fight page (slice2, read-only) filmed in stepped game time, the world canvas and the HUD layer apart.
// usage (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/army/f4/cap.js
// A = the fight's last seconds (60 frames, 50 ms), K = the kill and the fall (80 frames), C = after EQUIP NOW: the lance in hand, SEA 2 wave 6 (100 frames).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const DIR = path.join(__dirname, 'cap'); fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  // a stand-in plug-in (the real contract, brief 090) that only keeps slice.js's setWeapon, so the lance can be put in his hand after EQUIP NOW
  await p.addInitScript(() => { window.PLUNDER = { init: function (a) { window.__F4 = a; }, boss: function () { return null; }, kill: function () {}, world: function () {}, post: function () {}, top: function () {} }; });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html?boss=1&wpn=none');
  await p.waitForFunction(() => window.SLICE && window.SLICE.ready, null, { timeout: 30000 });
  await p.addStyleTag({ content: 'html.f4hud, html.f4hud body, html.f4hud #stage { background: transparent !important; } html.f4hud #fight, html.f4hud #lab { visibility: hidden !important; }' });
  await p.evaluate(() => SLICE.addCoins(286, 640, 300));
  await p.waitForTimeout(2500);
  // speed the fight to the Warden's last segment
  await p.evaluate(() => SLICE.test.fast(5));
  const t0 = Date.now(); let bs = null;
  while (Date.now() - t0 < 60000) { bs = await p.evaluate(() => SLICE.test.boss()); if (bs && bs.seg >= 2 && bs.hp > 0) break; await p.waitForTimeout(150); }
  await p.evaluate(() => SLICE.test.fast(1));
  console.log('boss at hold', JSON.stringify(bs), JSON.stringify(await p.evaluate(() => SLICE.state().hero)));
  await p.evaluate(() => SLICE.pause(true));
  async function grab(tag, i) {
    const w = await p.evaluate(() => document.getElementById('fight').toDataURL('image/png'));
    fs.writeFileSync(path.join(DIR, tag + '-w' + String(i).padStart(3, '0') + '.png'), Buffer.from(w.split(',')[1], 'base64'));
    await p.evaluate(() => document.documentElement.classList.add('f4hud'));
    await p.screenshot({ path: path.join(DIR, tag + '-h' + String(i).padStart(3, '0') + '.png'), omitBackground: true });
    await p.evaluate(() => document.documentElement.classList.remove('f4hud'));
  }
  const ONLYC = process.env.ONLYC === '1'; const G = ONLYC ? async () => {} : grab;
  // the last moments: the Warden is fought to death for real (no forced kill); the A frames are the last 3 s before his death
  let n = 0, dead = false;
  for (; n < 600 && !dead; n++) { await G('A', n); await p.evaluate(() => SLICE.test.adv(50)); dead = await p.evaluate(() => { var b = SLICE.test.boss(); return !b || b.hp <= 0 || SLICE.test.phase() !== 'boss'; }); }
  const killed = dead; console.log('A frames', n);
  if (!ONLYC) { const keep = 60, first = n - keep; for (let i = 0; i < n; i++) { for (const L of ['w', 'h']) { const f = path.join(DIR, 'A-' + L + String(i).padStart(3, '0') + '.png'); if (i < first) fs.unlinkSync(f); else fs.renameSync(f, path.join(DIR, 'A-' + L + 'x' + String(i - first).padStart(3, '0') + '.png')); } }
    for (const f of fs.readdirSync(DIR)) if (/^A-[wh]x/.test(f)) fs.renameSync(path.join(DIR, f), path.join(DIR, f.replace(/^A-([wh])x/, 'A-$1'))); }
  console.log('kill', killed);
  for (let i = 0; i < 80; i++) { await G('K', i); await p.evaluate(() => SLICE.test.adv(50)); }
  console.log('after K', JSON.stringify(await p.evaluate(() => ({ ph: SLICE.test.phase(), c: SLICE.state().coins, w: SLICE.state().wave }))));
  // the reward settles (real coins land), then EQUIP NOW: the lance in his hand, and the next sea begins
  for (let i = 0; i < 12; i++) await p.evaluate(() => SLICE.test.adv(250));
  // THE NOONBLADE (army/w2 art, copied to f4/art) put through the real game's own weapon pipeline: wpn.js asks M4 for rasters of the held weapon;
  // for this one weapon the page is told (at runtime only; no slice2 file is changed) to rasterise the Noonblade sprite instead, rotated about its grip.
  console.log('equip', await p.evaluate(async () => {
    var img = new Image(); img.src = '/fxkit/pages/fight/lab/army/f4/art/noonblade.png'; await img.decode(); var GX = 14, GY = 47, D2R = Math.PI / 180, cache = {};
    function rot(ang, flip, col) { var k = Math.round(ang * 10) + (flip ? 'f' : '') + (col || ''); if (cache[k]) return cache[k];
      var Rr = 60, S = Rr * 2 + 1, c = document.createElement('canvas'); c.width = c.height = S; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      g.translate(Rr + 0.5, Rr + 0.5); g.rotate((flip ? -ang : ang) * D2R); if (flip) g.scale(-1, 1); g.drawImage(img, -GX, -GY);
      var id = g.getImageData(0, 0, S, S), d = id.data, mid = new Int16Array(S * S); for (var i = 0; i < S * S; i++) { if (d[i * 4 + 3] >= 128) { d[i * 4 + 3] = 255; mid[i] = 0; if (col) { d[i * 4] = parseInt(col.substr(1, 2), 16); d[i * 4 + 1] = parseInt(col.substr(3, 2), 16); d[i * 4 + 2] = parseInt(col.substr(5, 2), 16); } } else { d[i * 4 + 3] = 0; mid[i] = -1; } }
      g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(id, 0, 0); return (cache[k] = { c: c, ox: Rr, oy: Rr, S: S, mid: mid, prims: [] }); }
    var r0 = M4.raster, s0 = M4.silW, mine = function (d) { return d && String(d.id).indexOf('lighthouse') === 0; };
    M4.raster = function (d, ang, a, b, flip) { return mine(d) ? rot(ang, flip) : r0.apply(M4, arguments); };
    M4.silW = function (d, ang, a, b, flip, col) { return mine(d) ? rot(ang, flip, col || '#FFFFFF') : s0.apply(M4, arguments); };
    var w = window.WPNMAKE && WPNMAKE('lighthouse'); if (!w) return 'no make'; w.name = 'THE NOONBLADE'; w.word = 'NOONBLADE';
    await new Promise(function (res) { w.warm(res); });
    return !!(window.__F4 && window.__F4.setWeapon(w)) + ' ' + JSON.stringify(w.picBox || null) + ' ' + (w.warmErr || '');
  }));
  await p.evaluate(() => SLICE.pause(false)); await p.waitForTimeout(600); await p.evaluate(() => SLICE.pause(true));
  let jumped = false; for (let j = 0; j < 200 && !jumped; j++) { jumped = await p.evaluate(() => SLICE.test.jump(6)); if (!jumped) await p.evaluate(() => SLICE.test.adv(100)); } console.log('jump', jumped);
  if (process.env.ONLYAK === '1') { await b.close(); return; }
  for (let i = 0; i < 100; i++) { await grab('C', i); await p.evaluate(() => SLICE.test.adv(50)); }
  console.log('end', JSON.stringify(await p.evaluate(() => ({ ph: SLICE.test.phase(), c: SLICE.state().coins, w: SLICE.state().wave, sea: SLICE.state().sea, err: SLICE.test.errors() }))));
  console.log('errors', errs); await b.close();
})();
