# What the HUD half needs from the FIGHT half (brief 074, 2026-12-15; round 2)

1. Crew HP in the contract: `SLICE.state().crew = [{ id, hp, max, down }]` (same order as S.crew: wren, sorrel). The crew plates read it if it exists
   (`hud-extra.js` crewHp()); until then their bars stay full and only `crewdown {id}` greys a plate (DOWN tag) until the next `wave` event.
   (`SLICE.test.crew()` has hp/down but no max and is a test hook, so the HUD does not use it.)
2. A revive event (or `down:false` in state) when a mate gets up: the HUD now assumes the next `wave` revives (reviveCrew() in slice.js runs there).
3. A `heal {amount, by}` event when Sorrel heals the captain, or `state().healIn` (ms to the next heal). Today the HUD hard-codes 8000 ms and 55 HP
   (KN.healEvery / KN.heal) and re-syncs when the captain's HP jumps by exactly 55.
4. `SLICE.pause(bool)`: freeze the fight (game time, clips, AUTO) and resume it. `setSpeed(0)` turns into 1, so the PAUSE button can only show the paused look.
5. A `hit {amount, crit, target}` event for the STATS chip. Today damage is read from `SLICE.log()` entries `{e:'hit', v}` every 200 ms.
6. Sound and options switches (round 4): the fight should read `window.SLICE_MUTED` (event `slice-mute`), `window.SLICE_VOL = {master, music, sfx}` 0-100
   (event `slice-volume`) and `window.SLICE_OPTS = {shake, numbers}` (event `slice-opts`: screen shake on/off, damage numbers on/off) once it has sound and these options.
