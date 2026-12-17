# Playtest robots
**LEAVE LOG** (brief 310-B, `docs/briefs/310-B-LEAVE-LOG-TESTER.md`): a robot plays a NEW player's first N minutes in real time; then a judge marks every leave moment. Result of run 1: `docs/playtest/2026-12-17-leave/LEAVE-LOG.md`.
1. Freeze and serve: `S=<scratch>/leave; mkdir -p $S/frozen && git archive HEAD docs/redesign/v3 | tar -x -C $S/frozen && (cd $S/frozen/docs/redesign/v3 && python3 -m http.server 8781 --bind 127.0.0.1 &)`
2. Play 30 min: `node tools/playtest/leave.js $S/run 30` (writes events.ndjson, run.json, frames/, events/, video/ in $S/run).
3. Numbers + sheets: `node tools/playtest/leave.js --metrics $S/run docs/playtest/<date>-leave/metrics.json && python3 tools/playtest/sheets.py $S/run docs/playtest/<date>-leave/sheets`, then judge every sheet (3 personas, LEAVE-LOG.md + timeline.json) and stop the server by its PID.
Known robot limits: it always presses EQUIP NOW (even on a downgrade), never uses CLICK TO SKIP, and only leaves the fight on a dock badge or after 20 s with no lit card (which never happened in run 1).
