// node honesty.js : for every variant and rarity LEGENDARY + CALAMITY, plays grade g and grade g+1 (g = 0..5) and hashes every 1280x720 frame at 60 fps
// from 0 to 0.3 s after step g's resolve. OK when the first different frame is at or after that resolve (the build-up never tells the outcome).
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/temper-opus/temper.html?film&noauto'); await p.waitForFunction('window.TEMPER && window.TEMPER.ready');
  let bad = 0, n = 0;
  for (let v = 1; v <= 5; v++) for (const r of [4, 6]) for (let g = 0; g < 6; g++) {
    const res = await p.evaluate(([v, r, g]) => { const c = document.getElementById('view'), x = c.getContext('2d'); function hashes(gr, t1) { TEMPER.play({ v, rarity: r, grade: gr }); const out = []; for (let t = 0; t <= t1; t += 1000 / 60) { TEMPER.seek(t); const d = x.getImageData(0, 0, 1280, 720).data; let h = 2166136261; for (let i = 0; i < d.length; i += 7) h = Math.imul(h ^ d[i], 16777619); out.push(h >>> 0); } return out; }
      TEMPER.play({ v, rarity: r, grade: g }); const tr = TEMPER.marks().resolve[g]; const A = hashes(g, tr + 300), B = hashes(g + 1, tr + 300); TEMPER.play({ v, rarity: r, grade: g + 1 }); const tr2 = TEMPER.marks().resolve[g];
      let first = -1; for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) { first = i * 1000 / 60; break; } return { tr, tr2, first }; }, [v, r, g]);
    n++; const ok = res.tr === res.tr2 && res.first >= res.tr - 0.01; if (!ok) bad++;
    console.log(`v${v} r${r} ${'FEDCBA'[g]} vs ${'EDCBAS'[g]}: resolve ${res.tr} ms, first different frame ${res.first < 0 ? 'none' : res.first.toFixed(1) + ' ms'} ${ok ? 'OK' : 'BAD'}`); }
  console.log(`${n} pairs, ${bad} bad, ${errs.length} errors`, errs.slice(0, 3)); await b.close(); })();
