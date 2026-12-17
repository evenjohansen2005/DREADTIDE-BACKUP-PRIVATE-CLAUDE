# NOTES: fight lab, family "THE FIGHT AS A GAME OF HANDS" (helper "skill", 2026-12-14)

Open: `http://127.0.0.1:8765/fxkit/pages/fight/lab/skill/a/index.html` (LOCK) and `.../b/index.html` (RALLY). Click anywhere / on the number; Space works too.
Files: `art.js` (all stand-in art, font, stages), `fight.js` (both slices, one KNOB object), `concepts.html` -> `concepts.png` + `concept_1..6.png`
(each 1280x720), `strip_a.png`, `strip_b.png` (8 frames of the best 3 seconds, game size, cropped), `closeup.png` (figures enlarged), `a/final.png`,
`b/final.png`, `check.js` (robot with real clicks), `strip.js`, `shot.js`, `probe.js`.

## The six concepts (one sentence each; stills in concepts.png)
1. LOCK. A square pixel ring closes on the target; one tap when it locks grades your heavy strike, the same tap parries the enemy's heavy move, three
   perfects fire a finisher. (Seen before: timed hits. Our fishing wheel in a fight.)
2. THE READ. No ring at all: every enemy has two or three wind-ups (high, low, feint) and the weapon glints once; tap on the glint to parry and the
   counter is free. (Seen before: one-button duel games.)
3. THE LANTERN (new to me). The stage is the clock: a swinging lantern lights half the deck; strike while HE stands in the light, guard when it swings
   over you; each arc has its own clock (searchlight on the base, lightning on the sea beast, falling beams in the burning town).
4. RALLY (new to me). Damage numbers are real objects: your hit knocks a number into the air and it GROWS as it falls; tap IT to smack it back; a boss
   serves an iron number and you play tennis with it, doubling each return, until someone eats it.
5. BREAK SHOT. On your big hit time stops for a blink and three marks light on the enemy (helmet, plate, weapon hand); tap one to choose what breaks:
   armour off (more damage), weapon dropped (his next heavy is cancelled) or a stun.
6. WAR DRUM. The crew drummer keeps a beat on deck; strikes tapped on the beat chain 1-2-3 and the fourth is a finisher; each boss changes the rhythm.
Dropped before drawing: a clash / tug-of-war mash (research: mashing is a stamina test and a chore; the owner already rejected hold-to-charge) and
swipe directions (needs a second gesture; bad with a mouse on Roblox PC).

## Scores (1 to 5; judged as a hostile art director, an 11-year-old, and an idle designer at hour 100)
| Concept | First-screen wow | The skill / decision | Idle-friendly | Gear and skills show | Boss potential | Roblox cost (5 = cheap) | Sum |
|---|---|---|---|---|---|---|---|
| 1 LOCK | 3 | 4 | 5 | 3 | 4 | 5 | 24 |
| 2 THE READ | 3 | 5 | 3 | 4 | 5 | 2 | 22 |
| 3 THE LANTERN | 5 | 3 | 4 | 2 | 4 | 3 | 21 |
| 4 RALLY | 5 | 4 | 4 | 4 | 5 | 4 | 26 |
| 5 BREAK SHOT | 3 | 4 | 3 | 5 | 4 | 3 | 22 |
| 6 WAR DRUM | 4 | 3 | 2 | 3 | 3 | 4 | 19 |
Why, briefly. Art director: 1 is a HUD on a fight (the ring is the least pretty thing on screen); 3 and 4 put the mechanic INTO the picture. The kid: 4
is understood without a word ("the number got bigger, hit it"); 2 punishes him before he learns the wind-ups; 6 needs sound, and many Roblox kids play
muted. Hour 100: 6 is a tap on every beat = the chore the owner rejected; 2 needs 2 to 3 wind-up animations for each of about 93 enemies (the cost
score); 5 is a real decision but pauses every big hit, which gets slow in a farm of hundreds of fights; 3's clock is slow (one swing = one window) and
a darkened stage hides the gear.

## Why LOCK (a) and RALLY (b) were built
- LOCK is the safe one: proven by our fishing wheel, cheapest in Roblox, one tap about every 3.5 s (measured: 10 taps in 35 s), and it maps onto data
  that exists (your BURST / FINISHER moves, the enemy's `Type="Heavy"` moves). In the slice I folded THE READ's best part into it: the boss's
  "Iron Edge Crash" is a chain of three locks with a delayed third; parry two of three and his chest plate BREAKS and a finisher is handed to you.
- RALLY is the wild one and scored highest: the mechanic is the most readable thing on the screen, it is spatial (you aim at a thing) as well as timed
  (later = bigger, x1.5 / x2 / x3 / x4, drop it and you get nothing), and the boss version escalates by itself (300, 600, 1200 ... 9600, faster each
  return). The weapon you wear is the bat, so gear is in every swing.
- Honest: the best page is probably BOTH: LOCK as the everyday verb, RALLY as what happens on boss heavies ("the boss throws it back"), THE LANTERN's
  idea kept as a per-arc stage hazard later. I did not build the merge.

## What the slices do (30 s each, loops forever, nothing can get stuck)
Fight already running at frame 0 -> Marine Grunt -> "ENEMY DOWN +BELI" band -> Mace Captain walks in -> ground thuds, dark sky, Captain Ironaxe drops in
(shake, impact frame, name card, roar) -> his attack (a: three-lock chain -> BREAK -> FINISHER with letterbox, dash-through, line cut; b: IRON SERVE ->
rally to x3 -> he eats 9600) -> BOSS DOWN -> next arc's stage (base, deck, burning town, sea beast in turn).
Juice: wind-up poses, 2-frame smears, three hit sizes (2 / 6 / 12 frozen frames, shake 1.5 / 5 / 9), white flash, knock-back, black-on-cream impact
frame on the biggest hits only, camera push-in on heavy hits, slow motion on kills, coins, numbers in three sizes that never go under 28 px.

## Measured (node check.js; prints errors [])
- Real mouse clicks, 3 fresh loads per slice, 200-action random fuzz (clicks anywhere, AUTO button, Space), close and reopen mid-animation: errors [].
- a LOCK, time to clear grunt / captain / boss: perfect hands 6.6 / 13.8 / 30.8 s; Auto 10.8 / 24.5 / 68.8 s; Auto off and no hands 13.2 / 31.2 / 94.4 s;
  spamming early taps = the same as Auto off (a wrong tap is worse than Auto, on purpose).
- b RALLY: perfect 3.8 / 12.0 / 24.1 s; Auto 6.9 / 16.1 / 42.6 s; Auto off, no hands 10.9 / 25.6 / 63.4 s.
- First tap to a number on screen: 0.1 s. Chrome at rest about 10% (two bars, one button, labels). Smallest text 28 px.
- NOT checked: feel by a human hand (the robot clicks within 35 ms; I do not know if the 0.05 s perfect window is fair for a kid or a phone), sound by
  ear (five existing sfx files are wired, never listened to), a phone, real frame rate on a weak machine, motion judged by a person (strips only).

## Against the reference screen (a kid comparing two screenshots)
1. LOCK: our captain is 35% of the screen height against their 12%, in a wind-up pose with a ring snapping shut on one enemy: you see WHO is about to hit
   WHOM; theirs is a pile of stickers.
2. THE READ: a frozen parry with a spark star as big as a head; their screen has no moment at all.
3. THE LANTERN: the picture itself is lit: one fighter in a cone of light, one in the dark. Their backdrop is a dimmed photo.
4. RALLY: one number the size of a fighter hanging in the air with a frame round it; theirs has eight small numbers on top of each other.
5. BREAK SHOT: a giant boss with three marked armour parts and an aim line; their boss is a bigger sticker.
6. WAR DRUM: a crew mate at a drum and four lamps along the rail: the crew is IN the fight; their team stands in a clump.
Taken from them in both slices: HP number inside thick bars, "BOSS IN 2", a full-width band on a kill with the reward under it, AUTO always visible.
Not done yet from their list: coins flying INTO a counter, PAUSE and speed buttons.

## What is weak (blunt)
- The figures are stand-ins: 34 art px drawn by hand, doubled by Scale2x (EPX). Up close (closeup.png) curves are fine but faces are 2x2 blocks; one
  body shape, five arm angles, no in-between frames, no walk cycle (the Mace Captain slides in). The boss is the weakest drawing: thin legs, a stiff axe.
- Boss entrance is a drop and a name card: no backdrop change, no phases, one attack. Enough for a slice, not an EVENT yet.
- LOCK's ring is HUD laid on the scene, and at hour 100 it is the same ring. It needs the ladder: glint-only (no ring) on later bosses, feints, double
  locks; none built except the boss chain.
- RALLY: tapping a moving number with a mouse is easy; on a phone the thumb hides it. Hit box is 36 art px (288 px) on purpose. The boss rally has no
  timing grade, only "hit it or not", and his limit (2 returns) is scripted, so the third rally always wins: it will feel solved after a few bosses
  unless grip varies and the ball curves.
- In a, Auto takes 2.2x as long as perfect hands on the boss (69 s): honest, but too slow for "hundreds of fights"; the real page needs a speed switch.
- Fruits and skills do NOT change the show yet. Only shown: a second weapon and outfit (the flame blade figure in concept 5) through the same layers.
- The player cannot lose in the slices (HP stops at 1, refills per enemy). Losing is not designed.
- 5 px-per-art-pixel mixing: none; everything is on the 4 px grid, but the camera push-in (1.1x to 1.22x for a quarter second) breaks the grid while it
  moves. Roblox would do the same with a UIScale tween.

## Invented (the real game has none of this)
Timing rings, grades and multipliers (x1.5 / x2 / x3), pips and the automatic finisher, parry / block / counter, the boss chain and plate break, physical
damage numbers, the rally and "grip", "AUTO SAVE x1.5", the kill band with Beli, "BOSS IN n", the 20,000 bounty line, all HP and damage numbers
(KNOB in fight.js), the enemy "Mace Captain" (the data has "Iron Mace Captain"), stage rotation after a boss.

## How it would sit on the real rules
`CombatResolver` stays the judge: the server resolves the turn as today; the client sends one extra field per turn, the grade (none / good / great /
perfect), and the server multiplies that move's damage (or reduces the Heavy move's damage) by a knob in `Shared/Economy.lua`. The grade is only asked
on the player's BURST / FINISHER moves and the enemy's `Type="Heavy"` moves, so a turn-based fight gets a tap every few turns, not every turn. Auto
sends "auto". Cheating risk: a script can always send "perfect"; cap what a grade is worth (about 2x) and it is no worse than an auto-clicker.
What a rework throws away: the simulator's fitted fight lengths (a perfect player kills about 2x faster than the tables assume).

## Roblox plan (2D only)
- Figure = a Frame with one ImageLabel per layer (legs, torso, back arm, head, hat, front arm, weapon); a pose = which sprite-sheet cell each layer
  shows plus offsets; poses change on Heartbeat with a table like `POSE` in art.js. No rotation needed (arms and weapons are drawn in 8 directions).
- Ring = four corner ImageLabels tweened inward (Linear, the lock time is the tween length); glint = a 3-frame sprite.
- Hit-stop = stop advancing the fight clock for n frames (our own clock, not the engine's). Shake = offset the scene Frame by whole pixels. Camera
  push-in = UIScale on the scene Frame plus Position tween. Impact frame = a full-screen cream Frame + the figures' ImageColor3 set to black for 3 to
  5 frames (needs a white-silhouette copy of each layer, or ImageColor3 = black works directly on any sprite).
- White flash on hit: ImageColor3 cannot whiten; needs a white silhouette cell per pose in the sheet (cost: doubles the sheet) or a quick
  ImageTransparency blink instead. THIS IS THE ONE EFFECT WITHOUT A CHEAP ANSWER.
- Numbers = TextLabel in the pixel font, or digit sprites; the RALLY number is a Frame (plate) + TextLabel moved along a parabola on Heartbeat; tap =
  a transparent TextButton the size of the hit box that follows it (works with touch and mouse).
- Particles = pooled 4 px Frames (about 60 at once at most). Letterbox = two black Frames. Smear = one crescent ImageLabel shown for 2 frames.
- Stage = 3 or 4 ImageLabel layers per arc + small animated sprites (flags, water glints, fire tongues).

## What the avatar builder must provide for this family
- Size: the player about 64 to 72 art px tall (one art px = 4 screen px, so about 270 px = 35 to 38% of the screen height); normal enemies 56 to 80;
  bosses 110 to 130 with a silhouette twice as wide. DRAWN at that size, not scaled up.
- Layers (separate images, same anchor points for every item): legs, torso/coat, head, hair/hat, front arm, back arm, weapon, plus a "breakable" layer
  on bosses (plate, helmet, horn) with a broken version and 6 to 10 shard sprites.
- Poses for every body (player and each enemy rig): idle (2 frames), wind-up (2), strike, follow-through, guard, parry, hurt, overhead smash, kneel /
  stagger, walk (4), dead / launched. Enemies with a Heavy move: one extra wind-up that looks DIFFERENT from the normal one (this is the readable tell).
- Arms in 8 directions (2 drawn + flips), each weapon in 2 drawn directions (upright and diagonal, flips give 8) with a grip point and a tip point (the
  glint and the smear start at the tip).
- A white silhouette of every pose (hit flash) and it must still read as a black silhouette (impact frame): big hat, big weapon, clear stance.
- Per weapon / fruit: a smear colour pair and one impact-star colour (so a flame blade smears orange), never a rarity colour.
