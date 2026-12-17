# SKILLS v2, FIX ROUND (planner review + owner 286 "feels like choppy", 2026-12-17). Newest; wins over everything below.

## Brief 307-B (2026-12-17, one fruit, one crew): read this first
In the game (state.js gives PLAYER.crew) the FRUIT tab is PLAYER.fruit's move only (no fruit: one locked tile ROLL A FRUIT, its card in the loadout is a lock "NO FRUIT", PLAYER.loadout.fruit = null) and the CREW tab the CREW CARD move (c-<mate>) of every mate in PLAYER.crew.owned with that mate's stars. The loadout's FRUIT = PLAYER.fruit and CREW = the mate IN FRONT on the CREW page, rewritten on every open; a crew move not in front shows GO TO CREW (to the CREW page) instead of EQUIP, and the loadout box says "CREW CARD = THE MATE IN FRONT ON THE CREW PAGE." while the CREW tab is open. The stand-in crew moves (SMOKE, GROG, CANNONBALL, FORGE, POWDER) are not shown in the game. "IN HAND" is now "IN USE" (tile tag and button) everywhere on this page. Outside the game: as before. check.js: fails [], errors []. Backup skills.js.bak-307.
Weak: the shelf tile words for WREN and SORREL are VOLLEY and BOTTLE while their cards say BROADSIDE and LAST BOTTLE (the SHORT table, older); a shop fruit (STORE) or the pass's LIGHTHOUSE is not shown in the game's FRUIT tab; equipping in the game walk hits a missing sound file (sfx/final/slam.webm, 404: sound is stopped, not this page's file).


## Brief 289 (2026-12-17, P3 page side, the one game): read this first
Every equip (and the first open) writes PLAYER.loadout = { weapon, fruit, crew, ultimate } for the fight. Skills given by the pass or a store fruit (PLAYER.skills.own) are kept; a store fruit sets the FRUIT slot. A NEW GAME owns only the four starting cards. check.js: fails [], errors [].
Backups: *.bak-289. The game walk for all eight pages: node docs/redesign/v3/fxkit/game/p3-pages-walk.js.
- ONE ART PIXEL = 3 SCREEN PX, nothing smooth-scaled. Measured on shots/main.png (tools/pixelgrid.py, grid 3): tile KEEL [20,160,120,270] 93% PASS, 19 colours; tile [230,160,330,270] 92%, 17 colours; the preview captain [660,250,790,400] 94%, 44 colours; loadout card [312,540,530,620] 91%, 15 colours.
- ICONS: every tile and loadout card is a drawn icon (icons.js, 45 icons, 32 x 24 art px, flat tones + ink outline, on its rarity's four bands); the five dreadfruits keep their rolls art. lab/icons.html = the sheet. ?many=1 reuses the icons.
- THE SCREEN: films are now ART PIXELS x2 in lossless VP9 (films/px-*.webm; lab/px.sh, lab/rec/record.js) and are drawn on a canvas, nearest, at exactly 3: a 213 x 120 art-px window of each film (WIN table in skills.js). 9:16 films show a 180 x 120 window of their world. While a film loads, its icon is shown at 9.
- NUMBERS: the fight clips are re-filmed WITHOUT numbers (as the fight draws its own). Stars: +10% each, 5 stars = AWAKENED = +50% (KEEL 150 -> 225). When a skill has stars, DAMAGE shows "BASE n" = the number in its film.
- TEXT on tiles and loadout cards is a 3 x 5 pixel font at 3 with an ink outline (tile names cut to 32 art px: VOLLEY, CHECK, BLADE, SHARK...). Tiles and cards have square pixel frames (3 px ink + 3 px rarity) instead of the stretched plate frame; stars have a solid backing; the lock tile is flat.
- CREW stand-ins: SMOKE FAN, FORGE FLOOR, CANNONBALL and POWDER TRAIL say "CLIP: STAND-IN" (the filmed body is another person).
- Loadout text: "YOUR FOUR FIGHT CARDS. TAP ONE TO CHANGE IT." (fits).
- MOTION: shots/skills-reel.mp4 (18 s, 1280x720: SNUFF, HAUL IN, THIRD BELL, GHOST FLEET locked tease, then CHAIN SHOT equipped into the WEAPON card) + shots/skills-reel-sheet.png (8 frames). Remake: node lab/reel.js.
- Still weak: the films (not fight clips) keep their own baked numbers (CHAIN SHOT shows 120, the stat 168 with "BASE 120" under it; the invented films show trailer numbers like 250,000); the 213 x 120 window crops the edges of the 320 x 180 films (ships at the top of GHOST FLEET); the page's sentence text (name row, stats, buttons) is still the smooth Jersey 25 font, as on every page; the icons are mine, made in one pass.
- check.js: fails [], errors []. 

# SKILLS v2 (brief 284b, 2026-12-17, Opus 5.5 helper). This part is the newest; the v1 notes are kept below. v1 files: lab/v1/.
Open: http://127.0.0.1:8765/fxkit/pages/skills/index.html  switches: ?fresh=1 (demo player) ?sel=<id> ?alt=1 (the alternative take) ?many=1 (+60 mock skills, 106 in all) ?mute=1 ?dev=1 (a DEV: OWN ALL button). Not published.

## Weak points first (blunt)
1. TILE PICTURES of the skills that have a film are 32 x 24 art-px crops of one frame: several read as noise at a glance (CHAIN SHOT, WIRE, SMOKE, ANCHOR RAIN, both GHOST FLEETs). Fruits and crew faces are clean. A hand-made icon per skill is the real fix.
2. CREW moves of the crew page have NO clip: their screen shows the mate's bust and the move's two lines ("NO CLIP YET"). GROG BOTTLE, CANNONBALL CAPTAIN and POWDER TRAIL do have films, but they were filmed with Sorrel, Brakka and Oro; here they are moves of SORREL, KNOX and BARNABY (Brakka and Oro are not crew-page mates), so KNOX's and BARNABY's films show someone else.
3. FRUIT is mostly "to find": DECISIONS Q5 gives one fruit + one storage slot, so the demo owns 2 of 15. Honest, and it pushes to ROLLS, but the tab is empty-looking. Only 5 of the 15 fruits are on the ROLLS table today; the other 10 point at the fruit shop, chests and bosses (my mock sources).
4. The invented films still show TRAILER numbers (250,000) beside PLANNED stats; the stars bonus (+10% a star, +50% awakened) makes DAMAGE differ from the number in a real FIGHT CLIP (KEEL shows 150 in the clip, 285 awakened; "BASE 150" is printed under it).
5. pixelgrid (lab/grid.js, grid 3): tile pictures 100%, fruit and crew stills 99-100% PASS. FAIL where the plate frame overlaps the art: stars 65% and the lock tile 76% (the shell's 16-px frame is stretched along its middle, as on every page), and tiles under a NEW sticker (rotated) or a text label. Loadout pictures 80-85%: the slot word sits on them.
6. TRY IT is a placeholder (a sign); favourites, filters, stars and NEW live in PLAYER.skills (this page only). The ?many=1 skills are mock (repeated words: GALE, SPIKE).

## What changed against v1
- SLOTS: WEAPON · FRUIT · CREW · ULTIMATE (DECISIONS 02:44 Q8). STYLE is gone: SMOKE FAN (WREN) and FORGE FLOOR (MARROW) are CREW moves, LIGHTS OUT a fruit, ECHOES an ultimate.
- FRUIT: the five DREADFRUITS of pages/rolls in their own art (lab/fruits.js is a copy of rolls.js bakeFruits; lab/art.js exports them) with the ROLLS odds as the source ("FRUIT ROLL: 27%"); GULLS in hand (2 stars), LIVE WIRE in storage; "EAT IT" swaps them. A plate explains one fruit + storage, with GO TO ROLLS.
- CREW: the crew page's 10 mates' moves with their numbers (crew/art/mates.js: damage, recharge, reach, lines, shouts), their heads (tile) and busts (screen). A move you lack says where the mate comes from ("CREW ROLL: MARROW 2%"); a second move opens at the mate's stars ("KNOX AT 3 STARS: HE HAS 2").
- The 12 skills2 skills added (films cut to one play, 640x360 WebM): THRUST, CHAIN SHOT, HAUL IN, GONE FISHING (weapon); TIDE SLAP, NARWHAL, KING'S RANSOM (fruit); GROG, POWDER TRAIL, CANNONBALL (crew); THIRD BELL, MUTINY (ultimate). 46 skills, 106 with ?many=1.
- THE SHELF: small tiles (32 x 24 art px at 3), 4 across, 3 rows, wheel/drag scroll by whole rows with a bar. Order: IN HAND, NEW!, nearly awakened (4 stars), owned by rarity (high first), then ONE "N MORE TO FIND" tile. It opens a list grouped FROM CHESTS / FROM BOSSES / BATTLE PASS / CRAFTING / ROLLS / FRUIT SHOP / CREW STARS; tap one = its locked preview.
- FILTERS: OWNED n/m (hides the find tile), the heart (favourites only), a rarity button that cycles ALL / COMMON ... CALAMITY, a sort button (BEST FIRST / DAMAGE / RECHARGE / A TO Z). A heart button beside EQUIP marks a favourite (a heart on the tile).
- AWAKENING = stars on the SAME tile: 1 copy = 1 star, +10% damage each; at 5 the tile turns CALAMITY teal, glows, says AWAKENED, the name gets ": AWAKENED" (+50%). KEEL is awakened in the demo. GHOST FLEET's awakened form is its own film (skill-d), reached with SEE IT AWAKENED (tease) on the same skill: no second tile.
- TRY IT: a dashed button with a SOON sticker in the numbers column; it answers "TRAINING ROOM: NOT BUILT YET. YOU WILL TRY ANY SKILL ON THE CHAINED BOSS."
- One pixel size: backdrop 427 x 195 at 3, tiles/fruits/faces/busts/stars/hearts/locks/bits at 3, loadout card pictures are the tile picture at 3 on the rarity's bands (v1 used the fight card pictures at 1.53x). The description moved onto the screen as a caption.
- Ghost Fleet is now LOCKED: battle pass premium (DECISIONS Q3). HAUL IN (RARE) is NEW, the free track's strong rare skill.

## The alternative take (?alt=1) and my pick
Stills side by side: `shots/compare-main-vs-alt.png` (left main, right alt); alone `shots/main.png`, `shots/alt.png`, `shots/alt-sel.png`.
ALT = the shelf first: 8 tiles across the whole left (24 visible), the screen shrinks to 320 x 180 top right with the numbers in a row under it. I ship the MAIN layout: the preview is the reason to open this page (the films sell the rare skills), and at 320 x 180 a film is a stamp; with today's 46 skills the alt shelf is mostly empty. Take the alt when there are 100+ owned skills and choosing beats watching.

## Checks
`NODE_PATH=$(npm root -g) node check.js` (real clicks: every tab, every filter, sort, the find tile and a skill inside it, equip, the heart, TRY IT, SEE IT AWAKENED, a loadout card; ?many=1 wheel scroll; ?alt=1). Last run: fails [], errors [] (page, console, failed requests); 106 skills with ?many=1; smallest text 16 px (the slot word on a loadout card, the same size as the fight card). Order checked: keel (in hand), haul (NEW), chain (4 stars), then by rarity.
`NODE_PATH=$(npm root -g) node lab/grid.js` = the pixelgrid lines above. Stills: shots/main, equip-slam, more-to-find, locked-tease, crew, filter-fav, fruit, fleet-awakened-tease, filter-uncommon, try-it, many, alt, alt-sel, compare-main-vs-alt, grid-*.
Remake art: `node lab/art.js` (fruits, faces, busts), `python3 lab/tiles.py` (tile pictures), skills2 films: ffmpeg one play (see this file's history), `lab/rec/record.js` (fight clips).

---
# SKILLS page: the captain's loadout (round 266, 2026-12-17, Opus 5.5 helper)
Owner (266): "Perhaps we work on a skill page where we choose our skills?" Not published.
Open: http://127.0.0.1:8765/fxkit/pages/skills/index.html (`?fresh=1` = the demo loadout KEEL / SMOKE / MOONWELL / SKYFIRE, `?sel=fleet` = open on a skill, `?mute=1`).
Files: `index.html`, `skills.js` (the page, `window.PAGE_SKILLS`), `skills.css`, `films/` (21 previews, WebM played + MP4 kept), `pics/` (tile pictures of the invented skills),
`lab/rec/` (films the fight's OWN clips: `index.html` + `rec.js` + `record.js`), `lab/pics.py` (640x360 copies and tile pictures from the trailer films), `check.js`, `shots/`.
Real shell (`shared/shell.js`, `persist:true`), page id `skills` (already in the shell's list). Nothing outside this folder was edited.

## What it is
- BOTTOM: YOUR LOADOUT = the fight's four cards (WEAPON / STYLE / FRUIT / ULTIMATE), the same size, frame, picture and word as the fight HUD, at the SAME place
  on screen (x 306 + i*242, y 520). Tap a card = its shelf opens. The bar under each card is the skill's rarity colour.
- LEFT: the shelf of the chosen slot (tabs WEAPON / STYLE / FRUIT / ULT), tiles sorted by rarity, rarity frame colour + shape badge (`shared/rarity.js` A) + word,
  IN SLOT tag, locked ones dark with a gold padlock. Line under it: where locked skills come from.
- MIDDLE: THE SCREEN, 640x360. Selecting a tile plays its preview at once (a 5-step shutter wipe, then the film loops). Tag top-left says which kind it is:
  green THE FIGHT CLIP (the fight's own clip, filmed from the fight's code with the card's real power) or pink SNEAK PEEK FILM (an invented skill's TikTok film).
  Rarity + slot tag top-right.
- RIGHT: four numbers, honest and simple: DAMAGE (front enemy, one cast, LV 1), HITS, RECHARGE, REACH. Header IN THE FIGHT (real) or PLANNED (invented).
  Against the card now in that slot: green/red difference under DAMAGE and RECHARGE (+600, +2s).
- ACTION: EQUIP (green, pulsing) / IN SLOT / for a locked skill a red plate with HOW you get it.
- LOCKED = THE TEASE: the film plays up to its mega moment and FREEZES (the number never lands): the screen dims, two chains slam across, a padlock plate
  "GET IT TO SEE THE END" + the source; 2.6 s later it plays again. (DOUBLE OR DROWN freezes on "NEXT HIT x262,144"; AWAKENED just before the merge.)
- EQUIP = THE SLAM: the card leaves the screen big (x1.5) on an arc trailing rarity sparks, HANGS over its slot (60 ms; 160 ms from LEGENDARY: a hit-stop),
  drops in, the old card is knocked off and falls away, the row shakes, pixel bits burst, a ring runs out, the card bounces (land), stamp "EQUIPPED!".
  Grows with rarity: EPIC+ rays behind the card; LEGENDARY+ the stamp is the rarity word ("MYTHICAL!") and the hang is longer; MYTHICAL/CALAMITY the stage
  flashes its colour for 2 steps and the bits fly twice as far. Sounds (existing files only, `sfx/final/`): ui_tap, slam, reveal_legend / reveal_mythic, ring_lock.

## The 21 skills (slot, rarity; owned in the demo = no lock)
| | WEAPON | STYLE | FRUIT | ULTIMATE |
|---|---|---|---|---|
| REAL (fight cards) | KEEL BREAKER C, LANTERN SNUFF U | SMOKE FAN C, FORGE FLOOR E | MOONWELL U, LIVE WIRE R, LIGHTHOUSE R | SKYFIRE SALUTE U, TIDE BREAKER E |
| INVENTED | TIDAL GUILLOTINE L (lock: boss drop), DOUBLE OR DROWN L (lock: craft), MEGALODON M (lock: Deep-Sea chest) | LIGHTS OUT E, ECHOES OF THE DROWNED M (lock: battle pass tier 30) | ANCHOR RAIN E, STORM IN A BOTTLE L (lock: Diamond chest+), THE SEVENTH DOOR M (lock: beat 7 bosses, shows "YOU BEAT 3"), MOONFALL M (lock: Ruby chest+) | GHOST FLEET M (owned), GHOST FLEET: AWAKENED C (lock: win 10 bosses with Ghost Fleet, "3/10"), THE SEA STANDS UP C (lock: Kraken's chest only) |
- REAL numbers = `fight/lab/slice2/slice.js` CARD (power, sec, spread pct) at LV 1; HITS = the blows on the front enemy in that clip (SPLIT plan, `record.js` prints them:
  smoke 7, tide 6, the rest 1). MINE: the slots of SNUFF/FORGE/WIRE/BEACON/TIDE (the fight only uses KEEL/SMOKE/MOON/SKY; the mock rolled WIRE/SNUFF/BEACON into FRUIT)
  and every rarity. TIDE BREAKER is the `?ult=tide` ultimate (clip `ult/lab`) with SKYFIRE's power and recharge.
- Checked by me: KEEL's film shows 150 (slice.js power 150) and the stat says 150 (`shots/main.png`). The kit did not rescale SKYFIRE's own count-up (9999):
  `rec.js` sets any clip number above 2x the power to the power, so SKYFIRE shows 600; the fight itself draws its own numbers.
- INVENTED numbers = the proposal below, in the fight's units (fodder 60 HP, regular 220, elite 300, Warden 5200 in 3 stages; basic hit 66-86).

## Proposal: three invented skills as REAL cards in the fight engine
Rules they must obey (slice.js): a card charges for `sec`, fires in a gap (or queued), plays a clip, deals `power` to the front enemy; `spread` + `pct` carry it to others;
against the Warden a card never ends a stage unless he is in BREAK (then it finishes the stage); ultimates do at least `ultBoss` = 40% of a stage.
1. GHOST FLEET (ULTIMATE, MYTHICAL, recharge 28 s). The idea a kid reads in one second: ghost ships fire on the enemy, every shot STACKS, then one broadside.
   - Effect: 10 cannon shots over ~1.0 s, each on a RANDOM living enemy for 60 (fodder die in one, so the shots also clean the deck); each shot adds +1 to a
     visible stack (x1..x10, ghost green). Then BROADSIDE on the front enemy = 60 x stack = 600. Total to one target if alone: 1,200; spread over a wave the
     shots fall where the enemies are. Against the Warden: all 10 shots hit him (he is alone), broadside 600: 1,200 = 69% of a stage (an ultimate already does
     at least 40%); in BREAK it ends the stage like any card.
   - One new rule only: `spread: 'random'` (each blow picks a living enemy) + a stack counter on the card (the HUD card shows x1..x10 while it fires).
   - Look: the flagship + 3 small ships in the sky (already drawn, trailer/skill-b), comets to targets, the green pillar on the broadside. ~2.2 s clip.
   - Awakened (CALAMITY) is the progression hook: win 10 boss fights with GHOST FLEET equipped -> it becomes GHOST FLEET: AWAKENED (12 shots x 70, then RAM:
     840 to ALL on deck; 1,680 on one target; 30 s). A skill that grows because you used it: retention, and a reason to keep one card.
2. ECHOES OF THE DROWNED (STYLE, MYTHICAL, 18 s). Idea: six drowned copies of the captain repeat your NEXT swing; one is late.
   - Effect: arms the captain's next basic hit; when it lands, 6 echoes replay it 170 ms apart on the same enemy, each for the SAME damage as that swing
     (crits copied). 1 cast in 6 the last echo is LATE: x3. LV 1: basic ~76 -> 6 x 76 = 456 (+152 when late). Grows with level, LAST STAND (x1.5) and crits
     for free, because it copies the real swing. If the target dies, the remaining echoes go to the next in line.
   - New rule: "copy the next basic" (a hook on the captain's hit in slice.js `dmgFoe(..., by: 'captain')`).
   - Look: the copies are the player's own avatar recoloured sea-green (people.js), so any gear he wears is copied: free personalisation.
3. DOUBLE OR DROWN (WEAPON, LEGENDARY, 15 s). Idea: every hit doubles the next.
   - Effect: 10 hits on the front enemy: 1, 2, 4, 8 ... 512 = 1,023 total; the last hits are the big ones, so it is weak on a wave of fodder (the first 5 hits
     do 31 together) and strong on the Warden or an elite. If the target dies, the chain jumps to the next enemy and KEEPS its value. Cap 10 hits (18 in the film
     would be 262,143: too much for this fight's scale).
   - New rule: none (a multi-hit clip with fixed weights; SPLIT already shares a card's power over a clip's hits by weight).
   - Look: gold streaks, the number climbing on screen, the held breath before the last hit (film: trailer/skill-c double).
Order: GHOST FLEET first (one new spread type + one counter; the art exists in 16:9 and 9:16), then DOUBLE OR DROWN (no new rule), then ECHOES (a new hook).
Balance warning (mine): the invented ones are 1.5-2x the damage per second of today's cards on purpose (rarer = stronger); that needs the luck/economy pass
before it ships, and every number above is a starting knob.

## Checks (`NODE_PATH=$(npm root -g) node check.js`, Chromium 1280x720, real mouse clicks)
Result 2026-12-17: `errors []` (page errors, console errors, failed requests), smallest text 16 px (the slot label copied from the fight card; the rarity label
on a tile); everything else 20 px or more. Stills (looked at full size): `shots/main.png` (main view), `shots/fleet-playing.png` (GHOST FLEET selected, film
playing, +600 / +2s against SKYFIRE), `shots/equip-fly.png`, `shots/equip-slam.png`, `shots/equip-slam2.png` (the slam), `shots/locked-tease.png`
(AWAKENED frozen under chains), `shots/vertical.png` (a 9:16-only film), `shots/real-clip.png`.
Re-make the films: `cd lab/rec && NODE_PATH=$(npm root -g) node record.js` (fight clips, ~1 min) and `python3 lab/pics.py` from this folder (trailer films + pictures).

## Weak points (blunt)
1. The invented films show TRAILER numbers (250,000) while the stats say 1,200. The pink SNEAK PEEK tag and PLANNED header say it, but a kid will see the
   big number. Real fix: re-film the invented skills with fight-scale numbers (their kits take the number as a parameter) once the proposal is accepted.
2. Two kinds of preview side by side: the fight clips are short (1.0-2.1 s), plain and at 2.5x (uneven pixel widths after 1280->640); the films are 4-5 s
   cinema at an exact 2x. The real commons look poor next to the mythicals; that also sells the rare ones, but SKYFIRE as a starting ultimate looks weak.
3. THE SEA STANDS UP, ECHOES and DOUBLE OR DROWN exist only in 9:16: they play as a 202x360 strip over a darkened, blown-up copy of themselves (smoothed, not pixel-exact).
4. Tile pictures of the invented skills are crops of film frames (GHOST FLEET's and AWAKENED's are dark and read as "green ship bits"); the real ones reuse the
   fight's card pictures. TIDE's picture has its own word in it.
5. No first-visit hand, no sort/filter beyond the slot, no skill levels or mastery (the toy in lab/toy has a mastery idea), no "new" badge after a chest drop.
   Owned/locked and the 3/10 progress are demo state in PLAYER.skills (not in shared/state.js).
6. The flash on a MYTHICAL/CALAMITY equip tints the whole stage for ~0.2 s: strong, may be too much if he equips often. Sounds were not heard (headless).
7. Not judged by a stranger.

## Brief 310-C (2026-12-17 07:58 UTC, Opus 5.5 helper): a new player's page tells the truth
Backups *.bak-310. Shots: fxkit/game/310c-before.png / 310c-after.png (?game=1, 1280x720).
- In the game the WEAPON card is the weapon in hand (PLAYER.equipped.weapon, armory art via M4/M4ART loaded in index.html), tap = ARMORY; the page opens on FRUIT. The WEAPON tab's moves still write PLAYER.loadout.weapon (p3-pages-walk needs it). Crew-card tiles/cards say the move's full card name (FULL BROADSIDE, LAST BOTTLE, CHECK-/MATE, STING/OPERA-/TION). snd() asks only for sfx that exist (ui_tap, ding): no slam/ring_lock/reveal 404s.

## Brief 316-P (2026-12-17 ~08:30 UTC, helper P1, Opus 5.5): the page gate's top 3
Backups *.bak-316 (skills.js, skills.css, check.js unchanged). Stills: docs/reviews/2026-12-17-pagegate-run1/fixes-p1/skills-*.jpg.
- Opens on something OWNED: with a fruit on FRUIT (as before), with no fruit on the WEAPON move (its fight clip), not on the padlock.
- The big preview picture (fruit or lock) is now Scale3x of its art (3x the art pixels, no new colours) drawn at the page's 3 px (was the 32-px art at 9 px). pixelgrid on the SALT crop: 84% on grid 3, PASS.
- ONE gold NEXT: GO TO ROLLS is gold (the cast plate, white word). With no fruit the block reads NEXT: GET YOUR FIRST FRUIT / FREE FRUIT ROLL (when PLAYER.rollsFree.fruit > 0) and shows on every tab with one row of tiles.
- The SNEAK PEEK FILM tag: #FF3C6E -> #C8184A (white 3.4:1 -> 5.7:1).
- check.js 0 fails, 0 errors. Not done: the 82-103 words (the YOUR LOADOUT and hint panels stay text).
