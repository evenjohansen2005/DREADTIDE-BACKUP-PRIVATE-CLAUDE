# world.js: brief 080 lane C (living world), round 1, 2026-12-15. Desk 1280x720 only.
Repeat: from `/home/user/Ny mappe`, preview server on 8765: `node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-world.js` (about 1 min). Numbers in `run-world.json`.
Demo: `world-demo.html` (stand-in backdrop and figures, fake timeline: waves of 6 s, boss wave 5 of 8 s, sail 3 s; wave 3 holds 4 enemies, wave 4 an elite; `?manual=1` no loop, `?noworld=1` without world.js).

## Files (new): `world.js`, `world-demo.html`, `run-world.js`, this file. slice.js not touched.
## What exists
- `EXT.arrive.pick(info)`: null for the boss. Kind = ['rope','plank','jump'][(index + wave) % 3]. Rope 700 ms (pendulum from a pivot at y 150, as far from the rail 1120,330 as from his slot; rope drawn; released at 80%, rope swings back; 6 px squash + dust), plank 800 ms (plank tips down from upright in 18%, he runs down it with strides, steps off), jump 600 ms (crouch on the rail, arc with a full forward roll around his middle, squash + dust). Enemy i starts i*180 ms late (`ms` includes it). Elite: 9 px squash, 10 px dust ring. `at()` also returns `sx, sy` (squash); slice.js must pass them to body() or the squash is lost.
- `EXT.world.back`: sea look per sea (palettes dusk violet / storm green-grey / ember red: 'color' blend at 0.5-0.55 + multiply at 0.3-0.4, over y 0-398), new hull colour (multiply 0.6 over the hull rect), sail emblem (bones / anchor / flame), night overlay 0 at wave 1 to 0.35 at the boss (by `(wave-1)%5`, eased ~1.5 s), swell lines left of the moored ship (skip our mast), 4 lanterns that swing and light one per wave, 5 crowd silhouettes on the enemy deck (cheer 400 ms on `hurt`, slump 900 ms on `kill`), a flock of 2-3 gulls every 20-30 s. One start (lantern/cheer/slump/gull) per 4 s at most; a cheer/slump not started within 1.5 s is dropped.
- `deck`: scorch (radial, alpha 0.35) on events `blast`/`slam` {x} or `boss_contact` with a move named *slam* (x = first live crew mate if no x); a hat or blade on every 3rd kill (needs `kill` {x}); max 8; each fades over 6 s after the next wave starts.
- `front`: draws nothing. `sail(ctx,t01,from,to)`: full frame: sky/clouds/islands/sea in slice.js colours, the old ship out right in 0-900 ms, parallax 40/90/200 px, the new ship (next sea's hull and emblem) in at 2100-3000 ms, sea look blended from `from` to `to`, night 0.35 -> 0, our sail, mast, rail and deck redrawn (no barrels).
## Numbers (last run)
0 page errors, 0 console errors, 0 failed requests, 0 module errors. Restraint over 3 seas + 20 s: 29 starts (15 lantern, 5 cheer, 4 slump, 5 gull), min gap 4000 ms, gull gaps 23-29 s, max background alpha 0.6, marks max 5. Night at boss 0.348. World.js changes in the boss frame (y < 398): max luminance 184, at most +26 brighter than the same pixel without it (lantern glow).
## Pictures
`w-strip-arrive.png` (+0..750 ms), `w-strip-arrive-b.png` (+800..1550), `w-strip-sail.png`, `w-night.png`, `w-marks.png`, `w-seas.png`.
## Weak / unfinished
- Tested only on the stand-in page; in the game slice.js's barrels and its own gull (every 8-12 s) stay, so the restraint count does not cover slice.js's own life.
- Waiting enemies stand stacked on the rail for up to 540 ms; the 4th enemy's arrival (1240 ms) is not in the 16 x 50 ms strip (second strip has it).
- The rope swing covers most of its arc in 300 ms: reads fast.
- The sea look also tints our sail and mast (they sit inside y 0-398); the deck is not tinted.
- Hat and blade marks are small and dark; the scorch is faint at 0.35.
- The sail's own ship is redrawn, not slice.js's bitmap, so it differs in detail from the moored ship.

## Brief 081 (2026-12-15 17:16 UTC)
- world.js arrive part only: on the far ship (waiting, crouch, plank top) at() returns sx = sy = 0.62; across, scale = 0.62 + 0.38*eio(progress), 1.0 exactly when his feet reach our deck (land() squash on top). Rail spots x 990 + 76*i (index 0 nearest our ship). Landing moment found by sampling his own path; each lander starts so he lands >= 200 ms after the previous one. Landing spot = his slot, or clear of the previous lander's body box (box read once per type from DJ.spr, guess from h if that fails); then he walks the rest to his slot inside the arrival (pose 'walk', 160 ms + 6.25 ms/px). Plank foot now 14 px behind his own spot (was 90 px = the next man's slot). Rope/plank fall back to the jump when there is no room.
- hud.css: one rule at the end hides .h-gap and .d-hint unless body.test; index.html: one line adds class 'test' to <body> with ?test=1. Keys 1/2/3 still change the gap without it.
- Measured (10 arriving waves, scratch script m081.js, not kept here): height on the rail 55-83 px (regulars 64-83; c2_runner 55); rail spots 76 px apart; gaps between landings 200-217 ms; overlap while someone is still in the air or at the landing frame <= 4.6%; BUT largest overlap within 600 ms after a landing = 32% (rest on slots: slice.js KN.slots3 are 90 px apart, bodies are 64-120 px wide incl. weapons; not fixable in world.js). run2.js wire: 0 page / 0 console errors; 0 failed requests.
- Still wrong: the previous wave's last death (deaths.js tumble) lies on the landing slots while the new wave lands into it (x-strip-arrive.png, wave 3).

## Brief 083 (2026-12-15 17:58 UTC)
- slice.js only (11 lines; world.js unchanged): ?space=wide (default) slots3 [272,332,392], slots2 [302,362], slots1 [302], gap 60; ?space=depth keeps [272,317,362] and eases the middle man of three 10 art px up, scale 0.92, drawn first (behind). New wave spawns so its first landing comes >= last death end + 100 ms (KN.sp.landMin 480 = jump landing), at most 600 ms extra.
- Measured (10+ waves each, auto): largest standing overlap wide 6.8% (chief/hatch), depth 36.8% raw box (scale not counted); last death end -> next landing 107-563 ms (one 1.4-1.7 s at wave 4); 0 page/console/failed over 90 s each. Strips: scratchpad b083/strip-wide.png, strip-depth.png.
- Still wrong: a plank can tip down over a body still dying (the lander himself waits); depth man lands at full size then eases to 0.92.
