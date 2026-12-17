# DECK staging: "the deck fight with a loot fountain" (brief 029, toy-maker, 2026-12-14)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/cast/deck/index.html (server: `cd "/home/user/Ny mappe/docs/redesign/v3" && python3 -m http.server 8765 --bind 127.0.0.1`).
Files: `index.html`, `toy.js` (everything; all numbers in `KN` at the top), `strip.js` (strips), `check.js` (the numbers), `shot.js` / `shot2.js` (dev screenshots), `strips/`.
Copied and changed (read-only sources): `../../seatoy/toy.js` (helpers, sprite cache, hits, the four skill clips, B-speed farming), the fishing page's sounds (`sea/out/sfx`, at most 0.3 volume), PEOPLE for every figure.

## What it does (90 s, opens already fighting, no menu, no text)
- Side view on the deck, hero left at 30% of the width, the mast and its lantern behind him. Boarders wait crouched on the far rail (you see the next two, a violet variant included) and leap onto the deck one after another; about 1.5 kills a second.
- THE LOOT FOUNTAIN: every kill sends 3 to 6 coins UP out of the enemy; they scatter and fly to the counter. About every 8 to 12 s a kill bursts an orb that rises and hangs in a COLUMN that climbs the ladder one colour at a time (white, green, blue, purple, gold) and stops at the true rarity, each step a ding; epic and up dim the world, legendary plays in slow motion; then it opens (the item, coins), then maybe a second luck (it trembles, then GOLDEN x3 / SHINY x5 / GIANT x2) and it flies into the book. Once (after 0:30) a MYTHICAL drop stops the screen: paper-and-ink freeze, only the pink column and its rays in colour, then it opens in full colour.
- Four icons bottom right (style, weapon, fruit, ultimate). A ready icon waits 1.2 s for a tap (`KN.autoGrace`), then fires by itself. Small skills have no shout; TIDE BREAKER (ultimate) and the rolled STORM CALL dim the screen and shout.
- 0:40 THE ROLL: the next kill drops a chest onto the deck; the world dims; four locks: three burst (blue, purple, GOLD), the skull lock rattles and holds (near miss), the lid blows, a gold column, the storm fruit rises and flies into the fruit slot; the very next boarder gets STORM CALL (four bolts walking at him, inverted frame, 777). Tap the chest to skip to the next beat.
- 0:60 THE SEA BOSS: a ship on the top bar sails toward a skull, one kill at a time; full = a band slides in: your face, 1250 in gold vs his 1000 in red, two bars; then Brasswick leaps aboard (shake). He is beaten in about 10 s; TIDE BREAKER with its cut-in finishes him; a legendary drop (GIANT) and a coin rain.
- 1:18 THE SEA KING RAID: the clock (top centre, from the first frame) runs out; the sky turns to storm; the Sea King's head (drawn in code: crown of bone, red frill, teeth, barbels) rises over the rail and roars; five other heroes run on from the left; one bar; six faces under the book. Every hero throws slash waves; the fake players and your taps (anywhere on the scene) are TAP STRIKES that build a chain of five pips; at x5 "x5 CHAIN": six face panels, freeze, all six leap and strike (15600). He sinks; a big chest lands where he was; it opens into one drop for each hero (yours to your book).
- Book corner (top left): pips for drops by rarity (5), second lucks (3), violet variants (3); each new one flies to its pip.

## Numbers (`check.js`, 844 x 390, 2026-12-14 19:58 UTC; repeat: `node docs/redesign/v3/fxkit/pages/fight/lab/cast/deck/check.js`)
- Cold start, untouched, 95 s real time: 90 kills (1.47/s in the farm), coins 4204. Column drops: uncommon 2, rare 4, epic 3 (1 shiny), legendary 4 (1 giant, 2 shiny), MYTHICAL 1 (includes the boss drop and the raid chest's six). Roll 40.2 s, storm skill fired 43.7 s, boss card 62.3 s, boss won 73.2 s, raid 78.9 s, 1 crew cut-in, Sea King down 88.5 s, raid chest 90.9 s. Book 5/5 rarities, 2/3 lucks, 3/3 variants.
- fps (5 s windows): 50 to 60, mostly 60. Page errors 0, engine errors 0. Most words on screen in one frame: 2. Smallest text: 26.9 CSS px (damage digits, 10 art px).
- Clicks: 0 dead of 48 real mouse clicks (4 skills x3, book, a hanging drop, roll chest x4, skills during the roll, 15 raid taps, a skill during the raid, the raid chest). Fire on ready: style 144 ms, weapon 427, fruit 176, ult 312. With taps: 2 crew cut-ins.

## Weakest first
1. THE RAID IS A CROWD: six 58 px heroes in about 150 px of deck overlap into one mass (worse at 16:9, where the world is 256 px wide). Hard to see who is who; only the face row and slash colours separate them.
2. Skills on tap: the auto-player now waits 1.2 s on a ready skill. That makes taps count, but a player who never taps gets skills 1.2 s later than before.
3. Screen flashes (dithered colour over everything for 50 to 120 ms) look harsh in stills; fine in motion, not judged by a fresh eye.
4. The boss (halved Brasswick) stands over the icon row at 16:9; the icons cover his feet.
5. The queue on the rail reads as a clump of two figures at times.
6. Numbers: shown only on kills, skills, taps and the big raid hit; swing hits in the raid show sparks only (on purpose), so the raid bar is the only measure of the many small hits.

## Hard to port to Roblox
The Sea King head is drawn pixel by pixel at load (would be 3 pre-made images + a white copy). The column halo, the paper-and-ink freeze (needs an ink copy of every visible sprite frame), the cooldown sweep and dithered flashes are per-pixel. Shake, fly-to-counter, panels, rings as sprite sheets are fine.

## Not checked
Sound by ear (headless; files and volumes only). A real phone (only a 844 x 390 browser viewport). Runs past 95 s (the raid clock then says 30:00 and the farm goes on; no second roll or boss). Whether the 1.2 s grace feels right.
