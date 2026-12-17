// reveal-vertical copy of reveal4v2/tools/honesty.js (1080x1920; the kraken pairs run twice: fast and ?breathe)
// node honesty.js : a stays-outcome must be pixel-identical to the goes-up outcome until the step resolves.
// For each pair of plans that differ only in ONE step outcome, every frame (60 per second) is compared from 0 until after the resolve; prints the first frame that differs and the resolve time.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 2006 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/trailer/reveal-vertical/reveal.html?noauto'); await p.waitForFunction('window.REVEAL && window.REVEAL.ready');
  const pairs = [];
  // rarity steps: [type, the tier that is tried]
  [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 5], [5, 6]].forEach(([ty, tier]) => pairs.push({ name: 'type ' + ty + ': step to rarity ' + tier, a: { type: ty, rarity: tier, grade: 3 }, b: { type: ty, rarity: tier - 1, grade: 3 }, mark: ['resolve', tier] }));
  // grade steps
  [[0, 0, 1], [1, 2, 3], [5, 5, 5], [5, 6, 6]].forEach(([ty, r, g]) => pairs.push({ name: 'type ' + ty + ' rarity ' + r + ': temper step to grade ' + g, a: { type: ty, rarity: r, grade: g }, b: { type: ty, rarity: r, grade: g - 1 }, mark: ['gresolve', g] }));
  // variant: identical until the variant beat
  pairs.push({ name: 'variant GILDED vs none (LEGENDARY)', a: { type: 3, rarity: 4, grade: 3, variantKind: 'gilded' }, b: { type: 3, rarity: 4, grade: 3, variantKind: 'none' }, mark: ['weapon', null] });
  [[5, 5], [5, 6]].forEach(([ty, tier]) => pairs.push({ name: 'BREATHE type ' + ty + ': step to rarity ' + tier, breathe: true, a: { type: ty, rarity: tier, grade: 3 }, b: { type: ty, rarity: tier - 1, grade: 3 }, mark: ['resolve', tier] }));
  let bad = 0; const only = process.argv[2];   // node honesty.js "rarity 5" : only the pairs whose name contains that text
  for (const pr of pairs) { if (only && !pr.name.includes(only)) continue; const r = await p.evaluate(async (pr) => { const H = (o, until) => { REVEAL.play(Object.assign({ event: 'none', variantKind: 'none', seed: 7, breathe: !!pr.breathe }, o)); const m = REVEAL.marks(); const out = []; const g = document.getElementById('view').getContext('2d'); const end = until === null ? (pr.mark[1] === null ? m[pr.mark[0]] : m[pr.mark[0]][pr.mark[1]]) + 400 : until; for (let t = 0; t <= end; t += 1000 / 60) { REVEAL.seek(t); const d = g.getImageData(0, 0, 1080, 1920).data; let h = 2166136261; for (let i = 0; i < d.length; i += 4) { h ^= d[i] + (d[i + 1] << 8) + (d[i + 2] << 16); h = Math.imul(h, 16777619); } out.push(h >>> 0); } return { h: out, res: pr.mark[1] === null ? m[pr.mark[0]] : m[pr.mark[0]][pr.mark[1]], end }; };
      const A = H(pr.a, null), B = H(pr.b, A.end); let first = -1; for (let i = 0; i < A.h.length; i++) if (A.h[i] !== B.h[i]) { first = i; break; } return { resA: A.res, resB: B.res, first: first < 0 ? null : first * 1000 / 60, frames: A.h.length }; }, pr);
    const ok = r.first === null || r.first >= r.resA - 1; if (!ok) bad++; console.log((ok ? 'OK  ' : 'BAD ') + pr.name + ': resolves at ' + Math.round(r.resA) + ' ms (other plan ' + Math.round(r.resB) + '), first different frame at ' + (r.first === null ? 'none' : Math.round(r.first) + ' ms') + ', ' + r.frames + ' frames compared'); }
  console.log('pairs', pairs.length, 'bad', bad, 'errors', errs.length, errs.slice(0, 3)); await b.close(); })();
