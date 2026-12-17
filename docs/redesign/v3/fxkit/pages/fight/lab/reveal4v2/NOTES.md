# reveal4v2: THE CHEST REVEAL, version 2 (the lead's brief of 2026-12-16 20:13 UTC), work log

Director / animator / pixel artist: Fable 5.2 (helper of the lead). Started 20:16 UTC; the first run was stopped by accident at about 20:41 UTC (owner: "I didnt mean to stop you"); resumed 20:43 UTC from the files on disk, finished 2026-12-16 (times from `date -u`; the last check time is in section 6).
This folder is a copy of `../reveal4/` (the reveal that 12 of 12 judges ranked first, `docs/army/JUDGES-193.md`). `../reveal4/` is untouched and stays the baseline; its own work log is `../reveal4/NOTES.md`.
Nothing outside this folder was changed. Nothing was published. No sound, no phone.

## 1. How to open it
- **The page**: `reveal.html` = `http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal4v2/reveal.html` (1280x720 picture + a two-row control bar; on load it plays KRAKEN'S -> CALAMITY, grade A, stage 15).
- **THE CLEAN FILMING MODE (for TikTok)**: add `?film`. The control bar is gone, the 1280x720 picture fills the window alone, there is no "CLICK TO SKIP" hint, a click cannot skip, the cursor is hidden over the picture. It waits 1.2 s (black), then plays. `R` replays.
  `reveal.html?film` = KRAKEN'S -> CALAMITY (the "LUCK x26,021,529" pull). Other paths: `?film&type=0..5&rarity=0..6&grade=0..6&stage=N&var=none|shiny|gilded|abyssal&event=none|thunder&delay=ms`.
- New buttons in the bar: STAGE (0 / 15 / 100 / 300: the endless stage bonus, owner 191) and VARIANT (ROLL / NONE / SHINY / GILDED / ABYSSAL).
- Filming API as in reveal4 (`window.REVEAL`), plus `play({ stage, variantKind, clean })` and the marks `kill`, `card`, `luckLand`, `resolve`, `gresolve`, `calDive`.

## 2. The four films (30 fps mp4, h264, 1280x720, clean picture, no sound) and their watch sheets
Made by `tools/mp4.js` (exact frames through `REVEAL.seek`, so they repeat bit for bit). Times are in `films/times.json`.
"Kill" = the frame the captain's blow lands on the boss (0.40 s into the film). "Card" = the end card appears. "LUCK landed" = the big LUCK and the "1 in N" stop on their real values with the shake (1.06 s after the card appears).

| film | file | kill -> card | kill -> LUCK landed | the lead's budget | LUCK on the card | true "1 in N" |
|---|---|---|---|---|---|---|
| REGULAR -> COMMON, grade D | `films/reveal4v2-regular-common.mp4` (15.0 s) | **9.5 s** | 10.6 s | 10-12 s | x97.9 | 1 in 19 |
| GOLD -> RARE, grade C | `films/reveal4v2-gold-rare.mp4` (20.8 s) | **15.3 s** | 16.4 s | 13-15 s | x970 | 1 in 89 |
| KRAKEN'S -> MYTHICAL, grade A | `films/reveal4v2-kraken-mythical.mp4` (35.5 s) | **30.0 s** | 31.1 s | about 35 s | x1,511,714 | 1 in 12,000 |
| KRAKEN'S -> CALAMITY, grade A | `films/reveal4v2-kraken-calamity.mp4` (44.7 s) | **39.3 s** | 40.3 s | 55-65 s | x26,021,529 | 1 in 80,000 |

Each film runs 2.0 s past the moment its buttons appear. Watch sheets (one frame every 250 ms, with times): `reveal4v2-watch-regular-common.png`, `-gold-rare.png`, `-diamond-epic.png` (extra), `-kraken-mythical.png`, `-kraken-calamity.png`. Also `reveal4v2-ladder.png` (the seven rungs + the black, the cracks, the break, the dive, the frozen throne), `reveal4v2-gap.png`, `reveal4v2-grade-FvsS.png`, `reveal4v2-end.png`.

**The TikTok film (KRAKEN'S -> CALAMITY) shows only numbers of the new big luck scale.** Checked frame by frame on the watch sheet: the strip labels are x2.05 / x8.0 / x37.0 / x192 / x1,171 / x31,623 (each chest type's (1 / its share) ^ 1.5); the counter runs x1.15 -> x2.35 -> x9.20 -> x42.5 -> x221 -> x1,347 -> x36,366 -> x102,859 -> x3,252,691 -> x26,021,529; the chips are x2.83, x31.6, x8.0; the card says "1 in 80,000 chests". There is no x10,000, no old strip label and no "1 in 105,037" from the old pools anywhere.
The title "x27,000,000" is not what this film shows: at stage 15 the real number is **x26,021,529** (stage 0: x22,627,417; stage 20 would give x27,152,900). Change the stage with `&stage=20` if the title must be true to the digit.

## 3. What changed against reveal4
**A. THE BIG LUCK SCALE (owner 190, 191, 193; DECISIONS 19:41, 19:44, 20:13; `tools/luck-scale.py`)**, in `model.js`:
- LUCK shown = (the true "1 in N" of the exact drop so far) ^ 1.5 x the stage bonus (1 + stage / 100, default stage 15 = x1.15). N grows only when something was really rolled: the chest type (1 / its share), every rarity step that was not certain (1 / its base chance), WHICH weapon of that rarity's pool (x 12 / 12 / 10 / 10 / 8 / 6 / 4), a variant if one hits (SHINY 1 in 40, GILDED 1 in 400, ABYSSAL 1 in 25,000).
- The stage bonus is real: it multiplies the chance of every step (capped at 1). The "1 in N" on the card is the base rarity, the same for every player.
- The old model's x1 / x4 / x20 / x100 / x1,000 / x10,000 chest luck, "1 - (1 - p)^luck" and THUNDERSTRUCK x3 a strike are gone. THUNDERSTRUCK now lifts the chest one type (owner 190); the luck rises only because the chest did.
- The step odds are the ones of `luck-scale.py` (atlas/CLIMB.md 3b), so the page and the simulator give the same numbers.
- It CLIMBS LIVE: the counter starts on the player's own "STAGE 15 > LUCK x1.15", then every type step, every uncertain rarity step, the weapon identity ("1 OF 4 CALAMITY WEAPONS", chip x8.0) and a variant each send a chip "xM" into the counter, which ticks three times and slams on the real value. A certain step sends nothing (it added nothing).
- The big slams (the counter goes full width): the KRAKEN'S arrival (x36,366, INSANE LUCK!), MYTHICAL inside the black sun (x102,859), CALAMITY on the frozen throne (x3,252,691), the weapon identity from LEGENDARY up (x26,021,529).
- THE END CARD: LUCK is the biggest thing on the screen, top centre, with the true "1 in N chests" under it; both roll up together (never past their real values) and land with a bounce and two shakes. "1 in N" grew from 44 px to 64 px ("chests" 30 -> 40). On the weapon card the small lines grew (GRADE line 32 -> 36 px, the "vs BRASS CUTLASS" line 24 -> 28 px, POWER number 100-124 px); the rarity word and the name are a little SMALLER than in reveal4 (76 -> 60 px, 70 -> 60 px) because the card gave its top third to the LUCK panel.

**B. PACING (the panel's rules)**
- THE KILL is one moment: the dash, the blow with a 0.13 s freeze and speed lines, gold out of the boss, he topples into smoke, BOSS DEFEATED once (1.35 s). The chest flies out of the smoke at 1.3 s. No REWARD banner, no CLAIM.
- The KRAKEN'S intro: the eye opens at 1.5 s, the chest is in the arm at 2.3 s (the ambient part before the chest is 1.3 s) and on the deck at 5.0 s (was 8.7 s in reveal4).
- Rarity steps: 1.4-1.5 s when luck made them certain, 1.8-2.1 s when they are a gamble; the CALAMITY charge is 2.0 s (was 2.5 s). LEGENDARY (3.5 s) and MYTHICAL (4.6 s) are longer on purpose: each holds one inserted set piece and its crew panels, with a new event at least every 1.3 s.
- The black before CALAMITY is 0.76 s and holds two heartbeats (was 1.75 s).
- THE TEMPER (the grade): from the first heat to the final POWER it is 0.8 s on the COMMON D, 2.3 s on the CALAMITY A and 2.9 s on a CALAMITY S (the whole temper was 3.0 to 8.4 s in reveal4): the speed factor is `0.62 + 0.03 x rarity`. This gives up owner 155 ("slower after a top result") in favour of the panel's "power count at most 3 s".
- The end: buttons 2.75 s after the card.

**C. LOOKS: the army's peak moments, each redrawn here in this page's flat stepped style (nothing is pasted in; all of it is code in `stage.js` section "v2 set pieces")**
| moment | where in KRAKEN'S -> CALAMITY | after |
|---|---|---|
| THE FACE: a full-screen cut-in of the captain with speed lines, 0.4 s before LEGENDARY and 0.3 s inside the CALAMITY charge | 12.7 s, 21.5 s | army/f4 (34 s) and army/a08; the bust is `revealkit-art/busts/busts_captain.png` (copied here as `busts_captain.png`) |
| LEGENDARY: the speed lines become the rays of a full-frame sunburst, the chest alone on gold, 1.65 s | 13.1 s | army/a08 |
| MYTHICAL: a black sun, the world in black on crimson, the chest the only thing in colour, the LUCK slams under it, 2.2 s; then the blood-moon night of reveal4 | 17.1 s | army/b03 (the idea first in army/a07) |
| THE BREAK: the third heartbeat is teal and the black cracks, 0.5 s | 23.6 s | army/b06 |
| THE DIVE: behind the broken black a teal vortex; the chest falls ahead of us, 2.5 s | 24.1 s | army/f3 (62-72 s) |
| THE FROZEN THRONE: the sea stands up on both sides of the chest and freezes in one frame | 26.7-27.5 s | army/b08 |
| THE WEAPONS: seven sprites with fill masks (the mask's red channel is the order the temper heat runs in) | from the lid | the lead's mixed set: Bilge Cutlass w1, Sea-Glass Machete w2, Whaler's Harpoon w1, Drowned Anchor w1, Noonblade w2, Kraken's Fang w1, The Great Wave w2, copied byte for byte from `army/w1/weapons` and `army/w2/weapons` into `weapons/` |
| THE BOSS that is killed | 0-1.3 s | `warden.png`: the Harbour Warden boss sprite, put here by the first run of this job at 20:16 UTC; I did not find a byte-identical source file, so its exact origin is not confirmed |
The six-chest strip, the one chest, the one deck and the one look of reveal4 are kept. The weapons are drawn 1 art px = 1 world px (never scaled), so world, chest and weapon share one pixel size in every shot; the temper is a real close-up at zoom 8.

## 4. Beat sheet, KRAKEN'S -> CALAMITY (seconds from the start of the film; the kill is at 0.40)
| s | what |
|---|---|
| 0.0-1.3 | the dash, the blow (0.40), gold, the boss falls; BOSS DEFEATED |
| 0.9-2.3 | night drops, the eye opens, the arms rise |
| 2.2-4.9 | an arm lifts the chest out of the sea; the strip runs 1 -> 6; KRAKEN'S CHEST / THE RAREST OF SIX; it is set down |
| 5.0-7.3 | the eye closes; LUCK x1.15 -> x2.35 -> x42.5 -> x221 -> x1,347 -> x36,366, INSANE LUCK! |
| 7.3-13.1 | COMMON 8.1, UNCOMMON 9.2, RARE 10.7, EPIC 12.1 (the chest leaves the deck); the face 12.7 |
| 13.1-16.9 | LEGENDARY: sunburst, coin geyser, three crew panels; the MYTHICAL charge |
| 16.9-19.3 | impact frame; the black sun; x2.83 -> LUCK x102,859 |
| 19.3-22.6 | the blood moon, the sea rises, panels; the CALAMITY charge with six quickening heartbeats and the face (21.5) |
| 22.6-24.1 | the bars slam shut; black with two heartbeats (0.76 s); the teal beat; the cracks |
| 24.1-26.7 | the black breaks; the vortex dive |
| 26.7-28.2 | the landing frame; the sea stands up and freezes; the camera punches in |
| 28.2-31.9 | CALAMITY / BEYOND MYTHICAL; x31.6 -> LUCK x3,252,691; two teal bolts; punch-in with the crew panels |
| 31.9-34.3 | the lid; THE GREAT WAVE; 1 OF 4 CALAMITY WEAPONS, x8.0 -> LUCK x26,021,529 |
| 34.4-39.0 | the temper F -> A (POWER 6,720 -> 11,760 in 2.3 s), the push for S fails, the seal A |
| 39.1-42.6 | the captain takes the weapon; the card (39.7); LUCK x26,021,529 and 1 in 80,000 land (40.7); buttons (42.4) |

## 5. Honest weak points (my own verdict)
- **CALAMITY is 39 s, not the 55-65 s of the budget**, and only 9 s longer than MYTHICAL. Every rule about dead air is met, but the rarest thing in the game may feel quick for what it is. The room is there to add one more set piece; I did not pad it with waiting.
- **GOLD -> RARE is 15.3 s**, 0.3 s over its budget; REGULAR -> COMMON is 9.5 s, half a second under.
- **Small numbers stay small on the common paths**: a GOLD chest shows x9.20, x12.8, x30.6 in the corner for eight seconds and only the weapon identity lifts it to x970. That is what this scale gives; the panel called numbers of this size "nothing".
- **The weapon is still small** when it rises (about 230 px tall at zoom 4) because it is never scaled; in the top two rungs the giant LUCK number covers the chest under it. The film's biggest picture of the weapon is the temper close-up.
- **The temper is now fast** (under 3 s on a CALAMITY). The "I REALLY HOPE" slowness the owner asked for in entry 155 is gone; the panel's rule won.
- The vortex and the frozen throne are flat code art (bands and triangles): they read at speed, they are plain in a still.
- The face cut-in uses one bust (the captain) with two expressions; the crew panels reuse the fight busts.
- The end card's "1 in N" is a quarter of the height of the LUCK number: it is under it, centred, but it is not equally big.
- The strip labels are the chest's own factor (x31,623) and the counter includes the stage bonus (x36,366): true, but two different numbers sit near each other for two seconds.
- Not judged by a human eye at speed in a real browser, and not by the panel. The DIAMOND -> EPIC path, THUNDERSTRUCK, TAP and the three variants were played by the tools (no errors, they end) but not watched frame by frame in this version.

## 6. Checks (all on the final code, 2026-12-16 21:04-21:10 UTC; logs kept in `tools/last-honesty.txt`, `tools/last-paths.txt`, `tools/last-report.json`)
- **HONESTY** (`node tools/honesty.js`): two plans that differ in ONE outcome are hashed frame by frame at 60 fps, the whole 1280x720 picture, from 0 until 0.4 s after the resolve. **13 pairs, 0 bad, 0 errors.** Eight rarity steps (REGULAR to UNCOMMON and RARE, GOLD to EPIC, DIAMOND to LEGENDARY, RUBY to MYTHICAL, DEEP-SEA to CALAMITY, KRAKEN'S to MYTHICAL and CALAMITY): the first different frame is 1 to 11 ms after the resolve, never before. Four temper steps: 0 to 10 ms after. One variant pair (GILDED against none): identical for all 1,257 frames compared; that pair stops 0.14 s BEFORE the variant beat, so it proves nothing about the beat itself.
  **It found a real leak, now fixed**: in the first v2 code the LEGENDARY landing zoomed to 4 when MYTHICAL was going to follow and to 5 when it was not (a shared variable), 3.8 s before the MYTHICAL resolve. The first full run at 20:53 showed 2 BAD pairs; after the fix (a local copy, `z4` in `reveal.js`) both are OK.
- **EVERY NUMBER REAL ON ITS SCALE**: the four end cards against `tools/luck-scale.py`'s formula by hand: KRAKEN'S -> CALAMITY N = 1,000 x 2 x 10 x 4 = 80,000, 80,000 ^ 1.5 x 1.15 = 26,021,529; MYTHICAL N = 1,000 x 2 x 6 = 12,000 -> x1,511,714; GOLD -> RARE N = 4 x 1.25 x 1.786 x 10 = 89 -> x970; REGULAR -> COMMON N = 1.613 x 12 = 19 -> x97.9. The counter only counts UP to a value and the format never rounds up (`FX4.fmtL`).
- **ALL PATHS** (`node tools/paths.js`): 144 full plays (6 types x 7 rarities, THUNDERSTRUCK, IN-WORLD, the three variants on two paths each, stages 0 / 100 / 300 / 1,000, 60 honest rolls): 0 throws, 0 page or console errors, 0 failed requests, every one reaches the end screen. 13 "rarity" notes are the known floor (a forced rarity under a chest's certain steps is raised: KRAKEN'S never below LEGENDARY). TAP played in real time with 2 real clicks; EQUIP NOW and COLLECT clicked with the real mouse. `tools/outputs.js` (5 watch paths, ladder, gap, grade, end, 2 motion dumps) and `tools/mp4.js` (4 films): 0 errors.
- **CLEAN FILM MODE**: `reveal.html?film` in a 1280x720 window: the bar's display is `none`, the canvas is exactly 0,0,1280,720, the page does not scroll, a click at 7.0 s did not skip (7.2 s after it), 0 errors.
- **AT MOST 3 BIG FLIPS A SECOND** (30 fps dump, a "big flip" = the mean brightness of the frame changes by more than 30 of 255 in one frame): KRAKEN'S -> CALAMITY has 3 in the whole film (13.10 s the LEGENDARY sunburst after the dark face, +99; 16.90 s and 17.10 s the MYTHICAL impact frame, -39 and +32), at most **2 in any one second**. REGULAR -> COMMON has 0. The +99 at 13.10 s is the largest single brightness step in the film (gold, not white).
- **ONE PIXEL SIZE PER SHOT** (`tools/pixelgrid.py`, share of colour runs on the shot's grid): KRAKEN'S chest at COMMON, zoom 4: 100 %; REGULAR chest at COMMON, zoom 4: 100 %; CALAMITY wide at zoom 3 (30.0 s, the word and the LUCK number cross the box): 83 %; CALAMITY after the punch-in, zoom 4 (31.0 s): 99 %; the weapon in the temper at zoom 8: Whaler's Harpoon 91 %, The Great Wave 98 %. All PASS (limit 80 %). Words and numbers are drawn at screen resolution on purpose; during camera moves the zoom is not a whole number for a few frames.
- **motionlint** (30 fps): KRAKEN'S -> CALAMITY 1,282 frames, focal motion mean 20.0 % a frame, still runs of 400 ms or more: 1 (6.70-7.30 s, the x36,366 INSANE LUCK read beat); REGULAR -> COMMON 389 frames, 14.4 %, still runs: 0. Planned holds (`REVEAL.holds()`): the face 12.68-13.08 s, the impact frame 16.88-17.08 s, the black 22.82-23.58 s.
- **gpucost** (`node tools/wb/gpucost.js <url> 30`): PASS (pixel read-backs 0.0 a second, filters 0.0, new canvases 6.6 against a limit of 60, errors 0).
- NOT checked: a human eye at speed in a real browser; the panel; the DIAMOND -> EPIC sheet was made but not read frame by frame.
- To repeat: `cd tools && node mp4.js && node outputs.js && python3 compose.py && node paths.js && node honesty.js` (`outputs.js` writes `../dump/`, about 330 MB; it was deleted after use. `KEEP=1 node mp4.js` keeps the film frames).
