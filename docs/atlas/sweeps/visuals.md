# VISUAL SWEEP: the project's pictures, with his verdicts and measured numbers (brief 108, helper Opus 5.5, 2026-12-16 14:50 UTC)
Facts only, except lines marked INTERPRETATION. Verdicts are his words copied from `docs/OWNER-LOG.md` (entry number in brackets) or `docs/DISLIKES.md` (dated rows from before the log). "no verdict" = nothing found in either file. Dates are file mtimes (UTC), not necessarily when the picture was first shown.

## Contact sheets (`docs/atlas/sweeps/visuals/`, each 2400 px wide, labels 15 px)
| sheet | what is on it |
|---|---|
| `sheet-loved.png` | 16 things he praised or accepted, label = short path + his words + entry |
| `sheet-rejected.png` | 21 things he rejected, same labelling |
| `sheet-figures.png` | captain, 2 crew, 6 enemies, Warden, pixel vs sculpted chest, avatar-maker exports, Lantern Maw: NATIVE screen size (no rescale; the sculpted chest is a 3x zoom divided by 3 back to game size), backgrounds flood-cut onto one grey |
| `sheet-places.png` | sky/deck/ship layers, live fight frame, deck art, seas, night, sea-king scenes, kraken stage, fishing, old painted backdrops, the reference game |
| `sheet-ui.png` | HUD top + bottom, 8 skill cards, weapon cards, defeat panel, settings, fishing nav bar, upgrades list, icons (x4), F-S grade type: native crops |
| `sheet-effects.png` | numbers, enemy attacks, finishers, skill lanes, Tide Breaker, deaths, Warden death/slam, reward reveals, chest reveal strips, live reveal frame |
| `sheet-eras.png` | 15 pictures in time order: old painted/3D game -> Blender props and crew -> flat sketch -> the pixel vote -> pixel pages -> sculpt-kit giant -> slice -> today |
How it was made (repeatable): `mksheet.py` (PIL, NEAREST for integer downscales) and `cutout.py` (flood-fill of border colours) in the helper's scratchpad; the spec lists (path | label) are reproduced by the tables below.

## 1. Catalogue (87 images)
| # | path | what it shows | era | date (mtime UTC) | owner verdict (verbatim, entry) |
|---|---|---|---|---|---|
| 1 | `docs/redesign/art/fight.jpg` | old game: painted fight backdrop (dungeon, lava) | 3D/painted | 2026-10-25 03:26 | no verdict |
| 2 | `docs/redesign/art/home.jpg` | old game: painted ship-bow sea backdrop | 3D/painted | 2026-10-25 03:26 | pages "too dark, bad background" (DISLIKES 12-12; which backdrops is not recorded) |
| 3 | `docs/redesign/art/r_CrewSwordsman.png` | old game: 3D-rendered crew portrait | 3D | 2026-10-25 03:26 | "the crew page had bad blender models" (DISLIKES 12-12; probable match) |
| 4 | `docs/redesign/art/g_BossIronaxe.png` | old game: 3D-rendered boss portrait | 3D | 2026-10-25 03:26 | no verdict |
| 5 | `docs/redesign/v3/bill/preview.jpg` | bounty-bill WANTED poster | 3D/UI | 2026-12-07 08:54 | "this looks way off, previous better" (DISLIKES 12-07); later "Definitively move away frm the wanted poster, wanted poster is ass." (32) |
| 6 | `docs/redesign/v3/roll/out/lightning_beauty_00.png` | Blender devil-fruit render (lightning) | 3D | 2026-12-08 08:30 | "the lightning fruit its way too thin, ugly, and you dont really GET IT instantly" (DISLIKES 12-08; probable match) |
| 7 | `docs/redesign/v3/rolls4/out/layers_preview.png` | Rolls v4 layers (fruit + cloud) | 3D | 2026-12-10 01:40 | Rolls v2/v4: "why from a stone? I don't get the dopamine" (DISLIKES 12-08/09) |
| 8 | `docs/redesign/v3/ground/renders/out/chest_0.png` | Blender chest prop (rolls) | 3D | 2026-12-08 05:47 | no verdict |
| 9 | `docs/redesign/v3/ground/renders/up/redbolt.jpg` | Blender effect render (rolls era) | 3D | 2026-12-08 05:47 | no verdict |
| 10 | `docs/redesign/v3/figures/swordsman/page/cabin.jpg` | 3D swordsman in the crew cabin page | 3D | 2026-12-13 08:31 | "He is good enough to be a pattern for the other" (1); glow "makes him harder to see" (1) |
| 11 | `docs/redesign/v3/figures/swordsman/page/match.jpg` | 3D swordsman turnaround | 3D | 2026-12-13 08:31 | as above (1) |
| 12 | `docs/redesign/v3/figures/navigator/page/three.jpg` | 3D navigator, three views | 3D | 2026-12-13 12:26 | "She doesnt feel as alive, or authorative" (3); "otherwise its good enough" (6) |
| 13 | `docs/redesign/v3/figures/sniper/page/three.jpg` | 3D sniper, three views | 3D | 2026-12-13 13:18 | "hes like leaned to the side?" (9) |
| 14 | `crew-trio.jpg` | the three 3D crew figures together | 3D | 2026-12-13 13:19 | see rows above (1, 3, 6, 9); 3D crew dropped when the game went pixel (32) |
| 15 | `docs/redesign/v3/fxkit/sea/out/coin/spin_00.png` | Blender coin (spin frame) | 3D | 2026-12-14 14:27 | "coins look off since theyre not pixelated" (DISLIKES 12-14 03:14) |
| 16 | `docs/redesign/v3/fxkit/sea/out/art/sky.jpg` | fishing sky painting | painted | 2026-12-14 14:27 | part of the approved fishing page (58) |
| 17 | `docs/redesign/v3/fxkit/sea/tournament/out/shark_gloss_side.png` | 3D glossy shark test | 3D | 2026-12-14 01:52 | "Werent we making 2D, for faster, and overall better / easier looks?" (27) |
| 18 | `docs/research/2026-12-13-brainstorm-4-sketch-screen.png` | flat 2D fishing screen sketch | sketch | 2026-12-13 23:14 | "I like this alot, the exact art you have etc." (22) |
| 19 | `docs/research/2026-12-13-brainstorm-4-sketch-sea.png` | flat 2D cut-through sea sketch | sketch | 2026-12-13 23:14 | same answer (22) |
| 20 | `docs/redesign/v3/fxkit/sea/tournament/looks_A2.png` | style tournament: soft / softnoline / sticker / pixel | style test | 2026-12-14 02:33 | "Pixel. Clear winner." (28) |
| 21 | `docs/redesign/v3/fxkit/sea/tournament/looks_A1.png` | style tournament: flat / cel / celbold / chunky | style test | 2026-12-14 02:33 | lost to pixel (28) |
| 22 | `docs/our-pages/fishing-desk.png` | FISHING page, desk | PIXEL+UI | 2026-12-15 05:35 | "otherwise I think fishing is pretty good" (58); approved, frozen |
| 23 | `docs/our-pages/upgrades-desk.png` | Upgrades page (later round) | PIXEL+UI | 2026-12-15 05:35 | earlier round: "Upgrades, it can be improved and polished alot" (61) |
| 24 | `docs/our-pages/daily-desk.png` | Daily page (later round) | PIXEL+UI | 2026-12-15 05:35 | earlier round: "The daily page, its also REALLY hard to understand whats happening." (61) |
| 25 | `docs/upgrades-daily-round3.png` | Upgrades + Daily round 3 | PIXEL+UI | 2026-12-14 17:12 | no verdict on round 3 |
| 26 | `docs/popups-before-after.png` | bait store / pearl popups before and after | UI | 2026-12-14 14:30 | before: "just a bunch of text, its kinda hard to know what to pick" (58) |
| 27 | `docs/redesign/v3/fxkit/pages/lab/buttons/strips/full_small.png` | button lab round (buy buttons) | UI | 2026-12-14 18:43 | "THE BUTTON LAB IS SO BAD, I WOULD NEVER CLICK THOSE." (75) |
| 28 | `docs/buy-auto-in-lab.png` | BUY AUTO? button finalists (after the button lab verdict) | UI | 2026-12-14 19:48 | no verdict |
| 29 | `docs/our-pages/lab-skill-feel-desk.png` | LAB: skill feel toy (animation lab) | PIXEL | 2026-12-15 05:36 | "I love the LAB toys animatons, they are genuinely incredible" (74) |
| 30 | `docs/research/2026-12-15-tide-breaker-showpiece-strip.png` | Tide Breaker skill, frame strip | PIXEL fx | 2026-12-15 17:52 | "the Tidebreaker (nr 4) was the most memorable one" (74) |
| 31 | `docs/our-pages/lab-dojo-desk.png` | LAB: dojo (12 skills) | PIXEL fx | 2026-12-15 05:36 | "I cant remember the dojo or saying I love it" (131): no verdict |
| 32 | `docs/fight-round3-sheet.png` | fight page round 3 sheet | PIXEL+UI | 2026-12-14 15:32 | "It feels like a lot of text, I don't really understand what the crew does or how I use them" (70) |
| 33 | `docs/redesign/v3/fxkit/pages/fight/lab/cast/sail/strips/first60.png` | SAIL staging, first 60 s | PIXEL | 2026-12-14 19:46 | "The SAIL is a bit of slop right now" (81) |
| 34 | `docs/fight-stagings-in-lab.png` | fight stagings in the LAB | PIXEL | 2026-12-14 20:14 | SAIL part rejected (81) |
| 35 | `docs/redesign/v3/fxkit/pages/fight/lab/art/deckart/strips/scenes.png` | deck art: golden hour, storm, tropical, ghost fog | PIXEL place | 2026-12-14 20:41 | no verdict (judges 9/8/9, 6/6/6, 7/7/8, 5/5/5) |
| 36 | `docs/redesign/v3/fxkit/pages/fight/lab/art/seaking/strips/m2.png` | THE LANTERN MAW sea king beside the ship | PIXEL sculpt | 2026-12-14 20:58 | "its genuinely the most cool looking thing I've ever seen on this game so far" (139) |
| 37 | `docs/research/apl/owner-shots/19-lantern-maw-he-loves.png` | the same Maw still, as he sent it back | PIXEL sculpt | 2026-12-15 17:30 | (139) |
| 38 | `docs/redesign/v3/fxkit/pages/fight/lab/art/seaking/strips/m1.png` | THE HORNED DEEP sea king | PIXEL sculpt | 2026-12-14 20:58 | no verdict (judges 7/8/7) |
| 39 | `docs/redesign/v3/fxkit/pages/fight/lab/art/seaking/strips/m3.png` | THE DROWNED FORT sea king | PIXEL sculpt | 2026-12-14 20:58 | no verdict (judges 5/5/5, parked) |
| 40 | `docs/redesign/v3/fxkit/pages/fight/lab/art/seaking/strips/zoom.png` | camera pull-back to the sea king | PIXEL | 2026-12-14 20:58 | his own idea: "it zooms out when we spawn a sea monster" (81) |
| 41 | `docs/research/2026-12-15-lantern-maw-colourways.png` | Maw colourways | PIXEL sculpt | 2026-12-15 18:10 | no verdict |
| 42 | `docs/research/2026-12-15-kit-crab-vs-maw.png` | sculpt-kit test crab vs the Maw | PIXEL sculpt | 2026-12-15 18:14 | no verdict |
| 43 | `docs/our-pages/lab-fight-v4-desk.png` | FIGHT v4 cutaway ship with rooms | PIXEL+UI | 2026-12-15 05:35 | "Dude fight V4 is horrible, why is there so much on screen like bunks, galley, brig, guns." (86) |
| 44 | `docs/swarm-best-of-1.png` | SWARM: BEST OF poster 1 | PIXEL fx | 2026-12-14 23:19 | "is the best you produced so far" (86) |
| 45 | `docs/swarm-best-of-2.png` | SWARM: BEST OF poster 2 | PIXEL fx | 2026-12-14 23:19 | (86) |
| 46 | `docs/our-pages/lab-swarm-best-of-desk.png` | SWARM: BEST OF in the LAB | PIXEL fx | 2026-12-15 05:36 | "its a better fighting screen" (86) |
| 47 | `docs/redesign/v3/fxkit/pages/fight/lab/swarm/m1-enemies/sheet.png` | 28 enemy types in 4 crews | PIXEL figures | 2026-12-14 21:43 | no verdict |
| 48 | `docs/redesign/v3/fxkit/pages/fight/lab/swarm/m2-bosses/sheet.png` | 10 boss scenes | PIXEL figures | 2026-12-14 21:55 | "like the lighthouse one you have in it" (102) |
| 49 | `docs/redesign/v3/fxkit/pages/fight/lab/swarm/m3-hero-looks/sheet.png` | hero looks | PIXEL figures | 2026-12-14 22:08 | no verdict |
| 50 | `docs/redesign/v3/fxkit/pages/fight/lab/swarm/m4-weapons/sheet.png` | 36 weapons with moves | PIXEL fx | 2026-12-14 22:32 | no verdict |
| 51 | `docs/redesign/v3/fxkit/pages/fight/lab/swarm/m5-crew/sheet.png` | crew moves | PIXEL fx | 2026-12-14 22:27 | no verdict |
| 52 | `docs/redesign/v3/fxkit/pages/fight/lab/swarm/m6-rewards/sheet.png` | reward reveals | PIXEL fx | 2026-12-14 22:48 | no verdict |
| 53 | `docs/redesign/v3/fxkit/pages/fight/lab/swarm/s6-ultimates/sheet.png` | ultimate skills lane | PIXEL fx | 2026-12-14 21:32 | no verdict |
| 54 | `docs/redesign/v3/fxkit/pages/lab/icons/final/sheet.png` | chunky icon set (wood plaque + brass) | UI | 2026-12-14 20:50 | no verdict (asked for in 84; judges named 92%) |
| 55 | `docs/redesign/v3/fxkit/pages/fight/lab/core2/l/first5.png` | gen 1 lane L: CINEMA | PIXEL | 2026-12-15 06:27 | "CINEMA is DEFINITIVELY the right approach for the FIRST FIGHT" (102) |
| 56 | `docs/redesign/v3/fxkit/pages/fight/lab/core2/e/first5.png` | gen 1 lane E: HORDE | PIXEL | 2026-12-15 06:37 | "I can see HORDE being its own gamemode" (102) |
| 57 | `docs/slice-round1-boss.png` | the slice, boss round 1 | PIXEL | 2026-12-15 08:05 | "The boss is honestly so ugly, and needs complete remodeling" (105) |
| 58 | `docs/slice-round2-desk.png` | the slice round 2, desk | PIXEL+UI | 2026-12-15 08:18 | "Enemies are way too close" + "I don't like the roll" (105) |
| 59 | `docs/clarity-sheet-1.png` | clarity variants A-G (who are we) | PIXEL | 2026-12-15 09:22 | no verdict (answer to "make it VERY CLEAR who we are" (106)) |
| 60 | `docs/redraw-sample-1.png` | figure redraw sample | PIXEL | 2026-12-15 11:13 | no verdict (my own verdict: worse than the old drawings) |
| 61 | `docs/redesign/v3/fxkit/pages/fight/lab/boss1/rest.png` | Harbour Warden boss rig, rest | PIXEL rig | 2026-12-15 09:40 | "you are not to make boss art, the boss is fine for now as the first boss" (113) |
| 62 | `docs/redesign/v3/fxkit/pages/fight/lab/slice2/b1-stage3.png` | Warden stage 3 | PIXEL rig | 2026-12-15 12:49 | "he looks like he was made really fast" was said of the sample before (108) |
| 63 | `docs/redesign/v3/fxkit/pages/fight/lab/whatsnew/open-after.png` | Warden "opens up" gold rim | PIXEL fx | 2026-12-15 20:12 | "keep the gold one or something it makes him feel exahusted before his next attack" (145) |
| 64 | `docs/redesign/v3/fxkit/pages/fight/lab/parts/p3-enemy-attacks/sheet.png` | enemy attacks (effects round source) | PIXEL fx | 2026-12-15 06:37 | "The new effects look better, it made the page / enemies and deaths feel more alive." (118) |
| 65 | `docs/redesign/v3/fxkit/pages/fight/lab/parts/p1-numbers/sheet.png` | damage number styles | PIXEL fx | 2026-12-15 06:21 | part of the effects round (118) |
| 66 | `docs/redesign/v3/fxkit/pages/fight/lab/slice2/x-strip-death-bones.png` | rare death: bones | PIXEL fx | 2026-12-15 17:13 | no verdict (not seen by him, SHELF) |
| 67 | `docs/redesign/v3/fxkit/pages/fight/lab/slice2/seas/seas-sheet.png` | four seas: dusk harbour, storm, ember reef, wreck fog | PIXEL place | 2026-12-15 14:57 | no verdict |
| 68 | `docs/redesign/v3/fxkit/pages/fight/lab/slice2/x-lineup.png` | live fight frame: crew, captain, 3 enemies | PIXEL+UI | 2026-12-15 17:13 | no verdict |
| 69 | `docs/research/pictures-2026-12-15-real-game-after-boss-4200ms.png` | real fight page with the Warden entrance | PIXEL+UI | 2026-12-15 22:24 | Warden accepted (113) |
| 70 | `docs/research/2026-12-15-gear-check.png` | every gear item on the captain at fight size | PIXEL | 2026-12-15 18:16 | no verdict (139: "does it look cool, can I still see / understand the person") |
| 71 | `docs/plan-canvas/hero-sheet.png` | avatar maker: plain / legend / myth hero | PIXEL | 2026-12-15 17:04 | no verdict |
| 72 | `docs/redesign/v3/fxkit/pages/fight/lab/chest/strip-A-calamity.png` | CALAMITY chest reveal strip | PIXEL fx | 2026-12-15 20:47 | "the calamity one was absolutely DOG SHIT" (153) |
| 73 | `docs/redesign/v3/fxkit/pages/fight/lab/chest/strip-calamity-sky.png` | molten-sky calamity | PIXEL fx | 2026-12-15 22:32 | "like the red molten calamity thing, i just dont get it at all, why is that on the sea?" (161) |
| 74 | `docs/redesign/v3/fxkit/pages/fight/lab/chest/chests-atlas.png` | sculpted chests, 20 bakes (brief 094) | sculpt (off-style) | 2026-12-15 22:13 | "Im not sure about that chest you have right now at all, does it even match how our game currently looks?" (160) |
| 75 | `docs/research/pictures-2026-12-15-style-captain-vs-sculpted-chest.png` | captain vs sculpted chest, 3x zoom | sculpt vs PIXEL | 2026-12-15 22:24 | (160) |
| 76 | `docs/redesign/v3/fxkit/pages/fight/lab/chest/chests-sheet-fight-closed.png` | redrawn pixel chests at fight size | PIXEL | 2026-12-15 22:30 | no verdict (made after 160) |
| 77 | `docs/redesign/v3/fxkit/pages/fight/lab/chest/thunder-strip-stack.png` | thunderstruck chest | PIXEL fx | 2026-12-15 22:31 | "Even when it comes to the new chests, the thunderstruck, like you can think so much bigger literally" (162) |
| 78 | `docs/redesign/v3/fxkit/pages/fight/lab/chest/boards-grade.png` | F-S grade boards | UI fx | 2026-12-15 22:50 | "The F-S animation or look is HORRENDOUS" (162) |
| 79 | `docs/redesign/v3/fxkit/pages/fight/lab/chest/kraken-strip-offering.png` | kraken chest offering strip | PIXEL fx | 2026-12-15 22:32 | no verdict |
| 80 | `docs/redesign/v3/fxkit/pages/fight/lab/chest/hero-cut.png` | HERO tab reveal cut | PIXEL fx | 2026-12-15 23:26 | "the F-S is way too quick and way too boring, then the result just happens immediately" (165) |
| 81 | `docs/redesign/v3/fxkit/pages/fight/lab/chest/hero-legendary.png` | HERO tab legendary moment | PIXEL fx | 2026-12-15 23:26 | "Chest is still small on that page." (165) |
| 82 | `docs/redesign/v3/fxkit/pages/fight/lab/chest/evo/evo-sheet-2026-12-15T23-40-21-exact.png` | evolved chest variants | PIXEL | 2026-12-15 23:40 | no verdict |
| 83 | `docs/redesign/v3/fxkit/pages/fight/lab/chest/stage-hud-top.png` | fight HUD top bar | UI | 2026-12-15 22:20 | no verdict |
| 84 | `docs/redesign/v3/fxkit/pages/fight/lab/chest/stage-hud-bottom.png` | fight HUD bottom: crew, HP, skill cards, nav | UI | 2026-12-15 22:20 | "I liked the size of the skill buttons" (110) |
| 85 | `docs/redesign/v3/fxkit/pages/fight/lab/slice2/d1-panel-tally.png` | defeat / tally panel | UI | 2026-12-15 12:34 | no verdict (asked for in 111) |
| 86 | `docs/atlas/sweeps/visuals/fight-run-45.png` | the fight page today (another helper's capture) | PIXEL+UI | 2026-12-16 14:42 | no verdict |
| 87 | `docs/research/apl/sheets/1-fight-screen.png` | REFERENCE game fight screen (not ours) | reference | 2026-12-15 05:54 | "Their look is honestly very bad, but they have a good game-loop" (16) |

## 2. Measurements (12 key images)
Method: crop the object with a small margin; every colour on the crop's 1-px border plus transparent pixels counts as background and is left out ("object px"). Top 8 = the 8 most-used object colours with their share. Outline = the most common colour on the silhouette edge (object px touching background), with luminance L (0-100). Grid = `python3 tools/pixelgrid.py <png> x0 y0 x1 y1 [grid]` run from the project root (PASS >= 80%; it counts colours over the whole crop, background included). lab/ = `docs/redesign/v3/fxkit/pages/fight/lab/`.

| key image | file [crop] | top 8 colours (share of object px) | dark outline | pixel grid |
|---|---|---|---|---|
| CAPTAIN (live fight) | lab/slice2/x-lineup.png [345,385,445,510] | #0a1226 26.2%, #e2671f 11.1%, #eab58c 8.6%, #c86d46 4.2%, #efeadb 4.0%, #8f5230 3.9%, #e79e66 3.5%, #912f0f 3.3% (top 8 = 65%) | #0a1226, L7, 77% of edge px | 2 px: 87% PASS, 69 colours (reference value in the tool: 90%) |
| captain inside the Maw scene | lab/art/seaking/strips/m2.png [365,572,462,695] | same 8 colours, same order, within 0.4 points | #0a1226, 76% | 97% PASS, 95 colours |
| CREW mate Wren | x-lineup [255,380,340,505] | #0a1226 17.1%, #dfe4eb 15.1%, #96603e 9.5%, #6a3d79 9.1%, #3e254c 5.9%, #6b4630 5.5%, #5f3425 4.6%, #e9eff1 3.9% (71%) | #0a1226, 74% | 87% PASS, 55 colours |
| ENEMY bomber | x-lineup [895,365,990,512] | #eab58c 17.3%, #0a1226 14.8%, #c1452f 12.3%, #2e2a36 6.9%, #c86d46 6.5%, #6b4630 6.3%, #d7856a 3.8%, #614330 3.4% (71%) | #0a1226, 80% | 85% PASS, 51 colours |
| ENEMY shield brute | x-lineup [698,372,808,512] | #b0522c 13.8%, #96603e 7.0%, #6b4630 6.7%, #d38a60 6.4%, #702919 6.3%, #8a5a34 6.3%, #2e2a36 6.0%, #73617b 4.8% | #0a1226 is present (1,104 px) but touches the crop border, so the method dropped it; edge result not usable | 86% PASS, 178 colours (crop holds neighbours) |
| WARDEN boss | lab/boss1/rest.png [770,225,990,510] | #1d2440 48.4%, #2e3240 10.2%, #d9a441 8.0%, #5a6070 6.5%, #34407a 6.4%, #e0a47a 4.9%, #a8624a 3.6%, #a4a8b0 3.3% (91%) | NO #0a1226 (0 px); darkest edge #1d2440 (coat navy, L14) | 2 px: 36% FAIL; 3 px: 63% FAIL; runs 3, 1, 6 most common; 234 colours. In the live page lab/slice2/b1-rest.png [820,350,1000,505]: 50% FAIL; in the real-game entrance frame research/pictures-2026-12-15-real-game-after-boss-4200ms.png [790,160,1050,390]: 54% FAIL |
| LANTERN MAW | lab/art/seaking/strips/m2.png [620,20,1600,790] | #110f1f 18.1%, #040309 7.0%, #18182a 6.5%, #090812 5.8%, #202434 5.2%, #030104 4.0%, #2a343e 3.1%, #040409 2.7% (all L<15; 52%) | #110f1f L7 / #040309 L1, plus icicle highlight #e8f8ff L96 | 99% PASS, 288 colours |
| Maw eye (focal glow) | m2.png [880,285,1040,440] | #d2cc50 13.2%, #a69a28 10.7%, #781000 8.9%, #cfcd53 7.8%, #771405 6.7%, #b02404 5.1%, #7a1a10 3.8%, #420500 3.2% | - | - |
| CHEST, pixel gold (after 160) | lab/chest/chests-sheet-fight-closed.png [422,478,522,562] | #4e2a16 42.7%, #0a0503 10.8%, #2a150c 9.0%, #eca422 8.4%, #70401f 7.0%, #a05a08 5.6%, #ffcc3a 3.7%, #fff4b0 3.2% (90%) | #0a0503 (brown-black, L2), 72% | 2 px: 97% PASS, 26 colours |
| CHEST, sculpted 094 (rejected 160) | research/pictures-2026-12-15-style-captain-vs-sculpted-chest.png [625,90,870,290] (a 3x zoom) | #c87e12 12.8%, #462716 12.3%, #351d11 12.2%, #58321c 11.9%, #0a0503 9.1%, #180c08 6.6%, #ffc83a 6.0%, #2a1202 5.0% | #0a0503, 91% | grid 6 (= 2 screen px): 33% FAIL; grid 3 (= 1 screen px): 98%. Captain half of the same picture [60,30,340,300], grid 6: 92% |
| CHEST, kraken asset file | lab/chest/kraken-chest-fight-closed.png [0,0,75,79] | #1e1434 29.1%, #3a2a5c 13.0%, #7e2a52 9.6%, #020106 9.2%, #b04a60 6.9%, #14020a 5.2%, #d84a40 4.3%, #0c0818 3.0% | #020106 L1, 56% | art-resolution file: 1 px grid 100%, 36 colours (2 px: 32%, i.e. it is drawn scaled in the page) |
| BACKDROP sky layer | lab/chest/deck-sky.png, whole (640x360 art px) | #4a3058 28.8%, #2a1e44 24.1%, #3e2652 14.5%, #5e3062 12.7%, #8a4468 10.0%, #b0606c 6.4%, #c87a6a 2.7%, #9a5a68 0.5% (10 colours in total) | - | art-res layer (drawn 2x) |
| BACKDROP deck layer | lab/chest/deck-deck.png, whole | #8e5e38 71.4%, #5e3a22 8.0%, #a06c42 6.8%, #3e2616 6.6%, #6a4228 2.0%, #54341e 1.6%, #70462a 1.5%, #8a6236 0.7% (14 colours) | - | art-res layer |
| BACKDROP in the live frame (sky + ship) | x-lineup [470,95,1280,330] | #37224b 19.9%, #793c5e 17.0%, #522a59 15.1%, #9a5462 11.0%, #a7937c 6.0%, #412a50 4.7%, #af6b60 4.6%, #25171a 3.0% | - | 75% FAIL, 1,367 colours, 7,278 runs of 1 px |
| HUD skill card | lab/slice2/hud-card-keel.png (140x72) | #eab58c 6.7%, #fcdf7a 5.6%, #efe3c4 3.5%, #e2671f 1.8%, #17a79b 1.4%, ... (top 8 = only 23%) | - | 2 px: 100% PASS but 876 colours |
| era contrast: 3D swordsman | docs/redesign/v3/figures/swordsman/game/swordsman_small_cabin.png (texture atlas) | 82,734 colours; top 8 = 2% | - | 5% |

## 3. Facts (repeated habits, sizes, clashes)
- ONE OUTLINE COLOUR for people: #0a1226 (navy-black, L7) is 74-80% of the silhouette edge of the captain, Wren and the bomber, and is present in all three x-lineup enemies (720-1,104 px each). The Warden has 0 px of it (his darkest edge is the coat navy #1d2440). Chests use a different black, #0a0503 (brown-black), both the sculpted 094 and the pixel redraw.
- SHARED SKIN AND LEATHER: #eab58c and #c86d46 are in both the captain's and the bomber's top 8; deck browns (#6b4630, #96603e, #70462a family) recur in boots and belts of figures and in the deck itself.
- THE FIGHT IS DUSK PURPLE: the sky layer is 10 colours from #2a1e44 to #c87a6a; the live sky + ship region's top 4 are #37224b / #793c5e / #522a59 / #9a5462 (63%).
- THE MAW SCENE IS NEAR-BLACK WITH TWO ACCENTS: its top 8 are all L<15; the only bright areas are the cyan lure/icicles (#e8f8ff) and the yellow + blood-red eye (#d2cc50, #781000, #b02404).
- THE CAPTAIN IS THE SAME SPRITE everywhere it was measured: the Maw still and the live fight page give the same 8 colours in the same order.
- SIZES at screen scale: captain crop 100x125 (figure about 115 px tall, the art toolchain says ~116); crew 82-85 wide, 125-130 tall; enemies 84-110 wide, 118-152 tall; Warden 220x285 (about 2.4x the captain's height); the Maw body fills about 980x770 of a 1600x900 frame (it overflows the frame on the right); pixel gold chest 100x84 at fight size; the sculpted 094 chest 84x68 at game size (smaller than the pixel redraw). The avatar-maker export `docs/plan-canvas/hero-sheet.png` is at 2x the fight scale.
- PIXEL DENSITIES IN ONE FRAME (style clashes, measured): (1) the Warden on runs of 3 and 1 (36% on the 2-px grid) stands next to 2-px figures (85-97%) in the live page; (2) the 094 chest sat on a 1-screen-px grid (98% at grid 3 of the 3x zoom) next to the captain on 2 px; (3) HUD skill cards are on the 2-px grid but hold 876 colours vs 26-69 for sprites (INTERPRETATION: shrunk screenshots of skill clips); (4) the live backdrop region has 1,367 colours and 7,278 one-pixel runs (INTERPRETATION: alpha haze/lantern glows over the pixel layers); (5) the fishing page puts a soft painted sky (`fx/sea/out/art/sky.jpg`) above pixel water and UI.
- THE PRAISED ART: the Maw (99% on grid, 288 colours, dark with one cyan light and one glowing eye, overflowing the frame) is on the 2-px grid like the figures, although it was made with the 3D sculpt kit (baked at art resolution, drawn 2x, per the art toolchain skill). The rejected chest was made with the same kit but NOT baked to art resolution.
- ERAS (sheet-eras): painted backdrops + 3D renders (old game, mtime 2026-10-25) -> Blender props (12-08) and crew (12-13) -> flat 2D sketch (12-13, liked, 22) -> "Pixel. Clear winner." (28, 12-14 01:56) -> everything since is pixel on 2 px, except the sculpt-kit pieces and the HERO-tab/calamity reveal layers.
- INTERPRETATION (mine, not his): 14 of the 16 items on the loved sheet are pixel art on the 2-px grid or animations of it (the exceptions: the 3D swordsman of 12-13 and the flat 2D sketch of 12-13, both from before the pixel vote); most rejected art is either off the game's grid/style (3D renders, the coin, the sculpted chest) or a screen of text and rectangles (v4, upgrades, bait store, F-S boards). The one figure still off the grid in the live page, the Warden, is the one he only 'accepted' (113). The two strongest single pictures share a habit: one dark field, one or two saturated focal lights (Maw lure + eye; Tide Breaker flash).

## 4. Not found / not sure
- The exact images he judged in entries 61 (Upgrades/Daily: the files on disk are later rounds), 108 ("new boss sample2"), 160 (which chest sheet was sent: listed as `chests-atlas.png`, the sculpt atlas) and 162 (which F-S board).
- Pictures of the pre-log rejects (Training page, Rankings v1/v2, Gear v2, Premium, second Home, Skills board, the Secret moment): no image files dated 12-07..12-12 except the wanted bill, Blender props, fruits and Rolls v4 renders.
- The flat/cel fish he called "horrible" (25): only the tournament sheets and the 3D shark test remain.
- Matches marked "probable" (old crew portrait, lightning fruit, F-S board) rest on date and subject, not on a log line naming the file.
