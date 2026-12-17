# f3 THE FIRST CALAMITY: the whole flow, game to game (army flow round, Opus 5.5 flow builder f3)
Written 2026-12-16, 19:00-20:05 UTC (times from `date -u`). Owner entries 186 (the task), 188 (the BIG luck), 189 (time to process the kill), 190 (what LUCK is).

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/army/f3/index.html (95.9 s, loops). `?out=stay` = the other outcome (MYTHICAL stays).
Files: `index.html` + `piece.js` (the edit and f3's own shots), `m/` (f3's fixed copies of the round-2 pieces, built by `tools/mkcopies.py`, which lists every change),
`m/calworld.js` (the CALAMITY world for the weapon shots), `art/` (the Great Wave from w2, b01's chests rebuilt from r2d, the MYTHICAL frame for the break),
`game/` (the real game captured frame by frame: `tools/cap.js` + `tools/equip.js`), `film.mp4`, `watch.png`, `strip.png` (the break: the teal pixel cracks the black),
`STORYBOARD.png` (16 key frames with captions), `versions/v1..v4` (watch + strip of every filmed version), `tools/` (capture, copies, filming, honesty, storyboard).

## How it is built (why an EDIT, not a rewrite)
Each round-2 piece runs LIVE in a hidden iframe (the original, or f3's copy in `m/` with `<base href>` pointing at the original folder, so it finds its own art) and is seeked to the exact ms this edit asks for, frame by frame. So every piece keeps its own code and look, and a fix is a small, listed edit in a copy, never a change to someone else's folder. The real game is captured, not imitated: `tools/cap.js` steps slice2 with `SLICE.pause(true)` + `SLICE.test.adv(33.3)` and saves the world canvas (`#fight`) and full-page shots; the HUD (a DOM layer, not a canvas) is captured alone with the world hidden and cut into pieces by each element's real box.

## Beat sheet (ms in film.mp4)
| ms | beat | source |
|---|---|---|
| 0-3000 | THE GAME, 1:1: the Warden's last seconds, BREAK!, SMOKE FAN fires, every button the real page | slice2 capture a000-a089 |
| 3000-4056 | the last blow in SLOW MOTION (real frames at half speed); letterbox starts | a090-a105 |
| 4056 | THE KILL: freeze-frame hit (300 ms on the kill frame, one dark impact frame), the HUD shakes | w106 |
| 4100-5450 | THE HUD LEAVES, each piece with intent (see below); the Warden falls in pieces (50 ms a frame); BOSS DEFEATED slams at 4356 and HOLDS | w107-w138 + hud-a |
| 6656-8756 | VICTORY: SEA 1 CLEARED stamps; +200 gold and +13 XP tick up (coins fly from the Warden); "THE SHIP SAILS ON: SEA 2" | f3 |
| 8756-10756 | REWARD!: a sealed BOSS CHEST (the real chest, darkened, cream rim, pulsing seam) and a CLAIM button; the finger taps at 10256 (AUTO: opens itself after a 3 s ring) | f3 |
| 10756-11556 | night falls from the top (a starry curtain in b15's ragged-band wipe grammar) | f3 |
| 11556-21606 | WHICH CHEST: the KRAKEN'S arrival: lights under the sea, the eye, the arm erupts and carries the chest across the moon, the set-down, the arm and eye leave, the plate KRAKEN'S CHEST | b15 (950-11000) |
| 21606-24006 | THE BIG LUCK 1: LUCK x1 -> the cause "x1,000 KRAKEN'S CHEST" slams in -> reels -> x1,000 huge in the centre, rays -> it docks | b12 copy (1450-3300, 10400-10950) |
| 24006-28006 | the seals: the DOUBLE (COMMON -> RARE in one snap, certain) | b11 copy |
| 28006-31306 | EPIC: gravity lets go, the slam | b10 copy |
| 31306-33006 | omen: the gold flying fish cross the sun (LEGENDARY is certain) | b14 1700-3400 |
| 33006-41856 | LEGENDARY: the captain's gold-lit face, the beam, the ascension, heaven, the crown, the comic page, the dive back, the crew cheer | b01 copy (cloud and muddy sky at 2x, page hold shortened) |
| 41856-42656 | the gold afterglow strains (identical for both outcomes) | b04 900-1700 |
| 42656-44456 | RESOLVE MYTHICAL: the kraken's eyes under the hull snap onto us | b14 7200-9000 |
| 44456-49186 | MYTHICAL: carving lines, the print, claw waves, the bolt, the chest BURSTS through before the red moon | b04 copy |
| 49186-51786 | THE BIG LUCK 2: x1,000 comes to the centre, "MYTHICAL x2" slams in, the reels lock x2,000, pop, back to its dock | f3 over b04 (?nocnt) |
| 51786-53256 | the MYTHICAL hold (the counter pops x2,000 and catches fire), the paper rips away in 300 ms; the camera tilts down 40 art px onto the chest | b04 copy + f3 tilt |
| 53256-54056 | the strain (identical for both outcomes) | b06 copy 1600-2400 |
| 54056 | RESOLVE CALAMITY (first frame that differs from ?out=stay) | |
| 54056-55856 | the empty sea: panic fish, then grey, one last fish frozen | b14 12750-14550 |
| 55856-65876 | THE BREAK: the MYTHICAL world (b04's picture) freezes, greys, the luck shatters, the world falls as glass, the gem dies on one pixel, ~1 s black, the teal pixel, the cracks, the burst, one continuous fall into the eye | b06 copy 2560-12580 |
| 65876-69721 | THE CALAMITY ARRIVAL: the sea throws the chest up, stands up and freezes; a frost-line wipe to our deck; the throne; CALAMITY lowers, hangs, slams; moonlight shafts | b08 copy |
| 69721-72321 | THE BIG LUCK 3: x2,000 to the centre, "CALAMITY x10", the reels lock x20,000 (teal), pop, it docks where the ice counter forms | f3 over b08 |
| 72321-74321 | the counter re-forms as ice (x20,000), the crew cheer | b08 copy |
| 74321-88271 | THE WEAPON in the CALAMITY night: knocks, blast, the black silhouette spins, ignites, the catch, THE TEMPER F -> S in his raised hand, the S stamp, the card: POWER, +589% vs yours, "1 in 20,000" rolls up, EQUIP NOW / COLLECT | w2 copy (THE GREAT WAVE) |
| 89671 | the finger taps EQUIP NOW | f3 |
| 89821-90241 | the cinematic drops off the bottom like a curtain: the game is already running behind it (sea 2, wave 6), the captain HOLDING THE GREAT WAVE | slice2 capture c000+ |
| 90171-91691 | THE HUD COMES BACK, piece by piece; the WEAPON card last: THE GREAT WAVE, shine, NEW!, rings | hud-c pieces |
| 91871-93571 | STAGE II ribbon | f3 |
| 93488-95891 | the real page again (HUD and all), the captain fighting with the new weapon | slice2 capture d000-d074 |

From the boss's fall (4.06 s) to EQUIP NOW (87.4 s): 83 s. Longer than the 55-75 s guide, on purpose: the owner's three new asks during the build (189: the kill and the victory get their own beats, +5 s; 188/190: three BIG LUCK centre moments, +5 s net). I paid some of it back (b14 cut before its deck shots, b01's page hold and cloud shortened, the crew panels of the weapon dropped: b08's cheering crew already did that job).

## How each HUD piece leaves and comes back
- Leaves (after the kill): the WAVE CLEARED ribbon folds flat; the boss plate (the real game breaks it in two at the kill) flies apart, its halves spinning up-left and up-right; MODES and DMG/S fold; PAUSE, AUTO, 1x, SETTINGS pop up off the top in a left-to-right stagger; the level chip and goal slide off left, the gold slides off right; the dock slides down; the crew and HP slide off left; the skill cards drop one by one with a tilt (SKYFIRE, MOON, SMOKE); THE WEAPON CARD goes last: it lifts 14 px, glows and shivers for half a second ("it knows"), then drops. The letterbox grows as the HUD goes.
- Comes back (after the tap on EQUIP NOW): the cinematic drops off the bottom; the letterbox retracts; the dock slides up first, then crew and HP from the left, the three cards rise with an overshoot, the top row drops in with a bounce, MODES and DMG/S unfold, the plate (SEA 2, WAVE 6) drops last-but-one; THE WEAPON CARD comes home last, changed: it rises, overshoots, a shine sweeps it, NEW! pops on its corner, two rings leave it. A teal glint runs up the weapon in the captain's hand. Then STAGE II, then the real page again.

## The pieces used, and how I fixed each named weakness
- b15 (arrival): the kraken's chest is the r2d ladder's own rung 1 (the chest every later shot climbs), not a14's separate skin; I cut in after the night has fallen (my own night curtain leads in).
- b12 (counter): its kit and honest reels, centre layouts enlarged (owner 188: x1 at 36 art px tall, up to ~1,000 px wide); luck = the chest's own luck x1,000 (owner 190), no thunder or kiss causes; a navy night wash until it docks (verdict-free fix: b15's night would otherwise cut to a dusk deck).
- b11 (seals): the DOUBLE on the r2d skin; only the certain steps (COMMON -> RARE).
- b10 (EPIC): r2d skin; the counter shows the real luck (x1,000, was a stand-in x48). Weakness "0.3-1.0 s still RARE hold": I start at 1.0 s.
- b14 (omens): each omen is the RESOLVE of its step; each now ends before its own deck shot (verdict: the deck shots between omens were flat), because the next piece shows the consequence.
- b01 (LEGENDARY): its EPIC/LEGENDARY/crowned chests rebuilt from r2d (`art/b01`); the flat lilac cloud (4.45-4.9 s) and the muddy golden sky (9.95-10.5 s) play at 2x; the page hold is 1.0 s shorter.
- b04 (MYTHICAL): r2d skin; the 0-0.9 s quiet gold hold is cut; the leftover paper is ripped away 700 ms earlier and in 300 ms (was "still for ~1 s"); the torn rim has white paper fibres (was "reads as coastlines"); the counter is x1,000, then x2,000 at its own pop.
- b06 (BREAK): it now shatters b04's MYTHICAL picture (verdict: "the MYTHICAL frame is the soldier's own"): `art/myth-b04.png` = b04's hold, 4 frames, the 2nd-darkest per pixel (no rain or flying scraps), moved up 40 art px so b04's gem sits on b06's screen point; a 500 ms camera tilt hides the move. The counter docks top-left where b04 had it and shows x2,000.
- b08 (ARRIVAL): its 1.07-1.4 s "dip" is cut; the plain hard cut at 3.3 s is a frost-line wipe; the soft 5.1-5.4 s plays at 2x; the teal monotone gets a SECOND LIGHT: cold moonlight shafts falling diagonally through the cathedral (foam highlights on the wall faces, pale stipple in the air) and foam sparkles on the walls. The ice counter is x20,000.
- w2 / b13 (WEAPON at CALAMITY): the lead's pick THE GREAT WAVE (w2); the noon deck is replaced by the CALAMITY night (navy sky, a foam moon as the second light, the frozen sea standing as walls, moonlit deck, snow) (verdict: "a MYTHICAL weapon on a noon deck loses the tier's world"); the chest is the r2d CALAMITY chest (lid seam row 31); "1 in N" = the final luck 1 in 20,000 (owner 190: the grade is not in it).
- In the game: the captain holds THE GREAT WAVE through the game's own `?wpn` adapter, swapped at capture time only (`tools/equip.js`: the raster, the card picture and the name; tilted -18 degrees as both weapon artists advised).

## Better than the list (my calls)
1. An EDIT of live pieces instead of a re-implementation: every fix is reviewable in `tools/mkcopies.py` and the originals stay untouched.
2. Night -> light: after the kraken's night the climb literally brings the light back (night luck -> b11's spotlight -> b10's pre-dawn -> b14's sunrise -> heaven), then MYTHICAL's red night, then CALAMITY's frozen moonlight.
3. The omen IS the resolve, and the CALAMITY omen's frozen grey fish hands over to b06's freeze: two different "the world stops" beats rhyme.
4. The BOSS CHEST is sealed: its TYPE is the next scene's news (the kraken brings it), so "which chest" stays a reveal.

## Rules check
- Honesty: `node tools/honesty.js` = default vs `?out=stay`, md5 per frame (30 fps for the whole climb, 60 fps around the resolve): PASS on the final film: 1,682 frames identical from 0 to the resolve at 54,056 ms, the first difference IS the resolve (honesty.txt).
- Sizes (chest at each climax): arrival close 220 px (b15's P5 with r2d rung 1: under 240, the one exception, the chest is at its smallest COMMON look); seals 264 -> RARE 288; EPIC 330; LEGENDARY 296 with crown; MYTHICAL 272 (b04 k=4); CALAMITY 284 (b08); the weapon's chest 284; the captain's hero pose 342. The big luck: x1,000 ~760 px, x20,000 ~900 px wide.
- One pixel size per shot: each piece keeps its own; f3's titles are 2 px (the game world's size), the big luck 4 px, the HUD is the real 1 px UI.
- No odds or NEXT during the climb; "1 in 20,000" only on the end card. CALAMITY colours only from the break on. No sound.
