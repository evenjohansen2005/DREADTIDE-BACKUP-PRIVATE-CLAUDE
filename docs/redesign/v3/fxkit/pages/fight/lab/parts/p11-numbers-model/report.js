/* P11: runs every scenario 200 times in node and prints one row each (the table in NOTES.md). node report.js [ids...] */
const NM = require('./sim.js'), SC = require('./scen.js');
const f = (x, d = 1) => x == null ? '-' : (+x).toFixed(d), p = x => x == null ? '-' : Math.round(x * 100) + '%';
const want = process.argv.slice(2);
console.log('| # | scenario | TTK fodder/reg/elite/boss s | wave end | boss end | lowest | deaths/100 (wave) | finish /min, used | dull gap s | kill spread s | top procs /min | verdict |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|');
SC.list.forEach((s, i) => { if (want.length && !want.includes(s.id)) return;
  const A = NM.monte(s.cfg, 200, 11), dw = Object.entries(A.deathWaves).map(([w, n]) => 'w' + w + ':' + Math.round(n / 2)).join(' ');
  const pr = Object.entries(A.procs).filter(([k]) => k !== 'ARMOUR' && k !== 'SHIELD HIT').sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, v]) => k + ' ' + f(v)).join(', ');
  console.log(`| ${i + 1} | ${s.name} | ${['fodder', 'regular', 'elite', 'boss'].map(k => f(A.ttk[k])).join(' / ')} | ${p(A.waveEnd)} | ${p(A.bossEnd)} | ${p(A.minHp)} | ${A.deaths}${dw ? ' (' + dw + ')' : ''} | ${f(A.finishPerMin)}, ${p(A.finishUsed)} | ${f(A.maxGap)} | ${f(A.spread)} | ${pr || '-'} | ${A.verdict.word}: ${A.verdict.why.join('; ')} |`);
});
