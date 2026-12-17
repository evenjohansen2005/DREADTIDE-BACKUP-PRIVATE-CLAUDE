// LOOT SIMULATOR (Opus 5.5, 2026-12-15; entry 147 "building for understanding"). node tools/loot-sim.js [hours] [players]
// Plays many simulated players through hours of the fight loop and prints how often something EXCITING drops, per loop variant.
// All odds are PROPOSALS (placeholders), not decisions. Pace is from the live page (tools/danger-probe.js: ~9 kills/min, a boss every 5 waves of ~20 s).
// Seeded: the same inputs give the same table.
'use strict';
const HOURS = +(process.argv[2] || 8), PLAYERS = +(process.argv[3] || 2000);
const TIERS = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY'];
const NOTABLE = 3;   // EPIC and up = a moment worth a reveal
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function pick(table, r) { let x = r(), acc = 0; for (let i = 0; i < table.length; i++) { acc += table[i]; if (x < acc) return i; } return table.length - 1; }
const norm = t => { const s = t.reduce((a, b) => a + b, 0); return t.map(v => v / s); };

// PACE (per minute of play): from the live page
const PACE = { killsPerMin: 9, wavesPerMin: 3, bossEveryWaves: 5, elitePerWave: 0.15 };

// THE VARIANTS (each a list of SOURCES: how often it fires per minute and its rarity table; pity = guaranteed tier after N rolls of that source)
const V = {
  'A  CHEST ONLY (every boss drops one chest)': [
    { name: 'boss chest', perMin: PACE.wavesPerMin / PACE.bossEveryWaves, table: norm([0, 0, 50, 35, 12, 2.7, 0.3]) },
  ],
  'B  LAYERED (my pick: enemies drop what they hold + elites + boss chest + ghost ship + pity)': [
    { name: 'enemy drop', perMin: PACE.killsPerMin * 0.04, table: norm([70, 25, 5, 0, 0, 0, 0]) },
    { name: 'elite drop', perMin: PACE.wavesPerMin * PACE.elitePerWave, table: norm([0, 40, 45, 13, 2, 0, 0]) },
    { name: 'boss chest', perMin: PACE.wavesPerMin / PACE.bossEveryWaves, table: norm([0, 20, 45, 25, 8, 1.8, 0.2]), pity: { tier: 4, after: 40 } },
    { name: 'ghost ship', perMin: PACE.wavesPerMin * 0.005, table: norm([0, 0, 0, 0, 60, 35, 5]) },
  ],
  'D  LAYERED, TUNED (targets: EPIC+ every few min, LEGENDARY ~1/h, MYTHICAL ~1 per 8 h, CALAMITY ~1 per 200 h; ghost ship = the rare jackpot)': [
    { name: 'enemy drop', perMin: PACE.killsPerMin * 0.04, table: norm([70, 25, 5, 0, 0, 0, 0]) },
    { name: 'elite drop', perMin: PACE.wavesPerMin * PACE.elitePerWave, table: norm([0, 45, 45, 9.5, 0.5, 0, 0]) },
    { name: 'boss chest', perMin: PACE.wavesPerMin / PACE.bossEveryWaves, table: norm([0, 25, 45, 27, 2.6, 0.22, 0.0035]), pity: { tier: 4, after: 60 } },
    { name: 'ghost ship', perMin: PACE.wavesPerMin * 0.005, table: norm([0, 0, 0, 0, 80, 19, 0.5]) },
  ],
  'C  ROLL-HEAVY (reference-game style: few drops, gems buy rolls)': [
    { name: 'boss gear', perMin: PACE.wavesPerMin / PACE.bossEveryWaves * 0.5, table: norm([60, 0, 30, 9, 1, 0, 0]) },
    { name: 'gem roll', perMin: 1.2, table: norm([0, 0, 79.98, 15, 5, 0.02, 0.002]), pity: { tier: 5, after: 5000 } },
  ],
};

function sim(sources, seed) {
  const r = rng(seed), mins = HOURS * 60, out = { tiers: new Array(7).fill(0), firstAt: new Array(7).fill(null), notableTimes: [] };
  const pityCount = sources.map(() => 0);
  for (let m = 0; m < mins; m += 1 / 6) {   // 10-second steps
    sources.forEach((s, si) => {
      let n = s.perMin / 6, fires = Math.floor(n) + (r() < n % 1 ? 1 : 0);
      for (let k = 0; k < fires; k++) {
        let t = pick(s.table, r);
        if (s.pity) { if (t >= s.pity.tier) pityCount[si] = 0; else if (++pityCount[si] >= s.pity.after) { t = s.pity.tier; pityCount[si] = 0; } }
        out.tiers[t]++; if (out.firstAt[t] === null) out.firstAt[t] = m; if (t >= NOTABLE) out.notableTimes.push(m);
      }
    });
  }
  return out;
}
const med = a => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
const pct = (a, p) => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length * p))]; };
const fmt = v => v === null ? 'never' : v < 60 ? v.toFixed(1) + ' min' : (v / 60).toFixed(1) + ' h';

console.log(`LOOT SIMULATOR: ${PLAYERS} players x ${HOURS} h each, pace ${PACE.killsPerMin} kills/min, a boss every ${PACE.bossEveryWaves} waves (~${(PACE.bossEveryWaves / PACE.wavesPerMin).toFixed(1)} min). Odds are PROPOSALS.\n`);
for (const name in V) {
  const runs = []; for (let p = 0; p < PLAYERS; p++) runs.push(sim(V[name], 1000 + p * 7919));
  const perHour = TIERS.map((_, t) => runs.reduce((a, o) => a + o.tiers[t], 0) / PLAYERS / HOURS);
  const gaps = []; runs.forEach(o => { for (let i = 1; i < o.notableTimes.length; i++) gaps.push(o.notableTimes[i] - o.notableTimes[i - 1]); });
  console.log(name);
  console.log('  items per hour:   ' + TIERS.map((n, t) => n.slice(0, 4) + ' ' + perHour[t].toFixed(perHour[t] < 1 ? 2 : 1)).join('  '));
  console.log('  EPIC+ moments: one every ' + fmt(med(gaps)) + ' (median); the longest dry spell for the unluckiest 10%: ' + fmt(pct(gaps, 0.9)));
  [4, 5, 6].forEach(t => { const f = runs.map(o => o.firstAt[t]).filter(v => v !== null); console.log('  first ' + TIERS[t].padEnd(9) + ': median ' + fmt(med(f)) + ', ' + Math.round(100 * f.length / PLAYERS) + '% of players get one within ' + HOURS + ' h'); });
  console.log('');
}
