# THE GLOWING ONE: elites + the haul against a drop on every kill (brief 032, toy-maker, 2026-12-14)
Belief to test: the haul is an event, every-kill is wallpaper. A TOY for a PROPOSAL the owner has not judged.
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core/glowing/index.html (`?mode=every` opens in the old way).
Files: `toy.js` (all numbers in `KN`, glowing knobs at the bottom of it), `check.js` (numbers), `strip.js` (strips), `shot.js` (dev shots), `strips/main.png` (12 frames, 1600x900), `strips/phone.png` (6 frames, 844x390).
Copied from `../../cast/deck/` (brief 029) and changed; cast/ untouched. The roll, sea boss and Sea King raid are switched off (knobs 1e12); violet variants are off (violet would read as the epic glow).

## What it does
- HAUL (default): ordinary kills = coins + a colour ring/silhouette flash (orange, red-orange, pale by family). No columns.
- ELITES (Tax Sergeant / Toll Captain, x1.15, 4 hits) WALK on from the right glowing the colour of the least they carry: halo, deck pool, rising motes, outline. Gaps 5-7 s at first, about 20 s by minute 3; glows shift from uncommon/rare to epic/legendary (`eliteGap`, `eliteFloor`).
- The bundle is rolled when he dies (glow + one roll per step up, `climbP`) and flies as a tied sack onto the PILE behind the captain (2x sacks, tie in the glow colour). A bar on the deck under the pile fills toward the kick; sacks jiggle in the last 4 s.
- Every 45 s the captain turns and kicks the pile open: the bundles hang in a row ordered by their glow (known, so the order leaks nothing), then one at a time each moves to the stage and climbs colour by colour from its glow, stops at the truth, opens, flies to the book (6 pips). Legendary = slow motion, mythical = the ink freeze. Tap the bundle on stage to skip it (the rest move up).
- EVERY KILL (switch top left, under the book): no elites, no pile, every kill rolls `odds` (55/25/12/5.5/2.2/0.3) and climbs on the spot. The switch shows reveals in the last 60 s.

## Numbers (`node docs/redesign/v3/fxkit/pages/fight/lab/core/glowing/check.js`, 844x390, 2026-12-14)
- Reveals per minute, minutes 1/2/3: HAUL 6/4/3 (real run; sim 5/4/3); EVERY KILL 92/92/95 (sim; real 60 s run 93.5).
- HAUL 180 s real: 255 kills (1.41/s), 15 elites (first 4.6 s, gaps 6.8 -> 19.9 s), hauls at 45 s (6 bundles), 91 s (4), 136 s (3); reveals by tier 0/3/2/6/2/0 (no mythical in 3 min). EVERY 3 min sim: 155/69/35/16/2/2 (two mythical ink freezes).
- fps 60 every 5 s window (min 60) in HAUL; 59-60 in EVERY. Page errors 0, engine errors 0. Words max 3 (HAUL) / 4 (EVERY KILL + TIDE BREAKER). Smallest text 18.5 units (switch label); digits 27.
- Clicks: 0 dead of 22 (skills x3 each: answered deny while charging, 2 fired; book; switch both ways; a column drop skipped; a waiting bundle = wait; the bundle on stage skipped; skills during the haul).

## Weakest first
1. Kill flash colours (orange/red-orange) sit near legendary gold and boss red; a full-silhouette colour fill for 45 ms reads as a blob in stills.
2. The haul does not stop the fight: bundles climb over the fight (the stage column runs through the foe); at 16:9 the row passes the switch while rising.
3. Minute 3 hauls are small (3 bundles); reveals fall 6 -> 3 a minute. Whether that feels thin is unjudged (by design: fewer, better).
4. The kick is a flipped sword swing, not a kick; no crew role in the climb (Navigator glint / Sniper second luck not built).
5. Waiting bundles are plain orbs in the row, not sacks.

## Hard to port to Roblox
Halo dither, column halo and the ink freeze are per-pixel (as in deck). Sacks, orbs, rows, flying arcs and outlines are image labels (outline = 4 pre-made coloured copies per elite frame).

## Not checked
Sound by ear. A real phone. Fresh-eye judges (the belief itself). Runs past 3 minutes. Mythical in a haul (never rolled in 3 min; only seen in EVERY).
