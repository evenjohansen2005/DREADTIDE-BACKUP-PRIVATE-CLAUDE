// usage: node tools/analysis/bosses.js  -> every boss with its move pattern and phases
const rows = require('./csv')(__dirname + '/../../docs/game-bible/data/stages.csv');
for (const r of rows) {
  if (r.IsBoss !== 'true') continue;
  const pat = r.Pattern ? JSON.parse(r.Pattern) : [];
  const moves = pat.map(m => `${m.Name}(${m.Type || ''} x${m.DamageMult ?? 1}${m.Effect ? ' ' + m.Effect.Type + (m.Effect.Turns ? ' ' + m.Effect.Turns + 't' : '') : ''}${m.NoDodge ? ' NoDodge' : ''}${m.MultiHit ? ' ' + m.MultiHit + 'hits' : ''}${m.DefensePenetration ? ' pen' + m.DefensePenetration : ''}${m.WeakenedChance ? ' weak' + m.WeakenedChance : ''})`).join(', ');
  const ph = r.Phases ? JSON.parse(r.Phases).map(p => `@${p.HPThreshold}: ${[p.HPRestore ? 'heal ' + p.HPRestore : '', p.StatsBoost ? 'boost ' + JSON.stringify(p.StatsBoost) : '', p.Pattern ? 'new pattern(' + p.Pattern.map(m => m.Name).join('/') + ')' : '', p.GasField ? 'gas' : '', p.BirdCage ? 'cage' : '', p.ExecutionTimerMult ? 'hazard x' + p.ExecutionTimerMult : ''].filter(Boolean).join(' ')}`).join(' | ') : '';
  console.log(`\n${r.ArcIndex}. ${r.Name}  HP ${r.HP} DMG ${r.Damage} SPD ${r.Speed} DEF ${r.Defense || 0} AD ${r.AntiDodge || 0}\n   moves: ${moves || '(none: random 80-120% hits)'}${ph ? '\n   phases: ' + ph : ''}`);
}
