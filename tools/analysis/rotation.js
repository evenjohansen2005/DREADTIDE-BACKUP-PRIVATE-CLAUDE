// usage: node tools/analysis/rotation.js [Fruit|Weapon|Style]
// Real power of each kit: average skill damage% per turn over 30 turns, picking the best skill off cooldown each
// turn (the game's auto-pick rule), loadout = Jab (110%, no cooldown) + the kit's 2 strongest damaging skills.
// Second number: with 1 point of crew cooldown reduction (cooldowns tick 2 per turn).
const D = __dirname + '/../../docs/game-bible/data/';
const skills = require('./csv')(D + 'skills.csv'), pools = require('./csv')(D + 'pools.csv');
const type = process.argv[2] || 'Fruit';
const RANK = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythical', 'Secret'];
function rotation(loadout, cdr, turns = 30) {
  const cd = loadout.map(() => 0);
  let total = 0;
  for (let t = 0; t < turns; t++) {
    let best = -1;
    loadout.forEach((s, i) => { if (cd[i] <= 0 && (best < 0 || s.pct > loadout[best].pct)) best = i; });
    total += loadout[best].pct;
    for (let i = 0; i < cd.length; i++) cd[i] = Math.max(0, cd[i] - (1 + cdr));
    cd[best] = loadout[best].cd;
  }
  return total / turns;
}
const jab = {name: 'Jab', pct: 110, cd: 0};
const rows = [];
for (const p of pools.filter(p => p.table === type + 's')) {
  const base = p.Name.replace(/: Awakened$/, '');
  const dmg = skills.filter(s => s.SourceType === type && (s.SourceName === p.Name || s.SourceName === base) && +s.DamagePercent > 0)
    .map(s => ({name: s.Name, pct: +s.DamagePercent, cd: +s.Cooldown})).sort((a, b) => b.pct - a.pct).slice(0, 2);
  const loadout = [jab, ...dmg];
  rows.push({name: p.Name, rarity: p.Rarity, skills: dmg.map(s => `${s.name} ${s.pct}% cd${s.cd}`).join(', '),
    perTurn: rotation(loadout, 0), perTurnCdr: rotation(loadout, 1)});
}
rows.sort((a, b) => RANK.indexOf(a.rarity) - RANK.indexOf(b.rarity) || b.perTurn - a.perTurn);
console.log(`${type}s: avg damage% per turn (Jab + 2 best skills) | with 1 cooldown reduction`);
for (const r of RANK) {
  const k = rows.filter(x => x.rarity === r);
  if (k.length) console.log(`  ${r.padEnd(9)} avg ${Math.round(k.reduce((a, b) => a + b.perTurn, 0) / k.length)}%  | ${Math.round(k.reduce((a, b) => a + b.perTurnCdr, 0) / k.length)}%`);
}
console.log('');
for (const r of rows) console.log(`  ${r.rarity.padEnd(9)} ${r.name.padEnd(26)} ${String(Math.round(r.perTurn)).padStart(4)}% | ${String(Math.round(r.perTurnCdr)).padStart(4)}%   ${r.skills}`);
