# crewlife (brief 080, lane G): our side is alive. 2026-12-15, round 1. Desk 1280x720 only.

Files (all new, lane G only): `crewlife.js` (the module, `EXT.crewlife`), `crewlife-demo.html`, `run-crewlife.js`, this file.
Repeat: from `/home/user/Ny mappe`, server on 8765: `node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-crewlife.js` (about 30 s). Numbers in `run-crewlife.json`, pictures `g-strip-*.png`, `g-live.png`.
Demo keys: 1/2/3 one idle each, C wave cleared (rotating), B boss lands, D crew down, K crit kill, L captain under 30%, W FULL BROADSIDE, S LAST BOTTLE, A auto signatures.

## API (the full contract is the comment at the top of crewlife.js)
- `pose(who, tMs, s)` -> null or `{pose, tick, dx, dy, rot, flip, nw, bob, extra(ctx, x, feetY)}`. dx/dy stage px, rot as sfig (around 28 art px above the feet). `pose: null` = keep slice.js's own anim. `nw: true` = sprite with the weapon put away (extra draws the prop). `bob: 0` = no idle bob (props hang on the fist).
- `event(name, data)`: `cleared` (or `waveclear`), `boss_land`, `crewdown`, `kill` (crit = `data.cause === 'crit'` or `data.crit`), `boss_move` / `band` (`data.dur`, blocks signatures).
- `due(who, tMs, s)` -> true when a signature should start (20 s of fight time each, WREN at 20 s, SORREL offset by 10 s; waits during a boss move, a band, the other's signature + 300 ms; SORREL also waits while the captain is at full HP).
- `signature(who, tMs)` -> `{ms: 900, name, hits | heal, draw(ctx, msSinceStart, info)}`. WREN: `hits` x5 `{atMs: 200..520, target: 'each', idx, mul: 0.6}` and `bossHits` (target 'boss'). SORREL: `heal {atMs: 500, pct: 0.18, all: true}`.
- slice.js must pass `s.capHp` (0..1) for the 30% rule, `s.ours[i].alive`, and the `info` object for signature draws (see the comment).

## Numbers (run-crewlife.js, last run)
- Errors: page 0, console 0, failed requests 0, demo 0 (14 real key presses live).
- Signature starts over 75 s (band 29-31.5 s): WREN 20.0 / 40.0 / 60.0 s, SORREL 31.5 (held by the band) / 51.5 / 71.5 s. Overlaps 0.
- Fist pumps from 13 crit kills 1 s apart: 3 (6 s rule).
- Brightest pixel (luma): fighters 249. Extras: captain blade 242, WREN pistol and smoke 184, bottle and ring 219, broadside outside the 80 ms tracers 209, tracers 255 (allowed in their 80 ms).
- Timings: captain rest 400 in / 400 hold / 200 out; WREN spin 360 deg in 350 ms, then 3 puffs over 650 ms; SORREL 900 ms, two bounces of 6 px; boss land 8 px back, 6 deg lean, 500 ms (120 in, 200 out); look back 300 ms; fist pump 250 ms; low-HP step 10 px eased over 350 ms.

## What reads worse / unfinished
- `g-strip-between` starts all three idles 150 ms apart for the picture only; in play one per wave clear, rotating.
- The captain's blade rests UPRIGHT against the front of his shoulder (the fist is at chest height in the idle sprite), not laid back over it. The rest pose hides the sprite's blade and draws a vector cutlass; it is a little brighter-edged than his own.
- WREN's sprite carries a long gun; for the spin and BROADSIDE it is hidden and a small pistol is drawn at her fist. The kneel uses the 'crouch' frame 2 and reads shallow.
- Tracers are hidden where they pass the captain (shots go behind him); with three regulars at one height the five lines overlap, so "a different enemy each" reads mainly from the hit flashes.
- SORREL's cheer and fist pump use 'attack' frames 1/3 with the vial hidden; the arm goes up and back, not straight up (the victory frames cover her face).
- Bounce and props are drawn at fractional positions; the sprites themselves land on whole stage px (as slice.js sfig).
- The boss in the boss-land strip is a stand-in (brawler x1.6), demo only. Nothing is wired into slice.js (lane A).

---
# Fix round (coordinator, same day). Where this differs from the text above, this part is true.
- BROADSIDE: she kneels for real: head 18 px lower (crouch frame 0 squashed to 93.75%) and 8 deg forward in 120 ms, up in the last 150 ms. She fires her own long gun (the sprite's weapon is hidden for the 900 ms and the same long wooden gun is drawn at her fist so it can aim). Shots at 140/220/300/380/460 ms, each at a DIFFERENT living enemy in turn (wrap), chest height +-10 px random; at a boss five points 80 px apart. Per shot: 14 px 4-point muzzle star (50 ms), the gun kicks 5 px back and returns in 60 ms, a brass casing hops 20 px up behind her and falls to the deck (400 ms, fades), the tracer (80 ms, fades tail-first, hidden where it passes behind the captain), a 6-ray impact spark (100 ms). A smoke wisp from the barrel for 400 ms after the last shot. `signature('wren', t, nAlive)` -> `hits[i].targetIndex = i % nAlive` for slice.js to recoil that enemy.
- Captain's rest: the arm comes up ('victory' frame 6, fist at his cheek), the blade lies back over his shoulder at 35 deg above horizontal, tip behind his head. New pose field `back(ctx, x, feetY)`: drawn BEFORE the sprite (lane A must call it); `extra` draws the grip over his fist.
- SORREL's cheer: she leans back 18 deg around her feet so her forward fist points up and forward, two hops of 6 px (pose returns dx/dy so the feet stay put).
- `g-strip-between.png` now shows the real rule: three wave clears in a row, one idle each (captain, WREN, SORREL), 16 frames 50 ms each, crops at x2. `g-strip-broadside.png`: region x 160-1000, y 290-550 at x2, 16 frames 50 ms.
- Numbers (rerun): 0 errors of any kind; signatures 20/31.5/40/51.5/60/71.5 s, 0 overlaps; brightest extras 242 (blade) vs fighters 249, tracers 255 in their 80 ms.
- Still weaker: WREN's between-wave spin still uses the small pistol (the brief's "spins her pistol"); at strip scale the five tracer lines are thin; the captain's raised fist covers part of his face (that is the sprite's frame).
