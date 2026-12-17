# TIDE PASS: fix round (2026-12-17, after the planner's review of the 284 build)

## Brief 289 (2026-12-17, P3 page side, the one game): read this first
The 30 tiers and the quests come from rewards-286.js (a copy of docs/atlas/economy/rewards-286.json); each cell uses an existing icon. A claim pays the wallet and PLAYER.items (skills to PLAYER.skills.own); premium cells are BOUGHT (PLAYER.itemsBought, gemsBought) and a bought LUCK or REROLL cell says ODDS SHOWN WHEN USED. The pass now keeps its state between visits (persist), the store's BATTLE PASS PREMIUM unlocks it, a NEW GAME starts at tier 1. Quests: 3 daily (+10 gems each) and 5 weekly, progress MOCK except the daily haul. check.js: CHECK PASSED.
Backups: *.bak-289. The game walk for all eight pages: node docs/redesign/v3/fxkit/game/p3-pages-walk.js.

Read this block first. The older notes below describe the build before this round.

## What changed
1. SEASON pill: all stickers are now flat boxes sized from the measured text. "SEASON 1 ENDS 14 JAN 2027" sits inside its pill on every screen.
2. The "7 READY NOW" sticker is gone. The count is one plain line over the button: "7 REWARDS READY IF YOU UNLOCK".
3. Ladder: tiles are wider (x 996 to 1268). Each tile holds its number, the free prize, the premium prize and two short names. The "you are here" bubble sits LEFT of the rail and never covers a tile. One claim marker per tile: a gold frame and a gold "!" under the number.
4. THE GHOST SHIP is a new sprite (kit.js ghostShip), drawn at 4 px per art pixel, the same as the cards. Dark hull, ghost-green rim, eight lit portholes, cabin windows, lanterns with haloes, torn sails with seams, a reef band, patches, holes and a ragged hem. Progress: she RISES out of the sea. An even climb to tier 29, and the last tier is the breach (pass.js rf). What is under the waterline is a dark shape.
5. Lighthouse and dice icons redrawn (kit.js DRAW.skill, DRAW.reroll).
6. CHEST ODDS: dropped on the coordinator's word (owner 287, DECISIONS 2026-12-17 04:04). The pass gives NO weapons and NO weapon chests. Every chest in both tracks was replaced by a fixed reward: gems, rerolls, luck potions, pearls, iron (a material). The offer says "ALL FIXED, NOTHING RANDOM". The amounts and the material name are PLACEHOLDERS until docs/atlas/economy/rewards-286.json lands. LIGHTHOUSE (free 20) and GHOST FLEET (premium 30) stay.
7. Text: every string is set at 24 px on whole pixels, cut to hard pixels with a 2 px ink edge; big text is the same sprite at x2. That is what moved the pixel grid.
8. MOTION: shots/pass-reel.mp4 (1280x720, 19.2 s, real clicks) and shots/pass-reel-sheet.png (8 frames). Small claim in place, the RARE show, the climb to 29, a quest tips 29 to 30, GHOST FLEET claimed.

## Checks (how to repeat)
- node docs/redesign/v3/fxkit/pages/pass/check.js : 0 fails, 0 page errors, 0 console errors.
- python3 tools/pixelgrid.py shots/main.png 0 60 1280 644 : 86% (was 63%). tier15 86%, tier30 88%, quests 87%, map 81%.
- Reel: node reel script (Playwright recordVideo, KIT.test.set jumps the tier), then ffmpeg to mp4.

## Faults still seen
- The sails are busy at full size; they read as torn cloth, but a hand pass on each sail would be better.
- At tier 7 only the mast tops and one sail are out of the sea. It reads as "a little", which is true, but it is a small picture.
- The reel is 19 s, not 15: the two shows have their own lead time.
- The chain in the claim show crosses the rarity word.
- The fleet icon on the tier 30 card and in the offer is a coarse small ship (4 px grid on a 31 px sprite).
- The season map is 81% on the grid (its ring path and islets are older art).
- ?alt=1 was left as it was; it still uses the old galleon, so the two takes no longer share a ship.

# BATTLE PASS final, SEASON 1: THE GHOST FLEET (pages/pass, brief 284b, 2026-12-17, helper)

His words: "but also run a few runs of polishing, trying different stuff when making pages" (284). "Leaderboards is basically perfect, so easy to understand" (280): the bar is pages/ranks/.
Not published. Nothing costs money: the lime pill ends in a DEMO toggle ("DEMO: PREMIUM UNLOCKED. NOTHING WAS BOUGHT.").

Open: http://127.0.0.1:8765/fxkit/pages/pass/index.html
Switches: `?tab=quests|map`, `?alt=1` (the alternative main screen), `?tier=n&xp=m`, `?sel=n`, `?premium=1`, `?dev=1` (shows +1 TIER TEST), `?fast=1` (robots), `?noshell=1`.
Files: `index.html`, `pass.js` (the page: tabs, REWARDS, QUESTS, SEASON MAP, the alternative), `kit.js` (the engine: 60 rewards, pills, candy cards, the claim show, the offer, the film), `check.js`, `shots/`.
Backups: `lab/round266/` (the round-266 track page, still opens), `lab/c274/` (the three concepts of brief 274).
Check: `node docs/redesign/v3/fxkit/pages/pass/check.js` from the project root. Last run: `CHECK PASSED: 0 page errors, 0 console errors` (real clicks; 360 random clicks over the four screens).

## What it is
- Base: RAISE THE FLEET. The ghost flagship lies sunk; the ghost-light line climbs her one notch per tier. The line runs out to a gauge with the six milestone tiers (free prize | premium prize).
- From LOOT WALL: the candy claim cards. One tier at a time, its FREE card over its PREMIUM card, the prize bigger than the card, one line of what it is, one button. Arrows or a gauge tile change the tier.
- From THE CHASE: the SEASON MAP tab. All 30 tiers on one sea chart, your boat on the ring, the fleet in the fog. Tap a ready islet to claim it. A claimed islet shows a green flag (the faded pictures are gone).
- QUESTS tab (his 275: a tab here, not a page): DAILY and WEEKLY, five each. A quest pays pass XP only; the XP flies to the bar and the light climbs the ship. GO sends you to the page of the task.
- ONE lime thing per screen: PREMIUM 449 with the Robux mark. Every free CLAIM is gold.

## Premium carries POWER (his Q3, DECISIONS 2026-12-17 02:44)
- PREMIUM track: 5 chests (DIAMOND 5, RUBY 10, DEEP-SEA 15 and 20, KRAKEN'S 25), 12 rerolls (fruit and crew), 5 luck potions (up to LUCK x10), 13 looks, and the GHOST FLEET mythical skill at tier 30.
- FREE track: 6 chests (REGULAR 3, GOLD 5, DIAMOND 10, RUBY 15 and 25, DEEP-SEA 30), the LIGHTHOUSE rare skill at tier 20, 2 rerolls, 4 luck potions, Beli, gems, emotes, titles, a pet.
- The offer says it plainly: "PREMIUM GIVES POWER: A SKILL, CHESTS, REROLLS AND LUCK", "YOU STILL PLAY UP TO TIER 30. NO TIER SKIPS ARE SOLD", "7 REWARDS ARE YOURS THE MOMENT YOU UNLOCK" (a true count). "ENDS 14 JAN 2027" is the season's real end. No countdown, no struck-out price.
- The offer opens only on the player's own tap; after a claim the page names the next FREE tier.

## The claim
- COMMON and UNCOMMON pay in place: a burst, the amount floats, Beli and gems fly to the purse. No cut, no rays.
- RARE and up (and every chest): a cut to the deep, the prize is winched up on a chain, lands, rays in its rarity colour, the name, CONTINUE. Chests say LUCK xN (never odds).
- GHOST FLEET: she rises out of the sea under a dusk sky with two more ships; WATCH HER FIRE plays the real skill clip. LIGHTHOUSE has WATCH IT too.

## The alternative take (shots/main_vs_alt.png)
`?alt=1`: the ship small on top, five tiers at once as a row of cards, each with its premium twin.
I would ship the FINAL. The alternative shows more tiers at a glance, but the prize shrinks to a third of its size and the page becomes a card wall; the season map already gives the whole-season view.

## Pixel grid (tools/pixelgrid.py, shots/main.png, grid 2)
- Whole page box: 63% FAIL. The same measure on pages/ranks/shots/main.png: 54% FAIL. Text outlines and the flat glow rings break the count on both.
- The gauge (1040,130,1270,640): 81% PASS. The ship (440,160,1030,640): 64%. The cards (16,180,420,550): 54%.
- Sprites are drawn at 2 px per art px (ship, gauge icons, islets) and 4 px (the card prizes, the offer). The claim show is 6 px on a cut field.

## Mock / invented
All numbers (1,000 XP a tier, 449, quest XP, which reward sits on which tier), the weekly quests, the split of the premium track, LIGHTHOUSE as the free rare skill (it is a real RARE skill in pages/skills), the wording. Daily quests are the demo player's own tasks (state.js). Chest LUCK xN is CHEST4.TYPES[].luck.

## Weak (blunt)
1. Premium chests are paid random rewards. Roblox wants the odds shown before the purchase. CHEST ODDS on the offer is a placeholder line, not a table. It must be real before this is sold.
2. The galleon is the round-266 procedural drawing, plainer than the ship in the real skill clip. At tier 7 the lit part is a band on the hull; she looks her best from about tier 12.
3. New icons are quick 32-px drawings: the reroll dice, the lighthouse (rough at 6 px in its claim).
4. Two sprite sizes on the main screen (2 px ship and gauge, 4 px card prizes).
5. The gauge tiles carry no names, only two pictures; when everything is ready the CLAIM stickers pile up.
6. One claim show for every big prize; the Kraken's chest has no event of its own.
7. Quests are mock progress; GO relies on the shell's routes. Nothing persists beyond the tab.
8. The stickers' tilt is a 2-px shear; long ones look stepped.

## Not checked
No fresh stranger. No frame rate. No 30 fps dump of the claim. The seat notebook was not updated.

## Brief 310-C (2026-12-17 07:58 UTC, Opus 5.5 helper): a new player's page tells the truth
Backups *.bak-310. Shots: fxkit/game/310c-before.png / 310c-after.png (?game=1, 1280x720).
- AFK pays PLAYER.afkPerHour, else 2,900 (not 50,000); hoard lines show the amount. Hot reward title: the '!' goes on the second line ('AFK GAIN!'), title kept clear of the FREE badge. NOT DONE: LIGHTHOUSE (beacon) still goes to skills.own: it is not one of the contract's 5 fruits; the fight (CREWDECK.FRUIT) and ROLLS (FR, art) cannot show it.

## Brief 316-P (2026-12-17 ~08:30 UTC, helper P1, Opus 5.5): the page gate's top 3
Backups *.bak-316 (pass.js, kit.js and check.js unchanged). Stills: docs/reviews/2026-12-17-pagegate-run1/fixes-p1/pass-*.jpg.
- ONE gold NEXT: one ready = the card's CLAIM; 2+ ready = CLAIM ALL is gold and the cards' CLAIM turn navy. While a claim waits, PREMIUM 449 steps down (224x42, no bob, lime kept); its line is "1 MORE PRIZE WITH PREMIUM" (grey while a claim waits).
- SHE is seen: the "29 TIERS UNTIL SHE RISES" line moved into the sky (y 290) with "THE GHOST FLEET (MYTHICAL SKILL) UNDER THE SEA"; the ship under the water is lit at 0.62 (was 0.3); WATCH HER FIRE / CLAIM ALL moved to y 528.
- The rising ship and the far ships are drawn as ghostShip(2) / (0.68) at 2 px (were (1) / (0.34) at 4 px: a mixel once she is visible). measure.py: 0 mixels.
- Prize lines in capitals ("2 H OF AFK GAIN: 5,800 DOUBLOONS"). The TIER chip and the TIER strip are labels now (navy, not gold/bright green): the eye went there first.
- check.js: CHECK PASSED. Still open: the card prizes are 4 px beside the 2 px ship (weak point 4 above).
