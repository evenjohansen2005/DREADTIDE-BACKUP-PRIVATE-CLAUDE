/* node .../deckart/sceneshot.js [w k t] -> strips/tmp/scene_<w>.png: the four scenes alone, stacked */
const { chromium } = require('playwright'); const path = require('path');
const [w, k, t] = [+(process.argv[2] || 256), +(process.argv[3] || 3), +(process.argv[4] || 9000)];
(async () => { const b = await chromium.launch(), errs = []; const p = await b.newPage({ viewport: { width: w * k, height: 144 * k * 4 } });
  p.on('pageerror', e => errs.push(String(e))); await p.goto(`http://127.0.0.1:8765/fxkit/pages/fight/lab/art/deckart/scene.html?w=${w}&k=${k}&t=${t}`);
  await p.waitForFunction(() => document.title === 'ok' || window.__err, null, { timeout: 30000 }).catch(() => {});
  await p.screenshot({ path: path.join(__dirname, 'strips', 'tmp', `scene_${w}.png`), fullPage: true }); console.log('errors', errs); await b.close(); })();
