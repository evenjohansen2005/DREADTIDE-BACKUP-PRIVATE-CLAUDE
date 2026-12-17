#!/usr/bin/env node
/* node summarize.js <session> [...]  : per session, each tap's prediction (the player's line) next to what the tap really hit
   and changed (from taps.jsonl), plus: taps until the first skill the player fired, taps until the first purchase the player made,
   and what the game did by itself meanwhile (auto skills, auto buys). Prints markdown. */
const fs = require('fs'), path = require('path');
const RUNS = process.env.BLINDPLAY_RUNS || path.join(__dirname, 'runs');
const ERR = [];   // round 3: every page error of every session, printed loudly at the end (exit 1)
for (const s of process.argv.slice(2)) {
  const d = path.join(RUNS, s);
  const taps = fs.readFileSync(path.join(d, 'taps.jsonl'), 'utf8').trim().split('\n').map(JSON.parse).filter(r => r.op === 'tap');
  // the player's words: all assistant text, in order; and the tap commands, in order
  const texts = [], cmds = [];
  for (const l of (fs.existsSync(path.join(d, 'transcript.jsonl')) ? fs.readFileSync(path.join(d, 'transcript.jsonl'), 'utf8') : '').split('\n')) {   // a hand-driven run has no transcript
    let j; try { j = JSON.parse(l); } catch (e) { continue; }
    if (j.type !== 'assistant') continue;
    for (const c of j.message.content || []) {
      if (c.type === 'text') texts.push(c.text);
      if (c.type === 'tool_use') { cmds.push(c.name + ' ' + JSON.stringify(c.input).slice(0, 120)); if (c.name === 'Bash' && /play\.js tap/.test(c.input.command)) texts.push('<<TAP ' + c.input.command + '>>'); }
    }
  }
  const all = texts.join('\n');
  const preds = []; const re = /Tap\s*(\d+)[^\n:]*:\s*([^\n]+)/gi; let m;
  while ((m = re.exec(all))) { const n = +m[1]; if (!preds[n]) preds[n] = m[2].trim(); }
  let firstSkill = null, firstBuy = null; const auto = [];
  console.log(`\n## ${s}\n\n| tap | x,y | prediction | target | hit | events | T after | mode | coins | kills |\n|---|---|---|---|---|---|---|---|---|---|`);
  for (const t of taps) {
    if (!firstSkill && /:fire$/.test(t.hit || '')) firstSkill = t.tap;
    if (!firstBuy && /^(buy|room:\w+):bought/.test(t.hit || '')) firstBuy = t.tap;
    (t.events || []).forEach(e => { if (/^skill:[^:]+$/.test(e) || /^buy:.*:auto$/.test(e) || /^barrel:auto$/.test(e)) auto.push(`tap ${t.tap}: ${e}`); });
    console.log(`| ${t.tap} | ${t.x},${t.y} | ${(preds[t.tap] || '').replace(/\|/g, '/').slice(0, 110)} | ${t.target === undefined ? '' : t.target} | ${t.hit} | ${(t.events || []).join(' ')} | ${t.after ? t.after.T : ''} | ${t.after ? (t.after.mode || '') + (t.after.maw ? ' MAW' + (t.after.maw.atk ? '!' : '') + ' hp' + t.after.maw.hp : '') + ' v' + t.after.voyage + (t.after.sea ? ' s' + t.after.sea : '') + (t.after.chest ? ' chest:' + t.after.chest : '') + (t.after.choice ? ' CHOICE' : '') + (t.after.stronger ? ' STRONGER' : '') : ''} | ${t.after ? t.after.coins : ''} | ${t.after ? t.after.kills : ''} |${t.pageErrors || t.pageErrorsBefore ? ' **PAGE ERROR**' : ''}`);

  }
  console.log(`\nfirst skill fired by the player: tap ${firstSkill}; first purchase by the player: tap ${firstBuy}; taps: ${taps.length}`);
  // page errors: pageerrors.jsonl is the full record (errors in shots or after the last tap too); each names its tap
  const ef = path.join(d, 'pageerrors.jsonl');
  if (fs.existsSync(ef)) for (const l of fs.readFileSync(ef, 'utf8').trim().split('\n').filter(Boolean)) { const e = JSON.parse(l), n = +((e.phase.match(/\d+/) || [])[0]), t = taps.find(r => r.tap === n);
    ERR.push(`${s} [${e.phase}]${t ? ` tap ${t.tap} at (${t.x},${t.y}) on ${t.target}, hit ${t.hit}` : ''}: ${e.msg}  @ ${(e.stack || '').split(' | ')[1] || ''}`); }
  else console.log(`(${s}: no pageerrors.jsonl, a pre-round-3 run)`);
  const evs = taps.flatMap(t => (t.events || []).map(e => `tap ${t.tap}: ${e}`)).filter(e => /(barrel|legendary|openDone|flagship|finale|maw|mawatk|mawhit|dodge|voyage|chest|choice|swap|stronger|deep|sea)/.test(e));
  const last = taps.length ? taps[taps.length - 1].after : null;
  console.log(`opening / monster / voyage events: ${evs.join('; ') || 'none'}`);
  console.log(`player dodge taps: ${taps.filter(t => /^dodge/.test(t.hit || '')).map(t => 'tap ' + t.tap + ' ' + t.hit).join(', ') || 'none'}; game time reached: ${last ? (last.T / 1000).toFixed(1) + ' s, ships ' + last.ships + ', voyage ' + last.voyage + ', sea ' + last.sea + ', kings ' + last.kings + ', mode ' + last.mode : '?'}`);
  console.log(`the game by itself: ${auto.join('; ') || 'nothing'}`);
  const rj = path.join(d, 'rejected.jsonl');   // round 5: calls refused by one-tap.js (chained or malformed commands; none of their taps ran)
  if (fs.existsSync(rj)) { const R = fs.readFileSync(rj, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse); console.log(`commands rejected by the one-tap rule: ${R.length}${R.length ? ' (' + R.map(r => JSON.stringify(r.command).slice(0, 90)).join(' / ') + ')' : ''}`); }
  const multi = cmds.filter(c => c.startsWith('Bash') && (c.match(/play\.js tap/g) || []).length > 1).length;
  if (multi) console.log(`Bash calls holding more than one tap: ${multi} (should all be in the rejected list)`);
  console.log(`tools used: ${[...new Set(cmds.map(c => c.split(' ')[0]))].join(', ')}; non-play commands: ${cmds.filter(c => c.startsWith('Bash') && !/play\.js (shot|tap)/.test(c)).join(' / ') || 'none'}`);
}
if (ERR.length) { console.log(`\n## !!!!!!!! PAGE ERRORS: ${ERR.length} !!!!!!!!\n`); for (const e of ERR) console.log('- ' + e); console.error(`PAGE ERRORS: ${ERR.length}`); process.exitCode = 1; }
else console.log('\npage errors: 0');
