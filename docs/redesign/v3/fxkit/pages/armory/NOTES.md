# ARMORY (pages/armory)

## Brief 293 THE FORGE + 294 the pulled weapon (2026-12-17, Opus 5.5 helper): read this first
- FORGE button (left, under EQUIP) + three chips (UPGRADE +N / ENCHANT / GRADE) open the forge panel over the rack (same page). Tabs: UPGRADE, ENCHANT, GRADE (= the old REROLL GRADE + LOCK box, moved unchanged). RACK X closes it.
- Files: forge-data.js (EVERY cost and chance: window.FORGE_DATA), forge-art.js (drawings copied from the economy page econ2, redrawn 1.5x on the 2-px grid: window.FART), forge.js (the panel: window.AR_FORGE), forge.css, reel.js (films shots/forge-reel.mp4). armory.js changed (c2 weapons, plus in power, forge hooks). Backups: *.bak-293.
- UPGRADE +0..+10 = ECONOMY-B 3a x RARITY_MULT (MYTHICAL x8): +1..+5 certain; +6 80 / +7 65 / +8 50 / +9 40 / +10 30 %; a fail keeps the level, HEAT +10% per fail (notches + SURE BY TRY N), reset on success; SURE HAMMER = items.hammer, else 60/100/160/240/400 gems. +5 and +10 need one boss HEART (any items.heart_*), spent only when the level lands; with none: BEAT A BOSS FOR HIS HEART + FIGHT (SHELL.go('fight')). POWER = DMG x GMUL x (1 + 0.06 x plus).
- FAIL look = THE TIDE grammar: hit at 0.47 s, the bar rises to 33% (to 0.8 s), holds 300 ms, falls back (1.1-1.42 s), steam, "+N HOLDS", a heat notch lights. Success: the bar fills, +N+1 slams in, flash ring. A tap on the stage after 0.6 s skips to the result.
- ENCHANT I-III, chosen not rolled, on one of HARBOUR WARDEN (SHACKLE), LANTERN MAW (GHOST-FIRE), NARWHAL (FROST LANCE): cost per rank 40/150/400 iron + 1 black pearl + 20k/80k/250k doubloons (B 3b; iron stands in for the boss material). I = rim + flames, II = a filled trail on each swing, III = THE HAUNT: the boss's ghost (helm / jaw / horn) leaves the blade and bites. Drawn on the armory's big weapon every time (loops every 3.4 s). A different boss REPLACES the enchant at rank I.
- SAVE (PLAYER.weapons[i]): plus 0-10, heat (fails at the current level; NEW field, please add to DATA-CONTRACT), enchant {boss, rank}; power recomputed. Items spent: iron, black_pearl, hammer, heart_<boss>.
- TEST SEED (REMOVE for the real game; forge-data.js FORGE_DATA.SEED): ONLY with ?dev=1 or ?forgeseed=1, once (items.forge293): 3 hammers, 3 black pearls, 1 heart_warden, 2,000 iron, +2,000,000 doubloons. Raised from the brief's 2 pearls / 400 iron, because MYTHICAL x8 prices need ~1,700 iron and 3 pearls for +7 and enchant III. A NEW GAME gets nothing.
- 294: weapons 'c2_<rarity word>' (the fight's boss chest) are listed and drawn with the reveal's own picture (fight/lab/slice2/chest2/weapons/<key>.png): big view upright at 2x (4 screen px per picture px), rack and captain's hand turned 90 degrees at 1x, anvil 2x. Never swapped for an m4 weapon; unknown ids stay in the save (not shown). The big panel opens on PLAYER.equipped.weapon.
- Checks: node docs/redesign/v3/fxkit/pages/armory/check.js (old checks + the forge on ?game=1&fresh=1&forgeseed=1 + the NOONBLADE); node .../armory/reel.js. Strips: shots/strip_fail.png (16 x 50 ms), shots/strip_haunt.png (16 x 100 ms). Stills: c2_noonblade, c2_noonblade_anvil, forge_plus5, forge_fail, forge_haunt, forge_scene_haunt, forge_need_heart.
- pixelgrid (grid 2): anvil 100% / 11 colours, hammer 100% / 10, bar 100% / 4, haunt ghost 100% / 17, NOONBLADE big 100% / 35, on the anvil 100% / 21.
- Weak: the c2 picture in the big view is 2x (a 4-px pixel beside the 2-px scene: a mixel). The reel forces the +6 fail and success (AR_FORGE.test.force). Iron stands in for each boss's material. The Narwhal and Warden ghosts were looked at only as small card heads, not in a full HAUNT strip. The upgrade moment plays inside the panel, not full screen. No relics or cores (B 3a) are used.

## Before 293 (brief 280 JOB 2, 2026-12-17, Fable helper)

## Brief 289 (2026-12-17, P3 page side, the one game): read this first
The rack is PLAYER.weapons and EQUIP writes PLAYER.equipped.weapon (fxkit/game/DATA-CONTRACT.md); LOCK charms are PLAYER.items.lock (the store sells them for 40 gems). The mock list seeds only a lab page with no weapons; a NEW GAME (?game=1) shows the starter cutlass only. persist:true, ?fresh=1 for robots. check.js: fails [], errors [].
Backups: *.bak-289. The game walk for all eight pages: node docs/redesign/v3/fxkit/game/p3-pages-walk.js.
His words: "Armory as a sub-page is nice." (275) "Whetstone can be something on the armory page no, when you look at a weapon?" (275) "if you reroll you cant get worse, like why? We have to monetize ALOT." (275) "I like the Tide the most as a look" (278).
Open: http://127.0.0.1:8765/fxkit/pages/armory/index.html  switches: ?tab=mine|all ?sel=<weapon id> ?gems=N ?locks=N ?fast=1 (no film) ?noshell=1. Not published.
Files: index.html, armory.css, armory.js (window.PAGE_ARMORY), check.js (robot + stills), shots/.

## ALL DATA IS MOCK (knobs at the top of armory.js)
The 11 owned weapons and their grades, the weapon in hand, 2 LOCK charms, the reroll price (10 gems), the row prizes (5 to 300 gems). POWER = MODEL4.DMG x GMUL, the grade odds = MODEL4.GODDS (15 / 20 / 22 / 20 / 13 / 7.5 / 2.5 %, they add to 100). The weapon list = MODEL4.POOL (27 weapons, 7 rarity rows).

## What is on the page
- LEFT, the weapon you tapped: large on the dusk deck, the captain holds the same weapon, the GRADE letter as tall as the weapon in THE TIDE's colour, the rarity, the name, POWER, and the gap to the weapon in hand (green up / red down). EQUIP is the one gold button; the captain cheers.
- REROLL GRADE (lime, gem price) with the seven odds above it and the LOCK CHARM switch beside it (count shown). It plays THE TIDE (tide.js) with the real weapon, SKIP after 1 s, then a result card: old grade > new grade, POWER before > after, BETTER / WORSE / SAME / LOCK CHARM KEPT YOUR B. The new grade replaces the old one and can be worse. A charm is used only when the roll is worse. Out of gems: the button says NEED 10 and sends you to the STORE.
- RIGHT, MY WEAPONS: a wooden rack, 5 x 3, sorted by POWER, rarity colour on the board, grade + POWER on the shelf plate, IN HAND tag, empty pegs that answer.
- COLLECTION: 7 rarity rows (wheel, arrows, keys; whole rows), every weapon as a silhouette until found, a chest (CHEST4) per row that opens and pays gems when the row is full. COMMON is full in the mock, so one CLAIM waits.
- HAT, COAT, CHARM: three locked tiles, "LATER".
Every visible thing answers a tap.

## Reused (nothing redrawn)
Weapons: the m4 rasteriser (M4.raster + M4ART), baked natively at each size, so no image is scaled or rotated. Captain: people.js, weapon put away, the m4 weapon drawn at his hand (my own copy of the m4 grip probe, so the dojo engine is loaded but never started). Chests: CHEST4. Deck: reveal4v2 deck-sky/deck/us. Grade film: tide.js. Numbers: model.js. New: only the page layout, three 9-px icons (gem, lock) and the big letters (the game font cut to hard pixels).

## Invented (ask him)
LOCK starts ON when you own a charm. Row prizes are gems from a chest. SKIP on the film. The row order (rarest on top). A not-found weapon shows its POWER range.

## Weak (blunt)
- The captain is 116 px tall (the game's 2x size): the big weapon and the letter carry the panel, he does not. A bigger captain would break the one-pixel-size rule.
- THE TIDE gets the real weapon by wrapping TEMPER.variants[1] at run time and building the fill order by row (guard line fixed at 22 %): odd shapes (helm disc, anchor, mainmast) fill bottom to top and were not looked at. Only the LODESTONE MAUL was watched.
- The film's own captain panel grins on a C even when C is worse than before; my card then says WORSE.
- UI text is browser text (smooth edges) over pixel art, as on RANKS.
- Large weapons are baked small on the rack (the anchor and the mainmast lose detail). Weapons with states (spyglass, fanfold) show only the closed state.
- Grade letters share the rarity colours (THE TIDE's ladder): a gold B on a purple board can confuse.
- Row prizes pay gems only; the chest is a picture. Where a real chest would go is not decided.
- No opening animation; the film cannot be watched in a hidden tab (TIDE limit).

## Checks
node docs/redesign/v3/fxkit/pages/armory/check.js : real clicks on every button, the four reroll outcomes, the gem and charm arithmetic, claim once only, wheel and arrows, a 200-click fuzz, one full TIDE film and one skipped, fps. Last run: fails [], errors [], 61 fps.
pixelgrid.py (grid 2): scene 96 %, captain 100 %, big weapon 100 %, grade letter 100 %, rack 88 %, collection 85 %, chests 91 %: all PASS (the off-grid runs are the text).
Stills (1280x720) in shots/: main, pick_lodestone, pick_rustcut, in_hand, equipped, result_better, result_worse, result_kept, no_gems, collection_top, not_found, collection_end, claimed, tide_1, tide_2, tide_3, tide_result, tide_skipped.
Not checked: every weapon inside THE TIDE, a real person's eye on the film at speed, more than 15 owned weapons (the rack then scrolls with the same rail, untested).

## Brief 310-C (2026-12-17 07:58 UTC, Opus 5.5 helper): a new player's page tells the truth
Backups *.bak-310. Shots: fxkit/game/310c-before.png / 310c-after.png (?game=1, 1280x720).
- MY WEAPONS: empty slots show the weapons still to find (low rarity first) as dark silhouettes with a rarity rim, ? and SEA 1 BOSS; tap = select + where it drops. check.js updated (find_<id> replaces empty12). Silhouette canvases 100% on the 2-px grid.

## Brief 316-P2 (2026-12-17 08:45 UTC, Opus 5.5 helper): page-gate fixes
Backups *.bak-316. Stills before/after: docs/reviews/2026-12-17-pagegate-run1/fixes-p2/<page>-<state>-before|after.jpg; measured-after.json there. check.js fails [] after.
- A GIANT weapon (M4ART[id].big: anchor, mainmast, whale) is no longer drawn in the captain's hand on the scene: at his size it covered him; the big copy beside him is the one copy.
- Weapons to find say how often they drop, from the live chest tables (MODEL4.TYPES x finalDist, no luck): '1 IN 10 CHESTS' (common/uncommon) up to '1 IN 1.9K CHESTS' (calamity); the tap names the chest type where it is likeliest. Was 26x 'SEA 1 BOSS'. check.js regex updated.
- HAT/COAT/CHARM 'LATER' colour #6E7CA8 -> #8E9CCA (was 4.46:1).
