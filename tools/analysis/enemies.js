// usage: node tools/analysis/enemies.js  -> per arc: what enemies do beyond plain hits (the arc's "lessons")
const rows = require('./csv')(__dirname + '/../../docs/game-bible/data/stages.csv');
const MECH = ['LogiaResistance', 'ExecutionTimer', 'PlayerMissChance', 'RegenPct', 'RegenFlat', 'ShadowStealPenalty', 'NoWinRounds', 'EnergySteriods', 'GasField', 'BirdCage', 'ScalingAntiDodge', 'DyingBlaze'];
const byArc = {};
for (const r of rows) (byArc[r.ArcIndex] ||= []).push(r);
for (const [arc, stages] of Object.entries(byArc)) {
  const feats = {};
  const add = (k, who) => (feats[k] ||= new Set()).add(who);
  for (const r of stages) {
    const who = r.Name + (r.IsBoss === 'true' ? '*' : '');
    for (const m of (r.Pattern ? JSON.parse(r.Pattern) : [])) {
      if (m.Effect) add(m.Effect.Type, who);
      if (m.NoDodge) add('NoDodge', who);
      if (m.MultiHit > 1) add('MultiHit', who);
      if (m.DefensePenetration) add('DefPen', who);
      if (m.WeakenedChance) add('WeakenChance', who);
    }
    for (const k of MECH) if (r[k] && r[k] !== '0') add(k, who);
    if (r.Phases) add('Phases', who);
    if (+r.Defense > 0) add('Defense', who);
    if (+r.AntiDodge >= 40) add('HighAntiDodge', who);
  }
  const noPattern = stages.filter(r => !r.Pattern).length;
  console.log(`\nArc ${arc} ${stages[0].Arc}: ${stages.length} stages (${noPattern} with no move pattern)`);
  for (const [k, who] of Object.entries(feats)) console.log(`  ${k}: ${[...who].join(', ')}`);
  if (!Object.keys(feats).length) console.log('  (plain hits only)');
}
