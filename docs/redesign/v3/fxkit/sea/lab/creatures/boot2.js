const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/creatures/sheet.html?ids=crab'); await p.waitForFunction('document.title === "ready"');
  console.log(await p.evaluate(() => { var L = CREATURES.list.filter(s => !s.kind), ids = {}, dup = []; CREATURES.list.forEach(s => { if (ids[s.id]) dup.push(s.id); ids[s.id] = 1; });
    L.slice(-12).forEach(s => { PIX.frames(s, 'sil', s.px); PIX.frames(s, 'col', s.px); PIX.frames(s, 'col', 500, 1.5, 0, 8); PIX.special(PIX.frames(s, 'col', s.px).f[0], 'gold', 0); });
    return 'kinds ' + L.length + ' dup ' + JSON.stringify(dup) + '\n' + L.slice(-12).map(s => s.id + ' t' + s.tier + ' z' + (s.zone || 0) + ' kg ' + s.kg).join('\n'); }));
  console.log('errors:', JSON.stringify(errs)); await b.close(); })();
