const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/creatures/sheet.html?ids=crab');  await p.waitForFunction('document.title === "ready"');
  console.log(await p.evaluate(() => ['crab','manowar','nautilus','brasshat','dumbo','bonejaw'].map(id => { var s = CREATURES.by[id], a = PIX.frames(s, 'sil', s.px), t = PIX.frames(s, 'col', 600, 1.5, 0, 8); return id + ' z' + s.zone + ' t' + s.tier + ' sil' + a.f.length + ' ' + a.w + 'x' + a.h + ' trophy' + t.f.length; }).join('\n') + '\nkinds: ' + CREATURES.list.filter(s => !s.kind).length));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/index.html'); await p.waitForTimeout(4000); console.log('index SEA_READY:', await p.evaluate(() => !!window.SEA_READY));
  console.log('errors:', JSON.stringify(errs)); await b.close(); })();
