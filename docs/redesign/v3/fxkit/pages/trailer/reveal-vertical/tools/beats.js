// node beats.js [breathe] : prints the beat log of KRAKEN'S -> CALAMITY and the calm read window after each new rarity / the 26M peak
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 2006 } });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/trailer/reveal-vertical/reveal.html?noauto'); await p.waitForFunction('window.REVEAL && window.REVEAL.ready');
  const m = await p.evaluate(br => { REVEAL.play({ event: 'none', variantKind: 'none', stage: 15, seed: 7, clean: true, type: 5, rarity: 6, grade: 5, breathe: br }); return { marks: REVEAL.marks(), dur: REVEAL.dur(), holds: REVEAL.holds() }; }, process.argv[2] === 'breathe');
  const B = m.marks.beats.slice().sort((a, b) => a[2] - b[2]), out = [], NAMES = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY'];
  /* calm = from the word settled (slam 190 ms) or its LUCK landed (whichever is later) to the next beat that pulls the eye (charge, punch-in, luck shrink, temper) */
  B.forEach(([k, v, t], i) => { if (k !== 'word') return; let land = t + 190; const lk = B.find(x => x[0] === 'luck' && x[2] >= t && x[2] <= t + 1300); if (lk) land = Math.max(land, lk[2]);
    const nx = B.find(x => ['charge', 'punch', 'shrink', 'temper'].includes(x[0]) && x[2] > land); out.push({ step: NAMES[v], word: t, landed: land, next: nx ? nx[0] + '@' + nx[2] : null, calm: nx ? nx[2] - land : null }); });
  const pk = B.filter(x => x[0] === 'luck').pop(), sh = B.find(x => x[0] === 'shrink' && x[2] > pk[2]); out.push({ step: 'PEAK CALAMITY + x' + Math.floor(pk[1]).toLocaleString('en'), landed: pk[2], next: 'shrink@' + sh[2], calm: sh[2] - pk[2] });
  const kl = B.filter(x => x[0] === 'kluck'); if (kl.length) out.push({ step: "KRAKEN'S LUCK ladder (6 values)", first: kl[0][2], each: kl[1][2] - kl[0][2] });
  console.log(JSON.stringify({ dur: m.dur, card: m.marks.card, calm: out }, null, 1)); await b.close(); })();
