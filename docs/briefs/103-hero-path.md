# Brief 103: THE HERO PATH, crafted: a Gold chest -> the MAST OF LANTERNS climbs to LEGENDARY -> THE TEST CUT gives grade A (near-miss at S) -> the card. Built EXACTLY to my beat sheet, with a JUICE KIT and a CAMERA.
Written 2026-12-15 22:53 UTC by Opus 5.5 (brainstorm 62; his entry 162). Helper: Opus 5.5, medium effort. At the same time: 101 polishes thunder/kraken/calamity/finale2/chain2, 102 makes stills in boards2.*: never touch their files.
GOAL (one sentence, what he will SEE differently): ONE reveal that FEELS like dopamine: the camera moves, every hit lands with weight, every result is held long enough to enjoy, and the story is told by things happening, not by words.

## His words (verbatim)
- "Its so INSANELY too fast, you cant even process whats happening" (162)
- "The F-S animation or look is HORRENDOUS, looks like its just a bunch of words slapped on the page made in a few seconds." (162)
- "I feel NO, literally NO DOPAMINE." (162)
- "when you get the weapon, it should really show you how insane the item you got was, it should be REALLY good looking etc." (157)

## Read first (only these)
1. docs/briefs/HIS-TASTE.md and docs/briefs/ART-DIRECTION.md (pasted; rules 0, 3, 13, 14-17 are new tonight).
2. docs/research/2026-12-15-brainstorm-62-move-fast-land-slow.md: SECTION 6 IS YOUR SPEC (the beat sheet, every ms).
3. The storyboards you realise: chest/boards.js + boards-rarity.png row R3 THE MAST OF LANTERNS, boards-grade.png row GW1 THE TEST CUT (READ ONLY; reuse their drawings).
4. Reuse (READ ONLY): chest/chests.js (CHESTS.draw 'gold','B': game style), chest/chest.js (deck layers, captain), swarm/m4-weapons (the LIGHTHOUSE LANCE 'lighthouse' and its rasteriser), chest/finale2.js (its card: copy what you need).

## Files you own (and ONLY these)
- NEW in docs/redesign/v3/fxkit/pages/fight/lab/chest/: hero.js, hero.html, juice.js (window.JUICE: camera {zoom, pan, tilt, follow, ease}, hitstop(ms), shake(px, decay), slowmo(factor, ms), flash(colour, ms), burst(particles), squash(obj), focus dim), NOTES-hero.md, hero-*.png.
- hero.html: OPEN (plays the hero path), REPLAY, a SLOW x0.5 toggle (for judging), and a variant switch for the lower outcomes: UNCOMMON B (stops at lantern 1, the cut stops at the crate) and RARE D.

## What to build (numbers are the spec)
1. Follow brainstorm 62 section 6 beat by beat, ms by ms (you may move a beat by up to 15% if it plainly looks better: say which and why).
2. THE MAST OF LANTERNS: the ship's MAST (the deck art's own mast, or a taller one drawn on the 2-px grid) with 6 lanterns (UNCOMMON .. CALAMITY colours, ART-DIRECTION rule 3) from the yard to the crow's nest; the camera TILTS UP following the flare; each lantern BURSTS and floods the SAILS with its colour; the sputter beat before LEGENDARY; the MYTHICAL lantern flickers once and stays dark.
3. THE TEST CUT: 7 targets on deck, real pirate props on the 2-px grid, each bigger and harder: straw dummy (F), barrel (E), crate (D), log (C), rock (B), anchor (A), iron cannon (S); ONE slash with the LIGHTHOUSE LANCE that SLOWS as it cuts (150 -> 450 ms per target); each cut target splits into two halves that fall, with hit-stop rising (60 -> 200 ms) and its letter popping above it; the CANNON: the blade bites in, sparks, ring shake, no cut, the captain pushed back a step; then "A" slams 160 px.
4. The camera is everywhere (rule 16): push-ins, the tilt up the mast and back down, the pan to the targets, following the blade; everything stays on the 2-px grid when scaled (zoom in whole steps or render the scene at art size and scale the whole canvas).
5. The card at the end: finale2's card (name, LEGENDARY A, 1 in N, "+% DMG" counting up), buttons at +2,000 ms. No second weapon on screen.
6. No sound exists: every impact must be FELT (hit-stop, shake, flash, squash).

## Do NOT
No sound, no phone, no image generators or paid tools, no thin lines, no words that replace an event, no beat shorter than the sheet, no edits outside the owned files, no publish.

## Check (desk 1280x720; own server port 8781)
- 0 page / console / failed requests (OPEN, REPLAY, the two lower outcomes).
- A 30 FPS FRAME DUMP of the whole hero path to /tmp/claude-0/s/856526756403/scratchpad/b103/ (frames named with their ms) + a contact sheet of 24 key frames at the beat times + a TABLE: every beat of section 6 with the measured start, end and hold vs the sheet.
- pixelgrid.py on the chest, a target and the captain at the peak zoom.
- LOOK at the key frames enlarged; answer honestly: is any landing held under 500 ms? does the TEST CUT read as "how good is this weapon" without the letters?

## Report (under 150 words, weakest first)
The weakest beat and why, the hold table summary, files changed, what you did NOT check. No praise. One round, then stop.
