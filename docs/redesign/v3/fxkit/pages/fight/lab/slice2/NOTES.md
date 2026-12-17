# slice2: brief 067 + coordinator addition (gaps, four ranges). Round 1, 2026-12-15. Desk 1280x720 only.

## Brief 317-F1 (MY VERSION, helper Opus 5.5, 2026-12-17): which lines belong to which feature (each can be taken out alone)
Every line is tagged in the code: `grep -n "317-B5\]" slice.js hud.js hud.css` etc. Backups of the six files: `<file>.bak-317` (hud-extra.js/css and index.html were NOT changed).
- [317-B5] THE PROMISE (new player, once): slice.js KN.promise; startPromise/endPromise/promiseWorld/promiseTop/skipPromise + the pointer/key skip (next to unlockAuto); the 'promise' branch in step(); promiseWorld in render() and promiseTop + the white cut at the end of render(); `if (!S.promise) overheads()`; start(): `startPromise()` when NEWP (or ?promise=1; ?promise=0 = off). hud.css: `html.x-promise` hides everything over the canvas, `x-promise-in` steps it back. Events: `promise`, `promise_end`. state().promise = ms into the shot (null = none). Remove: drop the start() line (the fight then spawns wave 1 at once).
- [317-B2] THE TAP MATTERS: S.autoOK/autoPend/taps; PROG saves au/auto/tp; start(): NEWP locks AUTO; setAuto refuses while locked (event `autolocked`); unlockAuto() after the first boss chest (c2resume +700 ms, or dl+chestMs without chest2) -> event `autounlock`; BREAK: KN.breakMsNew 3.6 s + tapNowCard() before AUTO; schedule(): a QUEUED tap now fires in a BREAK in MANUAL too (old bug: it never did); tap() counts taps. hud.js: padlock + tip on AUTO, AUTO UNLOCKED plate (flies into the button), TAP only on the first ready card (gone after KN.tapHint 3 taps: #hud.x-tapped), TAP NOW! on that card in the Warden's BREAK. hud.css: the `[317-B2]` rules. A returning save (PLAYER.fight without `au`) = unlocked, keeps its own AUTO.
- [317-F3] THE GOAL LADDER: KN.goals + goalNow() (next unmet: BEAT THE WARDEN, BEAT THE SEA 2 BOSS, REACH SEA 5, BEAT THE SEA 5 BOSS, REACH SEA 10, BEAT THE SEA 10 BOSS, then every 5 seas), set every step; the old 'REACH WAVE 10' line is gone. hud.js: a met goal shows DONE! (struck through, green) 1.4 s, then the next slides in (held while the chest reveal owns the screen).
- [317-F4] CREW HP SCALES: crewMax()/syncCrew(): crewHp x (1+lvHp)^(lv-1) x TRAIN 'crew', every step (HP share kept). KN.crewLv false = old behaviour. Measured waves 21-25 at LV 6 (AUTO, 3x test speed, scratch crewdown.js): DOWN wren 57% -> 30%, sorrel 34% -> 18%.
- [317-5a] PROG.load: no PLAYER.fight but PLAYER.level > 1 -> that level (HP, xpMax), best = 5 x bossesBeaten; hud.js shows big XP in short form.
- [317-5b] feel(): the red edge only for the captain under KN.edgeAt (50%) HP, never for a mate's hit.
- [317-5c] start(): chest2 init and the sprite/weapon warm-ups run after the load event (?dfr=0 = as before); the promise bakes CHEST4 under its black first frame. Load event median of 5 cold loads: 939 ms (pre-317 files, mirror) -> 551 ms; fight first frame ~0.8 s both.
- [317-6] TRAIN hooks (brief 317-F2's lever.js): tm(k) = window.TRAIN.mul(k) read at use: lvMul() x 'dmg' (basic, counter, every card), crewMax() x 'crew', every coin (kill, wave clear, boss stage, boss reward) x 'coins'. New event `wavecleared` {n, boss} next to every `cleared`; `defeat` already existed.

Repeat: from `/home/user/Ny mappe`, preview server on 8765: `node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run2.js` (about 2.5 min). Numbers land in `run2.json`, strip frames in `shots2/`.

## Numbers (run2.js, last run)
- Page errors 0, console errors 0, failed requests 0, loop errors 0. 17 real mouse clicks (4 cards, AUTO, 1x/2x).
- Rest gap (captain's front pixel to nearest enemy's front pixel, idle frames): MID 278 px, NEAR 198, FAR 358.
- First kill 0.17 s, first card 4.8 s. Wave of three: 8.4, 7.8 s (sea 1), 9.1, 8.9 s (sea 2). Boss 24.2 s.
- Longest stretch with no kill/break/reward (first 70 s): 9.1 s, from 18.1 s (the elite wave).
- Heal 7, dodge 2, crit 11 (in about 94 game seconds).
- Scale x2 for everything (58 px native captain -> 116 px; x3 = 174 px is further from 135). Crew 112 / 116 px. Regulars 110-124 px, elite 136, boss 190.

## Files
Changed: `slice.js`, `hud.js`, `hud.css`. New: `run2.js`, `sheet2.py`, this file. Removed from the copy: the old run scripts, phone runs, shots and r1-r3 pictures. `index.html` unchanged.

## What was done
- One scale. The moving things (figures, bars, numbers, shots, bombs, chains, slash waves, chest) are drawn straight onto the 1280x720 canvas at whole stage pixels (1 px steps). The deck stays low-res. `setSize`/S1-S3 are gone.
- Easing: cubic ease-in dashes, ease-out returns, knockback out fast then easing home, walk-ins slow into the spot, numbers pop with an overshoot and drift. Idle bob of 1-2 px at each figure's own phase.
- Gap presets NEAR/MID/FAR (keys 1/2/3, buttons top-right of the band). Both sides move the same distance, eased over 400 ms. Dash times scale with distance (same speed, capped at 300 ms).
- Ranges (`KN.range`): MELEE (sprint, strike with 40 ms hit-stop, hop back), GUN (250 ms red sight line, 80 ms tracer, puff + knock), LOB (450 ms arc, shadow on the deck, blast), REACH (chain out 140 ms / back 260 ms; the boss gets a REACH move with a gold chain). Wave 2 = swinger MELEE, gunner GUN, hatch LOB. Wave 3 adds the brawler REACH. Crew: wren GUN, sorrel LOB.
- Captain: dash 180 ms at MID (coil, then dive), slash 120 ms, back 260 ms. 20% crit (x2, gold number x1.4, CRIT, 70 ms hit-stop). 15% dodge on melee and reach (slides 24 px, grey after-image, DODGE). Sorrel heals +55 every 8 s (green +55, a green tick on his bar, pluses). Damage numbers join within 500 ms.
- Skills: the clip is moved so its enemy spot lands on the target's real spot. The captain dashes in 200 ms before every clip and back after. All clips do this; none were judged one by one.
- ROLL is removed (button, phase, cost, card swap, goal text). The boss reward is a chest that drops, bounces and pops open, 10 coin bursts out of it, and XP. Four cards of 230 px sit centred between the HP block and the right edge. The TEST strip is gone.

## What still steps (2 px = one art pixel)
Skill clips played through SPLIT (drawn by the engine at art resolution). Engine FX inside the world: sparks, rings, dust, stars. Rain, lightning, the static deck.

## Faults
1. 12 frames x 50 ms = 550 ms cannot show a whole enemy attack (MELEE about 1,000 ms, LOB 750, REACH 760). The dash strip runs from +150 ms (end of the tell) to the strike. The hop back is not in it. The LOB and REACH strips start at +200 ms.
2. The figures are not the sizes the brief asked for. Captain 116 px, not 135. Crew are 97-100% of him, not 88%; one scale step down would make them 56 px. Boss 190 px, not 250. Each size is the whole scale nearest the brief's number; one scale for everyone keeps clips from popping.
3. MID puts the captain's feet at x 388 and the enemies at 772/862/952 (12 px off the brief's 400/760 on each side), so that the gap reads 280.
4. The rest pictures (`r1-rest`, `r1-gaps`, `r1-boss`) are cleaned before the shot: shots in flight, sparks and numbers are cleared, and a captain's swing in progress is cancelled for the frame. Positions are the live ones.
5. While a strip is taken, only that strip's actor may start a new move. Others finish what they are doing, so the strips are still busy (the GUN strip shows the captain's dash, a crew bomb and a level-up flash). AUTO cards are off during capture.
6. The REACH chain is drawn through the enemies that stand in front of the brawler.
7. Dodges are rare (2 per run) because few melee hits reach the captain.
8. The `range` on each CARD is a label only. The clips are unchanged.
9. `hud-dev.html` and `mock-slice.js` (the HUD mock) were not updated or tested. The REROLLS dock tab stays as a locked tab.
10. A skill clip covers art y 0-144. Anything a clip throws higher than that is cut off.

---
# Fix round (coordinator's list, same day). Where this differs from the text above, this part is true.
Pictures: `r2-rest` (live, nothing cleared), `r2-gaps`, `r2-boss` (live), `r2-strip-captain`, `-dash`, `-gun`, `-reach`, `-lob` (16 frames, 75 ms apart, from the first ms of the move). The r1 pictures were deleted; this round's r2 pictures replace them.
## Numbers (run2.js, last run)
0 page errors, 0 console errors, 0 failed requests, 0 loop errors. Gaps 198/278/358. First kill 0.17 s, first card 4.7 s. Wave of three 6.4/9.1 (sea 1), 7.3/6.4 (sea 2). Elite wave 7.1 s here (strip capture inside it); 4 runs without strips: 7.3/5.4/5.9/5.8 s. Boss 26.4 s. Longest stretch with no kill/break/reward 8.0 s, from 24.5 s = the boss entrance (boss untouched). Heal 7, dodge 2, crit 10.
## Done
1. Backdrop (built once at art px, scaled x2). Warm dusk sky for every sea. Enemy ship x 560-1280: hull from y 330, two masts to y 110, furled and half-set sails, rigging, 6 flickering lights in the gun ports, a waving flag. Our side: mast, sail edge from the top-left, rope ladder, two lanterns. Far layer: 3 horizon ships, drifting clouds, a gull every 8-12 s. The moored ship rocks ±2 px. Deck: wide warm planks. Props only at x < 120 and x > 1170. The strip y 240-300 holds only sky, masts and thin rigging. The boss's storm darkens the sky above the rail.
   Skill clips are painted on a magenta key and cut out per frame, so our backdrop shows through them. Shadows and whole-frame veils over the key are un-mixed into dark alpha.
2. Hit = 60 ms pure white, then 90 ms recoil (1.5 art px back, 94% wide). No red fills on regulars, the captain or the crew. A dying enemy flashes white for 60 ms, then dies with no tint. The boss keeps his red tell blink (boss untouched).
3. "!" over the attacker's bar during his tell, the boss included. Our losses: a red number born on the body of the one hit.
4. Numbers are born on the body. They pop to 130% in 60 ms, settle, rise 28 px over 500 ms and fade in the last 150 ms. A sum-up within 500 ms bumps the number again.
6. The REACH chain arcs 20 px over its own allies' heads.
7. Dodge 25%. Elite HP 900 -> 300, his two regulars x0.6. Walk-in speed 0.16 -> 0.24 art px/ms (all waves).
## Still wrong
- The elite wave is still 7.1-7.3 s in some runs.
- Dodges stay rare (2-3 per run) because few melee blows reach the captain.
- A clip's white flash over the key is cut away with the key, so that flash is lost. The clips' own small lanterns still show.
- The backdrop was not judged against the fighters for brightness.
- Strips are still busy (other actors finish their moves). The live rest picture catches the captain coiling for his dash.

---
# Brief 071 (+ owner additions A-D): THE HARBOUR WARDEN replaces the old boss. 2026-12-15.
Repeat: from `/home/user/Ny mappe`, server on 8765: `node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run2.js boss` (about 2.2 min; `?boss=1` starts at the boss wave). Numbers in `run2-boss.json`.
- `warden.js` (new): the boss1 rig as a module (`window.WARDEN`), drawn at 2.6 screen px per art px (about 230 px tall), layers back/under/body/over, runs on the game clock S.g (hit-stops freeze him).
- Moves per stage: 1 SWING/THROW, 2 + REACH SLAM, 3 + SLAM. Every attack has a declared target chosen at the tell; a red 90 px ellipse fills under each target until its contact (SLAM: the rig's wide zone over the group). Each strike point is the target's body centre; the move is re-aimed every step (GAP changes carry it). The captain holds his spot while a blow is coming, and the Warden waits for him to be home. Card clips and his moves alternate.
- Stage 3: moves 15% faster. Rage body: stage 2 torn coat, ripped sleeve + tattoo, eye trail, chain glowing link by link; stage 3 hat off, loose hair, coat in strips, ember eye + 40 px red light, hot anchor dripping sparks, red pulse under him. Weather per stage (rain x1/x2/x3 at 0/30/40 deg, sky darker / red-purple, far lightning 4-6 s, near strikes 2-3 s with 60 ms 25% white frame and 3 px shake, sails flap, waves over the rail); clears in 1.5 s at his death, then warm light.
- Card clips against him play effect-only (the clip's captain hidden; ours casts from his spot): all four cards (keel, smoke, moon, sky).
- Death alternates DEATH (cut apart) / DEATH 2 (over the rail); chest and coins after it (1.1 s / 1.9 s).

---
# Brief 073 (+ coordinator additions): the action token, hits that are felt, the skill band. 2026-12-15.
Repeat (from `/home/user/Ny mappe`, server 8765): `node .../slice2/run2.js pace` (90 s AUTO, `run2-pace.json`, p1-rest / p1-strip-enemy-attack / p1-strip-band), `run2.js boss` (two boss fights, `run2-boss.json`), `run2.js bosssheet` (every card use and stage change in two boss fights, 100 ms frames, `p1-boss-stagechange.png`).
- Token (`S.tok`, `schedule()`): one main action at a time, 180 ms gaps; order captain -> enemy A -> captain -> enemy B ... (each wave opens with the captain and enemy A = the front man). Crew fire one minor shot per captain basic. A card takes the token in a gap, only on a settled stage (no shot in the air, no fresh hurt number). Boss: boss move -> captain basic -> boss move; he releases the token 200 ms after his last contact and waits 850 ms (pacing, twirling, then planted with the eye flaring: rig move WAIT); `state().boss.next` gives the next move, target and ms.
- Attacker: steps 12 px forward, the others dim (brightness 60%, saturate 60%). Ours when hit: 60 ms flash, 22 px knock-back (160 out, 240 back), squash 90 ms, 400 ms bar ghost, 4 px shake at 40+ only, heel dust.
- Damage: regular 45, gun 35, lob 55 + 20 splash, elite 80; captain basic 66-86, crew 36-46. Cards 6/9/13/26 s.
- Band: 420 ms (ult 560) at 25% world speed, gold edges, card picture, a streak in the card's colour, 46 px name; the same card within 12 s = short form. The boss's stage band is red (500 ms).
- Boss: HP 4400 (no sea scaling), blows at 0.85 of the old values, slam 25% of max HP. Clips against him: no enemy body at all, effect layer raised 66 px (his chest). The boss has no sprite handle (`h: null`); the old Brasswick drawing code and data are gone from slice2. Swing: a lunge with dust on landing, feet in the air while moving.

---
# Round after 073: three numbers + brief 075 (the DEFEAT screen). 2026-12-15.
- Part 1 knobs: regular melee 70, gun 55, lob 80 (+30 splash), elite 110; boss HP 5200 x(1 + 0.25 per sea), his blows x(1 + 0.1 per sea), a move starts every 1.6 s (at least 300 ms of pacing); `?boss=1` starts each test fight at full HP. An effect-only clip (vs the Warden) runs under the band and the band ends 100 ms before its first contact.
- DEFEAT (`defeat.js`, `defeat.css`, two tags in index.html; slice.js emits `defeat {summary}` and `runstart`, offers `SLICE.hopBackIn()`, `SLICE.test.lose()` and key L): 120 ms hit-stop, 700 ms at 20%, the captain falls (rotated 90 degrees, 6 px bounce), the enemies idle, the colour drains to 35% in 500 ms, the storm calms; the panel rises 1.05 s after the blow. The run counters come from the fight's own events (hit, kill, boss_dead, card, heal, crewdown); STATS (hud-extra.js) now restarts with the run (`runstart`).
- **Placeholder rule (to be decided with the game plan): HOP BACK IN restarts the run at the first wave of the CURRENT sea (the wave after the last defeated boss; wave 1 in sea 1), with full HP for captain and crew, cards at 40% charge; level, coins and BEST are kept; the run counters reset.**
- Check: `node .../slice2/run2.js defeat` (`run2-defeat.json`; d1-fall, d1-panel-tally, d1-panel-done-auto, d1-panel-newbest).

---
# Brief 080 lane A (2026-12-15): fight core
Files: slice.js, run2.js (modes `danger`, `lanea`), defeat.js/.css, hud-extra.js/.css. Repeat: `node .../run2.js danger 10 4`, `node .../run2.js lanea`, `node .../run2.js effects`.
- EXT contract in slice.js: `xmod/xcall/xfail` (a module that throws is switched off, logged `ext_off`, `XERR`). EXT.death picked in killFoe for regular/elite kills OUTSIDE card clips (clip kills play the clip's own death); cause last/overkill/crit/plain; coins paid at `ms` (gold hold grows); `slow` honoured. EXT.arrive per enemy on spawnWave (not the wave-1 hook); state `arrive` = not hittable, no bar, no act. EXT.world: `back` after sky+moored ship (under our mast/rail/deck), `deck` after deck marks, `front` after fighters/before weather+numbers, `event` on every emit, `sail` = 3000 ms phase 1.9 s after the chest lands (only if a world module with sail exists; skipped with ?boss=1). New events: `heavy`, `sail`, `coin_land`.
- Danger: KN.foeMul 1.5 (regular/elite blows), heavy blow {share 0.15, tell 500, step 14 art px} once per wave 2-4 of each sea, no dodge/guard; KN.gov (blows shrink below 70% HP, grow above 80%), toCrew 0.2 / toCrewR 0.25, boss wDmg 0.62, breakMs 2000, wCardWait 6000.
- Cleanup: clip figures drawn by slice (clipFigs) at stage px; dash and clip pre-dash upright (attack pose + 15 deg lean); gold number climbs above y 300 then glides to the counter from below, pays via `coin_land` (no HUD fly coin); defeat panel 424 tall at top 92, old best beside the wave when NEW BEST; SETTINGS 22 px.

## Brief 080 wiring round (lane A), same day
Repeat: `node .../run2.js wire` (90 s AUTO counts + x- pictures), `danger 10 4`, `effects`. index.html now loads cast2.js, deaths.js, world.js before slice.js (onerror void 0).
- deaths: info.now = S.g; drawn in one layer over all enemies (drawXDeaths), clipped to y 92-516; card kills get them too when the slice draws the clip's figures. SLICE.test.death(n) (1-8) kills the front enemy with death n.
- world: arrivals start on the real gunwale (y 326 + ship bob, x 1000 + 60 i); at() sx/sy passed to body; `blast` {x} on every lob landing, `slam` {x} on the Warden's slam; scorch alpha 0.5. Sail: slice's own ship bitmap slides out (0-900 ms) and the next comes in (2100-3000 ms); world.sail draws only sky/islands/sea; new world.sailOver tints that ship and the sky (y 0-398, before our sail/deck/fighters). slice's gull is off when world.js is loaded.
- cast2: installed at start; Shieldman blocks the first blow (0 dmg, BLOCK, shield flash via cast2.fx.block, 10 px slide); Deck Rat x1.6 speed, hp 0.6, two cuts of 0.55; Fuse Bosun LOB with a 900 ms tell, weaponless (nw) after the throw. Wave mix: sea 1 wave 3 one new, wave 4 two; sea 2+ one or two per wave of regulars.
- Captain basic: no crouch/flurry_b/flurry_c/jump frames (hair top within 3 art px of standing): attack 1 wind, flurry_a or attack 5-7, a 4 art px hop home.
- Retuned once: foeMul 1.4, Warden wDmg 0.55.
- Clip EFFECTS still step 2 px: the engine's FX painters (dojo/engine.js FXT via px()/R()) round every pixel to the art grid inside engine.js; not fixable from this folder without re-implementing the painters.

## Brief 082 (2026-12-15 17:37 UTC)
- NEW ultshow.js (124 lines, window.ULTSHOW); 4 hook lines in slice.js (fire: pick the ult clip; before cl.cutins is emptied: take; after the band: band; render: post before the numbers + top after the band); 1 script tag in index.html after slice.js.
- ?ult=sky (default, skyfire_s) | ?ult=tide (ult/lab, fx DJ.FX+8; ultshort/lab within 12 s, not tested live). Only card 3 reaches ultshow.
- FACE BAND: ult/lab's own 'band' cut-in (bust + TIDE BREAKER!) is taken from the clip and drawn at 2 px per art px, y 118-262, during the clip's 640 ms cutin stop; the page's name band is dropped for that card (the 'band' event still fires). skyfire_s has no face cut-in: it keeps today's band.
- PUSH-IN 1.00 -> 1.25 in 150 ms of page time (hit-stops included) from the first contact, hold, ease back 200 ms ending 17 ms before the last blow; focus = first contact, clamped so the captain's sprite box over the whole window stays inside y 92-516 (measured overflow 0 px). Numbers are drawn after the zoom (unscaled); bars zoom with the figures.
- INK: 2 moving frames at the last blow, luminance < 30 -> #141413, else #F3EAD8; numbers stay gold on top.
- Checks: 60 s ?ult=sky and ?ult=tide: 0 page / 0 console / 0 failed; cards 0-2 fired with 0 ultshow frames. Strips in the session scratchpad (u082/strip-*.png).
- Still wrong: numbers pile over the hit during the push-in; existing white fill flashes on the clip's foes (COMMON 34) show inside the zoom; SKYFIRE's ink frame has no silhouette; with ?ult=tide the HUD card still reads SKYFIRE.
