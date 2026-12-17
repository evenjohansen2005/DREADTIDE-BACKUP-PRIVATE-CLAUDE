# THE HERO PATH (brief 103, Opus 5.5 helper, 2026-12-15). Dev files; nothing published.
Open: http://127.0.0.1:8781/fxkit/pages/fight/lab/chest/hero.html (any server on docs/redesign/v3). Buttons: OPEN, REPLAY, SLOW x0.5, LEGENDARY A / UNCOMMON B / RARE D. A click after 1 s skips to the card.
URL: ?v=leg|unc|rare, ?t=ms (a still), ?slow=1, ?nostart=1. Hooks: HEROPAGE.frame(ms), HERO.frame(ctx, v, ms) (pure), HERO.plan(v) (every beat's ms), HERO.holds(v), HERO.flashCount(v), HERO.light(false) (no light layers: for pixelgrid).
Files: juice.js (window.JUICE), hero.js, hero.html, this note, hero-*.png. Read only: deck-sky/ship/deck.png, stage-hud-*.png, chests.js (gold B), shared/people.js, dojo/engine.js (only for DJ, not booted), m4 base/weapons/arts.

## JUICE KIT (juice.js): pure functions of time
`JUICE.timeline()`: .cam(at, dur, {s, x, y}, ease) (s = screen px per art px; a target may be a function = follow), .hitstop(at, ms), .slowmo(at, f, ms), .shake(at, px, decay), .flash(at, col, ms, a), .dim(at, dur, to);
reads .camAt(t), .moving(t), .wt(t), .since(t, t0) (frozen inside hit-stops), .frozen(t), .shakeAt(t) (smooth value noise, decaying), .flashAt(t), .flashCount(t0, t1), .dimAt(t).
Helpers: ease (lin, i, o, io, back, expo, snap), squash(age, amp, dur), burst(ctx, x, y, age, o) (square particles), ring (stepped), glow (smooth light), flash.

## How it is drawn
The world (sky extension with stars and a moon, the deck art, MY rig: a mast with 4 yards and sails, 6 lanterns on iron arms, crow's nest, black flag) is drawn at ART px on a 640 x 760 canvas (the mast reaches 312 px above the deck art).
The camera blits it at s = 2 (the fight's own scale), 3 or 4 screen px per art px: every LANDING is on a whole s; only moves are fractional. The chest, captain, weapon are drawn on screen at the same s (the chest at s x grow, rounded when the camera is still).
Shake uncovers no black: the edge pixels are stretched into the strip.

## Deviations from brainstorm 62 section 6 (all within the brief's 15% or forced by the 2-px grid)
- Zoom values: the sheet's 1.25 / 1.5 / 1.75 became the whole steps 1.5 (s 3) / 2.0 (s 4) / 2.0 (the brief allows "zoom in whole steps"). 1.25x = 2.5 px per art px would put the deck off-grid for the 900 ms GOLD CHEST hold.
- HUD: dims to 40% (800-1100) then SLIDES OFF (1100-1400): at 1.5x a 40% HUD covered the chest. Not a staging decision: it is the reveal's own frame.
- LEGENDARY: the camera pushes to 2.0x during the sputter, then PULLS BACK to 1.0x on the hit (after the 150 ms hit-stop) so the whole gold rig and the 4-lantern ladder read; the sheet only said "gold floods the whole ship".
- Words stay pinned beside their lantern until the NEXT lantern bursts (they scroll away with the tilt); fading them at the next travel made them readable only 360 ms.
- The cut: ONE charge (attack pose, lance level, gold trail) rather than a standing swing, so the blade can physically reach seven targets and bite the cannon. He vaults the chest on the way. After the bite he is knocked back 38 art px (a "step" did not read at 1.5x).
- The cannon beat starts at 13,400 (the cut durations sum to 1,630, not 1,650: 20 ms padded).
- Grade letters: each target's letter sits grey on a plaque at its foot (the scale is readable before the cut, S = the cannon); when cut, THAT letter flies up above the target (no second copy). The A-letter is replaced by the seal when "A" slams.
- Lower outcomes follow the grade logic: UNCOMMON B cuts F..B (rock) and bites the anchor; RARE D cuts F..D (crate) and bites the log. The brief's "UNCOMMON B ... the cut stops at the crate" contradicted B = rock; I followed the letters. UNCOMMON B lasts about 11.4 s, not the sheet's ~7 s (it keeps the chest intro, the name and five cuts).

## Check numbers (2026-12-15, scratchpad b103/)
- 0 page errors, 0 console errors, 0 failed requests on all three variants (OPEN path driven frame by frame); HERO.errors() empty. Draw: median 2.6 ms a frame (LEG).
- 30 fps frame dumps: b103/dump_leg (589 frames, f_<ms>.png), dump_unc, dump_rare; marks.json per frame (camera s, moving, frozen, readable marks). Hold tables: b103/table_*.md (tools/table.py).
- Full-screen flashes: max 1 in any second (crack, LEGENDARY, lid, slam), all coloured.
- pixelgrid.py at the peak zoom (f_10233, s 4), light layers off (HERO.light(false)): chest 99% on 2 px / 90% on its 6 px grid, captain 94% on 4 px, straw dummy 91% on 4 px: PASS. With light on all FAIL (9-22%): the rays, pillar and glows are smooth over the sprites (rule 0 allows smooth light; the sprites themselves are on the grid).

## Weak / not done
- Per-target cuts are in-betweens (150-450 ms each); the result reads from the row of letters and stumps, not from any single cut. The first lantern bursts at 1.5x are small (51 x 66 px lantern) next to the LEGENDARY one.
- The sails flood as flat palette swaps (no visible wave across a sail except a 90 ms additive flash).
- Not judged by fresh eyes; no stage.html check of the fight-size framing; not checked live in real time (only the deterministic clock), SLOW toggle checked by code only.
