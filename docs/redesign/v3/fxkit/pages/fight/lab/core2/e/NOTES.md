# CORE2 E "HORDE" (brief 062 + addendum 93 + the peek list), one round, 2026-12-15
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/e/index.html . Keys 1 / 2 / 3 or the SIZE button (top left) = hero 16.1 % / 24.2 % / 32.2 % of the screen height (one art px = 2 / 3 / 4 screen px, whole pixels). Default 24.2 %.
The idea: a lawnmower. 8-14 small enemies run in as a crowd (three depth rows), basic attacks cleave 2-3, every card clears the clump in front of the captain, bodies fly off on arcs, coins fly to the counter.

## How it is built
- `horde.js` (everything; numbers in `KN` at the top), `index.html`. Loads, never edits: dojo `engine.js` + clips, swarm s1 / s2 / s3 kits (cards), m1 `m1_cast.js` (enemy recipes), m6 kits (reward), m2 kit + bosses (boss), `pages/lab/icons/final/icons.js` (card pictures), `shared/people.js` (the captain = PEOPLE.avatar, the orange-haired swordsman).
- World 640 x 360 art px. The background is the dojo clip deck tiled so a card clip (256 x 144) can be drawn 1:1 into the world with its hero exactly on our hero (clip hero x 92 -> world 192). While a clip plays, the world outside its window dims and the crowd stays lit on top.
- Crowd: fodder = m1 recipes drawn at HALF size (Powder Monkey, Tin Swabber, Gill Raider, Conch Hermit, Kelp Shambler; 1-2 hits); tough = full size (Brawler, Barnacle Hulk, Puffer Brute; ~5 hits, HP bar); one ELITE (Tide Chieftain, violet pool, ~10 hits) from wave 3. Each row keeps 0.75 x (two body widths) between centres.
- Enemies hit back: wind-up (red tell flicker) -> strike -> red number on the captain + red flinch tint. He heals 35 % at each wave end; at 15 % HP: SECOND WIND (bar refills, green flash). Cannot lose.
- FINISH: a tough enemy at 35 % HP or less shows a flashing bar + the word FINISH. The next card with that enemy in the clump = FINISHER: full kill clip, the whole clump dies, triple loot.
- Boss every 5th wave: the M2 loop (THE HOARD, then OLD BEACON, then BARON HOURGLASS) shown full screen with its own HUD switched off (our plate + a big named bar under it). Its tell -> trick time takes 260 HP off the captain; on HP 0 it jumps to its BREAK and plays out. Then m6 SKY TEAR plays in the clip window, then LANTERN SNUFF lands on the WEAPON card by itself ("NEW"), SEA 2 (warm tint), endless.
- Robots: `window.CORE2 = { ready, state(), tap(i), auto(b), speed(n), size(n), log(), clips() }`. Log entries carry `t` (wall seconds from page open) and `g` (fight clock). The fight starts about 0.1-1 s after load; the engine's sprite warm-up, the crowd warm-up and the boss kit load behind the running fight.

## Repeat
`cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/core2/e/run.js 1280 720` (and `844 390`): 150 fight-seconds; AUTO 0-50 s, MANUAL 50-100 s (taps every full card), AUTO again; sizes 2 -> 1 -> 3 -> 2. Writes `run_<W>.json` (report + whole log). Pictures: `node .../pics.js` (first5, sizes, boss, phone). Dev stills: `shot.js`.

## Numbers (150 s run, fight clock; 1280x720 | 844x390)
- Errors: pageerror 0 | 0, console errors 0 | 0, failed requests 0 | 0. Sizes used 1, 2, 3 in both.
- First kill 0.27 s | 0.27 s. First card 3.48 s | 3.52 s. Boss in 27.0 s | 28.0 s. Boss dead 42.8 s | 43.8 s. Reward landed 48.9 s | 49.9 s. Second boss (Old Beacon) dead 129.0 s | 128.1 s.
- Kills 164 | 158. Kills per 10 s: 27 18 17 0 0 14 9 20 7 8 16 0 0 9 19 | 27 22 13 0 0 8 9 21 10 14 12 0 0 4 18.
- Longest gap with no kill 28.8 s | 30.6 s (= boss fight + reward: no crowd there). Longest with no card 10.6 s | 9.1 s.
- Cards fired: KEEL 5, SMOKE 17, QUAKE 13, SKYFIRE 9, SNUFF 12 (after the swap) | 5, 17, 13, 8, 12.
- 'special' 24 | 28: clump_clear (card killed 4+) 17 | 18, finisher 4 | 6, second_wind 1 | 2, new_skill 2 | 2.
- Captain hurt 43 | 60 times, 2694 | 3328 HP.
- Machine: the first trial runs were made while 12 builders shared 4 cores (load average 40): frame rate 5-15 fps and 12-36 s preloads. The gate runs above ran later at normal speed (wall 150 s = fight 150 s).

## Clips: hit + kill split (addendum asks for this list)
Rule used: a clip can be split if it has a hit segment more than 30 ms before its first kill beat; the hit part is played up to 30 ms before the kill and cut back to the live fight.
- SPLITS: Keel Breaker short `s1/keelS` (hit 540 ms, kill 660 ms, 1260 ms whole), Smoke Fan short `s2/smokefan_s` (hit 510, kill 880, 1730), Rolling Deck short `s3/quakeS` (hit 220, kill 750, 1650).
- FINISHER ONLY: Skyfire Salute short `s2/skyfire_s` (the first hit IS the kill at 250 ms; the rest is the firework), Lantern Snuff short `s1/lanternS` (hit = kill at 420 ms). These always play whole; the ULT is allowed to do big damage anyway; Lantern Snuff off a finisher plays whole and leaves survivors (the clip's own stand-in foe still dies on screen: a contradiction you can see).

## WHAT WORKS
- The lawnmower reads in the first second: eight enemies already on deck, two bodies flying, numbers, first kill 0.27 s, 27 kills in the first 10 s. Cleave arcs + bodies on arcs with speed lines + coins streaming to the counter make it busy in a good way.
- Clump clears are the payoff: "x4" style counts 17 times in 150 s; the dim-outside spotlight makes the card moment the one big thing on screen without a scene cut.
- Mixing half-size fodder with full-size tough ones gives the crowd a shape: fodder melts, the big ones carry HP bars and become FINISH targets, so a card has a reason to wait (MANUAL).
- The card clip sits exactly on our hero (same deck rows, same hero spot), so there is no jump into the skill.

## WHAT DOES NOT
- The boss and the reward have NO horde: 28-31 s without a kill every boss. The M2 boss is a 9 s scripted loop in its own world (golden hour) shown full screen: our basic hits and cards are only numbers and a tinted burst laid over it, the hero in it is the boss loop's own and it DODGES the trick while our bar still loses 260 HP. The boss is the weakest part.
- During a card clip the crowd freezes and is pulled into the clip window; the clip's own stand-in foe (a sailor, a gentleman) appears next to our crowd. In a still it reads as one extra stranger.
- Skyfire's clip shows its own "9999" number (unearned giant number, COMMON 24); can't be removed without editing the lane.
- Enemies hit back but not often: about one hit every 2.5-3.5 s; the crowd dies so fast that the threat is light. Damage numbers on a big clump still pile up in a column.
- At SIZE 1 and 2 the cards cover the captain's feet; at SIZE 3 the crowd is cut off on the right.
- Hard to port (COMMON 12): 10-14 animated figures plus flying bodies is over the "about 10 animated figures" line; half-size figures need pre-made halved frames; the dim spotlight is 4 black labels (easy).

## Carry into the next generation
1. A boss that IS a horde (the boss stands at the back and keeps pouring fodder; cards clear the pour, the boss takes the finisher), on our own deck, not a cut to another world.
2. Clump-clear counter ("x6!") and FINISH-on-the-big-one as the card's reason to wait: keep both, they are cheap and they read.
3. Clips need a "hit-only" and "kill" cut made by the lane builders, and a way to hide the clip's own foe so OUR enemy is the one struck.

## What I did NOT check
Sound (none), the blind-player tool, a real phone touch (only the 844x390 viewport), hours of AFK, SEA 3 and beyond in the pictures, whether three judges read the crowd as "small enemies" or as "children".
