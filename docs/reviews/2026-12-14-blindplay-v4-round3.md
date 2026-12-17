# BLIND PLAYER test, FIGHT v4, round 3 (2026-12-14, 23:49:46 to 23:54:20 UTC)

Three fresh headless sonnet players (`claude -p --model sonnet`, set up as in rounds 1 and 2, with the same three temperament lines) got `PLAYER.md` and the two commands. Each was asked for **40 taps** at 844x390. The game ran **3 s per tap** instead of 2, and was frozen between commands. Nobody helped them.

**Build played:** `http://127.0.0.1:8766/fxkit/pages/fight/lab/v4/index.html`, served from `/tmp/claude-0/s/856526756403/scratchpad/game`.
- **`toy.js f331fe81aa09d87cc7b95b33f85af7b2`**, which differs from round 2's `f9482096`.
- `frames.js 2c4d9eec` and `icons.js c2d82e8d` are the same as in round 2.
- All mtimes are 23:26, and the files were unchanged after the run.
- No game file was changed.

This build has an opening (a barrel to tap, then LEGENDARY SAND FRUIT), six ships, the Sea King (THE LANTERN MAW) with a bite you can dodge, a chest, "VOYAGE 1 DONE" and a second voyage.

**Harness changes (harness only; backup of the round 2 harness in `/tmp/claude-0/s/856526756403/scratchpad/harness-backup-r3/`):**
- `play.js`
  - `BLINDPLAY_TAP_MS` (default 2000) sets the game time run per tap.
  - **Every `pageerror` is caught.** It is stored with its stack and phase (`open`, `tap N`, `after tap N`) in `runs/<s>/pageerrors.jsonl` at once, and attached to the tap record (`pageErrors`, or `pageErrorsBefore` for errors raised between taps).
  - Each tap record now also holds the game's `mode`, `voyage`, `finale` and `maw` (hp, live, attack winding).
  - **New: an operator-only still 500 ms after each tap** (`shots/NNN-early.png`). The player is never given its path. It shows popups that have faded by the end-of-tap still.
- `run-player.sh`
  - `TAPS=` and `BLINDPLAY_TAP_MS=` are written into the player's copy of `PLAYER.md` ("Play for **40 taps**", "It waits 3 seconds").
  - At the end it prints `!!!!!!!! PAGE ERRORS ... !!!!!!!!` with each error's tap, and exits 3 if the page threw anything.
- `summarize.js`
  - Adds a T column and a mode column (`farm MAW! hp3240 v1` means the Sea King is winding up).
  - Lists the opening, monster and voyage events, the player's dodge taps, and the game time reached.
  - **Fails loudly:** it lists every page error with its tap, the coordinates, the hit area and the stack line, and exits 1.
  - It runs on hand-driven sessions with no transcript.
- I checked the fail-loud path against a throwaway page that throws on clicks right of x=400 (on its own server, port 8799, now stopped). Tap 2 was listed as `[tap 2] tap 2 at (500,100) ...: Error: test throw at 500`, and summarize exited 1.

**One false start:** the first r3p1 made 0 taps. Its first command tried to `cd` out of its run folder, was blocked, and the player gave up ("needs approval"). The run is kept in `/tmp/claude-0/s/856526756403/scratchpad/r3p1-failed-start/`. r3p1 was then rerun fresh, alone, and played normally. That rerun is the r3p1 below.

Runs: `docs/redesign/v3/fxkit/tools/blindplay/runs/r3p1..r3p3`; my room test runs are `runs/r3rooms` and `runs/r3rooms2`.

## Game time reached
| | taps made | game time reached | ships beaten | Sea King rose / died | voyage 2 started |
|---|---|---|---|---|---|
| r3p1 (reader) | 40 | **124.2 s** | 7 | tap 26 / tap 33 | tap 35 |
| r3p2 (impatient) | 40 | **124.5 s** | 7 | tap 27 / tap 33 | tap 35 |
| r3p3 (explorer) | 39 (he said 40) | **121.5 s** | 7 | tap 25 / tap 32 | tap 34 |

All three reached the monster, beat it and started voyage 2.

## Measures, round 1 / 2 / 3
| | R1 p1 | R1 p2 | R1 p3 | R2 p1 | R2 p2 | R2 p3 | **R3 p1 (reader)** | **R3 p2 (impatient)** | **R3 p3 (explorer)** |
|---|---|---|---|---|---|---|---|---|---|
| taps per player / game ms per tap | 25 / 2000 | 24 / 2000 | 25 / 2000 | 25 / 2000 | 25 / 2000 | 25 / 2000 | **40 / 3000** | **40 / 3000** | **39 / 3000** |
| taps that hit nothing | 13 | 12 | 8 | 2 | 4 | 3 | **1** (chest) | **3** (enemy captain, chest, empty water) | **1** (chest) |
| taps refused (deny) | n/a | n/a | n/a | 12 | 10 + 2 busy | 8 | **16** (SLASH 12, HIRE 3, BUNKS 1) | **13** (SLASH 5, ULT 4, HIRE 3, BUNKS 1) | **7** (HIRE 3, SLASH 2, FRUIT 1, BUNKS 1) |
| of those, the player could see why | | | | | | | **2** (HIRE taps 11 and 35, from the price plate) | **2** (HIRE taps 18 and 27, said "need 160, have 145") | **2** (HIRE taps 10 and 11, "132 < 140") |
| wrong predictions | 17/25 | 15/24 | 16/25 | 8/24 | 10/22 | 14/25 | **18/40** | **16/40** | **15/39** |
| taps to first skill the player fired | 2 | 2 | 2 | 3 | 3 | 3 | **3** (FRUIT) | **3** (FRUIT) | **2** (FRUIT) |
| taps to first purchase by the player | 4 | 4 | 4 | 7 | 10 | 7 | **6** (GUNS via HIRE) | **6** (GUNS via HIRE) | **5** (GUNS via HIRE) |
| skills fired by player / by game | 4/12 | 3/12 | 4/11 | 6/8 | 6/9 | 6/8 | **13/19** | **14/19** | **12/16** |
| purchases by player / auto | 2/1 | 3/0 | 3/0 | 3/0 | 2/1 | 3/0 | **6/0** | **6/0** | **6/0** |
| page errors | 0 | 0 | 0 | 2 | 2 | 2 | **0** | **0** | **0** |

Totals:
- Dead taps: 5 of 119 (R2: 9/75, R1: 33/74).
- Refused taps: 36 of 119 (R2: 32/75). Of these, 24 were skills, 9 were HIRE and 3 were rooms.
- Wrong predictions: 49 of 119 (41 %; R2 45 %, R1 65 %).
- Skills: the players fired 39 and the game fired 54.
- Purchases: the players made 18 and the game made 0.

Wrong predictions were marked as in rounds 1 and 2. A line is wrong when the tap did something else than it said, or nothing when the line expected an effect. A hedged line counts as right when the hedge came true. Two cases are judgement calls: "open the GALLEY" answered by a meal is wrong, and "will do nothing" answered by the "YOUR SHIP: tap a room" hint is wrong.

Refused taps and whether the player could see why:
- **No player noticed a single refused skill tap (24 of 24).** SLASH was refused 12 times for p1, because the game had just fired SLASH itself and it was cooling down. p1 described SLASH as "small hit, but the screen goes crazy sometimes".
- p1 did notice that FRUIT and ULT "go dark for a while" after use.
- HIRE refusals were understood 6 of 9 times, from the price plate next to HIRE compared with the coin counter. p1 called tap 11 his most confused moment, before he worked it out.
- BUNKS refusals were understood 0 of 3 times. The `BUNKS -51` popup had faded by the 3 s still.

## Room tap test (mine, through the harness, 3 s per tap)
I tapped each room twice. Run A (`r3rooms`) tapped them at the very start, before the barrel was touched. Run B (`r3rooms2`) tapped them after 9 taps (barrel plus FRUIT), at about 30 s. The text is read off the 500 ms operator still (`shots/NNN-early.png`), and **none of it is left on the 3 s still the player gets**, except in one case noted below.

| room | run A (opening, 0 coins) | run B (farm, ~130 to 180 coins) |
|---|---|---|
| BUNKS | `deny`: popup "BUNKS -140" at the top left, over the "BOSS IN 5" text | `deny`: "BUNKS -5x" (price 140), again over BOSS IN |
| GALLEY | `deny`: "GALLEY -60" | `act`: a meal and a heal; popup "GALLEY II 220" (its next level and price) |
| BRIG | `brig`: "BRIG: beat a captain, he pays 30" | `brig`: "BRIG: 2 captains, 60 bounty" |
| GUNS | `deny`: "GUNS -14" with the price 20 | `bought`: GUNS II via the room. "GUNS II: a second cannon" is still on the 3 s still, and the sign now says GUNS II |
| HOLD | `hold`: "HOLD: 25 coins", coins jingle | `hold`: "HOLD: 66 coins" |

**Round 2's BRIG and HOLD crash is fixed:** 0 page errors across 19 room-test taps and 12 player room taps. Every room tap answered with a popup. But the popup sits at the top left over "BOSS IN n" and is gone before 3 s, so the players saw nothing (below).

## The opening
The first screen shows the TAP word over the enemy captain on the gangplank. The hand under it points at a small barrel on our deck (target `barrel` at about 445,114).

| | what happened | what the player said they got |
|---|---|---|
| p1 | Taps 1 and 2 aimed at "the enemy, because the hand says TAP near the other ship". Both landed on our ship (hint). The barrel opened by itself. | "Tapping the enemy ship (the first tap): I got the free Legendary Sand Fruit. That was the best moment." Knew FRUIT "uses the Sand Fruit". **Wrong cause.** |
| p2 | Tap 1 aimed at the enemy and hit nothing. The barrel opened by itself. Tap 2 "make the popup go away or collect the fruit" hit HOLD. | "The tap that gave me the Legendary Sand Fruit was surprising too, because I didn't know what I did." |
| p3 | Tap 1 aimed at "the enemy pirate, because the finger says TAP" and **hit the barrel**, which opened. | Tap 2 (FRUIT) was his most confused moment: "nothing told me what I got." |

So 3/3 predicted "hit the enemy" for tap 1, and 3/3 saw LEGENDARY SAND FRUIT. 1/3 opened the barrel, by accident. **0/3 knew there was a barrel or that their tap mattered.** 3/3 used FRUIT within 3 taps.

## The Sea King and the dodge
All three reached it, between taps 25 and 27 (about 78 to 84 s of game time), and killed it in 7 or 8 taps. It wound up 6 times in total. Each wind-up is 1.5 s long, so the whole wind-up and bite fit inside one 3 s tap.

| | wind-ups | dodged | bitten (coins lost) | what they said |
|---|---|---|---|---|
| p1 | 2 (taps 28, 31) | 0 | 2 (-11, -10) | "Coins went down to 101. The monster may be taking them." Later: "I didn't know it was biting my coins." |
| p2 | 2 (taps 29, 32) | 0 | 2 (-11, -10) | Never mentioned losing coins. The still after the bite shows "-11" by the monster. |
| p3 | 2 (taps 26, 29) | **2** (taps 27, 30) | 0 | "I think tapping where TAP points will hit the monster." He followed the TAP hand over the hero and thought he was attacking. |

**Dodge understood: 0/3.** p3 dodged both bites only because his 3 s still happened to show the wind-up and the TAP hand over the hero. In p1's and p2's stills the bite had already landed. "THE LANTERN MAW" with a health bar was noticed by p3. All three called the monster the best part ("really cool", "kind of scary, and then it died and I got a chest").

The chest: 3/3 tapped it (680,205), and 3/3 hit nothing. It flies to the hold by itself.

## Answers
| | r3p1 (reader) | r3p2 (impatient) | r3p3 (explorer) |
|---|---|---|---|
| Goal | "Beat the enemy ships, 6 per voyage, the sixth is a boss, then a huge sea monster; beat it and the voyage is done and you start over; get stronger each time" | "Sink all 6 enemy ships, boss at the end, then the next voyage; to get strong and rich" | "Sink ships, six per voyage, then a boss (a sea monster); VOYAGE 1 DONE and you start over; get stronger every time" |
| What coins buy | "Ship upgrades. The label shows the next one with its price (Galley 60, Bunks 140, Guns II 160 ...). You pay with HIRE." | "HIRE, and I'm guessing that's new crew ... I didn't really figure out what the names mean" | "HIRE, which gets you a new crew member ... after I hired, that room got a II, so I think hiring upgrades the rooms" |
| What rooms do | "Names on the ship. When I tapped them, nothing happened ... they changed to II when I bought upgrades" | "I tapped Bunks and Galley and nothing happened ... they level up when I spend coins" | "I'm not sure ... I tapped the rooms and the crew people inside and nothing happened" |
| Buttons | HIRE buys the upgrade in the price label ("I thought it would hire a person"); PUNCH small; SLASH small "but the screen goes crazy sometimes, a giant 2500"; FRUIT 420 and "goes dark for a while"; ULT "same kind of explosion as FRUIT" | HIRE "more people show up"; PUNCH small; SLASH "made some coins"; FRUIT "a bit stronger"; ULT "huge, 420 and even 2500"; TAP hand "showed up over a button when it wanted me to press it" | HIRE adds crew; "PUNCH, SLASH, FRUIT, ULT: I couldn't tell the four apart"; TAP hand "a bit bossy"; "tapping the enemy ship and monster seemed to hurt them" |
| Most confused | tap 11, HIRE with 124 of 140 coins ("nothing seemed to happen"); tap 12, BUNKS room; coins dropping during the monster | taps 11 and 12, Bunks and Galley "look like buttons but didn't seem to do anything"; the fruit tap "didn't know what I did" | tap 2 (fruit); taps 8, 9 and 13 to 15 (rooms, "expected a menu, got nothing"); taps 35 to 40, "couldn't tell if my taps mattered, the game seemed to play itself" |
| Keep playing | "Yes, for a while ... the sea monster was the best part. I'd stop if I did the same thing over and over, not sure what's new after the second voyage" | "Yes for a bit ... explosions, huge numbers and the Sea King were really cool. But after a while it felt like tapping the same 4 buttons, and I didn't know what I was working towards" | "Yes, for a bit. The sea monster was really cool ... I'd get bored fast if I don't know what my taps do ... why I even need to tap if it fights on its own" |

## Top five faults by frequency
1. **The game fires the player's skills, then refuses the player's taps on them: 24 refused skill taps, 0 noticed.** The game fired 54 skills against the players' 39. Most refusals hit SLASH and ULT right after an auto-fire (p1: SLASH refused 12 times). 2/3 said the game "plays itself" or "fights on its own" (p3, and p1 indirectly: "same thing over and over"). 2/3 could not tell the skills apart (p3 "couldn't tell the four apart"; p1 "ULT the same kind of explosion as FRUIT").
2. **Rooms look dead: 3/3 said tapping rooms did nothing.** That was 15 room taps, and the game answered all of them (act, hold, brig, deny, bought, wait). Every room popup sits at the top left over "BOSS IN n" and fades before the 3 s still. 2/3 named a room tap as their most confused moment (p2 taps 11 and 12, p3 taps 8, 9 and 13 to 15). No player learned what any room does (round 2: 3/3 could say what GUNS, GALLEY and BUNKS do, from the popups that stayed up in the 2 s still).
3. **The opening's cause is invisible: 3/3 predicted "hit the enemy" for tap 1, and 0/3 knew they had opened a barrel.** The word TAP sits over the enemy captain, and the barrel is small. 2/3 never touched it (it opened by itself). p1 believes tapping the enemy ship gave him the fruit. p2: "didn't know what I did". p3 (who did hit it): "nothing told me what I got".
4. **The Sea King's bite and dodge are not understood: 0/3.** There were 6 wind-ups. 4 bites landed (-21 coins each for p1 and p2). p2 never noticed. p1 guessed the monster "may be taking" coins. p3 dodged 2/2 while believing he was attacking it. The 1.5 s wind-up passes inside one 3 s tap, so whether the player sees the cue is luck of timing.
5. **Refused HIRE and room taps, and "what did I buy":** 12 refusals, 6 understood (all six from the price plate). HIRE is still read as "hire a person" by 2/3 (p2, p3). p1 worked out that it buys the upgrade on the plate. Smaller items:
   - 3/3 tapped the monster's chest and hit nothing.
   - 3 taps on the HUD (SHIP 1/6 corner, banner) got the hint "YOUR SHIP: tap a room".

## What changed versus round 2
- **Page errors: 6 to 0.** BRIG and HOLD now answer ("BRIG: 2 captains, 60 bounty", "HOLD: 66 coins").
- **Dead taps: 9/75 to 5/119.** Wrong predictions: 45 % to 41 %.
- **No auto purchases (0 of 18),** and first purchases came sooner (taps 6, 6 and 5, against 7, 10 and 7).
- **The full arc works for a blind player:** 3/3 reached and beat the Sea King and started voyage 2 within 40 taps at 3 s per tap. 3/3 stated the goal correctly ("6 ships, boss, sea monster, voyage done, start over"). In round 2 they only guessed "beat the boss".
- **Worse:** rooms went from "3/3 can say what GUNS, GALLEY and BUNKS do" to "3/3 say rooms do nothing". This is probably the longer 3 s wait outliving the popups, so it is partly a harness effect. Either way, a child who looks away for 3 s misses it.
- Temperaments again made little difference. All three played nearly the same line, because the run is deterministic. Only p3 strayed to rooms and the HUD.

## How to rerun
From the repo root:
```
U=http://127.0.0.1:8766/fxkit/pages/fight/lab/v4/index.html; H=docs/redesign/v3/fxkit/tools/blindplay
export TAPS=40 BLINDPLAY_TAP_MS=3000
TEMPER="You are a careful reader: you read every word on the screen before you tap." bash $H/run-player.sh r3p1 $U &
TEMPER="You are an impatient tapper: you do not read much, you just want to tap fast and see things happen." bash $H/run-player.sh r3p2 $U &
TEMPER="You are an explorer: you tap things that look interesting, just to see what they do." bash $H/run-player.sh r3p3 $U &
wait; node $H/summarize.js r3p1 r3p2 r3p3     # exits 1 and prints a PAGE ERRORS block if the page threw
```
For the room test, run `BLINDPLAY_TAP_MS=3000 node $H/play.js open r3rooms $U`, then `node $H/play.js tap r3rooms X Y` for BUNKS 88,151, GALLEY 213,151, BRIG 355,151, GUNS 496,146 and HOLD 218,208 (coordinates from `TOY.targets()`), then `summarize.js r3rooms`.

Static server: `cd /tmp/claude-0/s/856526756403/scratchpad/game && python3 -m http.server 8766 --bind 127.0.0.1`.

## What the harness cannot see
- **Motion inside the 3 s.** The player sees one still per tap. Popups, the Sea King's wind-up and the dodge cue live and die between stills. The 500 ms operator still shows they exist; it does not show whether a child would catch them in real time.
- **Timing skill.** Taps land on a 3 s grid, so the dodge cannot really be tried. p3's 2/2 dodges were luck of the grid.
- Sound (the deny buzz, the coin jingle, the bite), real time pressure, gestures, and a real 11-year-old.
- **Independent players.** Same model, deterministic game, near-identical lines. Also, a player's written tap number and coordinates sometimes differ from the tap it ran (p3 wrote 40 taps and ran 39), so the line-to-tap match is mine.
- **Judgement calls**, in the wrong predictions and in "could see why".
