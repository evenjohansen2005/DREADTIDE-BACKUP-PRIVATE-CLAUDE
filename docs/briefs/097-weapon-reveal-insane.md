# Brief 097: THE WEAPON REVEAL, ROUND 2: it SHOWS how insane the item is (the weapon demos its own move, "+312% vs yours", splash freeze, size by power); two framings.
Written 2026-12-15 22:11 UTC by Opus 5.5 (brainstorm 59 section 6; my verdicts on brief 093; his entries 136, 156, 157). Helper: Opus 5.5, medium effort. Other helpers work at the same time in the same folder (094 chests.*, 096 kraken.*): never touch their files.
GOAL (one sentence, what he will SEE differently): when a weapon is revealed, he UNDERSTANDS in one second how good it is (it fights once in front of him, its power against his current weapon counts up) and a rare one gets a ceremony that looks stunning.

## His words (verbatim)
- "when you get the weapon, it should really show you how insane the item you got was, it should be REALLY good looking etc." (157)
- "and then the weapon reveal at the end must feel rewarding, and cool to look at. Perhaps \"Equip now\", with \"Collect\" to the side, like a lot of brainstorming here." (156)
- "someone might have a chance to get rare equipment like nr #3158 best sword in the game if you get my drift?" (136)

## Read first (only these, in this order)
1. docs/briefs/HIS-TASTE.md (pasted in your prompt), docs/briefs/COMMON.md, docs/DISLIKES.md.
2. docs/research/2026-12-15-brainstorm-59-chests-that-are-events.md section 6 (the 14 ideas; you build 1-8 and 14).
3. Round 1, which you start from: docs/redesign/v3/fxkit/pages/fight/lab/chest/finale.js, finale.html, NOTES-finale.md (READ ONLY; copy what you keep into your own files). MY VERDICT on it: F2 SHOWCASE was best (weapon ~3x on a dark field, the torn-sail card, the seal, "1 in N #0412", EQUIP NOW gold + COLLECT); FAULTS: at CALAMITY the rays were GREY on black (dull: the top tier must be the most colourful); the captain was tiny; F3 showed the weapon TWICE (stuck in the deck and big on the right).
4. How weapons and their moves work: docs/redesign/v3/fxkit/pages/fight/lab/swarm/m4-weapons/NOTES.md, page.js, weapons.js (each weapon has a signature clip clipS and an element/fx), and slice2/wpn.js (how the fight page rasterises and holds an m4 weapon). READ ONLY.

## Files you own (and ONLY these)
- NEW in docs/redesign/v3/fxkit/pages/fight/lab/chest/: finale2.js, finale2.html, NOTES-finale2.md, PNGs named finale2-*.png.
- finale2.js exposes window.FINALE2 = { variants: ['hero','altar'], play(ctx, item, opts, done), frame(ctx, item, opts, ms) } with item = { id (m4 weapon id), name, rarity 0..6 (COMMON..CALAMITY), grade 'F'..'S', serial, oneIn, mark (null | 'thunderstruck'), dmg, equippedDmg }; opts.variant; opts.drawBackdrop(ctx, ms) OPTIONAL: when given, draw over it instead of your own background (the next round puts you inside the chest-chain scene, so no hard cut); done('equip' | 'collect').
- finale2.html: buttons for variant, rarity (7), grade (7), mark on/off, "worse than mine" on/off, RANDOM WEAPON, REPLAY.
- Do NOT edit any other file.

## What to change (numbers are the spec)
1. SIZE BY POWER: COMMON / UNCOMMON at F-D: a 0.8 s toss into a bag at the bottom right, small name, no card. RARE: 1.5 s short card. EPIC: 2.5 s. LEGENDARY: 3.5 s with the splash. MYTHICAL: 4.5 s. CALAMITY: 5.5 s ceremony. A higher grade adds up to +20%. Print the measured time to the buttons for each.
2. THE DEMO (EPIC and up): the captain, drawn BIG (about 190 px tall, 1.6x fight size), grabs the weapon and plays its signature move ONCE (its m4 clip) at a target (a straw dummy or a wave): the weapon's real effect plays, and its damage number (item.dmg) pops in big type. If an m4 clip cannot run outside the fight page this round, fall back to a big swing plus the weapon's own fx, and say so in the report.
3. VS YOURS: "+312% DMG" (from dmg vs equippedDmg), counting up over 600 ms, green with an up arrow, next to the card. If it is worse: grey "-12%", and COLLECT becomes the gold button instead of EQUIP NOW.
4. SPLASH FREEZE (LEGENDARY and up): 600 ms freeze: speed lines in the rarity colour radiate from the weapon, the weapon huge at about 30 degrees, the captain behind it; then release.
5. THE CARD (keep F2's torn-sail card): name, rarity tag, the grade SEAL that SLAMS (it falls, dents the deck, cracks spread), "1 in N" in big type, the serial "#0412"; if serial <= 10 add a line "THE 3RD EVER" (with the real number).
6. ITS ELEMENT FILLS THE SCREEN: read the weapon's element/fx from m4's data: fire = embers rising, ice = frost creeping in from the screen edges, lightning = arcs along the buttons, water = spray; no element = sparkles in the rarity colour. FULL COLOUR always; CALAMITY is the MOST colourful (no grey rays).
7. ONE WEAPON ON SCREEN ONLY. EQUIP NOW: the weapon flies into his hand, he strikes a pose, a small "EQUIPPED" pops; COLLECT: the weapon shrinks into the bag at the bottom right with a puff. No click for 6 s: auto-collect.
8. MARK: if item.mark === 'thunderstruck': a "THUNDERSTRUCK" tag first, and blue-violet arcs crawl along the weapon for the whole card (a CODE overlay that works on any weapon, never a hand-drawn variant).
9. Two framings: A HERO (after the demo the captain stands big at the left holding it, the card at the right) and B ALTAR (the weapon floats over the open chest in a pillar of light, the captain reaches up; the demo plays when he presses EQUIP NOW). He picks.
10. Flash safety: never more than 3 full-screen flashes in any second.

## Do NOT
No sound, no phone, no image generators or paid tools, no thin line art, no second copy of the weapon, no new systems (no currencies, no shop), no edits outside the owned files, no publish.

## Check (desk 1280x720; run your OWN server: cd "/home/user/Ny mappe/docs/redesign/v3" && python3 -m http.server 8774 --bind 127.0.0.1, in the background)
- finale2.html -> page errors, console errors, failed requests all 0.
- Strips (16 frames over the run) to /tmp/claude-0/s/856526756403/scratchpad/b097/: HERO: COMMON F, EPIC C, LEGENDARY A, MYTHICAL S + thunderstruck, CALAMITY S; ALTAR: LEGENDARY A, CALAMITY S. LOOK at each enlarged and answer honestly: in one second, does a player understand how good it is? Is CALAMITY the most colourful and the coolest? Is anything grey, tiny or doubled?
- Print: time to the buttons per rarity, full-screen flashes per second (max), whether the m4 clip ran (yes/no, which weapons).

## Report (under 150 words, weakest first)
The weakest moment and why, the numbers, files changed, what you did NOT check. No praise. One round, then stop.
