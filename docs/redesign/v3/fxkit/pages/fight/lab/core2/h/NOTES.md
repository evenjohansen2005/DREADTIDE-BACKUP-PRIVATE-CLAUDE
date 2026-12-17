# CORE2 / H "STATES" (brief 062 + addendum entry 93 + "seen in the peek", one round, 2026-12-15)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/h/index.html . Keys 1/2/3 or the SIZE button = hero 20 / 24 (default) / 30 % of screen height (camera zoom 0.524 / 0.628 / 0.785 of the clip stage; the hero sprite is 55 of 144 art px).

## The idea
Four visible states, each with ONE colour and ONE big word: SOAKED (blue tint, drips, a puddle under the feet), BURNING (orange flicker, flames, damage ticks), FROZEN (pale tint, pose frozen, ice box, cannot attack), WEAK (violet tint, down arrow, takes x1.5, hits softer). The word of the top state sits on the deck under each enemy; the first time a state lands the big word fills the screen.
One card sets a state, another cashes it in:
| card (slot) | swarm clip | sets | cashes |
|---|---|---|---|
| FLOOD (fruit) | s3 Bilge Flood F | SOAKED on all + floods the deck 9 s (new arrivals get soaked too) | BURNING -> STEAM -> WEAK |
| SMOKE (style) | s2 Smoke Fan f | BURNING on all | SOAKED -> STEAM -> WEAK |
| KEEL (weapon) | s1 Keel Breaker F | WEAK on the target | FROZEN -> SHATTER (x3 on every frozen foe) |
| WIRE (ultimate) | s3 Live Wire F | - | SOAKED -> CHAIN (x3, a bolt jumps to every soaked foe) |
| ICE (new after boss 1, replaces SMOKE) | s3 Black Ice F | FROZEN on all | SOAKED -> FROZEN SOLID (x2, longer) |
Each card shows a diamond in the colour of the state it SETS; when its cash-in is live it shows a plate over it (CHAIN x3 / STEAM / SHATTER / SOLID) in the cashed state's colour. AUTO fires cards 1.5 s after full (combos by luck); MANUAL lets you wait for the plate.
DEVIATION from brief 061: the ultimate is LIVE WIRE (s3, KEEP 2+), not Skyfire Salute, because the idea needs lightning on water. Boss: THE HOARD (m2, TOP). Reward moment: m6 SKY TEAR (TOP), then BLACK ICE lands on the STYLE card by itself, then SEA 2.

## How it is built (toy.js, knobs in KN)
- The dojo engine (unchanged) renders ONE endless live Clip; this file sets its hero pose, pushes hits/numbers/shakes into it in game time, and draws all enemies itself in the clip's paint hook (so states can tint them). Background = the s3 kit's deck dress (S3.fin).
- A card plays the real swarm clip: the target's sprite is swapped into the clip, the other live enemies are painted standing behind it (they flinch at the impact frame), my own damage numbers replace the clip's, and the outcome (damage, states, cash-ins, kills) is applied at the clip's kill frame.
- Boss: m2 THE HOARD's own painter (`deck`/`fx` hooks at its own clock) drawn 1:1 into our world, shifted onto our deck. Its tell (wheel raised, red "!" , red band on the planks, 0.9 s) then the coin wheel rolls through the hero: 230 damage.
- View: the 1280 stage is drawn smaller (size zoom) into a visible canvas; the margins are the stage's edge columns stretched (sky / sea / deck bands continue); right/left edges are cached while something flies through them.
- Two-way fight (addendum): captain HP bar over his head and big left of the cards; enemy HP bars; enemies wind up (red "!", windup pose, 0.65 s) and hit for 38-62 (elite x2), the hero flinches; +220 HP between waves; SECOND WIND at 15 % (never triggered in the runs, see below). Fodder 190 HP (2 hits), normal 340 (3-4 hits), elite 1000; hero basic 100-134 every 0.38 s, 12 % crit x2. Below 32 % an enemy's bar flashes gold with FINISH under it; a card picks a FINISH enemy first and plays the full kill clip on it (FINISHER!, coins x4+6).
- Robots: `window.CORE2 = { ready, state(), tap(i), auto(b), speed(n), size(n), log(), pause(b), KN, G }`.

## Clips: hit + kill split (wanted list)
All five clips used were split the same way: hit-only = the clip with its foe's death removed and the death pieces (halves/shards/coins) and every effect after the kill frame filtered out; the foe then just stands through the hero's follow-through. Seen working in stills: Live Wire F, Bilge Flood F, Keel Breaker F (the foe stands after the slam). Not looked at frame by frame: Smoke Fan f and Black Ice F hit-only (Black Ice's ice block may still close on a survivor). Lifts (Bilge Flood floats the foe) end with the foe snapping back to the deck: rough. None needed "finisher only".

## Numbers (150 s scripted run, `run.js`: AUTO 0-35 s, MANUAL 35-70 s firing FLOOD then WIRE/SMOKE/KEEL on purpose, AUTO again, sizes 1/2/3 at ~25 s, 2x for 100-120 s; machine load 27-38 on 4 cores, 12-30 fps, so game time ran at ~45 % of real time)
| | 1280 x 720 | 844 x 390 |
|---|---|---|
| page / console / request errors | 0 / 0 / 0 | 0 / 0 / 0 |
| to first kill (filmed run; unfilmed run) | 1.0 s; 0.5 s | 2.2 s |
| to first card (filmed run; unfilmed run) | 6.7 s; 4.3 s | 7.0 s |
| boss in / boss dead (1st) | 35.4 / 51.0 s | 34.3 / 48.8 s |
| reward (1st) | 59.2 s | 57.3 s |
| bosses killed in 150 s | 3 (sea 4 reached) | 3 |
| kills, kills per 10 s | 55: 4 4 4 3 0 1 5 6 4 0 7 7 2 1 7 | 59: 4 3 5 3 1 1 5 6 3 1 6 9 1 3 7 |
| longest gap no kill / no card | 16.4 s / 17.5 s (boss + reward) | 15.3 / 17.4 s |
| hero hurt events | 16 | 14 |
| cards fired | FLOOD 6, KEEL 7, SMOKE 2, WIRE 5, ICE 4 | 6, 7, 2, 5, 5 |
| special (25 / 25) | SOAKED set 6, CHAIN 4, STEAM 2, WEAK set 3, FROZEN set 4, SHATTER 2, FINISHER 3, new skill 1 | SOAKED 6, CHAIN 4, STEAM 2, WEAK 3, FROZEN 3, SOLID 1, SHATTER 1, FINISHER 4, new skill 1 |
Unfilmed: first frame drawn 0.4-1.5 s after load (the engine's sprite warm-up now runs behind the fight). Repeat: `SP=<dir> node docs/redesign/v3/fxkit/pages/fight/lab/core2/h/run.js 1280 720 d` from "/home/user/Ny mappe", then `node an.js <dir>/d_log.json`; sheets with `sheet.js`. Logs: run_1280.json, run_844.json.
Pictures: first5.png (12 frames, 0-5 s, filmed), sizes.png, boss.png (entrance, tell, wheel hit 230), phone.png (844 x 390), states.png (a LIVE WIRE finisher with a WEAK foe behind, a Bilge Flood on the boss).

## WHAT WORKS
- The cash-in is readable: blue soaked foes + the card's CHAIN x3 plate, then bolts and a 1920 number. States show in a still (tint + word on the deck).
- The swarm clips play on the live enemy (sprite swapped) with the others standing behind: the fight does not cut to another scene.
- Every card fired at least twice; three bosses in 150 s; enemies hit back (14-16 hurts), bars everywhere, FINISH -> FINISHER works.

## WHAT DOES NOT
1. Clips own the screen ~40 % of the time (2 s each, about every 3.5 s): the live fight stops while a clip plays; others freeze. It feels like a slideshow of skills between short fights.
2. In AUTO the combos are mostly luck and mostly missed: SMOKE fired only twice before ICE replaced it; STEAM twice in 150 s. The rule set (4 states, 5 cards, 4 cash-ins) is too much to learn in 20 s; only SOAKED + CHAIN reads.
3. The hero is never in danger: lowest HP ~770, SECOND WIND never fired. Enemies die before their second swing.
4. Gaps: 15-17 s without a kill during each boss + reward. Boss HP 4500 still long; reward clip 6 s.
5. The zoom-out stretches the stage's edge columns: the sail and name band can smear at the left; the first-frame clip palettes (cut-ins, dims) fill only the middle.
6. Numbers still big and near the HP bars; the state word under a clip's target is missing (the clip draws its own foe, untinted).

## Carry into the next generation
- ONE pair only: SOAKED by the fruit + CHAIN by the ultimate (the only combo that read). Drop BURNING/STEAM.
- Show the state ON the world (the flooded deck soaks newcomers): that was the best part.
- Cards that show "x3" when their cash-in is live: the manual reason to wait.

## Not checked / hard to port
Not checked: sound (none), a real phone, Smoke Fan / Black Ice hit-only frame by frame, SEA 2 palette by eye, runs at normal machine load. Port: state tints are runtime tints (need pre-made tinted sheets per state: 4x the enemy frames); the edge-stretch view is web-only (Roblox: a wide painted backdrop); the Hoard painter is per-pixel (needs sprites). Did not touch shared files (seat notebook not updated, by the brief's "no shared file").
