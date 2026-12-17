# CREW + FRUIT CLIPS (brief 307-C, 2026-12-17, Opus 5.5 helper)

13 fight moves of their own: 5 fruits (the captain does it) and 8 crew mates (the MATE does it from the crew spot, the captain stays still). Not published.

## The ONE idea of each clip (written before drawing; main shapes must differ)
| key | rarity | who | the one idea | main shape |
|---|---|---|---|---|
| cf/gulls | UNCOMMON (t2) | captain | a screaming cloud of gulls pours out of the sky, mobs the front enemy and carries him up out of sight | a swarm (40 birds) |
| cf/salt | RARE (t3) | captain | he slaps the deck: a salt crust races along the boards, climbs the front row, they set into salt statues and crumble | a creeping ground crust + rising stone tint |
| cf/undertow | EPIC (t4) | captain | the water drains off their deck toward us, piles up behind the captain and comes back as a giant fist that punches the row off the ship | a horizontal water fist the width of the screen |
| cf/lantern | LEGENDARY (t5) | captain | the sky goes dark, one angler's light hangs in front of them, they shuffle into it and giant jaws close on the whole row | two jaws from above and below |
| cf/moonfall | MYTHICAL (t6) | captain | he hooks the moon with a chain, drags it down in two pulls and drops it on their deck; it bursts into rocks | a disc that grows to fill the screen |
| cf/knox | RARE | Knox | Knox charges under the front enemy and uppercuts him straight up with a ghost anchor; he crashes back down | a vertical launch column + anchor swing |
| cf/vesper | EPIC | Vesper | she lifts her spyglass; three crosshairs fly out and lock on three enemies; red marks stay over them; CHECKMATE cuts an X | three reticles closing + marks |
| cf/nettle | EPIC | Nettle | she throws her jellyfish hat up; it bursts into little jellyfish that drift down and sting every enemy while green crosses heal us | drifting jellyfish rain |
| cf/fathom | EPIC | Fathom | two knocks on the diving helmet (sonar rings); a teal ghost of the captain steps out and replays a strike, then echoes of the echo | a ghost double of the captain |
| cf/kuroshio | LEGENDARY | Kuroshio | silence; he is suddenly past the whole row; one gold line hangs in the air; he sheathes and every enemy falls in two at once | one horizontal line across the screen |
| cf/marrow | LEGENDARY | Marrow | he tears the bandages off his sealed arm; it grows into a giant bone claw across the deck that crushes ONE enemy in its fist | one giant arm + claw |
| cf/barnaby | LEGENDARY | Barnaby | the old man is asleep (snot bubble); he wakes, hurls one harpoon flat through the row and hauls them into one heap; then dozes off again | one long spear on a rope |
| cf/biscuit | MYTHICAL | Biscuit | the baby kraken in the bucket drops its biscuit among them; its eyes go red; the rest of the kraken rises through their deck and drags the row under | many tentacles + a giant eye |

## How to open and repeat
- Lab: http://127.0.0.1:8765/fxkit/pages/fight/lab/crewfruit/index.html (`?item=<id>` opens one; CLIP / AS HIT / AS KILL plays the raw clip or the clip through SPLIT against three regular enemies; PLAY ALL cycles). Desk 1280x720.
- Everything: `cd /home/user/pirategame123 && node docs/redesign/v3/fxkit/pages/fight/lab/crewfruit/shoot.js` (or `<ids> --strips --films --sheet --reel --grid --check`). Outputs: `strips/<id>.png` (16 frames evenly over the real length, real ms printed), `films/<id>.mp4` (1280x720, 30 fps, two plays), `sheet.png` (key frame each, name + rarity, rarity order), `reel.mp4` (13 clips in rarity order, labelled, 37.5 s), `shots/page.png`.

## Built on (nothing outside this folder edited)
Loaded, never edited: `../dojo/engine.js` (DJ), `../dojo/clips.js` (BEATS: hop, boom, deathFx), `../swarm/m1-enemies/m1_cast.js` (the fight's enemies), `shared/people.js`, `../parts/p6-splitter/kit.js` (only the lab page, for SPLIT). Method copied from `../skills2/kit.js` (raster on the art grid with the #0A1226 outline, T()/hit()/kill()/fin()); `crewfruit.js` is self-contained (skills2 is not loaded by the fight).
The mates: rig records copied from `pages/crew/art/rigs.js` into crewfruit.js and pushed onto `RIG.CREW` on the first build (only ids not there yet). Their props are drawn in the clips (Fathom's helmet, Vesper's spyglass, Nettle's jellyfish hat, Kuroshio's scabbard and blade, Marrow's bandages, Biscuit's bucket and baby kraken), not taken from `crew/art/mates.js` (that would need PIX + C276 globals in the fight).

## For brief 307-A (wiring)
- Load `../crewfruit/crewfruit.js` after engine.js/clips.js/m1_cast.js and before slice.js. Globals: `window.CREWFRUIT = { keys, meta, RAR }` only; a second load does nothing.
- Card `fx` = 142 for every clip (enemy 0 stands at 142; crowd at 180 and 218). Suggested spreads: gulls single, salt cleave, undertow all, lantern all, moonfall all, knox single, vesper all, nettle all, fathom single, kuroshio pierce, marrow single, barnaby pierce, biscuit all.
- The mate stands at clip x 46 (left edge of the clip, behind the captain at 92). The fight's own crew spot is outside the clip's 256-px canvas at MID gap, so the mate is drawn by the clip (`c.more`), not at the fight's crew figure. If the fight also draws that mate at its crew spot, he shows twice: hide the fight's copy while the card plays, or accept it.
- Sky things are in the `back` layer (the `bg` layer is keyed out by the fight). Darkness uses `c.dim` (lantern, moonfall, undertow, kuroshio, marrow, biscuit, moonfall): the fight turns it into a veil.
- Hit fills are off (`white: 0`); deaths used: lab (gulls, carried up), sink with a salt tint (salt), launch, sink (lantern, biscuit), star (moonfall, vesper, fathom), bounce (knox, nettle), split (kuroshio), shatter (marrow). HIT form: the painters follow `posAt`, so after SPLIT's unkill the gulls let go, the salt shell stops, the jaws open again, the claw opens.

## Checks (2026-12-17 ~07:00 UTC, shoot.js, Chromium 1280x720)
| key | SPLIT asHit / asKill | needs | real ms | grid (3 frames, lab 5x) | painter colours |
|---|---|---|---|---|---|
| cf/gulls | yes / yes | none | 1820 | 100 / 100 / 100% | 5 |
| cf/salt | yes / yes | crowd note | 2110 | 100% x3 | 5 (+ the tinted sprite) |
| cf/undertow | yes / yes | crowd note | 2190 | 100% x3 | 7 |
| cf/lantern | yes / yes | crowd note | 2820 | 100% x3 | 22 |
| cf/moonfall | yes / yes | crowd note | 3030 | 100% x3 | 14 |
| cf/knox | yes / yes | none | 2160 | 100% x3 | 4 |
| cf/vesper | yes / yes | none | 1990 | 100% x3 | 15 |
| cf/nettle | yes / yes | crowd note | 2070 | 100% x3 | 11 |
| cf/fathom | yes / yes | none | 1970 | 100% x3 | 9 |
| cf/kuroshio | yes / yes | crowd note | 2320 | 100% x3 | 7 |
| cf/marrow | yes / yes | none | 2580 | 100% x3 | 10 |
| cf/barnaby | yes / yes | crowd note | 2640 | 100% x3 | 9 |
| cf/biscuit | yes / yes | crowd note | 3060 | 100% x3 | 26 |
"crowd note" = SPLIT's "3 foes in the clip: maps to a crowd of 3" (information, not a repair). Grid: tools/pixelgrid.py on the main-object box at 35/55/75% of the length, grid 5 (the lab shows 5 screen px per art px); everything is drawn on the 256x144 art canvas, so it is whole pixels by construction. Painter colours = distinct fill colours the clip's own painters use over those 3 frames (all < 64); the scene crop holds 22-107 colours because it includes figures and sky.
Page: 13 list buttons clicked, AS HIT and AS KILL played on each, PLAY ALL: 0 page errors, 0 failed requests, 0 people errors, 60 fps.

## Fix pass (one round, after looking at every strip and the sheet)
gulls were dark scribbles -> bigger 9x5 birds, 3 wing frames; salt statues were near-white -> a lighter stone tint, the dithered puff removed; undertow's arm dissolved into block noise -> it now falls flat into the deck; lantern jaws read as a slab -> a domed head, a big gold eye, lit snout, bigger teeth, jaws sink fully; moonfall vanished in one frame and a body fell on the captain -> the moon sits crushed through the hit-stop, 14 bigger rocks, the row flies off as stars, key frame = the moon; knox's anchor hung mid-air -> it rises and goes; nettle's jellies were 7 px -> 9-11 px, hat on her head; fathom's ghost crawled -> it leaps out of the captain; kuroshio's line went through the captain -> starts in front of him, thicker; marrow's claw was a small snake head and drifted after the kill -> thick bone arm, 14-px palm, 34-px talons, stays where he was crushed; barnaby's harpoon was thin -> 1.5x, the row flies clear; biscuit read as a cat -> a domed baby kraken with tentacles over the rim, a real eye (pink iris, slit pupil) higher up, a bigger biscuit.

## Weak points (blunt, weakest first)
1. SALT STATUES: the statues are a pale tint of the enemy sprite; in a still they still read close to a washed-out silhouette, and the crumble is the engine's sink (they slide into the deck), not cracking salt.
2. SNACK TIME: Biscuit himself is 20 art px and reads as an egg in a bucket at fight size; the giant eye is half hidden behind the elite and the tentacles.
3. CHECKMATE and STING OPERATION are small for EPIC: reticles and jellyfish are 9-24 px; the screen share is about the same as GULLS (UNCOMMON).
4. Rarity length ladder is not strict for crew: KNOX (RARE) 2.16 s is longer than the EPICs (1.97-2.07 s).
5. Numbers overlap when three land together (kuroshio, biscuit, moonfall); the fight strips the clip's numbers, so this is lab-only.

## Not checked
The real fight page (slice.js wiring, clipFigs redraw, the veil, a boss as target), the HIT/KILL forms frame by frame (only played in the lab and analysed), any window size but 1280x720, a second judge. No sound (none made).

## Hard to port (background only)
The jaws, moon, rocks, fist, claw arm and tentacles are rasterised per pixel every frame (pre-render rotation / growth sheets); the salt climb and Fathom's ghost use tinted copies of sprites; the gulls are 30 small pieces.

## Brief 310-A (2026-12-17, Opus 5.5 helper): the 13 moves IN THE REAL FIGHT
Backups: crewfruit.js.bak-310, index.html.bak-310, shoot.js.bak-310; slice2/slice.js.bak-310, crewdeck.js.bak-310 (unchanged), crew-robot.js.bak-310.

### What was wrong (found by reading the code, then seen in the fight)
- The BLUE FISHMAN / second cast: SPLIT builds every clip with the stand-in id 'recruit'; the fight then swaps each foe's sprite, but deaths cut FROM a sprite at build time (split halves, shatter blocks) kept the recruit (ONE STROKE's halves = the blue fishman). And every cf clip always had 3 foes at clip x 142/180/218: with fewer enemies the extras were drawn as clip-only figures; with 3 they stood 38 px apart (the fight's are 60) = the cast bunched.
- The mate was drawn at clip x 46 (in the gap, beside the captain) and the captain dashed into the gap too: the bunching. The deck figure vanished 200 ms early (hidden during the pre-dash).
- Three enemies span more than the clip's 256 art px canvas; the third was left out of the card (others filter < 250).

### What changed
- crewfruit.js T(): reads `CREWFRUIT.stage` (set by slice.js only while it builds a cf clip): n enemies (1-3) at their real clip x, the captain's home (crew moves: he stays home), the mate's deck spot and feet line (M() eases the mate's feet onto it), a boss target lifted to the Warden's chest. Lab without it = as before. Every 3-foe assumption removed (salt, nettle, barnaby). raster() draws -260..W+260.
- slice.js fire(): sets the stage, builds, clears it; re-cuts sprite deaths from the live sprite (reSprite); cf clips are drawn in THREE passes (the same frame moved +256 / -256 art px: our deck on the left, the far enemy on the right) by shifting the engine canvas' setTransform for that pass; keyClip finds the key from 9 edge pixels (a tentacle on the corner made a red veil box); a crew move: no pre-dash, the captain stays, the deck mate is hidden only while the clip draws it; a cf clip on the Warden plays whole (not fx-only); cf kills keep their own death (no rare EXT death over salt slabs / halves); numbers of one cf clip are staggered by enemy (0 / 34 / 12 art px) and the group total sits 56 px higher.
- SALT STATUES redone: the statue is the enemy's own sprite re-cut into 4 flat salt tones (outline kept), cracks (filled, 2-3 art px, a lit running tip, salt dust) run from the chest over 420 ms, then the crust breaks into 7 jagged slabs that fall, bounce and lie on the deck. KILL: he is gone with it; HIT: he staggers out of it.
- SNACK TIME redone: Biscuit = the crew page's own sprite (C276.drawMate, 31 art px; crewfruit/index.html now loads crew/art pix/rigs/mates); the giant eye (84 x 60 art px) rises out of the sea BETWEEN the ships in full view, arms rise right of it and from behind, drag the row down; dim 0.55, 3.0 s (longest crew move).
- CHECKMATE bigger: reticles 19-36 px, marks 8, X per enemy 48 px wide, then ONE giant X across the whole row, a taller board. STING OPERATION bigger: half the jellyfish drawn at 2x size on the same 1-px grid, the hat bursts big (rings 48/30).
- Rarity labels = the game's ladder (GULLS RARE, SALT EPIC, UNDERTOW LEGENDARY, LANTERN MYTHICAL, MOONFALL CALAMITY); sheet.png regenerated.
- AFK (slice.js PROG): doubloons EARNED (coins setter, positive steps) over active real ms (not paused/held/defeated, tab visible; x speed), both decayed with tau 15 min; saved in PLAYER.fight.afk; PLAYER.afkPerHour = round(0.15 x rate) with every PROG save once 60 s are measured. SLICE.test.afk().
- MARROW's arm thicker (6-11) and arched higher over the long reach; KUROSHIO stops past the Warden (last + 64).

### How to repeat
`node docs/redesign/v3/fxkit/pages/fight/lab/slice2/crew-robot.js <out> http://127.0.0.1:8765/ [all|decks|moves|afk]` (ONLY=kuroshio,salt-kill for a quick look). Outputs mv-<id>-<form>.png, mv-sheet.png, reel.mp4, crew-robot-moves.json, crew-robot-afk.json. Grid in the fight: scratch grid.js (pixelgrid.py grid 2 on PNG crops, numbers off).
- Real-fight outputs of the final run (2026-12-17): realfight/ (mv-<id>-<form>.png strips, mv-sheet.png, reel.mp4 49 s, crew-robot-moves.json 28/28 ok, crew-robot-afk.json).
