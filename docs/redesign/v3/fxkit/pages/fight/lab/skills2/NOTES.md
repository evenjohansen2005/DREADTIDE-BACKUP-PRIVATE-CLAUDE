# SKILLS ROUND 2 (brief 271, job B, 2026-12-17, Opus 5.5 helper)

Owner (271): "Perhaps we make tons of new out-of-the-box skills aswell? A few basic ones that look good aswell, like common-epic that still look good, feel well, and give some variation to the game?" Not published.

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/skills2/index.html (`?item=<id>` opens one; PLAY ALL cycles). Desk 1280x720.
Repeat everything: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/skills2/shoot.js` (or `<ids> --strips --films --sheet --check`; `PORT=8791` for another server).
Outputs: `films/<id>.mp4` (1280x720, 30 fps, two plays), `strips/<id>.png` (16 frames, real ms printed), `sheet.png` (one key frame each, rarity frame), `shots/page.png`.

## Built on (nothing outside this folder edited)
Loaded, never edited: the dojo engine (`../dojo/engine.js`: clips, hit-stop, slow motion, cut-ins, numbers, deaths, FX painters) + `../dojo/clips.js` (BEATS: hop, land, boom, deathFx), the fight's enemies (`../swarm/m1-enemies/m1_cast.js`: the same fodder / regular / elite ids as slice.js), `shared/people.js` (captain, crew Sorrel, Oro, Brakka).
Mine: `kit.js` (dusk deck in the fight's golden-hour colours, a crowd of three real enemies, `raster()` that draws any shape rotated on the art-pixel grid with the #0A1226 outline, the props: water hand, narwhal, anchor, bell, gold blade, bottle, cannon), `basics.js`, `wild.js`, `page.js`, `index.html`, `shoot.js`.
Reused clip ideas: none. All 12 are new ideas (I checked the shelf names: s1-s6, dojo library, trailer films). The nearest shelf pieces: BARREL BOWL (s2) vs POWDER TRAIL, ANCHOR SMASH (dojo) vs HAUL IN, BUBBLE BELL (s2) vs THIRD BELL; the mechanics differ (see below).

## The 12 (numbers in the fight's units: fodder 60 HP, regular 220, elite 300; cards 120-170 power / 6-13 s, ultimate 600 / 26 s). MOCK: every number and slot is my proposal.
| # | skill | rarity | slot | kind | what you SEE | dmg | hits | recharge | reach |
|---|---|---|---|---|---|---|---|---|---|
| 1 | TRIPLE THRUST | common | WEAPON | single | three stabs, the numbers stack 40/50/70, the third knocks him back | 160 | 3 | 6 s | melee |
| 2 | GROG BOTTLE | common | CREW (Sorrel) | single + dizzy | Sorrel lobs a green bottle; it smashes on his head; stars, he wobbles | 90 + dizzy 1.5 s | 1 | 7 s | lob |
| 3 | CHAIN SHOT | uncommon | WEAPON | line | two cannonballs on a chain whirled overhead, let go, spinning along the deck, tripping the whole line | 120 each | 1 per enemy | 9 s | line |
| 4 | TIDE SLAP | uncommon | FRUIT (tide) | splash | a giant hand of sea water climbs over the rail, rears back, slaps the row flat | 130 each | 1 | 10 s | all 3 |
| 5 | HAUL IN | rare | WEAPON | pull + cleave | anchor thrown past the last enemy, hauled back: the line is dragged into a heap, one big swing | 140 + 100 each | 1 | 10 s | line |
| 6 | POWDER TRAIL | epic | CREW (Oro) | delayed line | Oro runs under their feet pouring powder, drops a keg; the captain strikes a spark; you watch the fire run: boom, boom, KEG | 150, 150, keg 300 | 3 blasts | 12 s | line |
| 7 | CANNONBALL CAPTAIN | legendary | CREW (Brakka) | line | he climbs into the deck cannon, Brakka fires it, he bowls through the line: STRIKE! | 300 each | 1 per enemy | 18 s | line |
| 8 | GONE FISHING | legendary | WEAPON (rod) | single + slam | casts, HOOKED!, yanks the front enemy into the sky, lands him on his friends: BIG CATCH! | 450 + 150 splash | 1 + slam | 16 s | front |
| 9 | THIRD BELL | legendary | ULTIMATE | delayed, all | three strikes at the air: the ship's bell above them rings and grows each time, the third drops on all of them: CLANG! | 600 each | 3 rings + drop | 26 s | all 3 |
| 10 | NARWHAL LANCE | mythical | FRUIT (narwhal) | pierce + beam | a giant narwhal leaps from the sea, the captain rides it, its horn skewers the whole line, then the horn fires a beam | 200 + 600 each | 2 per enemy | 30 s | line |
| 11 | MUTINY | mythical | ULTIMATE | they hit each other | gold thrown between them; they turn on each other (anger marks), a brawl cloud, all down, the gold flies home | their own blows x9 (70-110) | 9 | 28 s | all 3 |
| 12 | KING'S RANSOM | mythical | FRUIT (gold) | stacking | each enemy he cuts bursts into coins that fly into his blade; the blade grows (coin counter) until it is bigger than the ship; one swing | 60, 60, then 25 per coin (~1,000) | 3 | 30 s | front, grows |
Slot proposal (his "weapon - style - fruit, then ultimate?"): STYLE is folded into WEAPON; CREW is a slot where a named mate does the move (the crew becomes part of the loadout); FRUIT = rollable sea powers incl. beast forms (tide, narwhal, gold).
Variety: single (1, 2, 8), line (3, 7, 10), splash (4, 5, 9), delayed (6, 9), stacking (1, 12), new rule (11: enemies damage each other; 12: power grows inside one cast).

## Weak points (blunt)
1. TRIPLE THRUST and GROG BOTTLE are plain: correct and readable, not exciting. Grog's bottle is small at fight size.
2. The crowd is tight: three enemies 40 art px apart overlap, and number pops overlap for 40 ms when blows land together (worst: TIDE SLAP, NARWHAL beam).
3. TIDE SLAP's hand mid-fall reads as a blue glove/slab for ~3 frames; the dissolve is blocky noise.
4. MUTINY's turn (the front man faces round) is small: the anger marks carry it. The brawl-cloud pieces (fist, boot, blade) are tiny.
5. POWDER TRAIL: Oro runs IN FRONT of the enemies (a big sprite crossing three figures for ~0.4 s: cluttered); the powder line is thin.
6. NARWHAL is a smooth grey fish with a few spots; the face reads only as an eye. Long (3.7 s with the cut-in), KING'S RANSOM 4.1 s, MUTINY 4.3 s: too long for a fight card as they are; fine as ultimates.
7. Hit flashes: a coloured one-frame invert on 4 skills (34 ms). The engine draws the hero/enemy sprites; cast flourishes on the hero's sprite (the sword arc in some 'nw' poses) still show.
8. Not checked: sound (none), the real fight page (clips are not wired into slice.js / SPLIT), other window sizes, a second judge.

## Hard to port (background only)
The water hand, narwhal, bell and gold blade are rasterised per pixel every frame (rotation on the grid): pre-render rotation sheets. The brawl cloud and coins are many small pieces. The turned enemy (MUTINY) needs a mirrored sprite set.

## Checks (2026-12-17, `shoot.js --check`, Chromium 1280x720, real clicks on all 12 buttons + PLAY ALL)
0 page / console / request errors, 0 people errors, 60 fps, smallest text 17 px (slot word on a list button), everything else 20 px+. Every strip and the sheet looked at full size.
