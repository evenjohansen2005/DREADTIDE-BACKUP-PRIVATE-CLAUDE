#!/usr/bin/env bash
# One blind player on one page: a fresh headless sonnet agent that sees only PLAYER.md and the two commands.
# usage (from the repo root): bash docs/redesign/v3/fxkit/tools/blindplay/run-player.sh <session> <url-or-path> [model]
#   e.g. bash docs/redesign/v3/fxkit/tools/blindplay/run-player.sh p1 fxkit/pages/fight/lab/v4/index.html
# Optional: TEMPER="one line of temperament" adds that line to the player prompt (round 2).
# Optional (round 6): EXTRA_Q="more end questions" is appended after PLAYER.md's six questions.
# Optional (round 3): TAPS=40 (taps asked of the player, default 25) and BLINDPLAY_TAP_MS=3000 (game time run per tap, default 2000);
#   both are written into the player's copy of PLAYER.md. The run ends with a loud PAGE ERRORS block and exit 3 if the page threw anything.
# Leaves runs/<session>/: shots/NNN.png, taps.jsonl (what each tap hit and changed), transcript.jsonl (the player's words), answers.md.
set -euo pipefail
S="$1"; URL="$2"; MODEL="${3:-sonnet}"
HERE="$(cd "$(dirname "$0")" && pwd)"; RUN="$HERE/runs/$S"
node "$HERE/play.js" open "$S" "$URL"
printf "require('../../play.js');\n" > "$RUN/play.js"          # so the player's command is exactly: node play.js ...
TAPS="${TAPS:-25}"; SECS="$(awk "BEGIN{print ${BLINDPLAY_TAP_MS:-2000}/1000}")"
PROMPT="$(sed -e "s/\*\*25 taps\*\*/**$TAPS taps**/" -e "s/It waits 2 seconds/It waits $SECS seconds/" "$HERE/PLAYER.md")

${EXTRA_Q:+
Also answer these at the end:
$EXTRA_Q
}
${TEMPER:+
Who you are: $TEMPER
}
Your session name is: $S"
cd "$RUN"
# round 5: exactly one tap per command. A PreToolUse hook (one-tap.js) rejects any Bash call that is not one bare
# "node play.js shot S" or "node play.js tap S x y"; chained taps (round 4 ran 47 for "40") never run. Rejections: rejected.jsonl.
: > "$RUN/rejected.jsonl"
SETTINGS="{\"hooks\":{\"PreToolUse\":[{\"matcher\":\"Bash\",\"hooks\":[{\"type\":\"command\",\"command\":\"BLINDPLAY_SESSION=$S node '$HERE/one-tap.js'\"}]}]}}"
claude -p "$PROMPT" --model "$MODEL" --output-format stream-json --verbose --settings "$SETTINGS" \
  --allowedTools "Bash(node play.js shot $S)" "Bash(node play.js tap $S:*)" "Read" \
  --disallowedTools "Read(./taps.jsonl)" "Read(./session.json)" "Read(./server.err)" "Read(./play.js)" "Read(./transcript.jsonl)" \
    Glob Grep Write Edit NotebookEdit WebFetch WebSearch Task Agent \
  > "$RUN/transcript.jsonl" 2> "$RUN/claude.err" || true
node -e '
const fs=require("fs");let last="";
for(const l of fs.readFileSync(process.argv[1],"utf8").split("\n")){try{const j=JSON.parse(l);if(j.type==="result")last=j.result||"";}catch(e){}}
fs.writeFileSync(process.argv[2],last);' "$RUN/transcript.jsonl" "$RUN/answers.md"
node "$HERE/play.js" close "$S" >/dev/null
echo "done: $RUN"
if [ -s "$RUN/pageerrors.jsonl" ]; then
  echo "!!!!!!!! PAGE ERRORS in $S: $(wc -l < "$RUN/pageerrors.jsonl") !!!!!!!!" >&2
  node -e 'for(const l of require("fs").readFileSync(process.argv[1],"utf8").trim().split("\n")){const e=JSON.parse(l);console.error("  ["+e.phase+"] "+e.msg)}' "$RUN/pageerrors.jsonl"
  exit 3
fi
