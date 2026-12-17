# FILMING MAP 196: where every picked moment lives, and how to replay and film it

Written 2026-12-16 by the filming-map editor. Covers every pick scored 9+ (and the 8.5s) in `SCOUTS-196.md` / `scouts-196/picks.json`, and every source in the four shot lists in `shotlists/`.
No page or other file was edited. New file besides this map: `tools/trailer/film.js`.

**URL rule.** Every page below is under `/home/user/Ny mappe/docs/redesign/v3/`; its URL is `http://127.0.0.1:8765/` + the path. `L` = `fxkit/pages/fight/lab`. Server: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1` (it was already up, HTTP 200).
**Status.** `LOOKED` = I loaded the URL in Playwright, seeked to the time, saved a 1280x720 PNG into `/tmp/claude-0/s/856526756403/scratchpad/fmap/` and looked at it (the moment was there). `HOOK` = same hook and same key pattern as a LOOKED sibling, not separately looked at. `STILL` = the source is a still, not a replayable moment.

## The key finding

Sheets are down-sampled filmstrips. The page behind every one renders natively at **1280x720** and exposes an exact-seek hook, so a clean recapture is possible for all the "LOW tile" army pieces too (`army/*` canvases are native 1280x720; the 240 px tile is only the watch sheet).
How to get a clean frame, by page family:
- Lane pages (`swarm/*`, `dojo`): the page has a side panel, a title bar and a bottom control bar. The stage is the canvas `#lab` (1280x720, no HUD from the page): dump it with `--canvas '#lab'`. Whatever is painted inside the canvas (boss name bar in m2-bosses, the coin counter in s4 `seamF`, `120` coin chip in m6) is part of the art; crop it in `cut.py` if unwanted.
- `army/*`: the page is the film. Full viewport, nothing to hide. `PIECEAPI.seek(ms)`.
- `art/seaking`: dump `#toy`. Thumbnail strip top left, coin counter top right and the boss title are painted in; crop them out (they sit in the top 130 px and the bottom 100 px).
- `reveal4/reveal.html?noauto`: dump `#view` (the control bar under the canvas is DOM, so it is excluded). "CLICK TO SKIP" is painted bottom right.
- `boss1`: dump `#c`. A small "DEATH / KEYS 1-8" label is DOM or painted top-left; use `--hide` or crop the top-left 140x40.

## Table A: the picks (score 8.5 and up) and the shot-list sources

Time = the ms printed under the strip tile = the page's own clip ms. Hook syntax goes straight into `film.js --seek`.

| # | Sheet (under `L/`) | Page (path under v3) | Trigger and hook | Window to film | Clean 1280x720? | Status |
|---|---|---|---|---|---|---|
| 1 | `art/seaking/strips/m2.png` (10; trailer 1,40; teaser 9) | `L/art/seaking/index.html?k=angler` | `SK.king('angler'); SK.seek(SK.times().roar[0]+650)` (the strip used that exact ms). Whole rise: SK.seek from 0 | still at roar+650; film 0 to roar+2500 for a push-in | Yes via `--canvas '#toy'`; crop thumbnail strip (top-left), coin chip, title if needed | LOOKED |
| 2 | `art/seaking/strips/m1.png` (teaser 7), `m3.png` (teaser 8, trailer 10) | same page, `?k=leviathan` / `?k=turtle` | `SK.king('leviathan'|'turtle'); SK.seek(SK.times().roar[0]+650)` | same | same | LOOKED (m1) / HOOK (m3) |
| 3 | `art/seaking/strips/zoom.png` (9; trailer 38 pull-back) | same page, `?k=leviathan` | `SK.king('leviathan'); SK.seek(8800 + (12800-8800)*i/7)`, 8 tiles; film 8800 to 12800 | 8.8 to 12.8 s, 4 s | same as 1. Note the strip's "844x390 deck fight" tile (pick 34) is the phone viewport: NO PHONE WORK, film the 1280 view | HOOK |
| 4 | `swarm/m4-weapons/strips/aurora.png` (10; trailer 14-17; montage 1) | `L/swarm/m4-weapons/index.html?item=aurora` | `M4P.seek('aurora','f',T)` | 740 to 1322 ms (bands then the "THE SKY FALLS." card), 1950 ms payoff (1212) | Yes, `--canvas '#lab'` | LOOKED (1322) |
| 5 | `m4-weapons/strips/comet.png` (9; trailer 18; montage 5, runner-up) | `.../m4-weapons/index.html?item=comet` | `M4P.seek('comet','f',T)` | 908 ms card ("CAUGHT A COMET."); 1950 to 2220 fire pillar | Yes `#lab`. Card is letterboxed: use FULL+BANDS | LOOKED (908) |
| 6 | `m4-weapons/strips/belltoll.png` (runner-up), `frameblade.png` (9; montage 27) | `?item=belltoll` / `?item=frameblade` | `M4P.seek('belltoll','f',T)`; `M4P.seek('frameblade','f',T)` | belltoll 790 to 990; frameblade 1050 (sepia) to 1524 ("50968") | Yes `#lab` | HOOK |
| 7 | `m4-weapons/sheet.png` (9, "still frame") | `.../m4-weapons/index.html` (item loop) | tile = item at `M4P.info(id,'f').best` ms; `M4P.seek(id,'f',best)` | one frame; for motion film the item's `M4P.keys` window | Yes `#lab` | HOOK |
| 8 | `swarm/m6-rewards/sheet.png` (10, tile 2 SKY TEAR; trailer 20 SEA PARTS) | `L/swarm/m6-rewards/index.html?item=sky_tear` (`?item=sea_parts`) | `M6P.seek('m6/sky_tear',T)`; keys are `'m6/<id>'` | sky_tear 2760 to 3040 (crimson pillar, sword, MYTHICAL! DAWNSPLITTER) | Yes `#lab`; coin chip is painted in | LOOKED (2900) |
| 9 | `m6-rewards/strips/card_flip.png` (9.5; trailer 21) | `?item=card_flip` | `M6P.seek('m6/card_flip',T)` | 2900 to 3160 (trident on crimson sunburst, then MYTHICAL! slam) | Yes. The whole canvas is the card: FULL | LOOKED (2900) |
| 10 | `m6-rewards/strips/egg_hatch.png` (9; montage 19), `h_keg.png` (8.5) | `?item=egg_hatch`, `?item=h_keg` | `M6P.seek('m6/egg_hatch',T)`; `M6P.seek('m6/h_keg',T)` | egg 3890 to 4110; keg 2550 to 3700 | Yes `#lab` | LOOKED (h_keg 3000) / HOOK |
| 11 | `swarm/s1-blades/strips/keelF.png` (9; trailer 4,5; montage 3) | `L/swarm/s1-blades/index.html?item=keelF` | `S1P.seek('s1/keelF',T)` | 540, 735 (3200), 1600 to 1700 (12800) | Yes `#lab` | LOOKED (1600) |
| 12 | `s1-blades/strips/lanternF.png` (9; trailer 2; montage 29, runner-up) | `?item=lanternF` | `S1P.seek('s1/lanternF',T)` | 350 (black, white line) to 865 (4800); 1290 hero leaps | Yes `#lab`. Black frame needs no HUD removal | HOOK |
| 13 | `needleF.png` (montage 2), `moonwellF.png` (montage 12) | `?item=needleF`, `?item=moonwellF` | `S1P.seek('s1/needleF',T)` | needle 1705; moonwell 2120 | Yes | HOOK |
| 14 | `swarm/s2-body-powder/sheet.png` (9, item 17 skyfire), `strips/deadeye_s.png`, `bombjuggle_f.png`, `skyfire_f.png` | `L/swarm/s2-body-powder/index.html?item=deadeye` | `S2P.seek(id, 's'|'f', T)`: `('deadeye','s',T)`, `('bombjuggle','f',T)`, `('skyfire','f',T)` | deadeye 1264; bombjuggle 2570; skyfire 2690 to 2890 | Yes `#lab` | LOOKED (deadeye) / HOOK |
| 15 | `swarm/s3-element/strips/lighthouseF.png` (9; trailer 6; montage 4) | `L/swarm/s3-element/index.html?item=lighthouseF` | `S3P.seek('s3/lighthouseF',T)` | 1240 to 1370 (11000, beam over moon) | Yes `#lab` | LOOKED (1370) |
| 16 | `s3-element/strips/hourglassF.png` (9; montage 13), `forgeF.png` (9), `bilgeF`, `lodestoneF` | `?item=hourglassF` etc | `S3P.seek('s3/hourglassF',T)` | hourglass 1110 to 1840; forge 1500; bilge 1270 to 1345; lodestone 1255 | Yes `#lab` | LOOKED (hourglass 1300) / HOOK |
| 17 | `swarm/s4-strange/sheet.png` (9 item 14 LANTERN SHADE FULL; 8.5 item 24 SEAM RIPPER FULL) and `strips/seamF.png`, `diceF.png` | `L/swarm/s4-strange/index.html?item=shadeF` / `?item=seamF` / `?item=diceF` | `S4P.seek('s4/shadeF',T)` | shade 1320; seam 1860 (2000 on the sheet); dice 2890 | Yes `#lab`. `seamF` has a coin counter painted top-right: crop (shot 22 note) | LOOKED (seam 1860) |
| 18 | `swarm/s5-beast/strips/serpentS.png` (9; trailer 9; montage 24), `chimeraF.png` | `L/swarm/s5-beast/index.html?item=serpentS` | `S5P.seek('s5/serpentS',T)` | serpent 1285; chimera 2563 to 2895 | Yes `#lab` | LOOKED (serpent 1285) |
| 19 | `swarm/s6-ultimates/sheet.png` (9 tile 5 FOURTH WALL short), `strips/glassS.png` (9), `horizonF.png` (8.5) | `L/swarm/s6-ultimates/index.html?item=glassS` | `S6P.seek('s6/glassS',T)` | glass 800 (letterboxed card, FULL+BANDS); horizon 380 | Yes `#lab` | LOOKED (glassS 800) / HOOK |
| 20 | `swarm/m2-bosses/strips/atoll.png` (9; trailer 7,8; teaser 5) | `L/swarm/m2-bosses/index.html?item=atoll` | `M2P.seek('atoll',T)` | 1800 (wave crest), 3000 (eyes lit, title) | Yes `--canvas '#lab'` (the screenshot showed the side panel; canvas is clean). Boss name bar is painted in | LOOKED (3000, full page) |
| 21 | `m2-bosses/strips/hourglass.png` (9; teaser 3), `murk.png` (8.5; teaser 6), `beacon.png` (teaser 4), `hoard.png`, `nacre.png` | `?item=hourglass` ... | `M2P.seek('murk',T)` etc | hourglass 606 and 1819 (6669 BREAK!); murk 1763 and 2938; beacon 2875; hoard 2969; nacre 2844 | Yes `#lab`. This fixes the teaser's "soft 640 px tile" worry: the canvas is 1280x720 | LOOKED (murk 2938) |
| 22 | `dojo/strips/skill_*.png` (montage 6,7,9,11,15,16,18,20,21; runner-up 2) and `boss_all.png` (9, row A col 5, 985 ms), `farm_w.png` (9, row 3 col 3, 11424 ms) | `L/dojo/index.html` | `DOJO.seek('skill','stormcall',T)` (variant = skill name: stormcall, sunfangcleave, thousandpetals, eclipse, abyss, master, shadowmaw, twincyclone, frostbloom, risingdragon). Boss: `DOJO.seek('boss','a',T)`. Farm: `DOJO.seek('farm','w',T)` | stormcall 620 to 860; sunfang 430 to 750; petals 550 to 790; eclipse 1328 to 1562; abyss 620; master 1852 to 2272; shadowmaw 520; twincyclone 787 to 977; frostbloom 540; boss 985; farm 11424 | Yes `--canvas '#lab'` (the page has a tab bar, skill list and nav). Numbers painted in canvas | LOOKED (stormcall 620, master 2272) / HOOK (boss, farm: variant letters from `DOJO_WIN` and `strips/key_boss.json`, not looked at) |
| 23 | `army/a01/watch.png` (9, 10267 ms), `a02` (5267), `a05` (7267), `a10` (25267 to 27500), `a13` (17000 to 18500, 2000 to 3767), `b05` (5500), `b06` (9267 to 12000), `b07` (11500), `b08` (4500), `b12` (24000 to 25767), `b13` (2000 to 4000), `b15` (27000 to 27767) | `L/army/<piece>/index.html` (e.g. `L/army/b05/index.html`) | **Auto-plays on load and loops.** For filming use `PIECEAPI.seek(ms)`. `ms` = the printed time on the watch sheet. `a13` takes `?tier=MYTHICAL&g=S` | the window in the pick | **YES, native 1280x720, no HUD.** This is the 1280 recapture the shot lists ask for (b05 red eyes, b15 tentacle, a13 pillar and STARFORGE card, a10 vortex and CALAMITY). Fully clean | LOOKED (b05 5500, b15 27300, a10 25267, a13 18767; others HOOK, same API) |
| 24 | `army/f2/STORYBOARD.png` (9 tile 15 at 60.5 s; 8.5 tile 14 at 45.0 s), `army/f3/STORYBOARD.png` (9 tile 14 at 71.3 s; 8.5 tile 13 at 57.5 s) | `L/army/f2/index.html` (66.3 s loop, `?out=stay`), `L/army/f3/index.html` | `PIECEAPI.seek(ms)`; the tile time is the ms. **f2 lazy-loads captured game frames: use `--settle 600`**, without it the first seek returns black | tile ms +- 1 s | Yes, native | LOOKED (f2 60.5 s with settle, f3 71.3 s) |
| 25 | `reveal4/reveal4-ladder.png` (9; trailer 27-30), the film `docs/videos/reveal4-fable-kraken-calamity.mp4` (luck shotlist all shots) | `L/reveal4/reveal.html?noauto` | `REVEAL.play({type:5,rarity:6,grade:5}); REVEAL.seek(T)` (the KRAKEN to CALAMITY path; used by `reveal4/tools/outputs.js`). Rung times: `REVEAL.marks().rung[0..6]`, `calBlack`, `calCrack` | luck shot 10 "film 44-47 s": F to A grade, anchor + card (verified at 44.5 s: "THE WORLD ANCHOR", POWER 11,760, grade bar F..S) | Yes via `--canvas '#view'`. "CLICK TO SKIP" painted bottom-right; crop. Control bar is DOM (excluded) | LOOKED (44.5 s) |
| 26 | `revealkit-art/creatures/preview-scene.png` (9; trailer 11,12; teaser 1) | none: made by `revealkit-art/creatures/make.py` (PIL) | STILL. Three native 1280x720 scenes stacked in 1280x2160. Bottom scene = y 1440 to 2160 | crop only | The PNG is already native. Animate in `cut.py` (push-in, shake) | STILL (not looked at; no page exists) |
| 27 | `chestswarm/round2-bold.png` (9 "r2dc2-open"), `chestswarm/r2d/*.png` | none: `chestswarm/r2d/make.py` (PIL) | STILL | n/a | Source PNGs are separate sprites; use them directly | STILL |
| 28 | `lab/swarmbest/stills.png` (9, row 12 col 8) | resolved from `swarmbest/data.js` tile index 139 = **m6 `card_flip`** ("THE WORLD FLIPS") | same as row 9 | 2900 to 3160 | Yes. Do NOT film the `swarmbest` page (frame, side buttons) | HOOK |
| 29 | `spectacle/concept_5.png`, `concepts.png` bottom-right (9, "5 CUTS") | `L/spectacle/concepts.html?c=5` | a static 320x180 canvas drawn once; no timeline. `?c=N` picks the concept | a hold | Page is the still, scaled; screenshot is clean (no UI). To animate, tween in `cut.py` | LOOKED (still) |
| 30 | `wild/stills/3_seaking.png` (9) | `L/wild/stills/index.html?c=3` | STILL render ("SEA KING 3 PARTS LEFT", "THE EYE!") | a hold | Clean. Playable slice for c=3 does not exist (stills only per `wild/NOTES.md`) | LOOKED (still) |
| 31 | `daily/sheet.png` (9, row 4 col 2, "day 30 5.5s") | `daily/index.html?day=2&total=29&auto=0&mute=1&seed=7` (this path is under `fxkit/pages/`, not `L/`) | `PAGE_DAILY.test.freeze(true); PAGE_DAILY.test.claim();` then `await PAGE_DAILY.test.seek(5500)`. **`seek` is RELATIVE** (advances the game clock by N ms): for frames call `seek(33.33)` per frame (see recipe) | game time 5.5 to 11 s after the tap (sheet.js: 6900 = the island face, 11xxx = crowned chest) | Partly. The frame I got shows the turtle-island and the plaque row but the stage looked cropped and shifted (top HUD cut). Needs a framing look before use; HUD (beli/gems strip, tab bar) is DOM and can be `--hide`n. UI-heavy; the shot list already ranks it a runner-up | LOOKED (framing flagged) |
| 32 | `boss1/rest.png`, `boss1/strip-death.png` (teaser shot 2) | `fxkit/pages/fight/lab/boss1/index.html` (`L/boss1/index.html`) | `BOSS1.freeze('idle',600)` (rest), `BOSS1.freeze('death', T)` | death 600 to 800 ms (bursts into pieces) | Yes `--canvas '#c'`; "DEATH / KEYS" label top-left in the screenshot (hide or crop) | LOOKED (death 700) |
| 33 | `sea/qa/newfish_round1.png` (trailer 26, Galleon Whale) | none found (`fxkit/sea/qa/` holds QA sheets) | STILL, a QA sprite sheet, not a game moment (the shot list already says so) | n/a | Source tile is a sheet crop; not a replay | STILL (not looked at) |

Sources named in the shot lists that are NOT in the table because the same file is already covered: m2/m1/m3 strips (rows 1-2), `preview-scene.png` (26), `serpentS` (18), `comet` (5), `m6 sheet` tile 3 SEA PARTS (8), `s1 needleF`.

## What cannot be filmed as motion

- `revealkit-art/creatures/preview-scene.png`, `chestswarm/r2d/*` and the `wild` 3_seaking still: made by PIL scripts or a one-shot still page. No timeline. Use as stills with a camera move in `cut.py`.
- `sea/qa/newfish_round1.png`: a QA sheet; the Galleon Whale is a sprite, not a moment. No replay.
- `spectacle/concept_5.png`: still render only.
- `daily/sheet.png` day-30 frame: replayable, but the page layout needs a framing check at 1280x720 and the clock hook is relative. Treat as UI-heavy.
- The luck film `docs/videos/reveal4-fable-kraken-calamity.mp4` already exists at 1280x720 30 fps; the shot list can cut from it directly. A re-capture from `reveal.html` is only needed to remove its UI text ("CLICK TO SKIP").
- The 844x390 phone tiles on some sheets (`zoom.png`, `sheet_phone.png`) are not to be filmed (no phone work).

## How to film any of these

1. Start the server (see top). Pick the row, take the page URL, the hook and the window in ms.
2. Dump frames with the reusable script (30 fps, 1280x720, one PNG per frame, deterministic):

```
cd "/home/user/Ny mappe/tools/trailer"
# lane page: stage canvas only
node film.js "http://127.0.0.1:8765/fxkit/pages/fight/lab/swarm/m4-weapons/index.html?item=aurora" 700 1300 /tmp/frames/aurora --canvas '#lab' --seek "M4P.seek('aurora','f',T)"
# army piece: the whole page
node film.js "http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b05/index.html" 5000 1500 /tmp/frames/b05 --seek "PIECEAPI.seek(T)"
# reveal: needs a play() first
node film.js "http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal4/reveal.html?noauto" 44000 3000 /tmp/frames/anchor --canvas '#view' --setup "REVEAL.play({type:5,rarity:6,grade:5})" --seek "REVEAL.seek(T)"
```

   Without a hook, `--clock` (Playwright fake clock) steps the page 33.3 ms per frame deterministically; with neither, it records in real time (soft, 10 to 20 distinct frames a second).
3. Encode:

```
ffmpeg -y -framerate 30 -pattern_type glob -i '/tmp/frames/aurora/f*.png' -vf format=yuv420p -c:v libx264 -crf 18 aurora.mp4
```

   (I ran this on a 12-frame dump: output is 1280x720, 12 frames.) `tools/trailer/cut.py` also accepts a `dir/with/frames/*.png` as a shot source.
4. Pixel art: scale with NEAREST only, in `cut.py`. Crop HUD pieces in the shot's `frame` box rather than hiding them, where the HUD is painted in the canvas.

## film.js usage

`node film.js <url> <startMs> <durMs> <outdir> [--seek "js with T"] [--clock] [--canvas sel] [--hide "css,sel"] [--setup js] [--ready js] [--settle ms] [--clip x,y,w,h] [--w 1280 --h 720] [--fps 30] [--query "a=b"]`. Writes `outdir/f0001.png ...` and `film.json`. It prints errors seen on the page. Full option list is in the header comment of the file.
