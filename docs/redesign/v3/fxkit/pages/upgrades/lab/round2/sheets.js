// node lab/round2/sheets.js : the round-2 pictures. variants.png (four layouts, each at full size), states.png (the four states enlarged), after_build.png, ../../final.png, fresh.png, focus.png
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const path = require('path'); const fs = require('fs');
const URL = 'http://127.0.0.1:8765/fxkit/pages/upgrades/index.html', D = __dirname, T = 'PAGE_UPGRADES.test';
(async () => { const b = await chromium.launch(); const errs = [];
  async function load(q, scale) { const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: scale || 1 }); p.on('pageerror', e => errs.push(String(e.stack || e))); await p.goto(URL + (q || '')); await p.waitForFunction('window.UP_READY'); await p.waitForTimeout(700); return p; }
  const b64 = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
  async function sheet(out, w, h, html) { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent('<style>@font-face{font-family:J;src:url(http://127.0.0.1:8765/fxkit/pages/shared/jersey25.woff2)}body{margin:0;background:#1E1410;color:#FFF3D6;font-family:J,monospace}.c{position:absolute}.t{position:absolute;font-size:36px;background:#1E1410;padding:0 12px 4px;border:4px solid #FFD23F}img{display:block;image-rendering:pixelated}</style>' + html); await p.evaluate('document.fonts.ready'); await p.waitForTimeout(300); await p.screenshot({ path: path.join(D, out) }); await p.close(); }
  // ---- 1. four layouts
  const lays = [['right', 'A  LEDGER RIGHT (picked)'], ['left', 'B  LEDGER LEFT'], ['drawer', 'C  BOTTOM DRAWER'], ['tags', 'D  TAGS ON THE SHIP, NO LEDGER']];
  for (const [l] of lays) { const p = await load('?seen=1&layout=' + l); await p.screenshot({ path: path.join(D, 'v_' + l + '.png') }); await p.close(); }
  await sheet('variants.png', 2560, 1440, lays.map(([l, n], i) => `<div class="c" style="left:${(i % 2) * 1280}px;top:${(i >> 1) * 720}px"><img src="${b64(path.join(D, 'v_' + l + '.png'))}"><div class="t" style="left:8px;top:64px">${n}</div></div>`).join(''));
  // ---- 2. the page at rest on a first visit (final.png), a fresh player, a row tapped (camera on the part)
  { const p = await load(''); await p.screenshot({ path: path.join(D, '../../final.png') }); await p.close(); }
  { const p = await load('?fresh'); await p.screenshot({ path: path.join(D, 'fresh.png') }); await p.close(); }
  { const p = await load('?seen=1'); const c = await p.evaluate(() => { const e = document.querySelector('.up-row[data-id="nets"]').getBoundingClientRect(); return [e.left + 150, e.top + 20]; }); await p.mouse.click(c[0], c[1]); await p.waitForTimeout(450); await p.screenshot({ path: path.join(D, 'focus.png') }); await p.close(); }
  // ---- 3. the four states, enlarged x2, each with its ledger row
  { const p = await load('?seen=1', 2); await p.evaluate(`${T}.set({beli:60000,levels:{winch:2,tank:10,nets:15}});${T}.tab('war');${T}.select('nest');${T}.freeze(true)`); await p.evaluate(`${T}.step(300)`); await p.waitForTimeout(200);
    const parts = await p.evaluate(`${T}.parts()`); const want = [['winch', 'OWNED (finished): full colour, ink outline, teal pips'], ['ram', 'CAN BUY: green outline, green price'], ['gundeck', 'TOO DEAR: dim red outline, red price + what is missing'], ['deckguns', 'LOCKED: only a padlock + the reason in words']];
    let html = ''; let i = 0; for (const [id, cap] of want) { const u = parts.find(x => x.id === id); const cx = Math.max(120, Math.min(760, u.x)), cy = Math.max(160, u.y); await p.evaluate(`${T}.tab('${u.group === 'FIGHT' ? 'war' : u.group === 'MONEY' ? 'trade' : 'lore'}')`); await p.waitForTimeout(120);
      await p.screenshot({ path: path.join(D, 's_' + id + '.png'), clip: { x: cx - 110, y: cy - 100, width: 220, height: 180 } });
      const rr = await p.evaluate(id => { const e = document.querySelector('.up-row[data-id="' + id + '"]'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }, id); await p.waitForTimeout(120);
      await p.screenshot({ path: path.join(D, 'r_' + id + '.png'), clip: { x: rr[0], y: rr[1], width: rr[2], height: Math.min(rr[3], 90) } });
      html += `<div class="c" style="left:${20 + i * 465}px;top:20px;width:445px"><div style="font-size:26px;line-height:28px;height:90px">${cap}</div><img src="${b64(path.join(D, 's_' + id + '.png'))}" style="width:440px"><img src="${b64(path.join(D, 'r_' + id + '.png'))}" style="width:440px;margin-top:12px;image-rendering:auto"></div>`; i++; }
    await p.close(); await sheet('states.png', 1880, 600, html); }
  // ---- 4. after a build: the crane show (camera on the part), the BUILT stamp, then at rest with the owned mark and the count
  { const p = await load(''); const s0 = await p.evaluate(`${T}.state()`); const shots = []; await p.evaluate(`${T}.select('figure')`); const c = await p.evaluate(() => { const e = document.querySelector('.up-row[data-id="figure"] .up-go').getBoundingClientRect(); return [e.left + 60, e.top + 20]; }); await p.mouse.click(c[0], c[1]);
    for (const [ms, cap] of [[650, '1  the crane drops it, the camera goes to it'], [900, '2  BUILT! stamp, the camera is on the part'], [2600, '3  back at rest: it is solid, it has a pip, the count went up']]) { await p.waitForTimeout(ms); const f = path.join(D, 'ab_' + shots.length + '.png'); await p.screenshot({ path: f }); shots.push([f, cap]); }
    const s1 = await p.evaluate(`${T}.state()`); console.log('built', s0.built, '>', s1.built); await p.close();
    await sheet('after_build.png', 1280, 2160, shots.map(([f, cap], i) => `<div class="c" style="left:0;top:${i * 720}px"><img src="${b64(f)}"><div class="t" style="left:8px;top:64px">${cap}</div></div>`).join('')); }
  for (const f of fs.readdirSync(D)) if (/^(s_|r_|ab_)/.test(f)) fs.unlinkSync(path.join(D, f));
  await b.close(); console.log('errors', JSON.stringify(errs)); })();
