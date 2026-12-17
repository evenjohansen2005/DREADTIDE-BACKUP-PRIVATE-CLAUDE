/* pixelgrid on the page's own art, crops taken from the DOM (tile pictures, stars, loadout pictures, the still screen, hearts, locks).
   Run: cd pages/skills && NODE_PATH=$(npm root -g) node lab/grid.js   (writes shots/grid-<tab>.png and runs tools/pixelgrid.py, grid 3) */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const out = [];
  for (const [tab, sel] of [['WEAPON', 'snuff'], ['CREW', 'c-kuroshio'], ['FRUIT', 'gulls']]) {
    await p.goto('http://127.0.0.1:8765/fxkit/pages/skills/index.html?fresh=1&mute=1&sel=' + sel); await p.waitForFunction(() => window.SK_READY); await p.waitForTimeout(900);
    const png = path.join(__dirname, '../shots/grid-' + tab.toLowerCase() + '.png'); await p.screenshot({ path: png });
    const R = await p.evaluate(() => { const o = []; const add = (n, q) => document.querySelectorAll(q).forEach((e, i) => { if (i > 2) return; const r = e.getBoundingClientRect(); if (r.width) o.push([n + i, Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]); });
      add('tile-pic', '.sk-tile:not(.sel) .pic'); add('stars', '.sk-tile:not(.sel) .stars'); add('card-pic', '.sk-card .pic canvas'); add('lock', '.sk-more-t .q canvas'); const s = document.querySelector('.still'); if (s && s.style.display !== 'none') { const r = s.getBoundingClientRect(); o.push(['still', r.left + 30, r.top + 30, r.left + 300, r.bottom - 30].map(v => typeof v === 'number' ? Math.round(v) : v)); } return o; });
    for (const r of R) { let t; try { t = execFileSync('python3', [path.join(__dirname, '../../../../../../../tools/pixelgrid.py'), png, ...r.slice(1).map(String), '3']).toString(); } catch (e) { t = e.stdout.toString(); } t = t.trim().split('\n').pop(); out.push(tab + ' ' + r[0] + ': ' + t.replace(/^.*grid 3px: /, '')); } }
  console.log(out.join('\n')); await b.close(); })();
