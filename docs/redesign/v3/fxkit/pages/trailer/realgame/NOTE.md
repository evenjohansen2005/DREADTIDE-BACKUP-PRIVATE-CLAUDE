# REAL GAME, VERTICAL (builder G, 2026-12-16)

The live fight page (`fight/lab/slice2/index.html?loot=1`, UNMODIFIED: nothing in slice2/ or src/ was touched, no staged copy, no overlay
drawn by us) filmed frame-exact and cut natively to 1080x1920, so the fight fills a phone. Every film is 30 fps, H.264 crf 17, SILENT
(the factory adds music/sfx; qc.py's only FAIL is "no loudness" for that reason; no black, no frozen stretch, frame 0 luma 64-86).

## How it is made (repeatable)
1. `film-real.js <scn/X.json> <rawdir>`: Playwright loads the real page with a seeded `Math.random` (seed 7) and a PAUSED fake clock
   (rAF, timers, performance.now); time moves only 33.33 ms per frame; CSS animations/transitions are pinned to that clock
   (`document.getAnimations()`). Two runs give byte-identical frames (checked). Per frame: `c####.png` (the fight canvas, native 1280x720),
   `h####.png` (the page at deviceScaleFactor 2 = the real HUD at 2x), `state.jsonl` (SLICE.state(), foes, boss, HUD rects).
   The only inputs are the game's own controls/hooks: `SLICE.setAuto(false)` + `SLICE.tap(i)` (cards), `SLICE.test.jump(5)` (straight to the boss),
   `PLUNDER.test.force(4)` (the boss chest is LEGENDARY).
2. `compose.py <scn/c-X.json>`: THE VERTICAL CAMERA. A window of the canvas, scaled by a whole number of output px per ART px with nearest
   neighbour only: z=1.5 (3 px/art px, 720x952 window, the wide boss shot), z=2 (4 px, 540x714), z=3 (6 px, 360x476 punch-ins on hits).
   The window starts on an even x so art px never split; zoom changes are hard cuts; x follows the action (auto: between the captain's spot
   x 400 and the front enemy at z2, the contact point at z3, eased 200-300 ms) or is pinned/cut per key. The feet line sits at y ~1100.
   The REAL HUD is cut out of the 2x screenshot with a difference mask (screenshot vs canvas) and placed, never redrawn or rescaled:
   WAVE/BOSS plate top-centre (y 150), boss intent / BOSS! / ribbons under it, the crew + captain HP block bottom-left (y 1224),
   the four skill cards as a 2x2 grid (y 1430-1920). Output: `films/<name>.mp4`, `-sheet.png` (a frame every 250 ms), `-phone.png`
   (6 frames at 360x640), `-cam.json` (the window per frame). `films/phone-check-360x640.png` = 4 frames of every clip at phone size.
3. The raw frames live in the scratchpad (`/tmp/.../rg/raw/<wave|boss|cards4>`); to rebuild: re-run step 1 with the same scn file into the
   dir named in the c-*.json "raw" (deterministic, so the same beats), then step 2. Films take ~0.4-1 s per frame on a loaded machine.

## The films and their beats (times are seconds in the mp4)
### wave-fight.mp4 (8.4 s) | raw `scn/wave.json` (game 17.6 s, wave 3 of sea 1, AUTO on), film t = raw - 0.25
- 0.0-1.0 wave 3 boarders swing in on a rope and leap on deck (camera looks right, 2x); WAVE 2 CLEARED ribbon fades
- 1.0-2.0 the captain dashes and hits 78 / 93; Sorrel heals +55 (green)
- 2.25 the brute hits the captain (red edge, 150)
- 3.0-3.3 KEEL BREAKER name band; 3.5-4.1 the captain dashes; 4.13-4.9 3x punch-in: crescent slash 150, then 193
- 5.5-5.8 Wren's shot arcs over; 6.5 SMOKE FAN band; 7.7-8.4 3x: 126, 263, 341 x2, 423 x2, a yellow flash (8.0)
### boss-fight.mp4 (12.0 s) | raw `scn/boss.json` (jump to wave 5, game 26.0 s), film t = raw - 0.3
- 0.0-0.5 3x: 522 on the Harbour Warden (plate: STAGE II BREAK!)
- 0.5-2.1 wide 1.5x: BOSS: THE HARBOUR WARDEN ribbon, THE WARDEN: RAGE band, the sky turns red (stage III), plate shows NEXT: SLAM
- 2.15-3.1 2x on the Warden raising his anchor; 3.15-4.3 3x on the captain: the SLAM -476 (gold shockwave), LAST STAND +50%; HP 856 -> 380;
  both crew already DOWN (HP block)
- 4.3-6.3 reverse shots: the captain strikes back, the Warden's swing (350), the reach with the chain (325)
- 8.5 BREAK! (stagger, plate turns yellow); 9.4 KEEL BREAKER word; 10.25-11.15 3x: a 950 crescent on the Warden; 11.0 white flash,
  X slash, WAVE 5 CLEARED; 11.2-12.0 he breaks apart (wide). No SECOND WIND happened in this run (LAST STAND did).
  v1 of this film (8 s of wide 1.5x, tiny captain at the left edge) was the weakest on the phone check; v2 cuts shot/reverse shot at 2x-3x.
### skill-cards.mp4 (7.9 s, FOUR cuts) | raw `scn/cards.json` (AUTO off from the start, all four cards tapped at 1.2-1.5 s: the HUD shows QUEUED and the tap hand)
- 0.0-2.0 WEAPON KEEL BREAKER: band at 0.25, dash, 3x 330 + 424 x2 (1.4-2.0)
- 2.0-4.0 STYLE SMOKE FAN: band, 3x chain: 15, 61, 66, 138, 141 (total 228 x2)
- 4.0-5.8 FRUIT MOONWELL: band, the captain leaps, 3x white burst 264 (4.95)
- 5.8-7.9 ULTIMATE SKYFIRE SALUTE into the Warden (the wave was over): band, the sky darkens, 3x 603 (7.3-7.9). The ultimate is the weakest
  of the four on a phone (dark, the boss is mostly in shadow).
### the-loop.mp4 (13.9 s, ONE continuous take, no time cut; camera cuts only) | the same raw as boss-fight, film t = raw - 9.0
- 0.0-1.5 stage III, BREAK!, KEEL BREAKER; 1.55-2.45 3x 950; 2.25-3.3 the Warden breaks apart, WAVE 5 CLEARED
- 3.4 Sorrel +55; 3.6 the chest drops on the deck; 4.0-5.6 the light climbs: green, blue, purple, gold; 5.75-6.3 a gold pillar (LEGENDARY)
- 6.5-8.0 the stamp LEGENDARY FIGUREHEAD SPEAR (grade D 8.4, #1; it says "sample numbers": the odds are placeholders in the game),
  the spear is IN THE CAPTAIN'S HAND and the WEAPON card turns into SPEAR with a NEW tag
- 8.0-8.5 sail to SEA 2 (teal dusk), plate WAVE 6; 8.25-9.2 boarders swing in on a rope; 9.25 first hits 89 / 62
- 11.25 the FIGUREHEAD SPEAR card fires (its band); 13.2-13.9 3x: 342 x2, 330, 424 x2 with the spear
- HONEST: the game gives the held weapon no damage bonus (the WEAPON card plays its clip with the same WEAPON numbers). "Hits harder"
  shows as the new weapon card and LV 2 numbers (330-424) vs sea 1 wave hits (75-193), not as a bigger number than the 950 boss hit.
### best moments
- best-950-boss-breaks.mp4 (2.5 s): 3x 950 on the Warden, white flash, X slash, he breaks apart (raw boss 10.35-12.85)
- best-keel-breaker.mp4 (2.5 s): KEEL BREAKER band, dash, 3x crescent 150 / 193 (raw wave 3.4-5.9)
- best-sorrel-heal.mp4 (2.2 s): 3x on the crew: Sorrel heals the captain +55, cut to 2x as the brute hits him for 150 (raw wave 1.1-3.3).
  The nearest thing to "a crew member saving another" this run had; no guard/save event happened on camera.

## Catalogue (tools/trailer/factory/clips.json, real: true, has_text: true, frame fill)
| id | file | t0-t1 | hook | what |
|---|---|---|---|---|
| rg-wave-arrive | wave-fight | 0.0-1.5 | 2 | rope swing + leap, wave 3 |
| rg-wave-keel | wave-fight | 2.9-5.0 | 3 | KEEL BREAKER, 3x 150/193 |
| rg-wave-smoke | wave-fight | 6.3-8.4 | 3 | SMOKE FAN, 341/423 pile-up |
| rg-wave-fight | wave-fight | 0.0-8.4 | 2 | the whole wave |
| rg-boss-522 | boss-fight | 0.0-0.75 | 3 | 522 on the Warden |
| rg-boss-rage | boss-fight | 0.5-2.2 | 2 | RAGE band, red sky |
| rg-boss-slam | boss-fight | 2.2-4.5 | 3 | anchor SLAM -476, LAST STAND |
| rg-boss-950 | boss-fight | 10.2-11.0 | 3 | 950 at 3x |
| rg-boss-falls | boss-fight | 10.7-12.0 | 2 | the Warden breaks apart |
| rg-boss-fight | boss-fight | 0.0-12.0 | 3 | the whole boss stage |
| rg-card-keel / -smoke / -moon / -ult | skill-cards | 0-2 / 2-4 / 4-5.8 / 5.8-7.9 | 3/3/2/2 | one card each |
| rg-skill-cards | skill-cards | 0.0-7.9 | 3 | all four |
| rg-loop-950 | the-loop | 1.5-2.45 | 3 | 950 |
| rg-loop-chest | the-loop | 3.4-6.4 | 2 | chest + climbing light |
| rg-loop-spear | the-loop | 6.4-8.0 | 3 | LEGENDARY spear into the hand, card turns SPEAR NEW |
| rg-loop-nextsea | the-loop | 8.0-9.7 | 2 | sail, wave 6 arrives |
| rg-loop-spear-hits | the-loop | 11.1-13.9 | 3 | spear card, 342/330/424 |
| rg-the-loop | the-loop | 0.0-13.9 | 3 | the whole loop, one take |
| rg-best-950 / rg-best-keel / rg-best-heal | best-* | whole | 3/3/2 | best moments |

## Weak points (honest)
- The bottom ~490 px are the 2x2 cards: TikTok's caption/buttons cover part of them; captions belong at y 300 (top) or mid, not y 1410.
- At z2 only the captain + the front enemies fit (540 stage px): the crew (x 200-290) are usually off-frame; their state is in the HP block.
- The wide 1.5x shot puts a flat sky (the canvas's top row repeated) under the plate: hidden by the plate, visible as plain sky above it.
- The ultimate segment of skill-cards is dark and small; Tide Breaker (?ult=tide, the owner's favourite) was not filmed: the default page's ult is SKYFIRE.
