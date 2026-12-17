/* node lab/round2/variants.js (run from /home/user/Ny mappe): the four layout stills on one sheet */
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 2920 } });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/daily/lab/round2/variants.html'); await p.evaluate(() => document.fonts.load("32px 'Jersey 25'")); await p.reload(); await p.waitForFunction('window.DONE'); await p.waitForTimeout(300);
  await p.screenshot({ path: __dirname + '/variants.png', fullPage: true });
  for (const k of ['A', 'B', 'C', 'D']) await (await p.$('#' + k)).screenshot({ path: __dirname + '/variant_' + k + '.png' });
  await b.close(); })();
