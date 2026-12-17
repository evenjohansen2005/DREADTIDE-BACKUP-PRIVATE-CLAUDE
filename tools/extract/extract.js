// Extracts game data tables from the Luau source into CSVs under docs/game-bible/data/.
// Run: node tools/extract/extract.js   (from anywhere)
// Every table is also counted a second, independent way (regex over the raw source text) and both counts are printed.
const fs = require('fs');
const path = require('path');
const { tokenize, parseValue, extractAssign, read } = require('./luatable');

const ROOT = path.resolve(__dirname, '..', '..');
const DATA = path.join(ROOT, 'src', 'ReplicatedStorage', 'Data');
const OUT = path.join(ROOT, 'docs', 'game-bible', 'data');
fs.mkdirSync(OUT, { recursive: true });

const report = [];
const problems = [];

// ---------- CSV ----------
const cell = (v) => {
  if (v === undefined || v === null) return '';
  const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
function writeCsv(name, rows, preferred = []) {
  const cols = [...preferred];
  for (const r of rows) for (const k of Object.keys(r)) if (!cols.includes(k)) cols.push(k);
  const text = [cols.map(cell).join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\r\n') + '\r\n';
  fs.writeFileSync(path.join(OUT, name), text, 'utf8');
  return cols;
}

// ---------- independent count: regex over raw text lines in a span ----------
// Span = from the line containing `startRe` to the first following line matching `endRe`. Lines whose
// trimmed text starts with `--` are excluded (and counted separately so commented-out entries are visible).
function textCount(src, startRe, endRe, entryRe) {
  const lines = src.split('\n');
  const s = lines.findIndex((l) => startRe.test(l));
  if (s < 0) throw new Error('span start not found: ' + startRe);
  let e = s + 1;
  while (e < lines.length && !endRe.test(lines[e])) e++;
  let live = 0, commented = 0;
  for (const l of lines.slice(s, e + 1)) {
    const m = (l.match(new RegExp(entryRe.source, 'g')) || []).length;
    if (/^\s*--/.test(l)) commented += m; else live += m;
  }
  return { live, commented };
}
function verify(label, parsedCount, tc) {
  const ok = parsedCount === tc.live;
  report.push(`${label}: parsed=${parsedCount} textcount=${tc.live}${tc.commented ? ` (+${tc.commented} in commented-out lines)` : ''} ${ok ? 'OK' : 'MISMATCH'}`);
  if (!ok) problems.push(`${label}: count mismatch parsed=${parsedCount} text=${tc.live}`);
}
function dupes(label, names) {
  const seen = {}, d = [];
  names.forEach((n) => { seen[n] = (seen[n] || 0) + 1; });
  for (const [n, c] of Object.entries(seen)) if (c > 1) d.push(`${n} x${c}`);
  if (d.length) report.push(`  duplicate Names in ${label}: ${d.join('; ')}`);
}
const ENTRY_NAME = /(?<!=\s*)\{\s*Name\s*=/; // `{Name=` that is a list element, not a field value like Passive={Name=..}

// ================= POOLS =================
{
  const src = read(path.join(DATA, 'Pools.lua'));
  const toks = tokenize(src);
  const rates = extractAssign(toks, 'Pools', 'RarityRates').value;
  const rr = Object.entries(rates).map(([Rarity, Rate]) => ({ Rarity, Rate }));
  writeCsv('pools_rarity_rates.csv', rr);
  verify('pools_rarity_rates.csv', rr.length, textCount(src, /^Pools\.RarityRates\s*=/, /^}/, /^\s*\w+\s*=\s*[\d.]+/));
  report.push(`  rows=${rr.length}, sum of rates=${rr.reduce((a, r) => a + r.Rate, 0).toFixed(4)}`);

  const luck = extractAssign(toks, 'Pools', 'LuckLevels').value;
  writeCsv('pools_luck_levels.csv', luck.map((l, i) => ({ Level: i + 1, ...l })));
  verify('pools_luck_levels.csv', luck.length, textCount(src, /^Pools\.LuckLevels\s*=/, /^}/, /\{\s*Threshold\s*=/));

  const rows = [], bonusKeys = [];
  const tables = ['Bloodlines', 'Styles', 'Fruits', 'Weapons', 'Equipment'];
  for (const t of tables) {
    const list = extractAssign(toks, 'Pools', t).value;
    if (!Array.isArray(list)) problems.push(`Pools.${t} is not a pure list`);
    for (const e of list) {
      const { Bonuses, Passive, ...rest } = e;
      const row = { table: t, SourceLine: e.__line, ...rest };
      for (const [k, v] of Object.entries(Bonuses || {})) { if (!bonusKeys.includes(k)) bonusKeys.push(k); row['Bonus.' + k] = v; }
      if (Passive) {
        const { Name, Type, Desc, ...prest } = Passive;
        Object.assign(row, { PassiveName: Name, PassiveType: Type, PassiveDesc: Desc });
        if (Object.keys(prest).length) row.PassiveOther = prest;
      }
      if (Bonuses !== undefined && (typeof Bonuses !== 'object' || Array.isArray(Bonuses))) problems.push(`Pools.${t} ${e.Name}: Bonuses not a keyed table`);
      if (!e.Name) problems.push(`Pools.${t} line ${e.__line}: entry without Name`);
      rows.push(row);
    }
    verify(`pools.csv [${t}]`, list.length, textCount(src, new RegExp(`^Pools\\.${t}\\s*=`), /^}/, ENTRY_NAME));
    dupes(`Pools.${t}`, list.map((e) => e.Name));
  }
  const std = ['DMGMult', 'HPMult', 'CritBonus', 'DodgeBonus', 'AntiDodgeBonus', 'SpeedBonus', 'DefenseBonus', 'HPFlat'];
  const bcols = [...std, ...bonusKeys.filter((k) => !std.includes(k))].map((k) => 'Bonus.' + k);
  writeCsv('pools.csv', rows, ['table', 'Name', 'Rarity', 'Slot', 'Source', 'Earliest', 'EffectText', 'BonusText', ...bcols, 'PassiveName', 'PassiveType', 'PassiveDesc']);
  report.push(`pools.csv rows=${rows.length}; Bonuses keys found: ${bonusKeys.join(', ')}`);
}

// ================= SKILLS =================
{
  const src = read(path.join(DATA, 'Skills.lua'));
  const toks = tokenize(src);
  const inline = extractAssign(toks, 'Skills', 'List').value;
  // Loop-appended block: `for _, _s in ipairs({ ... }) do table.insert(Skills.List, _s) end`
  const fi = toks.findIndex((t, i) => t.v === 'ipairs' && toks[i - 5] && toks[i - 5].v === 'for');
  if (fi < 0) throw new Error('Skills loop not found');
  const loop = parseValue(toks, fi + 2);
  const tail = toks.slice(loop.end, loop.end + 11).map((t) => t.v).join(' ');
  if (tail !== ') do table . insert ( Skills . List , _s') problems.push('Skills loop tail unexpected: ' + tail);
  const extraFors = toks.filter((t) => t.v === 'for').length;
  if (extraFors !== 1) problems.push(`Skills.lua has ${extraFors} for-loops; only one handled`);
  const rows = [
    ...inline.map((s) => ({ Origin: 'inline Skills.List', SourceLine: s.__line, ...s })),
    ...loop.value.map((s) => ({ Origin: 'loop-appended (ipairs + table.insert)', SourceLine: s.__line, ...s })),
  ];
  writeCsv('skills.csv', rows, ['Name', 'SourceType', 'SourceName', 'Tag', 'DamagePercent', 'Cooldown', 'EffectText', 'Effects', 'ConditionBonus', 'Desc', 'Origin', 'SourceLine']);
  verify('skills.csv [inline]', inline.length, textCount(src, /^Skills\.List\s*=/, /^}/, ENTRY_NAME));
  verify('skills.csv [loop]', loop.value.length, textCount(src, /^for _, _s in ipairs/, /^\s*}\)\s*do/, ENTRY_NAME));
  report.push(`skills.csv rows=${rows.length} (inline ${inline.length} + loop ${loop.value.length})`);
  dupes('Skills.List (inline+loop)', rows.map((r) => r.Name));
}

// ================= CREW =================
{
  const src = read(path.join(DATA, 'Crew.lua'));
  const members = extractAssign(tokenize(src), 'Crew', 'Members').value;
  const rows = [];
  let missions = 0;
  for (const m of members) {
    const { Missions, ...rest } = m;
    if (!Missions || !Missions.length) { rows.push({ ...rest }); continue; }
    for (const ms of Missions) { rows.push({ ...rest, ...ms }); missions++; }
  }
  writeCsv('crew.csv', rows, ['Name', 'Title', 'EffectText', 'Source', 'UnlockBoss', 'Bonuses', 'Tier', 'Cost', 'Label', 'Duration', 'BeliMin', 'BeliMax', 'EquipChance', 'RerollReward', 'RerollChance', 'XPBoost', 'XPBoostDuration']);
  verify('crew.csv [members]', members.length, textCount(src, /^Crew\.Members\s*=/, /^}/, /\bName\s*=/));
  verify('crew.csv [mission rows]', missions, textCount(src, /^Crew\.Members\s*=/, /^}/, /\{\s*Tier\s*=/));
  report.push(`crew.csv rows=${rows.length}`);
  dupes('Crew.Members', members.map((m) => m.Name));
}

// ================= LIVE CONTENT =================
{
  const src = read(path.join(DATA, 'LiveContent.lua'));
  const toks = tokenize(src);
  const ach = extractAssign(toks, 'LiveContent', 'Achievements').value;
  writeCsv('achievements.csv', ach);
  verify('achievements.csv', ach.length, textCount(src, /^LiveContent\.Achievements\s*=/, /^}/, /\{\s*Id\s*=/));
  dupes('Achievements', ach.map((a) => a.Name));
  dupes('Achievements (Id)', ach.map((a) => a.Id));

  const ev = extractAssign(toks, 'LiveContent', 'Events').value;
  const evRows = Object.entries(ev).map(([Key, e]) => ({ Key, ...e }));
  writeCsv('events.csv', evRows);
  verify('events.csv', evRows.length, textCount(src, /^LiveContent\.Events\s*=/, /^}/, /^\t[A-Za-z_]\w*\s*=\s*\{/));

  const bp = extractAssign(toks, 'LiveContent', 'BattlePass').value;
  const { Tiers, ...meta } = bp;
  const tierRows = Tiers.map((t) => {
    if (!Array.isArray(t) || t.length !== 3) problems.push('BattlePass tier with unexpected shape: ' + JSON.stringify(t));
    const [Tier, Free, Premium] = t;
    return { ...meta, Tier, FreeReward: Free, PremiumReward: Premium };
  });
  writeCsv('battlepass.csv', tierRows, [...Object.keys(meta), 'Tier', 'FreeReward', 'PremiumReward']);
  verify('battlepass.csv [tiers]', tierRows.length, textCount(src, /^LiveContent\.BattlePass\s*=/, /^}/, /\{\s*\d+\s*,/));
}

// ================= STORY ARCS =================
{
  const src = read(path.join(DATA, 'StoryArcs.lua'));
  const arcs = extractAssign(tokenize(src), 'StoryArcs', 'Arcs').value;
  const arcRows = [], rows = [];
  arcs.forEach((a, ai) => {
    const { Stages, ...arcFields } = a;
    arcRows.push({ ArcIndex: ai + 1, ...arcFields, StageCount: (Stages || []).length });
    for (const s of Stages || []) rows.push({ ArcIndex: ai + 1, Arc: a.Arc, SourceLine: s.__line, ...s });
  });
  writeCsv('arcs.csv', arcRows);
  writeCsv('stages.csv', rows, ['ArcIndex', 'Arc', 'Id', 'Name', 'HP', 'Damage', 'Speed', 'AntiDodge', 'IsBoss', 'RecommendedDamage', 'RecommendedHP', 'FirstClear', 'Repeat', 'Drops', 'DropTable', 'CrewUnlock', 'Pattern', 'Phases']);
  verify('arcs.csv', arcs.length, textCount(src, /^StoryArcs\.Arcs\s*=/, /^}/, /\bArc\s*=\s*"/));
  verify('stages.csv', rows.length, textCount(src, /^StoryArcs\.Arcs\s*=/, /^}/, /\{\s*Id\s*=/));
  dupes('Stages (all arcs)', rows.map((r) => r.Name));
  // stage Ids should run 1..n inside each arc
  arcs.forEach((a, ai) => (a.Stages || []).forEach((s, si) => { if (s.Id !== si + 1) report.push(`  note: arc ${ai + 1} stage #${si + 1} has Id=${s.Id}`); }));
}

console.log(report.join('\n'));
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'No problems.');
process.exitCode = problems.length ? 1 : 0;
