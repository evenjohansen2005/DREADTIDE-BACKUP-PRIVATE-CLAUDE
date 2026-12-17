# FIGHT CORE 2, VARIANT C "COMBO" (brief 062 + addendum 93 + peek check, 2026-12-15, toy-maker)

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/c/index.html (server: `cd "/home/user/Ny mappe/docs/redesign/v3" && python3 -m http.server 8765 --bind 127.0.0.1`).
Keys 1 / 2 / 3 or the SIZE button (top left): hero 16 % / 24 % (default) / 32 % of screen height (2 / 3 / 4 screen px per art px; the hero sprite is 57 art px). The boss is drawn at 0.8 of that (the camera pulls out: 19 % at SIZE 2).
Robots: `window.CORE2 = { ready, state(), tap(i), auto(bool), speed(n), size(n), log(), pause(bool), advance(ms), loadSec }`.

## The idea (C COMBO)
The four cards CHAIN. A card fired while the chain window is open (the previous card's clip + 2.0 s; a bar under "CHAIN xN" above the cards drains) makes a LINK: a gold chain shoots from the captain, yanks every enemy into the air ("LINK x2", "SLAM > SMOKE"), and the next card lands at x1.5 (gold numbers). A third card in the window makes the COMBO FINISHER: cut-in band "COMBO FINISHER / CHAIN x3", the world turns gold, the captain dashes through, one giant gold crescent through every enemy on screen, all shatter, one count-up number, x3 loot. Full cards that would link show a LINK tag while the window is open.
AUTO fires a card 1.5 s after it fills (one per 0.6 s at most); chains happen only when cards fill close together. The opening is tuned so the first chain happens in AUTO by itself: WEAPON fires at about 4 s, STYLE links at about 6.5 s, FRUIT + COMBO FINISHER by about 13 s. MANUAL: cards wait (TAP + a hand); the player can hold three and fire them in a row.

## Addendum 93 (two-way fight)
- HP bars: captain over his head and big at the left of the cards ("CAPTAIN 1000"); every enemy a small bar; the boss a named red bar under the plate.
- Enemies hit back: every second exchange the front enemy leans back (wind-up 380 ms, a red "!" over it), lunges, the captain flinches (hit pose), a red number, shake. +20 % HP at each new wave. At 15 % HP: SECOND WIND (bar refills, word).
- Enemies survive: fodder 120 HP (1-2 basic hits), normal 300 (3-4), elite 650 (6+). Basic hits 70-105.
- FINISH: an enemy at or under 40 % shows FINISH (under its feet, flashing; its bar flashes). A card on a healthy enemy plays the HIT part of its clip (the clip cut 280 ms after its big hit, the death removed); on a FINISH enemy, or when the card's damage would kill, the whole KILL clip plays ("FINISH!" word, x3 loot). The rest of the on-screen wave takes 50 % splash. Card 1 usually leaves the enemy at FINISH, so a LINKED card 2 plays the kill: the combo idea and the finisher rule feed each other.
- Boss (M2 Old Beacon, then Baron Hourglass, then The Hoard): its entrance and tell play as drawn; its one big attack (beam / rewind / coin saw) takes 380 HP off the captain (a red "!" over him before it); then it slumps and the M2 clock slows to 0.1 for up to 4 s: cards strike it (AUTO only fires now), each strike = a full-screen tint in the card's colour, one slash band a third of the screen across the boss, the card's picture flying in, a big number. Cards can take it to 25 %; under 40 % its bar flashes FINISH, and the next card (or a 3-chain) plays M2's own counter + BREAK as the kill. Then the m6 SKY TEAR reward clip, then the WEAPON card turns into MOONWELL by itself (NEW), SEA 2 tint, waves go on, endless.

## Which swarm clips split into HIT + KILL (wanted list)
Rule used: cut 280 ms after the clip's killing hit-stop, remove the foe's death and the split/shard fx. Works when the clip has a big hit BEFORE or AT the kill and the foe is drawn by the engine.
- s1 KEEL BREAKER short (keelS): splits (hits at g 540/570; the hit part ends with the plank slam, the foe stays). Seen in strips.
- s2 SMOKE FAN short (smokefan_s): splits (hit 510, kill 820). Seen.
- s3 HOURGLASS short (hourglassS): splits (three tick hits 780/880/980, kill 1060); the hit part ends with him in the glass, which then just vanishes: rough.
- s1 MOONWELL full (moonwellF): splits by the rule (hit 338, kill 900), but its cut-in (680 ms) plays even for a hit part: heavy for a non-kill. Not looked at as a hit part.
- s2 SKYFIRE SALUTE full: FINISHER ONLY. Its kill is the first thing (g 310); the rest is the foe flying up as the firework. Used as an ultimate that always kills the front enemy (+80 % splash).
- Not tried: every other s1-s6 item. Expect the same: kill-first and "the foe becomes the effect" clips (skyfire, the s5 bites, m1 death verbs) only work as finishers.

## Numbers: the scripted 150 s run (run.js: AUTO 0-60 s, MANUAL 60-110 s with a robot hand that waits for three full cards, then AUTO; SIZE 1 at 40 s, 3 at 80 s, 2 at 120 s)
Log time t = seconds from the FIRST FIGHT FRAME (the engine warm-up before it took 13.3 s at 1280 and 14.3 s at 844 on this machine, load average about 40 with eleven other builders; the PEOPLE stand-in was on screen within 1 s, see early.js).
| | 1280 x 720 | 844 x 390 |
|---|---|---|
| first kill / first card / first boss dead (s) | 0.0 / 3.99 / 32.74 | 0.05 / 4.30 / 33.86 |
| kills (150 s) / per 10 s | 42 / 6,6,1,0,3,5,3,1,2,4,4,2,0,3,2 | 43 / 6,4,3,0,3,4,3,3,0,5,2,3,0,3,4 |
| longest gap: no kill / no card (s) | 21.0 (boss + reward) / 10.3 | 18.9 / 12.5 |
| cards fired W / S / F / U | 11 / 10 / 8 / 5 | 10 / 10 / 7 / 6 |
| special: link / finisher / combo_finisher / sea | 17 / 19 / 7 / 3 (46 total) | 18 / 20 / 7 / 3 (48) |
| hurt (enemy + boss hits on the captain) | 9 | 8 |
| bosses dead / rewards | 3 / sky_tear x3 + new_skill MOONWELL | 3 / same |
| sizes used / manual taps | 1, 0, 2 / 16 | 1, 0, 2 / 13 |
| page errors / console errors / failed requests | 0 / 0 / 0 | 0 / 0 / 0 |
No SECOND WIND happened in either run: hits (38-62, boss 380) never took the captain to 15 % (regen +20 % per wave); the lowest HP was not recorded. Raw logs: run_1280.json, run_844.json.

## Pictures
`first5.png` (12 frames, 0-5 s of the fight, paused toy + advance), `sizes.png` (the first LINK at SIZE 1/2/3), `boss.png` (the beacon's beam, the "!" over the captain, the bar under the plate), `boss_break.png`, `phone.png` (844 x 390).

## How it is built
`index.html` (HUD as DOM: plate top centre, AUTO + 2x beside it, coins top right, SIZE top left, cards bottom centre, captain HP left of the cards, chain counter above the cards), `fight.js` (everything; knobs in `KN`). The dojo engine renders each clip into a hidden 1280 x 720 canvas; I own the clock (engine paused, `S.t` set by me, `DJ.draw()` called by me) and compose it at 2/3/4 px per art px over a wide backdrop rebuilt from the engine's own palette bands, so the 256 x 144 world sits inside a full-screen deck. Every clip is built when it starts from the live wave: BASIC (two swings, maybe the enemy's attack), CARD (the swarm clip, cut or whole, foe swapped to the wave's enemy, numbers rescaled to my HP model), LINK, COMBO; HP changes, kills, loot and log lines are events at game ms inside the clip. The boss phase draws M2 instead (its HUD hidden, its hp() wired to mine). Until the engine has warmed its sprites (about 14 s on this loaded machine), the page draws the deck, HUD and the captain swinging at wave 1 straight from PEOPLE (visible within 1 s), then the real fight takes over.
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/core2/c/run.js 1280 720` (and `844 390`), `node .../c/shots.js` (pictures), `node .../c/early.js` (1 s / 3 s after load), `node .../c/dev.js 4 9 14` (dev stills into the scratchpad).

## What WORKS (my eye, not judged)
- The chain reads without words: a gold chain, enemies lifted, gold numbers, the LINK tag on full cards, the draining bar; the first chain happens in AUTO inside 7 s and the first COMBO FINISHER by about 13 s.
- The combo gives MANUAL a real reason to exist: hold three, fire in a row, get the gold world and x3 loot. It also solves the addendum's FINISH rule: card 1 wounds, the linked card 2 kills with the full clip.
- Enemies now trade blows: wind-up, "!", lunge, flinch, red number; HP bars everywhere; the boss beam hurts.

## What does NOT work
- The cut HIT parts end abruptly (the clip stops on its hit frame, the next clip starts with the captain back at his mark): a pop every time a card does not kill.
- Kill pace dips: no kill for the whole boss + reward (about 17-19 s). Between bosses about 3-5 kills per 10 s.
- The engine warm-up takes about 14 s on this loaded machine: the first 14 s are the PEOPLE stand-in, not the real fight, and log time starts at the real fight.
- Big words pile up in the LINK beat (LINK x2, the verb line, a number, a heal number). The card thumbnails are cropped key frames, busy at phone size.
- Outside the 256 x 144 world the backdrop is plain bands: kits' masts/moons/dims stop at the world's edge (visible in the m6 reward dim and the M2 boss frame, whose edges I stretch).
- In AUTO the chain mostly happens because the opening and the boss pre-charge set it up; mid-sea AUTO chains are rarer (by design, but then AUTO players rarely see the idea after the first minute).

## Carry into generation 2
1. The LINK beat itself (chain + lift + x1.5 gold) as the way finishers are earned: wound with one card, kill with the next.
2. Hit/kill split as an engine feature with a proper "return home" tail, not a hard cut.
3. A boss "open" window after its one attack, where the player's chain is the counter.

## Hard to port (COMMON 12)
The wide backdrop is a pre-drawable image per palette (fine). The boss strike's tint and slash band are full-screen rectangles (fine). The engine's own ink/neg flashes and shatter blocks are per-pixel (see dojo NOTES). The M2 boss frame edges are stretched per frame (would be a pre-made wide boss backdrop).
