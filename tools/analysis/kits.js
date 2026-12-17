// usage: node tools/analysis/kits.js  -> every fruit/style/weapon kit: skills, self-combos, power by rarity
const D = __dirname + '/../../docs/game-bible/data/';
const skills = require('./csv')(D + 'skills.csv'), pools = require('./csv')(D + 'pools.csv');
const RANK = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythical', 'Secret'];
// condition -> the status that satisfies it (only enemy statuses a kit can apply)
const COND_STATUS = {targetExposed: 'Exposed', targetBroken: 'Break', targetWeakened: 'Weakened', targetSlowed: 'Slow',
  targetBleeding: 'Bleed', targetBurned: 'Burn', targetPoisoned: 'Poison', targetStunned: 'Stun',
  selfTempo: 'Tempo', selfFocused: 'Focused', selfBarriered: 'Barrier', selfDodgeUp: 'DodgeUp', selfGuarded: 'Guarded'};
const kits = [];
for (const p of pools.filter(p => ['Fruits', 'Styles', 'Weapons'].includes(p.table))) {
  const type = p.table.slice(0, -1), base = p.Name.replace(/: Awakened$/, '');
  const ks = skills.filter(s => s.SourceType === type && (s.SourceName === p.Name || s.SourceName === base));
  const applies = new Set(ks.flatMap(s => (s.Effects ? JSON.parse(s.Effects) : []).map(e => e.Type)));
  const rewards = ks.flatMap(s => s.ConditionBonus ? JSON.parse(s.ConditionBonus).Any : []);
  const selfCombo = rewards.some(c => applies.has(COND_STATUS[c]));
  const needsOther = rewards.filter(c => COND_STATUS[c] && !applies.has(COND_STATUS[c]));
  const dmg = ks.map(s => +s.DamagePercent).filter(d => d > 0);
  kits.push({type, name: p.Name, rarity: p.Rarity, n: ks.length, tags: ks.map(s => s.Tag),
    hasBasic: ks.some(s => +s.Cooldown === 0 && +s.DamagePercent > 0), utility: ks.filter(s => +s.DamagePercent <= 0).length,
    best: Math.max(0, ...dmg), selfCombo, needsOther: [...new Set(needsOther)], applies: [...applies]});
}
console.log('Average best skill damage% by rarity (all kits):');
for (const r of RANK) {
  const k = kits.filter(x => x.rarity === r);
  if (k.length) console.log(`  ${r.padEnd(9)} kits ${String(k.length).padStart(2)}  best-skill avg ${Math.round(k.reduce((a, b) => a + b.best, 0) / k.length)}%  skills/kit ${(k.reduce((a, b) => a + b.n, 0) / k.length).toFixed(1)}  self-combo ${k.filter(x => x.selfCombo).length}/${k.length}`);
}
console.log(`\nKits with no zero-cooldown attack (nothing to press between big skills): ${kits.filter(k => !k.hasBasic).length}/${kits.length}`);
console.log(`Kits that combo with themselves: ${kits.filter(k => k.selfCombo).length}/${kits.length}`);
const dep = kits.filter(k => k.needsOther.length);
console.log(`Kits with a bonus they can't trigger themselves (need another kit): ${dep.length}`);
for (const k of dep.slice(0, 12)) console.log(`  ${k.type} ${k.name} (${k.rarity}) needs ${k.needsOther.join(', ')}`);
console.log('\nRarity inversions (a lower rarity kit with a stronger best skill than the average of the rarity above):');
for (let i = 0; i < RANK.length - 1; i++) {
  const up = kits.filter(x => x.rarity === RANK[i + 1]);
  if (!up.length) continue;
  const avgUp = up.reduce((a, b) => a + b.best, 0) / up.length;
  const inv = kits.filter(x => x.rarity === RANK[i] && x.best > avgUp);
  if (inv.length) console.log(`  ${RANK[i]} beating ${RANK[i + 1]} avg (${Math.round(avgUp)}%): ${inv.map(x => `${x.name} ${x.best}%`).join(', ')}`);
}
console.log('\nPer kit (type | name | rarity | skills | tags | applies | self-combo):');
for (const k of kits) console.log(`  ${k.type} | ${k.name} | ${k.rarity} | ${k.n} | ${k.tags.join('/')} | ${k.applies.join(',') || '-'} | ${k.selfCombo ? 'yes' : 'no'}`);
