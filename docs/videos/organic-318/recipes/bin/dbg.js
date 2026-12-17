const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 2006 } });
 p.on('pageerror', e => console.log('page', e.message)); p.on('console', m => console.log('con', m.text().slice(0,200))); p.on('requestfailed', r => console.log('req', r.url()));
 await p.goto('http://127.0.0.1:8782/fxkit/pages/trailer/reveal-vertical/reveal.html?noauto'); await p.waitForTimeout(6000);
 console.log(await p.evaluate(() => [typeof window.REVEAL, window.REVEAL && Object.keys(window.REVEAL).join(','), window.REVEAL && window.REVEAL.ready])); await b.close(); })();
