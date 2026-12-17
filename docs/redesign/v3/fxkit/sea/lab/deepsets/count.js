const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/deepsets/index.html?final=1'); await p.waitForFunction('window.READY');
  const r = await p.evaluate(() => { const out = {}; const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const x = c.getContext('2d'); let n = 0, bad = 0; const fr = x.fillRect.bind(x), di = x.drawImage.bind(x); x.fillRect = (a, b, w, h) => { n++; if (a % 4 || b % 4 || w % 4 || h % 4) bad++; fr(a, b, w, h); }; x.drawImage = function () { n++; di.apply(null, arguments); };
    for (let z = 4; z <= 9; z++) { const env = mkEnv(DEEPSETS.anchors[z] - 360); let mx = 0, t0 = performance.now(), N = 600; for (let i = 0; i < N; i++) { n = 0; x.globalAlpha = 1; DEEPSETS.piece(z, x, i * 173, env); mx = Math.max(mx, n); } out[z] = { maxRects: mx, msPerFrame: +((performance.now() - t0) / N).toFixed(3) }; }
    // whole draw over a full dive, checks culling and errors
    let mxAll = 0, t0 = performance.now(), k = 0; for (let cam = 1800; cam < 5700; cam += 7) { n = 0; DEEPSETS.draw(x, cam * 31, mkEnv(cam)); mxAll = Math.max(mxAll, n); k++; } out.dive = { maxRects: mxAll, msPerFrame: +((performance.now() - t0) / k).toFixed(3) };
    n = 0; DEEPSETS.draw(x, 1000, mkEnv(0)); out.atSurface = n; out.offGrid = bad; out.alphaAfter = x.globalAlpha; return out; });
  console.log(JSON.stringify(r), errs); await b.close(); })();
