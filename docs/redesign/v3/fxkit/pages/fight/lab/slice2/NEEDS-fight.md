# What the FIGHT half needs from the HUD half (2026-12-15, after round 3)

1. `tap(i)` now returns only `fired` or `queued` (never `notready`). An uncharged card can be `queued: true` while `ready: false`: show it.
   Event `queued {i, ready}` fires on every queued tap. `deadtap` is gone.
2. `cards[i].finish` is true only during a boss BREAK. The plate should read "BREAK!" (not "BREAK! FINISH IT").
3. The boss entry name band is cut off at the left ("APTAIN BRASSWICK"): it is the HUD's stripe.
4. The "NEW SKILL: ..." banner sits at about y 420, on the fighters. Move it into the HUD's own bands.
5. "PUSHED BACK ONE WAVE": the fight repeats the SAME wave (SPEC, Safety). Change the text or tell me to drop a wave.
6. New events to use if wanted: `boss_stage {stage}` (0-based stage that just ended + 1 = the new stage index), `crewdown {id}`.
   The fight draws its own small words near the captain: the skill name on a card, LAST STAND, SECOND WIND. Say if the HUD wants to own them.
7. Default size is now 3. Keep y 92 to 516 free: bars sit as high as y 150, numbers y 128, the captain's word y 118.
8. `card.key` is one of keel, smoke, moon, sky, snuff, wire, beacon, forge (roll order: snuff, wire, beacon, forge, moon).

## Brief 073 (2026-12-15): new things the frame can read
- `SLICE.state().crew` = [{id, name, hp, max, down}]; events `crewup {id}`, `heal {amount, from, to}`, `hit {amount, by, target, crit}`, `hurt {amount, by, target}` (also `dmg` as before).
- `SLICE.state().boss.next` = {move: 'SWING'|'THROW'|'REACH'|'SLAM', inMs, total, target: 'captain'|crew id|'all'} (null during a BREAK and while he attacks). The fight draws no timer.
- `SLICE.addCoins(n, fromX, fromY)` (emits `coin {n, x, y}`), `SLICE.pause(bool)` (emits `pause {on}`), `window.SLICE_OPTS = {shake, numbers}` is read every frame.
- The boss's coin shower now starts 600 ms after his death animation's own delay, so the loot chest opens first.
