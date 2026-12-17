# THE SLICE, FIGHT half: notes (round 1, 2026-12-15)

Files (mine): `index.html`, `slice.js`, `run-fight.js` (scripted run), `strips.py` (contact sheets), `shots-1280/`, `shots-844/`,
`run-1280.json`, `run-844.json`, `r1-first5.png`, `r1-boss.png`, `r1-sizes.png`, `r1-states.png`, this file, `NEEDS-fight.md`.
Nothing outside `slice/` was edited. The HUD half's files were not touched.

## How to repeat
From `/home/user/Ny mappe`, preview server on 8765:
`node docs/redesign/v3/fxkit/pages/fight/lab/slice/run-fight.js 1280 720` (add `nohud` to blank the HUD files), then `844 390`,
then `python3 docs/redesign/v3/fxkit/pages/fight/lab/slice/strips.py`. About 2.5 minutes a size. The numbers land in `run-<W>.json`.

## How it works
- **World**: drawn in the swarm clips' own coordinates (captain's home x 92, feet y 126) on a low-res canvas, pasted at a whole scale:
  SIZE 1/2/3 = x3/x4/x5, captain 22.9 / 30.6 / 38.2 % of the screen height (27% and 32% cannot be hit with whole pixels).
  Feet at y 480, captain at x 420. One deck: `night` in odd seas, a dawn palette (`slicedawn`, added to the engine's table) in even seas.
- **Skills in place**: a card calls `SPLIT.build(clip, {target, crowd, spread, power, mode})` with the LIVE enemies (HP, max, positions),
  so the clip plays on them at the same scale with the real damage. I take out of the clip: its own numbers, name band, cut-ins,
  camera zoom, coin counter, the kit's bars and plates, and its stage dressing (mast, moon, barrels: the plain deck is painted over
  the clip's `bg` layer). The damage events of the plan drive the live HP bars and my own numbers while the clip runs.
  A clip ends 380 ms after its last blow (HIT) or 650 ms after its last death (KILL), when the captain is back home.
- **No box around a clip**: a clip that darkens or flashes its whole frame (Skyfire, Lantern Snuff) is measured from two pixels
  (sky, under-rail) of the drawn clip, and the same veil is laid over the world around it.
- **Numbers**: one counting number per target (blows within 650 ms add up), over the slot, not over the moving sprite. Finisher = big gold.
  The captain's losses are red, to his left. His one word (skill name, LAST STAND, SECOND WIND) sits left of his bar.
- **Waves**: `together` = every swing sweeps all enemies in reach (50% each for three, 70% for two), crew shoot the healthiest;
  FINISH = an enemy at 25% or all at 35%. `drip` = captain and crew on the front man only.
  A card on a FINISH front enemy plays the KILL form (at least double power, never less than his HP), x2 loot.
- **Boss** (Captain Brasswick, the in-scene sprite, 4,200 HP): three segments. At 25% of a segment he BREAKS (staggered, 2.5 s):
  the captain and crew hold, a card is the segment finisher (takes all that is left of the segment); no card in 2.5 s = the captain's
  own leap finishes it. After segment 1: the big blow (1.5 s telegraph, a crew mate jumps in and is knocked flat, captain loses 35%,
  LAST STAND +50% damage). The camera pulls out one step for the boss and comes back after.
- **Safety**: second wind at 15% once per sea (to 50%); at 0 HP after that: `pushed` 1.5 s, full HP, the same wave again.
- **Roll**: in the running fight (world at 35% speed for 1.8 s, gold column on the captain, the card swaps at 1.0 s). Not an m6 clip:
  those are full-screen scenes and would be a cut.
- All numbers are in `KN` and `CARD` at the top of `slice.js`. Test hooks: `SLICE.test.{hurt, secondwind, pushed, coins, fast, jump, errors, stats, resetStats, foes}`.
  Extras beyond the contract, same names as the HUD's mock: `SLICE.secondsLeft(i)`, event `deadtap {i}`.

## Deviations from SPEC (decided, say if wrong)
- Sizes 22.9 / 30.6 / 38.2 % (spec 22 / 27 / 32), feet y 480 (spec about 500).
- Enemies stand 44 art px apart (30 looked stacked).
- The elite wave's two regulars and the elite are not scaled by +15% a wave (the wave was 12 s with an 8.8 s wait for its first kill).
- Regular enemies wind up on their own clocks (0.3 s apart), a card does not cancel a wind-up. With the spec's 25 a hit the captain
  still loses little in a normal wave (see numbers).
- Boss normal hit 70 (not in the spec). Boss HP is not scaled by wave, only by sea (x1.25).
- `pushed` repeats the same wave (spec text); the HUD's banner says "ONE WAVE".
- Roll moment is mine, in-world (spec: an m6 moment).

## What is rough
- Boss is the brasswick sprite, about 1.8x a man; the m2 lane bosses (Hoard, Beacon, Hourglass) are not in.
- Small lanterns from the s1 clips' `back` layer still appear during those clips.
- A clip whose own enemy stands at x 166 (Live Wire, Lighthouse, Forge) is shifted to the slot; the captain is shifted back, so the
  effect starts about 24 px off his hand. Only reachable from the second roll on.
- Skyfire draws its own flying enemy shape; on the boss it was not looked at closely.
- Every card fire builds a new clip; the plan is deleted after, the engine's own cache entry may stay (see `leak` in the run file).
- No sound. No chest sprite at the boss reward (coins burst from where he stood).
- At 4x test speed the frame time rises; fps numbers are from 1x.

---

# Round 2 and round 3 (same day). Where this differs from the text above, this part is true.

Pictures: `r3-first5.png`, `r3-boss.png` (stage 1, stage change, stage 2 skill, stage 3 slam, crew down, death in 3 frames),
`r3-boss-extra.png` (entrance, reward), `r3-sizes.png`, `r3-states.png`. The r1 and r2 sheets are older rounds.

## Round 2 (owner entry 102, review of 36 judges)
- **Size**: default is SIZE 3 (x5, captain 38.2% of the screen height). Captain at x 300, feet y 480. Three enemies fit at that size, so
  the camera does not pull out for a wave; it pulls out one step (x4) for the boss only. At x5 the fight band shows art y 48 to 133:
  bars sit about 60 px under the top row.
- **Gap**: enemies stand at 158 / 199 / 240 (art px), the captain at 92: about 44 px of empty deck (two body widths) in front of him.
- **Enemy attack**: tell on his spot (0.3 s, shaking, red tint), sprint in with dust (0.2 s), the red number on contact, a hop back.
  At most two attackers at once, 0.35 s apart. The gunner fires from his spot (muzzle flash, tracer, puff).
- **Captain's swing**: a lunge and a slash wave that travels the gap (0.5 art px per ms); each bar drops when the wave reaches that enemy.
- **Skills and the gap**: the clips' contact point is x 142. The kit shifts the whole action layer to the enemy's real spot (+16 px, boss +34);
  the captain steps into the gap for the clip (140 ms in, 160 ms back) instead of popping.
- **No FINISH word**. A low enemy flashes his bar red and sways. A card on a low front enemy still plays the KILL form with x2 loot.
  `cards[i].finish` is true only during a boss BREAK. The deck word at the boss is BREAK only.
- **Taps**: `tap(i)` returns `fired` or `queued`, never `notready`. A tap on an uncharged card queues it (event `queued {i, ready}`); it fires when full.
- **Sky**: drifting clouds, a moon between the captain and the first enemy, two far ships, all low contrast, painted by the same function
  for the world and for a clip (no pop).
- **Three people**: three different builds per wave (swinger, keg, gunner / gunner, brawler, hatch), feet staggered 0 / -3 / +2 px.
  Elite = the Tide Chieftain (big build, crown, trident) with a gold and violet bar plate.
- The boss name band that was cut off is the HUD's, not mine.

## Round 3 (owner entry 103): the boss
- **Entrance** 1.2 s: he jumps aboard, lands (shake, crack, dust), winds up; captain and crew brace. A storm front rolls in with him:
  darker sky, heavy clouds, rain, far lightning (weather only).
- **Stages** (the three segments): stage 1 = heavy two-step swing; stage 2 adds the thrown bell with a ground mark, he is 25% faster,
  orange tint; stage 3 adds the slam (1.5 s red zone over crew and captain, a leap, lightning on the deck with a scorch mark), 40% faster,
  red tint and a blinking red outline. After every attack he is OPEN (pale tint, takes x1.5).
- **Break and stage change**: at 50 / 62 / 62 % of a stage left he BREAKS (staggered, max 2.5 s); a card (or the captain's leap) takes the rest;
  then a 1 s beat: roar, ring, his bar's segment bursts, a wind across the deck, a lightning strike, captain and crew brace.
- **Death**: the last blow is always a swarm KILL clip on him, in rotation: Lantern Snuff (cut in two), Live Wire (shatters), Keel Breaker
  (sent flying). Hit-stop 170 ms, the last frame at 22% speed for 100 clip-ms, then the loot. The weather clears in 1.5 s.
- **Crew HP** 220 each, thin bar once hurt. Gunner shots (35%), the bell (50%) and a thrown plank can target a mate; elite and boss heavy
  blows are shared (40% to a standing mate); a mate jumps in front of the slam and takes it first. At 0 he lies flat until the next wave
  (back with a hop, full HP). Both down = LAST STAND (+50% damage) until the next wave.
- **Regular skills** (every third attack, orange tell, 0.22 s longer): swinger = two-cut spin, keg = belly bounce, gunner = double shot,
  brawler = ground-pound shock wave across the gap, hatch = thrown plank with a ground mark.
- **Feedback ladder** on the captain: loss under 5% / 5-12% / over 12% of max HP = number x1 / x1.25 / x1.7, shake 2 / 4 / 7, freeze 0 / 40 / 110 ms,
  red screen edge 0.14 / 0.30 / 0.55.
- Boss HP is 5,400 (spec 4,200) to hold the fight over 20 s. ULTIMATE on the boss outside a break = a hit worth 40% of a stage.
- New events: `boss_stage {stage}`, `crewdown {id}`, `queued {i, ready}`. New test hooks: `boss()`, `crew()`, `clipInfo()`.

## Still rough after round 3
- The boss has one sprite: stage looks are tints and an outline, not torn clothes. His moves reuse four animations (windup, attack, stagger, walk).
  Eyes do not follow the captain. No flinch pose of his own outside clips beyond the hit frame.
- During the slam landing the boss stands on the captain and the crew; figures overlap for about 0.8 s.
- Inside a clip the boss is drawn plain (no stage tint, no outline, no rain behind him inside the clip's area... the rain is drawn over it).
- Death clips were looked at for Lantern Snuff only; Live Wire and Keel Breaker on the big body were run without errors but not judged by eye.
- A melee enemy never runs at a crew mate (he would run through the captain); crew are hit by ranged attacks and shared blows only.
- Captain's lowest HP in a normal wave is still about 89%: with the spec's 25 a hit, waves of six seconds do not threaten him.
