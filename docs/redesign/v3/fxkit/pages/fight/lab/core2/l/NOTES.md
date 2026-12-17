# CORE2 / L "CINEMA" (brief 062 + 061 + addendum entry 93 + the peek), one round, 2026-12-15 06:27 UTC

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/l/index.html . Keys 1/2/3 or the SIZE button (top left) switch camera size.
THE IDEA: the camera is the fight's show. (1) A punch-in on every kill (zoom about 20% toward the body plus a 70 ms hit-stop). (2) SLOW MOTION at 0.25x on the last enemy of every wave (letterbox bars, camera close on the body, slight dutch tilt). (3) Each card has its own ANGLE: KEEL BREAKER = LOW (ground at the frame's bottom, the camera tilts up with his leap and slams back down); SMOKE FAN = WIDE (the whole lane); MOONWELL = CLOSE-UP on the hero, then a whip-pan up the crescent; SKYFIRE SALUTE = TILT UP into the sky with a dutch roll; LANTERN SNUFF (the reward skill) = a slow push-in while the lanterns go out. (4) A 2-second boss entrance (bars, the camera on the sea, OLD BEACON rises, its name). (5) A push-in on the boss's red eye before its beam.
Readability rule, in code: every shot is corrected so the hero (and the boss lamp in the boss fight) stays inside a safe band, between the plate and the cards (`SAFE_TOP`/`SAFE_BOT`).

## How it is built
- `index.html` + `cinema.js` (all logic, about 760 lines). Reused, NOT edited: `shared/people.js` (our captain = `PEOPLE.avatar()`, the orange-haired swordsman; enemies), `swarm/m1-enemies/m1_cast.js` (enemy recipes, installed into the rig at run time), `swarm/m2-bosses/kit.js` + `bosses_a.js` (OLD BEACON, driven by its own time line: rise, idle, tell + beam, break). The golden-hour deck is COPIED from the m2 kit and widened to a 608 x 342 world (m2's 320 x 180 frame sits inside it). The backdrop is cached once per palette.
- The camera renders the world canvas to the 1280 x 720 stage with zoom, pan and roll. Hero heights at rest, measured from `CORE2.state().heroPct`: SIZE 1 = 20%, SIZE 2 = 24% (default), SIZE 3 = 30%. In the boss fight the frame widens to fit the lamp, so the hero is about 19-20% there.
- Two-way fight (addendum): enemies wind up (the rig's white weapon tell + a red "!") and hit the captain: a red number and a flinch. HP bars: small over every head, a big one LEFT of the cards, the boss's named bar under the plate. SECOND WIND at 15% (it never triggered in the runs; the captain ended at 20-25%). Normal enemies take about 4-5 basic hits, fodder 2, the elite about 10. A card is 50% of an enemy's max HP, not a wipe.
- FINISHERS: an enemy at 35% or less shows a flashing bar and the word FINISH. A card fired while anyone is low plays its FINISH form and kills the low ones (3x loot); everyone else gets the HIT form. Boss: FINISH at 20%, the next card ends it.
- Robots: `window.CORE2 = { ready, state(), tap(i), auto(b), speed(n), size(n), log(), hold(b), snap(), anyLow(), errors() }`. The log time `t` = seconds from the moment the fight starts drawing; that moment is `CORE2.loadMs` after navigation start (826-960 ms in my runs). Before that, the deck is already drawn.

## Clips: which split into HIT + KILL (list wanted by the addendum)
The four card skills are RE-STAGED here from the judged TOP swarm cells, not played from the swarm files: each needed a camera angle, more than one target, and two endings. All five split cleanly:
| skill (swarm source) | HIT form (survivors hurt) | FINISH form (kills the low ones) |
|---|---|---|
| KEEL BREAKER (s1) | leap, slam, gold shock arc, cracks | + the plank catapults them to the horizon (twinkle) |
| SMOKE FAN (s2) | six shots build smoke, the last lights it | + he dashes through the burning smoke |
| MOONWELL (s3) | stab the moon in the puddle, a crescent rises through them, the moon cracks | + the moon's halves fall and clap them into the deck |
| SKYFIRE SALUTE (s6) | uppercut, three shells burst over them (3 numbers) | the low ones ARE the rockets; sparks form the anchor, coin rain |
| LANTERN SNUFF (s1, the reward) | lanterns out, one line, lights on, he is behind them | + CLICK, the line opens: they split in two |
In the swarm lanes the SHORT forms are hit-like and the FULL forms add the kill beat. Using a swarm clip unchanged would only work as a FINISHER: each one kills its single foe inside the clip, on its own scripted stage.

## The 150 s run (`cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/core2/l/run.js`)
Both pages ran at the same time. Script: AUTO 0-60 s; sizes 1/3/2 at 20/24/28 s (keys and API); the sizes picture at about 32 s; MANUAL 60-100 s (the robot waits for FINISH, or fires when two cards are full); 2x from 100-112 s; AUTO to the end. The machine was overloaded (load average 37-42 on 4 cores, other builders running), so fps was 7-14 and game time ran at about 0.85x real time.
| | 1280 x 720 | 844 x 390 |
|---|---|---|
| pageerror / console error / failed request | 0 / 0 / 0 | 0 / 0 / 0 |
| s to first kill / first card | 2.97 / 9.17 | 5.32 / 13.32 |
| s to boss in / boss dead / reward landed | 40.2 / 53.1 / 60.8 | 44.7 / 58.1 / 67.3 |
| kills (per 10 s) | 40 (2.67) | 40 (2.67) |
| longest gap without a kill / without a card | 28.3 s / 13.1 s | 29.0 s / 13.3 s |
| cards fired | KEEL 5, SMOKE 14, MOON 12, SKYFIRE 9, SNUFF 11 | 5 / 14 / 12 / 8 / 10 |
| hits on enemies / hurts on the captain | 154 / 34 | 145 / 33 |
| specials (110 / 108) | punch 28, slow-mo 15, angles 51 (low 5, wide 14, close 12, tilt 9, dark 11), finisher 9, eye cam 4, boss entrance 3 | punch 28, slow-mo 14, angles 49, finisher 11, eye cam 3, boss entrance 3 |
| waves reached, bosses killed | 15, 3 | 15, 2 |
Without the extra load (one page, no screenshots, the same build before the last tuning): first kill 1.58 s, first card (KEEL BREAKER, AUTO) 4.53 s, slow-mo on the last body 5.36 s, WAVE 2 6.52 s. That is the brainstorm's first five seconds; the table's slower start comes from the machine (and from the 12 screenshots taken in the first 5 s on the desktop page).
Pictures: `first5.png` (12 frames, 0-5 s), `sizes.png` (one frozen moment at SIZE 1/2/3), `boss.png` (the eye cam: beam firing, -240 on the captain), `phone.png` (844 x 390, boss entrance). Logs: `log_desk.json`, `log_phone.json`, `run_result.json`.

## WHAT WORKS (my reading; fresh judges have not seen it)
- The camera makes ordinary moments feel big for almost no art: the LOW shot of KEEL BREAKER with the gold arc filling a third of the screen, and the slow-mo on the last body, are the best frames on the page.
- Slow-mo on the last enemy is a clear beat that says "wave done" without any text: 15 per run, about one every 10 s.
- Each angle is easy to tell apart in a strip (low, wide, close, tilt, dark), so "a different camera per card" can be judged.
- The keep-in-frame rule held: the hero was on screen in every frame I looked at, including the eye cam and the sky tilt.
- The two-way fight reads: wind-up "!", red numbers, his bar going down; FINISH words make MANUAL a real choice.

## WHAT DOES NOT
- About 28 s with no kill around each boss (entrance 2 s + fight about 13 s + break/sink 4 s + reward 8 s). The boss fight has no small enemies, so "something dies every 2 s" breaks there.
- Too much camera can tire: punch + slow-mo + an angle per card means the frame moves most of the time. With 2.7 kills and about 4 cards per 10 s, I could not find a calm stretch longer than about 3 s. A judge should say whether this is "a movie" or "seasick".
- Hero size changes all the time (20-34% of the height), which works against the SIZE switch's purpose.
- COMMON 31 (no camera move within 1 s of a tap in the first minute) is BROKEN on purpose: a tapped card moves the camera at once. Knob `KN.tapCamDelay`.
- Pixels: zoom levels are not whole numbers, so art pixels are uneven (2/3 screen px) in the wide shots and in transitions. The dutch roll makes it worse.
- SMOKE FAN's fire cloud is a flat orange blob; MOONWELL's big crescent hides the enemies for about 200 ms; KEEL's enemy has often already flown off in the slam frame (COMMON 32 wants the enemy visibly struck).
- SECOND WIND never triggered (damage is too low to reach 15% outside the boss). KEEL BREAKER fired only 5 times because it is replaced by LANTERN SNUFF at about 60 s.
- 844 x 390: the smallest text (the boss bar name, card words) is about 14-15 px. The 12 rope pixels of the Tarback swing are invisible.

## Carry into generation 2
1. Keep only two camera beats: the slow-mo on the last body of a wave, and ONE angle for the ultimate. Drop the punch-in on ordinary kills; let the other cards play at the base framing.
2. Put two or three small enemies into the boss fight (they come off its ship or out of the sea), so kills continue through the boss.
3. Snap zoom to whole-pixel scales at rest (ease between them) and drop the dutch roll.

## Hard to port to Roblox (COMMON 12)
Camera zoom/pan/roll = scaling, moving and rotating one frame that holds the world: possible, but non-whole scales blur or jitter. The world is drawn per pixel every frame here (beacon painter, crescent, rings): it would need sprite sheets. The letterbox bars and tints are plain frames (easy). Slow motion is the fight clock times 0.25 (easy).

## Not checked
Sound (none); fresh judges; a real phone (only an 844 x 390 viewport); fps on an unloaded machine (7-14 fps under load average 40; one page alone ran at 14 fps with game time at 1.0x); the hero's look against other variants side by side (it is `PEOPLE.avatar()`, the same captain the m2 kit draws). I did not update `docs/seats/toy-maker.md` because the task said to touch only this folder.
