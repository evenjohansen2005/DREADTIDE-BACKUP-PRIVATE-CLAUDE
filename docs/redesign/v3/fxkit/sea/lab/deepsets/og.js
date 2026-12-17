const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/deepsets/index.html?final=1'); await p.waitForFunction('window.READY');
  console.log(JSON.stringify(await p.evaluate(() => { const out = {}; const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const x = c.getContext('2d'); let bad = {}; const fr = x.fillRect.bind(x); let z;
    x.fillRect = (a, b, w, h) => { if (a % 4 || b % 4 || w % 4 || h % 4) { const k = z + ':' + [a % 4 ? 'x' : '', b % 4 ? 'y' : '', w % 4 ? 'w' + w : '', h % 4 ? 'h' + h : ''].join(''); bad[k] = (bad[k] || 0) + 1; } fr(a, b, w, h); };
    for (z = 4; z <= 9; z++) for (let cam = 1801; cam < 5700; cam += 7) DEEPSETS.piece(z, x, cam * 31, mkEnv(cam)); return bad; }))); await b.close(); })();
