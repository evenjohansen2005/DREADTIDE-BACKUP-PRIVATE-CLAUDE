// SYMMETRIC SUSPENSE test: the same chest, two outcomes for one seal (it climbs / it does not). Every frame from the seal's wait to the
// resolve frame must be pixel-identical; the resolve frame must differ. node dump/symmetry.js
const { chromium } = require('playwright');
const CASES = [
  { name: 'GOLD S2: UNCOMMON vs hold', type: 1, a: [0, 1, 1, 1], b: [0, 0, 0, 0], seal: 1 },
  { name: "KRAKEN'S S5 (MYTHICAL try): climbs vs hold", type: 5, a: [2, 3, 4, 4, 5, 5], b: [2, 3, 4, 4, 4, 4], seal: 4 },
  { name: "KRAKEN'S S6 (CALAMITY try, the last seal): climbs vs hold", type: 5, a: [2, 3, 4, 4, 5, 6], b: [2, 3, 4, 4, 5, 5], seal: 5 }];
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 820 } });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d2/reveal.html?nostart=1'); await p.waitForFunction(() => window.REVEAL && window.REVEAL.ready, null, { timeout: 60000 });
  for (const c of CASES) {
    const r = await p.evaluate(c => {
      const grab = (seals, t) => { window.REVEAL.seek(t, { path: 0, type: c.type, seals: seals, forceTier: null, grade: 3, premium: 'off', omen: false }); const v = document.getElementById('view'); return v.getContext('2d').getImageData(0, 0, 1280, 720).data; };
      window.REVEAL.seek(0, { path: 0, type: c.type, seals: c.a, forceTier: null, grade: 3, premium: 'off', omen: false }); const SA = window.REVEAL.sheet();
      const w = SA.of('seal').filter(q => q.a === 'wait' && q.p.i === c.seal)[0], sn = SA.of('seal').filter(q => q.a === 'snap' && q.p.i === c.seal)[0];
      window.REVEAL.seek(0, { path: 0, type: c.type, seals: c.b, forceTier: null, grade: 3, premium: 'off', omen: false }); const SB = window.REVEAL.sheet();
      const wb = SB.of('seal').filter(q => q.a === 'wait' && q.p.i === c.seal)[0];
      const out = { waitA: w.t, waitB: wb.t, snap: sn.t, frames: 0, diffBefore: 0, diffAtResolve: 0 };
      if (w.t !== wb.t) { out.note = 'the seal starts at different times (an omen came before it in A)'; }
      const off = wb.t - w.t;
      for (let t = w.t; t < sn.t; t += 33) { const A = grab(c.a, t), B = grab(c.b, t + off); let n = 0; for (let i = 0; i < A.length; i += 4) if (A[i] !== B[i] || A[i + 1] !== B[i + 1] || A[i + 2] !== B[i + 2]) n++; out.frames++; out.diffBefore += n; }
      const A2 = grab(c.a, sn.t + 40), B2 = grab(c.b, sn.t + off + 40); let n2 = 0; for (let i = 0; i < A2.length; i += 4) if (A2[i] !== B2[i]) n2++; out.diffAtResolve = n2; return out; }, c);
    console.log(c.name, JSON.stringify(r));
  }
  await b.close(); })();
