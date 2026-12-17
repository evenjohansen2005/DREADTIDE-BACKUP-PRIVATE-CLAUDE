/* d3 SYMMETRIC SUSPENSE test: the same chest, the same seal, once climbing and once holding; every frame of the strain must be
   pixel-identical until the resolve. node tools/sym.js */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 830 } });
  await pg.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d3/reveal.html?clean=1&path=1');
  await pg.waitForFunction(() => window.REVEAL && REVEAL.readyDone, null, { timeout: 60000 });
  const cases = [['GOLD', [1, 0, 0, 0], [0, 0, 0, 0], 0], ['GOLD', [0, 1, 0, 1], [0, 0, 0, 1], 1], ["KRAKEN'S", [2, 1, 1, 0, 1, 1], [2, 0, 1, 0, 1, 1], 1], ['DIAMOND', [1, 1, 1, 0], [1, 1, 0, 0], 2], ['REGULAR', [0, 0, 1], [0, 0, 0], 2]];
  for (const [type, A, Bs, k] of cases) {
    const r = await pg.evaluate(([type, A, Bs, k]) => {
      function frames(seals) { REVEAL.play({ type, seals, grade: 'C', seed: 5 }); const c = REVEAL.plan().get('c' + k), out = [];
        const cv = document.getElementById('view'), g = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); g.canvas.width = 320; g.canvas.height = 180;
        for (let t = c.t; t < c.t + c.d; t += 33) { REVEAL.seek(t); g.drawImage(cv, 0, 0, 320, 180); out.push(Array.from(g.getImageData(0, 0, 320, 180).data)); }
        REVEAL.seek(c.t + c.d + 70); g.drawImage(cv, 0, 0, 320, 180); out.push(Array.from(g.getImageData(0, 0, 320, 180).data)); return { f: out, t: c.t, d: c.d }; }
      const a = frames(A), b = frames(Bs); const diffs = a.f.map((fa, i) => { let n = 0; const fb = b.f[i] || []; for (let j = 0; j < fa.length; j += 4) if (fa[j] !== fb[j] || fa[j + 1] !== fb[j + 1] || fa[j + 2] !== fb[j + 2]) n++; return n; });
      return { tA: a.t, tB: b.t, d: a.d, strainDiffs: diffs.slice(0, -1), afterResolve: diffs[diffs.length - 1] };
    }, [type, A, Bs, k]);
    const same = r.strainDiffs.every(x => x === 0);
    console.log(type, 'seal', k + 1, A.join(''), 'vs', Bs.join(''), '| strain', r.d, 'ms,', r.strainDiffs.length, 'frames, differing pixels per frame:', JSON.stringify(r.strainDiffs), same ? 'IDENTICAL' : 'DIFFERENT', '| 70 ms after the resolve:', r.afterResolve, 'px differ');
  }
  await b.close();
})();
