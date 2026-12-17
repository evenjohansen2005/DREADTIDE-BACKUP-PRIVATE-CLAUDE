# SPRITEBOSS: WIRING steps 2 and 3 for BISHOP UNDERTOW (Opus 5.5, 2026-12-17)
These are standalone files. slice2/ was not touched. Nothing is published. Code-drawn art only (the boss is the px3d sculpt).

## Files
- `../bake_atlas.py bishop`: bakes the atlas, about 6 min on 3 workers.
  - `bishop2.build(pose)` runs at 15 fps with the pose curves of `../anim.py` plus new ones (enter, grab, high mass, hurt, kneel, stage).
  - `python3 ../bake_atlas.py repack bishop` re-packs the atlas with 2 px of air around each frame.
- `atlas/bishop/`: one PNG sheet per move plus `manifest.json` (4.1 MB in all).
  - Frames are stored at ART resolution, trimmed and packed in a grid. They are drawn at `pxPerArt` 2 with smoothing off.
  - Each frame has its box, the feet anchor `ax, ay`, the censer (story light) point, the grab-tip point, the head point and the light level.
  - Each move has `dur`, `loop`, `hold`, `contacts` (ms) and `contactFrames`.
  - Moves: enter (contact 700), idle (loop), swing = THE LASH (650), throw = THE TIDE SLAM (650), reach = THE GRAB (800, 1700), slam = HIGH MASS (1140, then the shock reaching each crew mate), hurt, kneel (hold), stage, death (hold). `wait` and `death2` are aliases.
  - The grab is baked three times, once per target: `reach@wren`, `reach@sorrel`, `reach@captain`. `aim()` picks the one nearest the declared mate.
- `spriteboss.js`: `SPRITEBOSS.load(base, cb)` returns an object with the WARDEN contract (WIRING.md 2):
  - `draw(ctx, x, feetY, t, {layer, white, open})`, `play(name, t, ms)`, `busy`, `move`, `dur`, `durOf`, `aim`, `retarget` (a no-op: baked moves cannot bend), `contacts`, `contactsNow`, `crownAt`, `headAt`, `strideNow`, `shakeNow`, `greyNow`, `openNow`, `setStage`, `stage`, `reset`, `deathPieces`, `slamAt`, `dragAt`, `errors`, `ready`, `SC`.
  - Extra test hooks: `frameNow`, `manifest`.
- `test.html`: the real deck layers and the crew idle, copied into `assets/`. It drives the boss ONLY through the contract, the way slice.js drives the Warden. The sequence is enter, idle, lash, tide slam, grab, high mass, hurt, kneel, stage, death. Each contact is marked with a ring at `crownAt` and the word CONTACT. `?t=<ms>` shows one moment; `TEST.render(ms)` is for filming.
- `sheets.py`: contact sheets at fight scale (2 px per art px), each frame beside the captain, with the contact frames boxed in gold. Output is `check/bishop-<move>.png`.
- `film.js`: films the test page frame by frame. Output is `check/spriteboss-test-16x9.mp4` (24.7 s, 30 fps) and `check/strip-spriteboss-test.png`.

## GPU note
- **Per frame:** `draw()` is one `drawImage` (sheet rect to screen rect), plus one more for the OPEN rim, plus two ellipse fills under him for the censer light and the pool. There is no `getImageData`, no `ctx.filter` and no new canvas.
- **At load:** the white (hit flash) and gold-rim (OPEN) copies of each sheet are made once, with `source-in` and `destination-out` compositing.
- **Sheets:** each is at most 2048 px wide. The biggest is about 1.9k x 1.5k.

## What I checked myself
- **Contact sheets:** all 12 moves at full size. Swing, throw, reach@wren and the rest each show the pose on its contact frame. I fixed the contact frame to `round(t / frameMs)`: it was the frame BEFORE the impact.
- **The film:** key frames at full size.
  - The enter lands at 700 out of a pool.
  - The lash's CONTACT ring sits on the censer at full reach.
  - The tide slam's censer hits the deck.
  - The grab's tentacle tip is on WREN at contact 1 and on the captain at contact 2.
  - The OPEN gold rim shows after each attack.
  - Kneel holds, and the death sinks.
- **Errors:** the film run had 0 page errors.

## Weak points (honest)
- **No retargeting:** if a crew mate moves during the grab, the tentacle does not follow (the Warden's rig does). Targets come from the slice's fixed crew spots, which I measured from a screenshot. If those spots change, the grab must be re-baked.
- **No stage looks:** `setStage` changes only the attack speed (as kOf does for the Warden). There are no torn or stage-2/3 frames yet (WIRING step 5).
- **HIGH MASS contact:** it falls between two baked frames (1133 / 1200 ms), so at 15 fps the crash frame comes one frame late.
- **The tide:** the water and the rule are NOT in the module. They are slice.js's job (WIRING step 4). The module only plays the slam.
- **Light pool:** the deck light pool is two flat ellipses with alpha (allowed as a soft light pool), not pixel rings.
- **Size:** 4.1 MB of PNG is heavy for one boss. Dropping the `reach@captain` variant or going to 12 fps would cut about a quarter.
