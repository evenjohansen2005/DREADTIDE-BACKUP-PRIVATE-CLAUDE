> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Icons, builder "object" (brief 041), 2026-12-14 20:31 UTC

Open: http://127.0.0.1:8765/fxkit/pages/lab/icons/object/index.html (switch A/B, background, size 24/32/44/66, names on/off, disable all; tap a button).
Rebuild every picture: `node docs/redesign/v3/fxkit/pages/lab/icons/object/build.js` from the project root (writes the PNGs, confuse.txt, shots). Enlarge some icons: `node docs/redesign/v3/fxkit/pages/lab/icons/object/zoom.js B coin,claim out.png`.

The brief says 28 icons; its list has 30 (4 skills, 12 nav, 5 actions, 5 currencies, 4 marks). All 30 are drawn in both directions.
"3 alternatives for the six hardest" was read as three takes each (the first one is the one in the set), not 1 + 3.

## How it is built (both directions)
Every icon is a 22 x 22 pixel map made from shapes (rect, disc, ellipse, ring, polygon, line) in `icons.js`. Light and outline are added by RULE, not by hand:
edges facing up/left get the light tone, edges facing down/right the dark tone, everything else the middle tone; then a 1 px ink line goes round the silhouette.
So the light (top-left) and the outline weight are identical on all 60 icons. Each material has 3 tones; most icons use 2 or 3 materials.
One pixel scale per set: 22 art px. 44 px on screen = 2x exactly, 24 px = 1x with a 1 px margin. 32 px is NOT a whole multiple (1.45x nearest-neighbour: crisp but uneven pixels).

## A: THE BUTTON IS THE OBJECT
Idea: no frame, no plate. Each button is a thing that could lie on the deck: a bomb with a lit fuse, the ship's wheel, a hanging bell, a signpost, a wanted poster, a horn, a clam with its pearl. Drawn in 3/4 view with a highlight pixel; colours carry meaning (red book, orange fruit, violet gem).
Each has its own idle motion by type (bob, swing from a pivot, rock on its base, spin, shake, flip for coins, flicker for the elite flame) and every press is the same squash: wide-and-flat 0.1 s, tall 0.1 s, settle.
Rotations snap to 3 degree steps so Roblox would need few pre-made frames (or ImageLabel.Rotation with Pixelated resampling).
Icons I think fail or are weakest in A:
- 21 claim (a hand under a coin): a hand at 22 px reads as a tray at 24 px.
- 7 crew: three faces at 24 px become a coloured smudge.
- 19 Sea King horn: reads as "a horn", not as "summon the Sea King"; nothing says sea monster.
- 14 sound: a ship's bell instead of a speaker; the off state needs the red slash to read.
- 20 auto: loop arrows + play mark; the wind-up key (take b) looked like a trophy.
- 10 bounty board vs 25 bounty (poster): both are paper with marks; different at 44, close at 24.
Silhouettes: in squint.png most are distinct; the round blobs (gear, clover, fruit, coin) are the closest (confuse.txt: settings-luck 29, fruit-coin 32).

## B: CARVED AND BRASS
Idea: every button is the same dark wooden plaque (bevel lit top-left, grain, four brass rivets) with an embossed brass emblem riveted on it, a 1 px drop shadow down-right, and ONE coloured enamel inlay that carries meaning (red wrap, cyan bolt, green tick, violet gem, orange hair).
Emblems are flat, front-on, near-symmetric symbols (a different drawing from A, not a recolour). Press = the plaque bevel flips and the emblem sinks 1 px with no shadow. Disabled = tarnished grey-green brass. Idle = a 2 px glint crosses the brass every ~5 s (one per button, staggered).
Icons I think fail or are weakest in B:
- Every icon has the SAME square outline: in squint.png the set is 30 identical squares and only the inner emblem differs. This is the direction's built-in cost.
- At 24 px the emblem is only about 14 px: 7 crew, 10 bounty board, 12 fishing and 23 pearl become hard to name.
- 7 crew and 6 hero: cameo faces in brass on brass; the enamel hair does all the work.
- 17 roll (a barrel front) vs 28 boss / 27 elite were the closest pairs in confuse.txt (29, 33).
- 19 horn: brass horn on brass reads as a blob at 24 px.

## Tests (the pictures)
- tiny.png: both sets, 44 / 32 / 24 px, on the night sky, the deck planks and the dark nav bar, numbered 1..30 row by row, no names (what judges get).
- squint.png: both sets at 44 px on the deck, blurred 2.5 px and grey.
- confuse.txt: every pair in a set compared as blurred grey 11 x 11 pictures (RMS difference; lower = more alike). Crude: it ignores colour.
- buttons.png: every icon as a button, idle / pressed / disabled. Live in index.html.
- Skill states on one icon (sheets + index): ready; cooling = a grey copy with the ready icon wiping back in clockwise from 12 o'clock and a light 1 px hand at the edge; locked = grey + a small padlock; tap now = gold 1 px rim round the silhouette + a white pointing hand (COMMON 23).
- Phone 844 x 390 (shots_phone.png): the page works, no sideways scroll; the lab's own button bar wraps to two rows and takes about 100 of 390 px.
- 0 page errors (build.js counts pageerror + console errors).

## Redraws after looking at the sheets at 8x
Round 1 (looked bad): A fist (was a box), A claim (was a tray), A horn (lumpy), A dice, B hero + crew (unreadable profile cameos -> front faces), B clover, B wheel (read as a sun), B pearl, B horn, B dice; A auto main swapped to the loop arrows (key looked like a trophy).
Round 2 (the five most confusable by confuse.txt/squint): A coin (round -> a tilted oval coin), A new (round burst -> four-point sparkle), B coin (plain ring -> dark inlaid ring; a stacked version looked like a fist/bell and was dropped), B claim (tick in a ring -> a bold tick), B ultimate (bolt in a ring -> a big bolt). Closest pair went from 23 to 29 in B.

## Hard to port to Roblox
- A's idle rotations and the squash: ImageLabel Rotation/Size tweens with ResampleMode Pixelated would do it; uneven pixels while rotated (as in the browser).
- B's glint: needs pre-made frames (a masked band cannot be drawn at runtime): about 8 frames per icon, or skip the glint.
- The cooling wipe is per-pixel by angle: in Roblox use the usual two half-disc masks trick or 12 pre-made frames.
- 32 px is not a whole multiple of 22; ship at 44 (or 66) and 22.
- Owner note: he called a WANTED poster screen "ass" (digest 5, entry 32). Bounty take a is a poster icon; takes b and c avoid the poster.
