# BLIND PLAYER test, FIGHT v4, round 4 (2026-12-15, 00:31:59 to 00:36:12 UTC)

Run exactly as round 3 (`docs/reviews/2026-12-14-blindplay-v4-round3.md`): three fresh headless sonnet players (`claude -p --model sonnet`), the same `PLAYER.md` and the same three temperament lines. Each was asked for **40 taps** at 844x390, with **3 s of game per tap** and the game frozen between commands. Nobody helped them, and they were told nothing about what changed.

**Build played:** `http://127.0.0.1:8766/fxkit/pages/fight/lab/v4/index.html`, served from `/tmp/claude-0/s/856526756403/scratchpad/game` (the server was already up).
- **`toy.js 243df3ea7b2fbcfc8d394d2847ff8cbd`**, which differs from round 3's `f331fe81`.
- `frames.js 2c4d9eec` and `icons.js c2d82e8d` are the same as in round 3. All mtimes are 00:14.
- The md5s were the same before and after the run (`/tmp/claude-0/s/856526756403/scratchpad/r4-md5-before.txt`). No game file was changed. The harness was not changed either.

What the build changed (operator only, not told to players): skills fire only on the player's tap; room answers hang under the room's sign for 3.5 s; the run opens with a barrel and the word OPEN; the Sea King's first bite is slowed, with a red pool and the word DODGE, and it cannot cost coins (`A.lesson`, toy.js line 836).

Runs: `docs/redesign/v3/fxkit/tools/blindplay/runs/r4p1..r4p3`. My room tests: `runs/r4rooms` (opening) and `runs/r4rooms2` (farm, about 30 to 45 s).

**Harness notes:** the players moved fast this time, and the whole round took about 4 minutes. Two of them chained several `tap` commands in one Bash call (`...; node play.js tap ...`), which the allow rule let through. So r4p1 ran **47 taps** although he wrote "40", and some taps had no prediction line written before them. r4p2 ran 39 and r4p3 ran 38, while both said 40. I matched each prediction line to the tap that actually ran it from the transcripts, because `summarize.js` matches lines by order and gets this wrong for r4p1 from tap 17 and for r4p3 from tap 18.

## Game time reached
| | taps made | game time | ships beaten | Sea King rose / died | voyage 2 started |
|---|---|---|---|---|---|
| r4p1 (reader) | 47 | 146.1 s | 9 | tap 27 / tap 31 | tap 33 |
| r4p2 (impatient) | 39 | 121.4 s | 8 | tap 26 / tap 30 | tap 32 |
| r4p3 (explorer) | 38 | 119.0 s | 7 | tap 26 / tap 30 | tap 32 |

All three beat the Sea King and started voyage 2. The monster now dies in 4 taps and winds up only once per player.

## Measures, rounds 1 to 4
| | R1 p1 | R1 p2 | R1 p3 | R2 p1 | R2 p2 | R2 p3 | R3 p1 | R3 p2 | R3 p3 | **R4 p1 (reader)** | **R4 p2 (impatient)** | **R4 p3 (explorer)** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| taps / game ms per tap | 25 / 2000 | 24 / 2000 | 25 / 2000 | 25 / 2000 | 25 / 2000 | 25 / 2000 | 40 / 3000 | 40 / 3000 | 39 / 3000 | **47 / 3000** | **39 / 3000** | **38 / 3000** |
| dead taps (hit nothing) | 13 | 12 | 8 | 2 | 4 | 3 | 1 | 3 | 1 | **3** (the word OPEN; the PUNCH and SLASH labels under the buttons, twice) | **1** (chest) | **0** (plus 1 "tap a room" hint between BUNKS and GALLEY) |
| refused taps | n/a | n/a | n/a | 12 | 10 + 2 busy | 8 | 16 | 13 | 7 | **6** (SLASH 3, plate/HIRE 2, GALLEY 1) | **3** (PUNCH 1, SLASH 1, HIRE 1) | **4** (PUNCH 1, SLASH 1, BUNKS 2) |
| of those, understood by the player | | | | | | | 2 | 2 | 2 | **2** (taps 11 and 38: "the 140 turned red, I'm too poor") | **1** (tap 12, HIRE, worked out on the next tap) | **2** (taps 9 and 11: "-96/140, too poor", "still 16 short") |
| wrong predictions | 17/25 | 15/24 | 16/25 | 8/24 | 10/22 | 14/25 | 18/40 | 16/40 | 15/39 | **8/34** (13 taps had no line) | **6/39** | **7/32** (6 taps had no line) |
| taps to first skill fired by the player | 2 | 2 | 2 | 3 | 3 | 3 | 3 | 3 | 2 | **3** (tap 2 FRUIT was queued; it fired on tap 3) | **2** | **2** |
| taps to first purchase by the player | 4 | 4 | 4 | 7 | 10 | 7 | 6 | 6 | 5 | **6** | **5** | **5** |
| skills fired by player / by game | 4/12 | 3/12 | 4/11 | 6/8 | 6/9 | 6/8 | 13/19 | 14/19 | 12/16 | **30/0** | **25/0** | **18/0** |
| purchases by player / auto | 2/1 | 3/0 | 3/0 | 3/0 | 2/1 | 3/0 | 6/0 | 6/0 | 6/0 | **5/1** | **6/0** | **6/0** |
| page errors | 0 | 0 | 0 | 2 | 2 | 2 | 0 | 0 | 0 | **0** | **0** | **0** |

Totals for round 4:
- **Dead taps: 4 of 124** (R3: 5/119). The never-tap-nothing gate is still failed.
- **Refused taps: 13 of 124** (R3: 36/119). The players understood 5 of them, all from the red price. They noticed **0 of the 7 refused skill taps**.
- **Wrong predictions: 21 of 105 lines (20 %)**, against 41 % in R3, 45 % in R2 and 65 % in R1.
- **Skills: players 73, game 0** (R3: 39 against 54).
- Purchases: players 17, auto 1. r4p1's GALLEY II was bought by itself at tap 28, while he was tapping the dead button labels as the Sea King rose.

Wrong predictions were marked as in rounds 1 to 3. One more judgement call this round: r4p1's tap 1 ("this will open something") is marked wrong. His tap hit nothing; the barrel opened by itself on the same tap.

Refused skill taps: on taps 3 and 4, PUNCH and SLASH are refused for both p2 and p3. In the still the players had (`r4p2/shots/003.png`), both buttons look exactly as lit as the ready ones. r4p1's SLASH was refused 3 times, and he never remarked on it.

## Room tap test (mine, 3 s per tap)
Run A (`r4rooms`) tapped the five rooms at the very start, without touching the barrel. Run B (`r4rooms2`) tapped them after the barrel and 8 skill or HIRE taps (32 to 45 s). The text is read off the **3 s still the player gets**.

| room | run A (opening, 0 coins) | run B (farm, 124 to 151 coins) |
|---|---|---|
| BUNKS | `deny`: "BUNKS -140 ⊙140" under the sign, still up at 3 s (beside the LEGENDARY SAND FRUIT banner: the barrel had opened by itself on this tap) | `deny`: "BUNKS -1x ⊙140", still up at 3 s |
| GALLEY | `deny`: "GALLEY -60 ⊙60" | `act`: "GALLEY: a plate for you" |
| BRIG | `brig`: "BRIG: beat a captain, he pays 30" | `brig`: "BRIG: 2 captains, 60 bounty" |
| GUNS | `deny`: "GUNS -20 ⊙20" | `act`: "GUNS: FIRE!" |
| HOLD | `hold`: "HOLD: 6 coins" | `hold`: "HOLD: 151 coins" is on the 500 ms still. **By 3 s it has been replaced** by an auto-buy's "BUNKS: two loaders, two shots" (BUNKS was bought by itself on this tap). |

**10 of 10 room taps answered, and 9 of 10 answers were still readable at 3 s**, under the room's own sign. In round 3 the answer was readable 1 time in 10, at the top left. The players confirm it (below): 3/3 could say what at least three rooms do. Page errors: 0.

Two things to note:
- The deny text "-60 ⊙60" (opening) and "-9 ⊙60" (r4p1) means "you are short by N". Only p3 decoded it ("-96 / 140: too poor"). p1 called "GALLEY -9 60" his most confused moment.
- The opening screen is not "only a barrel and the word OPEN". The rooms, HIRE, the four skills, the "GUNS ⊙20" plate, SHIP 1/6 and BOSS IN 5 are all on screen 1 (`r4rooms/shots/001.png`). The hand covers most of the barrel.

## The players

### r4p1 (careful reader)
- **Barrel:** no. Tap 1 at (540,105) was "The screen says TAP OPEN with a hand pointing, so I think this will open something". That is on the word OPEN, which is not part of the barrel's hit area, so the tap hit nothing. The barrel opened by itself on the same tap. Afterwards he said "the TAP OPEN hand at the start: it gave me the Legendary Sand Fruit". He never said the word barrel.
- **Rooms, three or more:** yes. "GUNS fires cannons, GALLEY heals, BUNKS adds loaders, and BRIG holds captured captains for bounty (I saw '3 captains, 90 bounty'). I never found out what HOLD does."
- **DODGE:** no. After his tap 29 his still showed "TAP DODGE" over the hero (`r4p1/shots/030.png`), and he tapped ULT. The bite landed (this first bite costs nothing), and he never mentioned it.
- **Goal:** yes. "Beat the enemy ships one after another (1 to 6), then the boss ... When I beat the Sea King, it said VOYAGE 1 DONE and started over with a better ship."
- **What coins buy:** yes. "Upgrades for the ship's rooms. The bottom left shows the next one and its price." He also said HIRE "buys the next room upgrade, the same as tapping the price box. This is the one I understood least."
- **Most confused:** "Tap 8 [the GALLEY room deny], when a label said 'GALLEY -9 60' ... I couldn't tell if I'd bought it or what the -9 was." Also, at the Sea King "my coins dropped from 211 to 115 without me knowing what I bought". That was GALLEY II buying itself while his taps hit the dead labels under PUNCH and SLASH.
- **Keep playing:** yes, "for a while ... I'd quit if it got too repetitive, since mostly I just tapped the same glowing buttons."

### r4p2 (impatient tapper)
- **Barrel:** half. Tap 1 at (500,125) was "I think this will open something, the sign says TAP OPEN". It hit the barrel and opened it. He never named the barrel or said what had opened.
- **Rooms, three or more:** yes. "GUNS shoots cannons, GALLEY heals me, BUNKS gives more shots."
- **DODGE:** acted on it, but was not sure. Tap 28 was '"TAP DODGE": I think tapping it dodges', and the bite was dodged. At the end, though: "a TAP DODGE popped up while the monster attacked, and I wasn't sure what to tap." Nothing in his next still shows that the dodge worked.
- **Goal:** yes. "Beat all the enemy ships. Ship 1 to 6, then a giant monster boss, then Voyage 1 done. Then it starts over."
- **What coins buy:** yes. "Coins buy upgrades for the ship rooms (GUNS became GUNS II)." But: "I also didn't know what hire was hiring."
- **Most confused:** HIRE on tap 12, refused at 137 of 140 coins ("the coins didn't go down. I didn't know why until I tapped again"), and DODGE.
- **Keep playing:** yes, "for a little while ... But I'm not sure why I'm upgrading stuff, and the same ships come back after the voyage, so it might get boring."

### r4p3 (explorer)
- **Barrel:** half. Tap 1 at (480,125) was "I think this will open something, because the hand says TAP OPEN". It hit the barrel. He never named the barrel.
- **Rooms, three or more:** yes, all five. "BUNKS adds crew who join the fight. GALLEY heals me. BRIG holds captured captains for bounty. GUNS: the cannon fires at their ship. HOLD just shows my coins. Tapping one with too few coins showed a red -96 at the price. That meant I was too poor." He bought by tapping rooms (BUNKS, GUNS II, GALLEY II, BUNKS II).
- **DODGE:** acted on it, but was not sure. He saw '"DODGE" with a TAP prompt' and tapped "to dodge the monster's attack" (dodged). At the end: "A DODGE sign popped up in the middle of the sea monster fight and I wasn't sure what to do, so I just tapped it."
- **Goal:** yes. "Beat enemy ships and get coins. After 5 ships there's a boss, and then a giant fish ... then it starts over with a stronger ship."
- **What coins buy:** yes. "Upgrades for the rooms on my ship."
- **Most confused:** "Tap 7, when I pressed HIRE. My coins dropped and the Galley got better, but I didn't see a new person. I thought HIRE meant a person." Also DODGE.
- **Keep playing:** yes. "The giant sea monster was awesome, and I wanted to get the next, bigger upgrade. I'd want more things to do after the boss, though, because ship 1 felt like starting over."

### Summary of the gates
| gate | R3 | **R4** |
|---|---|---|
| never tap nothing (dead taps) | fail (5) | **fail (4)**: the OPEN word, the button labels x2, the chest |
| can say what coins buy | 1/3 | **3/3** |
| can say the goal | 3/3 | **3/3** |
| would keep playing | 3/3 ("for a bit") | **3/3** (2 of them "for a while") |
| can say what 3+ rooms do | 0/3 | **3/3** |
| understood the barrel | 0/3 | **0/3** named it; 2/3 opened it themselves, from the words TAP OPEN |
| understood DODGE | 0/3 | **2/3 tapped it on purpose, 0/3 sure what it did**; 1/3 ignored it |

## Top five faults
1. **Refused skill taps look ready: 7 refused, 0 noticed.** PUNCH and SLASH are refused on taps 3 and 4 for p2 and p3, but they look as lit as a ready button. r4p1's SLASH was refused 3 times without a word. The game no longer fires skills itself (73 to 0), so every refusal is now the button's own fault.
2. **HIRE means "hire a person": 3/3 predicted a crew member on their first HIRE tap.** p2 at the end: "didn't know what hire was hiring". p3: "I thought HIRE meant a person" (his most confused moment). p1: "the one I understood least". All three worked out that it buys the upgrade on the price plate.
3. **Dead spots that look tappable: 4 dead taps.**
   - The word OPEN is outside the barrel's hit area. p1 tapped it, and the barrel then opened by itself, so he credits "the hand".
   - The labels under the skill buttons (y about 360) are dead. p1 tapped PUNCH and SLASH there twice, as the Sea King rose. Meanwhile GALLEY II bought itself (220 coins), which became his "coins dropped and I don't know what I bought".
   - The monster's chest is still dead (p2, the 4th round in a row that someone tapped it).
4. **DODGE is acted on but not understood.** 2/3 tapped it, and both called it their confusing moment ("wasn't sure what to tap", "I just tapped it"). The still after a dodge shows nothing that says it worked (`r4p2/shots/029.png`). p1 ignored it, and the free first bite gave him no feedback. The Sea King now dies in 4 taps and winds up only once, so there is no second chance to learn it.
5. **Smaller items:**
   - The barrel is still not seen as a barrel (0/3 named it). The hand covers it, and the whole HUD is up on screen 1.
   - Deny text "-9 ⊙60" is unclear (p1's most confused moment; p2's HIRE refusal).
   - Auto-buy popups overwrite room answers: my HOLD answer was replaced within 3 s.

## Page errors
**0** in all three players and in both room runs: `pageerrors.jsonl` is empty, `summarize.js` exited 0, and `run-player.sh` printed no PAGE ERRORS block.

## What changed versus round 3
- **Rooms: from "3/3 say rooms do nothing" to "3/3 name what three or more rooms do".** The answer now stays under the sign through the 3 s still. p3 played half the game through the rooms.
- **Skills: the game fires none (0 against 54).** Wrong predictions fell from 41 % to 20 %, and refused taps from 36 to 13.
- **Opening: 2/3 opened the barrel themselves (R3: 1/3, by accident),** because the words TAP OPEN are read. Nobody named the barrel.
- **DODGE: 2/3 tapped it on purpose (R3: 0/3 understood).** No coins were lost to bites this round.
- Still failing: dead taps (4), HIRE's name, and refused skills that look ready.

## How to rerun
From the repo root:
```
U=http://127.0.0.1:8766/fxkit/pages/fight/lab/v4/index.html; H=docs/redesign/v3/fxkit/tools/blindplay
export TAPS=40 BLINDPLAY_TAP_MS=3000
TEMPER="You are a careful reader: you read every word on the screen before you tap." bash $H/run-player.sh r4p1 $U &
TEMPER="You are an impatient tapper: you do not read much, you just want to tap fast and see things happen." bash $H/run-player.sh r4p2 $U &
TEMPER="You are an explorer: you tap things that look interesting, just to see what they do." bash $H/run-player.sh r4p3 $U &
wait; node $H/summarize.js r4p1 r4p2 r4p3
```
The room test uses `BLINDPLAY_TAP_MS=3000 node $H/play.js open r4rooms $U`, then `node $H/play.js tap r4rooms X Y` for BUNKS 87,150, GALLEY 213,150, BRIG 355,150, GUNS 508,145 and HOLD 218,207. The coordinates come from `TOY.targets()` and were read with a throwaway read-only script, `/tmp/claude-0/s/856526756403/scratchpad/targets.js`. Run B is the same after tapping the barrel (446,108) and then 685,317 / 607,317 / 528,317 / 685,317 / 764,317 / 607,317 / 528,317 / 450,317.

Static server: `cd /tmp/claude-0/s/856526756403/scratchpad/game && python3 -m http.server 8766 --bind 127.0.0.1`.

**To fix in the harness before round 5:** stop chained taps, for example by tightening the allow rule so it no longer matches `;`. They broke the 40-tap count and the line-to-tap match.

## What the harness cannot see
The same limits as round 3:
- Motion inside the 3 s: the slowed bite, the red pool and the popups are seen only as stills.
- Taps land on a 3 s grid.
- No sound.
- The players are the same model playing a deterministic game.
- Wrong predictions and "understood" are my judgement calls, and so is the line-to-tap matching for the chained taps.
