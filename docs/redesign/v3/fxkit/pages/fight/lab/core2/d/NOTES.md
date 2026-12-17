# CORE2 D "FEVER" (brief 062 + 061, addendum owner entry 93, peek list 06:13)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/d/index.html  (keys 1/2/3 or the SIZE button = sizes; AUTO/MANUAL, 1x/2x beside the plate)

## The idea
Every kill fills the FEVER meter under the plate (7 kills the first time, then 14, 18, 20; fever kills do not fill it). Full = 6 s of FEVER: the deck turns gold (the engine's own `gold` palette + a gold light over the screen), "FEVER!" once, the captain attacks twice as fast and cleaves two, enemies pour in from the right every ~0.2 s and die in one hit, 6 coins per kill fly to the counter; the meter drains; at the end the leftover pour dies in one burst and the normal waves go on. AUTO holds its cards during fever. The meter never starts during a boss (it waits full).

## How it is built (`fever.js`, knobs at the top in `KN`)
- Live fight: my own small renderer on a world canvas at a whole-number scale (sizes 2/3/4 = hero 16.1% / 24.2% / 32.2% of the screen height; default 3). Figures are drawn with `DJ.fig` (people.js captain, swarm m1 enemies via `M1CAST.install()`), deck = the dojo engine's background rows re-drawn to any width.
- Cards = swarm clips played with `DJ.seek` into a hidden canvas; the camera zooms from the live view to the clip stage (220 ms) and back.
- Boss = Baron Hourglass from swarm m2 (`B.deck(ctx, t)` drawn into its own canvas, one whole scale step smaller than the world so he fits under the HUD). Entrance = his sand pour; ONE attack: red band on the deck for 1.5 s while his sand runs out and he flips, then a sand wave = 34% of the captain's HP. Sand minions walk out of him every 2.6 s. Cards on the boss are a live "big hit" (one big shape, card colour over the screen, big number), not clips.
- Reward: m6 `sky_tear` clip, then a NEW skill flies onto a card (boss 1: STYLE -> QUAKE `s3/quakeS`; boss 2: FRUIT -> LIGHT `s3/lighthouseS`), charged, NEW tag. Then SEA 2 (ember palette), endless.
- Addendum: HP bars over every head, the captain's big bar left of the cards; enemies wind up (a "!" in front of them, 650 ms) and hit for 52-70; +20% HP between waves; SECOND WIND at 15%. Normal enemy 230 HP (3-4 hits), fodder 80 (1-2), elite 520. Under 35% the bar flashes and says FINISH: the next card plays its whole clip (kill) on it, 14 coins, log special 'finisher'; otherwise the card plays only its hit part and the target keeps living (-45% HP, others -22%).
- Peek fixes: the deck and plate are drawn before the people load; the fight starts without waiting for the dojo sprite warm-up; fighters keep 34 px (pour 24) apart; numbers stack; layout as listed (SIZE top-left, AUTO + 2x right of the plate, coins top-right).

## Swarm clips: hit + kill split (asked for)
| clip | real ms | kill at | split? |
|---|---|---|---|
| s1/keelS (KEEL) | 1260 | 660 | YES: hit part 0-600 (the slam lands at 540) |
| s2/smokefan_s (SMOKE) | 1730 | 880 | YES: 0-820 (hit at 510) |
| s3/quakeS (QUAKE) | 1650 | 750 | YES: 0-680 (hit at 220) |
| s3/lighthouseS (LIGHT) | 1680 | 840 | YES: 0-780 (hit at 640) |
| s1/lanternS | 1040 | 420 | barely: nothing lands before the kill; finisher only |
| s1/moonwellS (MOON) | 1210 | 338 | NO: first hit IS the kill; finisher only (on a healthy foe it still kills that one foe) |
| s2/skyfire_s (SKYFIRE) | 1970 | 250 | NO: kill at 250; finisher only (same) |

## The run (run.js; `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/core2/d/run.js`)
150 s wall per viewport, both at once: AUTO 0-60 s, MANUAL after (robot taps on FINISH or the boss), sizes 0/1/2 at 95 s, 2x from 120 s. Full logs: run_desk.json, run_phone.json. The machine had load ~40 (eleven builders), so the page ran at a low frame rate and game time fell behind the wall: I give GAME seconds (log field `g`) beside WALL seconds since ready. 
- Errors: pageerror 0, console errors 0, failed requests 0 at 1280x720 and 844x390. All three sizes used. Boss died twice, reward landed twice. Every card fired >= 2 (desk: KEEL 10, SMOKE 2, MOON 5, SKYFIRE 5, QUAKE 6, LIGHT 3).
- 1280x720, game s (wall s): first kill 0.6 (0.0; the page opens with a foe dying), first card 4.0 (5.1), first FEVER 13.8 (23.8), boss in 29.8 (41.4), boss dead 41.9 (54.6), reward 50.1 (66.1). Kills 119; per 10 s game: 6,27,3,3,1,3,15,14,4,3,0,4,3,28,3. Longest no kill 13.9 s (boss/reward), no card 16.2 s. special 13 (fever 3, finisher 10). hurt 6. second_wind 0.
- 844x390: first kill 0.6, first card 4.1, first FEVER 15.9, boss dead 50.2, reward 58.4. Kills 115; specials 11 (fever 3, finisher 8); hurt 9.
- Time to a running fight on this loaded machine: deck+plate at once, figures ~4-9 s wall after goto (people.js builder files); on an idle machine about 1.7 s.
Pictures: first5.png (12 frames from ready; the screenshots were slow under load, so they span ~10 s), sizes.png (sizes 2/3/4, ~0.3 s apart), boss.png (the tell), phone.png (fever at 844x390).

## WHAT WORKS
- The fever is impossible to miss: gold world, a pour of bodies flying off the deck, counter running. It turns 3-4 kills per 10 s into 25-28. It gives the calm minute a goal you can SEE fill (the meter ticks per kill).
- Finishers happen by themselves in AUTO (8-10 a run) because enemies survive cards; MANUAL waiting for FINISH works.
- Two-way fight reads: the "!" wind-up, red number, flinch.

## WHAT DOES NOT
- Between fevers the fight is slow: 1-4 kills per 10 s in calm stretches, below "something dies every 2-3 s". The contrast is the point of FEVER but calm feels empty next to it.
- Fever is passive: it starts by itself, nothing to decide. 6 s of one-hit kills is fun twice, then wallpaper.
- Card clips swap the foe: the clip shows its own enemy (bruiser, recruit...) not the m1 enemy you were hitting, and the deck dress (sail, moon) pops in during the zoom.
- Boss is long-ish and has one attack; second wind never triggered (the captain never dropped below 15%).
- The camera zooms after a tap (against COMMON 31), the clip punch-in is a cut-like jump at 5x.
- No sound. The dojo sprite warm-up competes with the fight for the first seconds on a slow machine.

## Carry into the next generation
A visible meter filled by kills that pays off in a short burst is cheap and strong: keep it as a layer on any variant (e.g. fever = finishers cost nothing / every card is a finisher), but let the player TRIGGER it (tap the full meter) and make calm waves faster (more fodder). Split clips into hit + kill everywhere it is possible (table above).

## Hard to port (COMMON 12)
Gold world = a pre-made gold palette of the deck (easy); gold light over the screen = one translucent frame; pour = many figures at once (the cap of ~10 animated figures is hit in fever: limit the pour to 8). Clip zoom = scaling a whole composed frame (hard in Roblox: needs a ViewportFrame or the clip drawn at two sizes).

Not done: seat notebook not updated (brief: touch only this folder). Not checked: sound, a judge, real phone touch.
