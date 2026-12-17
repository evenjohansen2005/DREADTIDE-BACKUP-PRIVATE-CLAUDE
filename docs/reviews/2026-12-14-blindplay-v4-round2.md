# BLIND PLAYER test, FIGHT v4, round 2 (2026-12-14, 23:00:37 to 23:02:34 UTC)

Three fresh headless sonnet players (`claude -p --model sonnet`, set up as in round 1) got `PLAYER.md` and the two commands. Each played 25 taps at 844x390, game frozen between commands (the default pacing). Nobody helped them.

**Build played:** the PUBLISHED copy at `http://127.0.0.1:8766/fxkit/pages/fight/lab/v4/index.html`, served from `/tmp/claude-0/s/856526756403/scratchpad/game`. Its md5s were `toy.js f9482096`, `frames.js 2c4d9eec` and `icons.js c2d82e8d`, all with mtime 22:58, and they were the same after the run. The port 8765 copy was not used. No game file was changed.

**New this round: temperaments.** Each player prompt got one extra line, "Who you are: ...", so the three would be less alike:
- r2p1, careful reader: "you read every word on the screen before you tap."
- r2p2, impatient tapper: "you do not read much, you just want to tap fast and see things happen."
- r2p3, explorer: "you tap things that look interesting, just to see what they do."

**Harness changes (harness only; backup in `/tmp/claude-0/s/856526756403/scratchpad/harness-backup/`):**
- `play.js`: new events are now found by game time, not by log index, because this build trims its log (a splice of 1000 at 6000 entries). Each tap also records `target`, the hit area under the finger from the game's own `state().lastDown`, which shows what a dead tap was aimed at. The read is still `TOY.state()` only.
- `summarize.js`: a purchase made by tapping a room (`room:x:bought`) now counts as a purchase, auto barrel opens are listed, and there is a target column.
- `run-player.sh`: optional `TEMPER="..."` env var.

Runs: `docs/redesign/v3/fxkit/tools/blindplay/runs/r2p1..r2p3` (shots, taps.jsonl, transcript.jsonl, answers.md).

## Measures, round 1 vs round 2
Round 1 (`2026-12-14-blindplay-v4.md`) played the 8765 build of 21:49 (toy.js `99a05b28`). Its buy button said CREW. The buy button now says HIRE.

| | R1 p1 | R1 p2 | R1 p3 | **R2 p1 (reader)** | **R2 p2 (impatient)** | **R2 p3 (explorer)** |
|---|---|---|---|---|---|---|
| taps to first skill the player fired | 2 | 2 | 2 | **3** (FRUIT) | **3** (FRUIT) | **3** (FRUIT) |
| taps to first purchase by the player | 4 | 4 | 4 | **7** (GUNS via HIRE) | **10** (GALLEY via HIRE; GUNS had bought itself at tap 8) | **7** (GUNS via HIRE) |
| skills fired by player / by the game | 4 / 12 | 3 / 12 | 4 / 11 | **6 / 8** | **6 / 9** | **6 / 8** |
| purchases by player / auto | 2 / 1 | 3 / 0 | 3 / 0 | **3 / 0** | **2 / 1** | **3 / 0** (BUNKS by tapping the room) |
| taps that hit nothing at all | 13 / 25 | 12 / 24 | 8 / 25 | **2 / 25** | **4 / 25** | **3 / 25** |
| taps refused (deny / busy) | n/a | n/a | n/a | 12 | 10 + 2 busy | 8 |
| wrong predictions | 17 / 25 | 15 / 24 | 16 / 25 | **8 / 24 lines** (tap 11 had none) | **10 / 22 lines** (taps 5, 6, 10 had none) | **14 / 25** |

The p1-p3 headings are the session names r2p1, r2p2 and r2p3.

As in round 1, I marked a prediction wrong when the tap did something other than the line said, or nothing when the line expected an effect. A hedged line ("probably nothing", "if I have enough") counts as right when the hedge came true. Over all three players that is 32 wrong of 71 lines, against 48 of 74 in round 1.

### Taps that hit nothing, and what they were aimed at (9 of 75; round 1: 33 of 74)
| player, tap | aimed at (the player's line) | hit area under the finger | result |
|---|---|---|---|
| p1 11 | BRIG sign (no line) | room:brig | **page error** `Cannot read properties of undefined (reading 'prices')`, no popup |
| p1 15 | HOLD room, "to see" | room:hold | **page error**, same |
| p2 8 | BRIG, "open a prison room" | room:brig | **page error** |
| p2 14 | HOLD, "the room with the gold pile" | room:hold | **page error** |
| p2 18 | the enemy ship, "will hit it" | none | nothing |
| p2 21 | the coin counter, top right | none | nothing |
| p3 13 | BRIG, "something with prisoners" | room:brig | **page error** |
| p3 14 | HOLD, "show my treasure" | room:hold | **page error** |
| p3 21 | the water, "will do nothing" (a test) | none | nothing |

Taps that hit the wrong thing:
- p3 taps 22, 23 and 24 were aimed at "BOSS IN 2", the red demon face and the enemy captain on the plank. All three landed on `ship`, our ship's hit area, and got the hint "YOUR SHIP: tap a room".

Cause of the page errors: `roomTap()` in this build calls `jobOf(rm)` for every room, and `KN.rooms` has no `hold` or `brig`. So 6 of 6 BRIG and HOLD taps throw before they reach the HOLD/BRIG popup. All 6 page errors in the run come from this.

### Answers
| | r2p1 (reader) | r2p2 (impatient) | r2p3 (explorer) |
|---|---|---|---|
| Goal | "sink pirate ships one after another; after 6 ships there's a boss" | "get to a big boss at ship 6 and beat it" | "sink ships, get coins, beat the boss; nobody told me, so a guess" |
| What coins buy | "upgrades for the rooms"; quoted "BUNKS: two loaders, two shots" | "rooms on my ship"; quoted "cannon fires at their ship", "a plate heals you", "two loaders, two shots" | "upgrades for rooms; tapping a room when I had enough bought it"; "HIRE also seemed to cost coins" |
| What rooms do | "Guns fire cannons at their ship, Galley heals me, Bunks two loaders" | "brighter, little people show up; I think they shoot or heal on their own" | "GUNS fires cannons, GALLEY heals, BUNKS two loaders; never learned BRIG or HOLD" |
| Buttons | HIRE buys the next room; PUNCH and SLASH "couldn't tell the difference"; FRUIT 880 hit; ULT big; room signs "did nothing I could see"; TAP sign "tells me which to press" | HIRE buys; PUNCH small; SLASH sword; FRUIT big; ULT "2500 with cracked glass, best"; rooms "didn't do much, HOLD never did anything"; coin "not a button" | HIRE "gets crew, never saw exactly what it gave"; PUNCH and SLASH similar; FRUIT big; ULT 2500; TAP sign followed; demon face "just a counter" |
| Most confused | tap 11: tapped BRIG and a "2500" with lightning covered the screen, "didn't know whether I did it" (an auto ULT). Also tap 20: "price still said BUNKS 140 after I bought it" | tap 7: tapped GALLEY, nothing ("thought the room names were buttons"); tap 10: coins 85 to 30, "didn't know what I bought until the label showed" | tap 4: HIRE did nothing obvious (6 coins, refused); taps 13 and 14, BRIG and HOLD did nothing; tap 12: BUNKS with too few coins gave "no 'not enough' message" |
| Keep playing | "yes, for a bit; I'd quit if I didn't learn what I'm supposed to do; the ship fights by itself a lot" | "yeah, a bit; I'd stop if the rooms never changed anything I could see; what is GUNS II?" | "yes, for a bit; a lot of the screen runs by itself, I'd get bored if I couldn't tell what my taps changed" |

## Top five faults by frequency
1. **Refused taps with no reason the player could see: 32 of 75 taps (12 skills, 12 HIRE, 6 room signs, 2 busy).** 3/3 players opened with FRUIT at tap 2, while the fruit was still landing, and were refused. 2/3 named a refused tap as their most confused moment (p2 tap 7, p3 taps 4 and 12: "no 'not enough' message"). The game raises a room or buy popup on a deny, but it had faded or was covered by the 2 s screenshot, so the players did not read it.
2. **The game still plays itself, and its big hits land on the player's taps.** Players fired 18 skills; the game fired 25 by itself, and bought GUNS by itself once (p2). 3/3 said it "fights by itself" or "runs by itself". The auto ULT's full-screen "2500" with cracked glass landed on p1's BRIG tap, and he did not know whether he caused it (his most confused moment).
3. **BRIG and HOLD are dead and throw a page error: 6 of 6 taps, 3/3 players.** Every player tried both once. Every tap threw a TypeError (`KN.rooms.hold` / `.brig` undefined in `jobOf`) and showed nothing. "Never learned what BRIG or HOLD do" (p3); "HOLD never did anything" (p2).
4. **The first two taps are mispredicted by everyone: 6 of 6.** "YOU TAP" over the hero was read 3/3 as "my guy will hit something", but it opens the barrel (LEGENDARY SAND FRUIT). FRUIT at tap 2 was then refused 3/3. First skill moved from tap 2 to tap 3 for all three.
5. **A purchase is still not clearly "what I got": 3/3.** "Didn't know what I had bought until the label showed up" (p2). "Never saw exactly what HIRE gave me", "HIRE gets crew" (p3, who bought rooms both ways). "Price still said BUNKS 140 after I bought it" (p1, who was wrong: the plate said GUNS II 160). "What is GUNS II?" (p2). PUNCH and SLASH also looked the same to 2/3.

Also seen, less often:
- 5 taps on things that look tappable but are not: the enemy ship, the coin counter, BOSS IN, the demon face and the enemy captain (p2, p3). Three of them answered with the wrong hint, "YOUR SHIP: tap a room".

## What changed versus round 1
- **Dead taps fell from 33 to 9.** All 9 were on BRIG and HOLD (6, each one a page error) or on things that are not targets (3). Round 1's big source is fixed: GUNS, GALLEY and BUNKS signs and bodies now answer, by buying, acting, showing "busy", or refusing with a popup. The price plate is now a HIRE hit area (p1 tap 24, p3 tap 16 both hit `buy`).
- **Wrong predictions fell from 48/74 to 32/71.**
- **Rooms are understood: 3/3 could say what GUNS, GALLEY and BUNKS do** (round 1: 0/3). All three quoted the popup lines "cannon fires at their ship", "a plate heals you" and "two loaders, two shots".
- **The CREW to HIRE rename worked.** Nobody expected HIRE to "show my crew". p1 and p2 said it buys the next room. p3 still thinks it hires crew.
- **The player's share of skills rose** from 11 of 46 to 18 of 43.
- **The camera was no longer named as confusing** (round 1: 3/3 named tap 7). In this build the phone has no DECK view.
- **Keep playing rose to 3/3 "yes, for a bit"** (round 1: "kind of", "a bit", "a little"). The reasons are the big numbers, the ULT and ships sinking.
- **New in round 2:**
  - 6 page errors from BRIG and HOLD (round 1: 0).
  - The opening now starts on the barrel, which pushed the first skill to tap 3.
  - The first purchase came later (taps 7, 10 and 7, against 4 in round 1) because HIRE refuses until 20 coins. HIRE was tapped at tap 6 by p1 and p2, and at tap 4 by p3.
- **Temperaments made little difference.** All three made the same first three taps (barrel, FRUIT, FRUIT). Because the run is deterministic, coins and kills match tap for tap (85 coins after tap 9 for all three). p2, the "impatient" player, still read every label and wrote no line for 3 taps. Only p3, the explorer, spread out: he tapped the HUD (water, BOSS IN, demon, enemy captain) in his last five taps and bought BUNKS by tapping the room. More spread needs `--live` or another model.

## How to rerun
From the repo root:
```
U=http://127.0.0.1:8766/fxkit/pages/fight/lab/v4/index.html
TEMPER="You are a careful reader: you read every word on the screen before you tap." bash docs/redesign/v3/fxkit/tools/blindplay/run-player.sh r2p1 $U &
TEMPER="You are an impatient tapper: you do not read much, you just want to tap fast and see things happen." bash docs/redesign/v3/fxkit/tools/blindplay/run-player.sh r2p2 $U &
TEMPER="You are an explorer: you tap things that look interesting, just to see what they do." bash docs/redesign/v3/fxkit/tools/blindplay/run-player.sh r2p3 $U &
wait; node docs/redesign/v3/fxkit/tools/blindplay/summarize.js r2p1 r2p2 r2p3
```
The static server for 8766 is `cd /tmp/claude-0/s/856526756403/scratchpad/game && python3 -m http.server 8766 --bind 127.0.0.1`.

## What the harness cannot see
- **Popups and motion between the stills.** The deny/room popups ("GALLEY 60", "not now") may have shown and faded inside the 2 s. Whether they are readable in time is not measured.
- Sound, real time pressure (frozen pacing), gestures, and a real child's reading level.
- **Independent players.** The run is deterministic and the same model played all three, so temperament lines barely spread them.
- **The judgement calls.** "Wrong" is my reading of each line against the game log. The `target` column is the game's own hit test, not what the player meant.
