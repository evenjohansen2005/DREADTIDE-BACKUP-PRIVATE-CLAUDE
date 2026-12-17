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
