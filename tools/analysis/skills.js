// usage: node tools/analysis/skills.js  -> map of all skills: tags, effects, conditions, coverage
const D = __dirname + '/../../docs/game-bible/data/';
const skills = require('./csv')(D + 'skills.csv'), pools = require('./csv')(D + 'pools.csv');
const count = (arr) => arr.reduce((m, k) => (m[k] = (m[k] || 0) + 1, m), {});
const fmt = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ');
console.log('by source:', fmt(count(skills.map(s => s.SourceType))));
console.log('by tag:', fmt(count(skills.map(s => s.Tag))));
const byTag = {};
for (const s of skills) (byTag[s.Tag] ||= []).push(+s.DamagePercent);
for (const [t, v] of Object.entries(byTag)) { v.sort((a, b) => a - b); console.log(`  ${t}: damage% min ${v[0]} median ${v[v.length >> 1]} max ${v[v.length - 1]}`); }
const effects = skills.flatMap(s => (s.Effects ? JSON.parse(s.Effects) : []).map(e => e.Type));
console.log('effect types used by skills:', fmt(count(effects)));
const conds = skills.flatMap(s => s.ConditionBonus ? JSON.parse(s.ConditionBonus).Any : []);
console.log('conditions skills reward:', fmt(count(conds)));
const utility = skills.filter(s => +s.DamagePercent <= 0 && !(s.Effects || '').includes('_MultiHit'));
console.log(`skills that deal no damage (auto-pick never chooses them): ${utility.length}`);
// which build items have how many skills
const per = count(skills.filter(s => s.SourceType !== 'Basic' && s.SourceType !== 'Haki').map(s => s.SourceType + ':' + s.SourceName));
const items = pools.filter(p => ['Fruits', 'Styles', 'Weapons'].includes(p.table));
const none = items.filter(p => !per[p.table.slice(0, -1) + ':' + p.Name] && !per[p.table.slice(0, -1) + ':' + p.Name.replace(/: Awakened$/, '')]);
console.log(`fruits/styles/weapons: ${items.length}; with no skills of their own: ${none.length}${none.length ? ' -> ' + none.map(p => p.Name).join(', ') : ''}`);
console.log('skills per item:', fmt(count(Object.values(per).map(String))).replace(/(\d+) (\d+)/g, '$2 items have $1'));
const dupNames = Object.entries(count(skills.map(s => s.Name))).filter(([, v]) => v > 1).map(([k]) => k);
console.log('duplicate skill names:', dupNames.join(', ') || 'none');
