#!/usr/bin/env node
/* Round 5: PreToolUse hook for the blind players (wired in by run-player.sh via --settings).
   A Bash call must be EXACTLY one command:  node play.js shot <S>   or   node play.js tap <S> <x> <y>
   Anything else (chained taps with ; && || | &, newlines, a second play.js, extra words) is rejected with exit 2,
   so no tap in that call runs and the player is told to send one tap per command. Each rejection is logged
   to rejected.jsonl in the run folder (the player's cwd). */
const fs = require('fs');
let raw = ''; process.stdin.on('data', d => raw += d); process.stdin.on('end', () => {
  let j = {}; try { j = JSON.parse(raw); } catch (e) {}
  if (j.tool_name !== 'Bash') process.exit(0);
  const c = String((j.tool_input || {}).command || '').trim(), S = process.env.BLINDPLAY_SESSION || '[\\w-]+';
  const ok = new RegExp(`^node play\\.js (shot ${S}|tap ${S} \\d+(\\.\\d+)? \\d+(\\.\\d+)?)$`).test(c);
  if (ok) process.exit(0);
  try { fs.appendFileSync('rejected.jsonl', JSON.stringify({ wall: new Date().toISOString(), command: c }) + '\n'); } catch (e) {}
  process.stderr.write('Rejected: one command per call. Send exactly ONE `node play.js tap <session> <x> <y>` (or one shot) per call, nothing chained. None of the taps in this call ran.');
  process.exit(2);
});
