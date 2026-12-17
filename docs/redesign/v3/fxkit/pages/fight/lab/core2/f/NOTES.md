# CORE2 F "HEAVY" (brief 062 + 061 + addendum 93, toy-maker, 2026-12-15 06:42 UTC, one round)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/f/index.html . Keys 1/2/3 or SIZE (top left) = camera size.
Files: `index.html` (loads dojo engine + clips, swarm s1/s2/s3/m6/m2 lanes and v4/icons.js read-only), `f.js` (everything; knobs in `KN`, `FOES`, `WAVES`, `CARDS` at the top), `run.js` (the scripted 150 s run), `pics.py` (strips). Pictures: `first5.png`, `sizes.png`, `boss.png`, `phone.png`.
Repeat: `cd "/home/user/Ny mappe" && SCR=<scratch dir> node docs/redesign/v3/fxkit/pages/fight/lab/core2/f/run.js both && python3 docs/redesign/v3/fxkit/pages/fight/lab/core2/f/pics.py <scratch dir>`.

## The idea (HEAVY): few foes, each one matters
- One foe engaged, one waiting in line at the right (never more than two on screen). Big sprites: oni, colossus, warder, tallfolk, juggler, reaper; ELITE = Brasswick (halved boss sprite, 94 px).
- Every foe has an HP bar and a GUARD bar (cyan pips) over its head. Every captain hit takes one pip; a card hit takes three.
- Foes hit back: wind-up 0.9 s (foe flashes red, a red "!", a red band on the deck under the captain), then a lunge: red number, flinch, shake, captain HP drops (bar over his head and a big HP bar left of the cards). +22 % HP between waves; SECOND WIND at 15 % (coded; never triggered in the runs).
- Weight: every hit is a freeze frame (60 ms, crit 110, card 160, break 230, punish 200), knockback, a hit spark; heavy blows crack the deck (cracks stay 6 s).
- Guard empty = BREAK!: freeze, sparks, the foe staggers 3 s with stars, takes x2 damage, bar flashes gold and says FINISH. Then either a card fires on him = FINISHER (the swarm clip played whole, with its kill, x3 loot), or, with no card ready, the captain leaps and slams (PUNISH, x3, big gold number, ring, cracks).
- Cards (KEEL BREAKER, SMOKE FAN, HOURGLASS, SKYFIRE SALUTE): on a healthy foe the clip plays only up to 40 ms before its kill, then the foe survives with -42 % HP and -3 guard (often a BREAK). On a low or broken foe it plays whole = finisher. AUTO fires a full card after 1.5 s, or at once when the foe shows FINISH; MANUAL only on tap.
- Clips paste IN PLACE: the live world is drawn in the clip's own coordinates (hero x 92, feet y 126) with the same deck palette tiled wider, and while a clip plays the world around it takes the clip's scene palette (legendary gold, dune), so no box shows (looked at: clips.png in my scratch run). The clip's foe sprite is swapped for the live foe.
- Boss (wave 5): OLD BEACON on its own full-screen m2 stage (4x, lifted 64 px so the cards do not cover the captain). Telegraph = its red sight line; the beam really hits (-280, captain shown hit + stagger instead of the lane's dodge). Cards tapped during the boss hit it (bar chunks). After its BREAK the captain's punish: gold crescent, 12800 count-up, FINISHER!. Then m6 SKY TEAR (started 1.25 s in), NEW SKILL: QUAKE (ROLLING DECK) flies onto the FRUIT card, SEA 2 (tide palette), endless.
- Sizes: 1 = 2x (hero 15 % of height), 2 = 3x (22.9 %, default), 3 = 4x (30.6 %). The boss stage is always 4x (30.6 %).

## Numbers (final run 06:42 UTC; load average 4-15 from other builders)
| | 1280x720 | 844x390 |
|---|---|---|
| page errors / console errors / failed requests / engine errors | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |
| ms from load to fight running | 671 | 570 |
| first kill / first card | 0.78 s / 2.92 s | 1.33 s / 4.33 s |
| boss in / boss dead / reward | 30.1 / 38.0 / 44.7 s | 30.6 / 38.5 / 45.2 s |
| kills in 150 s (avg per 10 s) | 23 (1.5) | 23 (1.5) |
| kills per 10 s | 3 2 2 0 1 2 3 1 1 0 2 3 3 0 0 | 2 3 2 0 1 2 3 1 1 0 2 2 3 1 0 |
| longest gap no kill / no card | 20.6 s / 12.3 s | 21.7 s / 12.4 s |
| cards fired | KEEL 11, SMOKE 10, SAND 2, SKYFIRE 5, QUAKE 7 | 11 / 10 / 2 / 5 / 6 |
| specials (total) | finisher 18, break 16, punish 10, new_skill 3 (47) | 20 / 17 / 8 / 3 (48) |
| captain hurt | 16 times, 2628 HP | 15 times, 2555 HP |
All three sizes used in both runs; two bosses killed per run; SAND fired only twice because QUAKE replaces it after boss 1 (new_skill 3 = two bosses + it is counted once more when the second boss gives QUAKE again).
Earlier run under load average ~31 (another round): first kill 3.1 s, first card 5.0 s: the opening timing depends on machine load (sprites are drawn on first use; the clock is real time, frames get choppy).

## WHAT WORKS
- The idea reads in the first 5 s: BREAK! at ~0.5 s, punish slam kill at ~0.8-1.3 s, foes with guard pips, a red "!" wind-up and a hit taken by 2.5 s.
- Clips in place look like the same world (palette sync), and the hit-part / finisher split makes cards feel like big damage, not wipes; most kills are finishers (18-20 of 23).
- Break -> finisher is a clear rhythm for MANUAL (wait for FINISH, then tap).
- Boss telegraph + real damage + punish works; boss stage is the best-looking frame.

## WHAT DOES NOT
1. PACE: 1.5 kills per 10 s on average, about one kill every 6.5 s; the target was one every 2-3 s. Heavy foes + 1.3-2 s clips. The boss + reward stretch leaves 20-22 s with no kill.
2. The boss is a scripted 9 s m2 loop: its HP drops by script; cards only take chunks; the player cannot speed it up. It is a different art world (golden hour vs our night deck): a scene cut.
3. A foe at clip x 166 (HOURGLASS, QUAKE) jumps 24 px at the clip start; the clip's death pieces (shatter colours) come from the clip's own foe.
4. Foes in AUTO break so often that FINISH shows on nearly every foe: "each one matters" becomes routine. Elite only differs by HP and a bigger hit.
5. SECOND WIND never happened (regen between waves is enough). Captain cannot really feel danger.
6. The reward is the same SKY TEAR each boss and QUAKE is given twice.
7. Text on the phone: the YOU/foe bar labels are ~15 CSS px; damage numbers can still stack tall when 3 land in 0.7 s.

## Swarm clips: split into hit + kill (addendum 93)
Split used in the page (hit part = clip from 0 to 40 ms before its first kill; kill clip = the same clip whole): s1/keelS (kill at 660 of 1260 ms), s2/smokefan_s (880/1730), s3/hourglassS (1180/1740), s3/quakeS (750/1650).
FINISHER ONLY: s2/skyfire_s (kill at 250 ms of 1970: nothing to show before it); used as the ULT, always a finisher.
From the kill times measured (not played as splits): splittable (kill well after a visible build-up): s1 lantern 420/1040, scissor 380/950, tether 754/1224, needle 975/1835, boomerang 727/1435, still 535/1430, ribbon 636/1316, sender 601/1500; s2 drumroll 854/1644, anchorheel 1110/1550, riptide 1040/1520, tollpalm 710/1240, deadeye 1189/2039, recoil 580/1600, harpoon 620/1400, bombjuggle 1400/2360, powdertrail 890/1740, powderfist 620/1460, bola 1210/1840; all s3 short forms (wire 660, forge 540, ice 790, bilge 660, smoke 720, lighthouse 840, lodestone 660). Finisher only (kill under ~350 ms): s2 skyfire 250, quickdraw 217, kegkick 300, s1 moonwell 338; s2 barrelbowl has three foes (not usable on one live foe). The m6 rewards all contain a showreel kill at 1140 ms (skipped by starting at 1250).

## Carry into the next generation
- The GUARD/BREAK -> FINISH -> finisher clip rhythm, and "a card on a healthy foe = clip cut before its kill". It gives the four cards a reason to be timed.
- Clips pasted in place with the world's palette synced to the clip: no box, no camera cut.
- Wind-up telegraph as a red band under the captain + "!" over the foe.
- Drop: one-foe-at-a-time pacing; mix one heavy with 2-3 light ones so something dies every 2-3 s while the heavy one is broken.

## Hard to port (COMMON 12)
Freeze frames and shake are easy. The clip-in-place needs the whole clip as sprite sheets (same as the lanes). Guard pips, bars, numbers: easy labels. Palette sync = pre-made backgrounds per palette (already the engine's model). Hit tints (`tint:` modes) need pre-made tinted frames.

## Not checked
Sound (none). A real phone (only an 844x390 viewport). Blind players and judges. Runs past 150 s. The seat notebook was not updated (brief: touch only this folder).
