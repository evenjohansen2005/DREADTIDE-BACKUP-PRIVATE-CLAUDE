/* P8 BOSS: check + pictures. Run from "/home/user/Ny mappe":
   node docs/redesign/v3/fxkit/pages/fight/lab/parts/p8-boss/shoot.js [--check] [--sheet] [--phone] [--frames id] [--live]
   --check: plays every item live for 6 s (and simulates 30 s each) with pageerror / console-error / failed-request listeners; prints counts and damage numbers.
   --sheet: one still per item at its BEST ms -> sheet.png (numbered, name under it). --phone: the same at 844 x 390 -> sheet_phone.png.
   --frames id: 8 stills of one item (strips/<id>.png). */
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p8-boss/index.html';
const args = process.argv.slice(2);
(async () => {
  const br = await chromium.launch(); const errs = { page: [], console: [], req: [] };
  async function open(w, h, q) { const pg = await br.newPage({ viewport: { width: w, height: h } });
    pg.on('pageerror', e => errs.page.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.console.push(m.text()); }); pg.on('requestfailed', r => errs.req.push(r.url()));
    pg.on('response', r => { if (r.status() >= 400) errs.req.push(r.status() + ' ' + r.url()); });
    await pg.goto(URL + (q || '?item=entrance')); await pg.waitForFunction(() => window.P8 && window.P8.ready, null, { timeout: 120000 }); return pg; }
  async function cell(pg, id, ms) { await pg.evaluate(([i, m]) => window.P8.seek(i, m), [id, ms]); const el = await pg.$('#stage'); return el.screenshot(); }
  if (args.includes('--check')) { const pg = await open(1280, 720); const ids = await pg.evaluate(() => window.P8.items.map(i => i.id)); const rows = [];
    for (const id of ids) { await pg.evaluate(i => window.P8.play(i), id); await pg.waitForTimeout(6000); const live = await pg.evaluate(() => window.P8.state());
      const sim = await pg.evaluate(i => { window.P8.seek(i, 60000); const L = window.P8.log(); const dead = L.filter(e => e.e === 'boss_dead'); const first = dead[0]; const hurtTo = first ? L.filter(e => e.e === 'hurt' && e.t <= first.t) : [];
        return { ttk: first ? first.v : null, taken1: hurtTo.reduce((a, e) => a + e.v, 0), sw: L.filter(e => e.v === 'second_wind').length, kills: dead.length, cards: L.filter(e => e.e === 'card').length, specials: [...new Set(L.filter(e => e.e === 'special').map(e => e.v))].join(',') }; }, id);
      rows.push([id, live.t, live.boss.hp, sim.ttk, sim.taken1, 1000 - sim.taken1, sim.sw, sim.kills, sim.cards, sim.specials].join(' | ')); }
    console.log('id | live s | live boss hp | sim: seconds to kill boss 1 | taken in fight 1 | hp left if no heal | second winds 60s | kills 60s | cards 60s | specials'); rows.forEach(r => console.log(r));
    console.log('fps', await pg.evaluate(() => new Promise(res => { let n = 0, t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else res(Math.round(n / 2)); })(); })));
    const pe = await pg.evaluate(() => window.P8.errors()); console.log('pageerror', errs.page.length, 'console-error', errs.console.length, 'failed-request', errs.req.length, 'P8.errors', pe.length); [...errs.page, ...errs.console, ...errs.req, ...pe].slice(0, 10).forEach(e => console.log('  ', e)); await pg.close(); }
  const fi = args.indexOf('--frames'); if (fi >= 0) { const id = args[fi + 1], pg = await open(1280, 720); const t0 = +(args[fi + 2] || 0), stepMs = +(args[fi + 3] || 250);
    const { createCanvas } = (() => { try { return require('canvas'); } catch (e) { return {}; } })();
    for (let i = 0; i < 8; i++) { const b = await cell(pg, id, t0 + i * stepMs); fs.writeFileSync(path.join(DIR, 'strips', id + '_' + (t0 + i * stepMs) + '.png'), b); } await pg.close(); }
  for (const [flag, w, h, out] of [['--sheet', 1280, 720, 'sheet.png'], ['--phone', 844, 390, 'sheet_phone.png']]) { if (!args.includes(flag)) continue;
    const pg = await open(w, h); const items = await pg.evaluate(() => window.P8.items.map(i => ({ id: i.id, name: i.name })));
    const shots = []; for (const it of items) { const ms = await pg.evaluate(i => window.P8.best(i), it.id); console.log(it.id, ms); shots.push((await cell(pg, it.id, ms)).toString('base64')); }
    const box = await pg.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(); return [r.width, r.height]; });
    const cols = flag === '--sheet' ? 4 : 4, cw = flag === '--sheet' ? 480 : Math.round(box[0]), chh = Math.round(cw * 9 / 16);
    const html = '<html><body style="margin:0;background:#05070F;font-family:monospace"><div style="display:grid;grid-template-columns:repeat(' + cols + ',' + cw + 'px);gap:8px;padding:8px">' + items.map((it, i) => '<div><img style="width:' + cw + 'px;height:' + chh + 'px;image-rendering:pixelated;display:block" src="data:image/png;base64,' + shots[i] + '"><div style="color:#FFD23C;font-size:20px;padding:2px 0 4px">' + (i + 1) + '. ' + it.name + '</div></div>').join('') + '</div></body></html>';
    const sp = await br.newPage({ viewport: { width: cols * (cw + 8) + 8, height: 400 } }); await sp.setContent(html); await sp.screenshot({ path: path.join(DIR, out), fullPage: true }); await sp.close(); await pg.close(); console.log('wrote', out, items.length, 'cells at', w + 'x' + h); }
  await br.close();
})();
