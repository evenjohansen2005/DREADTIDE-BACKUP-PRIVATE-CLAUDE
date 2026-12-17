# THE CHEST MODELS (brief 094, Opus 5.5 helper, 2026-12-15 22:13 UTC). Dev files; nothing published.
Files: `chests.js` (window.CHESTS), `chests.html` (the deck page: CLOSED/OPEN, FIGHT SIZE/REVEAL SIZE; `?state=open&size=reveal&labels=0&t=300` for stills),
`chests-sheet-fight-closed.png`, `chests-sheet-reveal-closed.png`, `chests-sheet-reveal-open.png`, `chests-atlas.png` (all 20 bakes, rows A closed / A open / B closed / B open).
Uses the sculpt kit READ ONLY (`../art/seaking/sculpt.js`, `kit.js`). No kit file was changed. `CHESTS._models` / `_cam` are debug hooks.

## API
`CHESTS.draw(ctx, type, take, x, y, scale, t, state)`: x, y = floor point under the chest centre. scale 1 = the bake (about 220 px wide, the reveal);
fight size on the 640x360 art canvas (shown 2x) = scale 35/220 (about 70 screen px; captain 58 art = 116 screen px). Each (type, take, state) is baked once
(lazy, or `CHESTS.bakeAll()`); each scale is nearest-neighbour scaled once, re-outlined 1 px in the chest's ink, cached. draw() then blits + a floor shadow + the idle glow.

## The ten (one silhouette idea each; take B is a different idea, not a recolour)
- REGULAR A: squat oak, low faceted barrel lid, 2 iron straps, rope handles, chalk X. B: tapered sailor's sea chest (wide foot), flat lid, rope beckets, 2 rope lashings over the lid. No glow.
- GOLD A: tall walnut strongbox, hip-roof lid with gold cap, gold-leaf corner caps, fat padlock, coins wedged in the seam + spill. B: HIGH arched lid, 3 gold straps with studs, padlock, coins pouring out of the right seam into a heap. Glow: a twinkle on the padlock.
- DIAMOND A: glass walls (blue, diagonal streaks) with a frosted DIAMOND-shaped core, faceted frost bars, girdle + gem crown lid. B: same walls, slab lid with a burst of hexagonal crystal spires (+ ice on the corners). Glow: keyhole cold light.
- RUBY A: red lacquer, black iron, a ruby EYE set in the lid, closed to a glowing slit (heartbeat pulse). B: tall gabled reliquary with iron spikes; the EYE IS THE LOCK under the seam (closed slit; open = wide, looking at you).
- DEEP-SEA A: abyss box, corroded bands, barnacles, kelp over the lid, pulsing cyan veins, lantern lure on a stalk from behind (the lure is the model's ONE light, a point light at the upper left). B: a GIANT CLAM, ribs fanning from the hinge, scalloped interlocking lips, ajar (teal mouth line), veins, same lure.
Open: lid at ~104-108 deg (clam 64), interior lit dark wood, contents: coins (regular), coin heap (gold), snow + crystals (diamond), glowing velvet (ruby), pearls (deep-sea).

## Numbers (headless Chromium, this container)
Bake all 20: 1.2 s (40-94 ms each). draw() of all 10 + scene: fight median 1.6 ms (max 3.9), reveal median 0.7 ms (max 1.7). Page errors / console errors / failed requests: 0 / 0 / 0.

## Squint test (greyscale + blur at fight size), my reading, not judged by fresh eyes
Readable without colour: diamond B (spires), deep-sea A and B (lure stalk), gold B (striped straps), gold A (bright frame + lock), regular A vs B (dome vs trapezoid).
WEAK: ruby A and B read as plain dark boxes at fight size (the eye is ~7 px); diamond A is "a bright box"; the deep-sea veins turn to speckle at 35 px.

## Weak / not done
Clam open: the upper valve reads as a floating lens (no inner surface; a flat nacre disc stands in). Open lids' undersides are big flat planes. Halos are stepped discs (pixel rings), can look like flat circles on light ground.
Ruby A's eye is on the lid, so the OPEN model hides it (B solves this). Reveal size draws bake px 1:1, i.e. twice as fine as the 2x deck art (a choice; the fight size matches the deck).
Hard to port: nothing at runtime except alpha pulses on a vein layer and halos (pre-made frames would do). Not checked: any arrival/opening animation, the dusk sky behind a chest, fresh judges.

## Brief 099a (2026-12-15 22:31 UTC, Opus 5.5 helper): THE GAME'S STYLE (lead's correction) + picks
- READ THIS FIRST: draw() now blits PIXEL-ART chests (PIX painters in chests.js), not sculpt renders. Native canvas 60 x 64, floor point (30, 60); side view, flat blocks (3 tones per material + 1 highlight, light top-left), a 1-px dark outline, no dither/noise. Scale -> a WHOLE multiple: round(scale x 220 / 36) (fight 35/220 on the art canvas = 1x = 2 screen px per art px; scale 1 = 6x); on a ctx >= 1000 px wide an even multiple. CHESTS.style.v = 'sculpt' brings back brief 094's renders (they need the kit loaded). API unchanged; ADDED: draw's optional 9th arg { noShadow }, CHESTS.anchors(type, take, x, y, scale, state), CHESTS.pick { regular A, gold B, diamond B, ruby B, deepsea A }, CHESTS.extra ['lightning'] (not in types), CHESTS.mult, info() also returns ox, oy, pix, native.
- Same silhouette ideas as 094 (one idea per take). RUBY B: the eye-lock is 18 x 11 art px at fight size (was ~7), half-open even when closed so the iris glows, + a stronger 2-ring halo. DEEP-SEA: 3 thick vein lines per chest (their own pulsing layer), no speckle. LIGHTNING A: dark blue-iron frame, storm-glass pane (3 flat bands + reflection), glass dome lid with 3 bands, storm-orb lock, two rods; thunder.js draws the bolt inside.
- Check: tools/pixelgrid.py on fight-size crops beside the captain (scratchpad b099a/look2-closed.png): regular A, gold B, diamond B, ruby B, deep-sea A, lightning = 100% of runs on the 2 px grid (PASS), 18-50 colours incl. halo; the captain 100%, 41. Side-by-side: b099a/side-by-side-captain-chests.png. Sheets rebuilt: chests-sheet-{fight-closed,reveal-closed,reveal-open}.png. Bake all 20: 12 ms; draw median 0.6 ms. 0 errors.
- Weak / stale: chests-atlas.png is still the old sculpt atlas. Open lids are a dark panel standing behind (no hinge detail); the open clam's upper valve floats. Not judged by fresh eyes.
