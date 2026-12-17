# BLIND PLAYER test, FIGHT v4, round 7 (2026-12-15, about 02:59 to 03:48 UTC)

**Build played:** `http://127.0.0.1:8766/fxkit/pages/fight/lab/v4/index.html`, served from `/tmp/claude-0/s/856526756403/scratchpad/game`. The server was already up (HTTP 200).
- **`toy.js eba18b80c7cc9d8d903fcd7d374fe478`**. Round 6's was `65b65a7b`, so this is a new build. I checked this before anything else.
- `frames.js 2c4d9eec`, `icons.js c2d82e8d` and `index.html f28242f9` are the same as in round 6.
- I compared the md5s before and after both parts (`md5sum -c /tmp/claude-0/s/856526756403/scratchpad/r7-md5-before.txt`): 4 OK. **No game file was changed.**

What changed in the build. This is for me only; the players were told nothing.
- The YOU ARE STRONGER plate now waits for SAIL ON. If nobody taps it, it closes after 8 s.
- The chest's roll pool has 8 skills: SNUFF, SKYFIRE, MOONWELL, SMOKE FAN, FORGE, LIGHTHOUSE, KRAKEN and SHADE.
- Voyage 3 is SEA 3, the STORM SEA: a dark sea with rain and lightning. Its monster is THE LANTERN MAW, AWAKENED.
- While the choice plate is open, game time stops.

# PART A: the coverage run (driven by a script, not by a player)

**Driver:** `docs/redesign/v3/fxkit/tools/blindplay/cover.js`, copied from `/tmp/claude-0/s/856526756403/scratchpad/r7cover.js`.
- It uses the same browser as the harness (playwright chromium) at 844x390, and logs every `pageerror` with the step it happened in.
- The game is paused. Time moves only through the page's own `TOY.advance(ms)`, in 50 ms steps, and the page draws after each step. This is waiting at high speed: no game state is written.
- Every input is a real `mouse.click` at a CSS point. The points come from `TOY.targets()` or `TOY.test.targetAt()`, which only read the page.
- Every coin was earned by playing. I did not use `TOY.test.force`, `hooks.*` or `speed`.
- One difference from real play: `advance` skips the 30 % slow-motion around the Sea King's bite. Game time (`S.T`) is the same; only the wall-clock pacing differs.

**Runs** (output in `docs/redesign/v3/fxkit/tools/blindplay/runs/r7a/<run>/`: `summary.json`, `eventkinds.json`, `shots/`):

| run | what it does | end | page errors |
|---|---|---|---|
| `A_main` | 11 voyages, about 1215 s of game time. Each roll goes into a slot, rotating PUNCH, SLASH, FRUIT, ULT, for voyages 1 to 8. KEEP MINE on voyage 9. On voyages 10 and 11 the choice runs out by itself. On voyage 10 the chest also opens by itself and the plate closes by itself. | voyage 12 (sea 3), kings 11, all rooms III, 10798 coins | **0** |
| `A_style`, `A_weapon`, `A_fruit`, `A_ult`, `A_keep` | Five separate fresh runs to the first chest. Each takes one choice (PUNCH, SLASH, FRUIT, ULT or KEEP MINE), taps SAIL ON and plays 25 s of sea 2. | voyage 2 | **0 each** |
| `A_extra` | Buys only GUNS (to II) by tapping the room. Taps a room twice in a row. Taps a room while the choice is open. Holds fire until the second monster has struck 3 times. | voyage 3 (sea 3), kings 2 | **0** |

**Page errors in Part A: 0 in all 7 runs.** BUNKS III was bought (`buy:bunks3:tap`, `job:bunks3`, A_main voyage 3) and its room was tapped 30+ times at level III. None of this threw.

## Covered (each at least once, with 0 page errors)
- **Opening:** the barrel was tapped (`barrel:open`). The SAND FRUIT landed and FRUIT fired.
- **Every room to its top level, every level bought by tapping the room:** `buy:guns1..3:tap`, `galley1..3:tap`, `bunks1..3:tap`.
  - UPGRADE also bought (4 times).
  - At MAX, UPGRADE answered `max` 191 times ("MAX: every room at III").
  - Auto-buy happened (`buy:galley1:auto`, `buy:bunks1:auto` in A_extra voyage 2, while I held fire).
- **Every room tapped at every level** (results for each room and level):
  - GUNS 0 deny/bought; I act/wait/bought/**cool**; II act/wait/bought/**cool**; III act/wait. While a level was being bought: busy at 0, I and II.
  - GALLEY 0 deny/bought; I act; II act; III act. Busy at 0.
  - BUNKS 0 deny/bought; I act/busy; II act; **III act**. Busy at 0 and I.
  - BRIG, empty (T 11.6 s, before the first captain) and with 1 to 4 captains: `brig` 140 times. HOLD: `hold` 139 times.
  - The ship body gave the `hint` 36 times.
- **Every skill fired:** the 4 starting skills (style, weapon, fruit, ult).
- **All 8 roll skills were rolled, swapped in and fired**, one per voyage. Times each fired in its new slot:

  | voyage | rarity | skill | slot | fired |
  |---|---|---|---|---|
  | 1 | epic | kraken | style | 58 |
  | 2 | epic | shade | weapon | 50 |
  | 3 | mythical | moonwell | fruit | 34 |
  | 4 | rare | smokefan | ult | 53 |
  | 5 | mythical | skyfire | style | 58 |
  | 6 | legendary | forge | weapon | 59 |
  | 7 | legendary | snuff | fruit | 46 |
  | 8 | legendary | lighthouse | ult | 32 |

  Rolls 9, 10 and 11 were all **kraken** again.
- **Chest:**
  - Tapped in flight: `late`.
  - Tapped on deck: `opened` 10 times.
  - Left alone: it opened itself (`chest:open:auto`, voyage 10).
- **Choice:**
  - Each of the four slots and KEEP MINE was taken in its own fresh run (A_style/weapon/fruit/ult/keep). In each run the swapped skill (kraken) fired in sea 2, as `skill:<slot>=kraken`.
  - All four slots were taken again in A_main.
  - Left alone, it ran out (voyages 10 and 11, `swap:keep`).
  - Tapping UPGRADE (A_main) or a room (A_extra) while the plate is open gives "CHOOSE FIRST: tap a button or KEEP MINE" and **no longer buys** (round 6 fault fixed).
- **STRONGER plate:**
  - Tapping its body gives "tap SAIL ON when you are ready" (`read`).
  - SAIL ON was tapped 10 times (`sail`).
  - Left alone, it closed itself after 8 s (voyage 10).
  - Tapping the goal plate while it is open goes to the plate (`read`).
- **Goal plate** (`chart`, 37 times, in seas 1, 2 and 3) and **coin counter** (`coins`, 37 times).
- **Each sea monster: one dodge and one failed dodge:**
  - **Sea 1, THE LANTERN MAW:** the lesson bite failed (loss 0), the second was dodged, the third failed (lost 36).
  - **Sea 2, THE HORNED DEEP:**
    - In A_main only the lesson bite failed and the second was dodged, because the monster died before a third.
    - In A_extra: lesson failed, second dodged, **third failed (lost 160)**.
  - **SEA 3, THE MAW, AWAKENED** (reached on voyages 3, 6, 9 and 12): lesson failed, second dodged (voyage 3), third failed (lost 75).
- **Sea plates:** SEA 2 NOON SEA, SEA 3 STORM SEA, and SEA 1 GOLDEN SEA when sea 1 comes round again (voyages 4, 7, 10).
- **View keys 1, 2, 3, 3** (`view:ship`, `deck`, `split`, `auto`).

## NOT covered
- **The room's "NEED n MORE" refusal at levels I and II.** It was covered only at level 0: once a room was bought, my taps bought its next level as soon as it was affordable.
- **GALLEY and BUNKS `cool`** ("cooking, soon", "a hand is out"). My tap cycle reached each room every 6.5 s, which is longer than the 5.5 s cooldown. A_extra covered `cool` for GUNS only.
- **The VIEW camera button.** It is not drawn at 390 px high (phone), so it cannot be tapped. Only the keys were used.
- **A DODGE tapped just after its window** (`dodge:late`). The players never did this either.
- **Real-time pacing of the bite's slow-motion** (see above).
- I reached every one of the 8 roll skills.

What Part A showed besides errors (stills in `runs/r7a/A_main/shots/`):
- **After all 8 skills are offered, every chest is KRAKEN GRIP** (voyages 9, 10 and 11, 3 of 3).
- **The goal chart's labels print over the room signs** ("DUNKS III DONE GALLEY III DONE", `016-goal_chart_v3.png`).
- **From voyage 4 on, the chart shows all three seas DONE and no HERE** (`064-goal_chart_v10.png`).
- **The top plate in sea 1 says only "SHIP 1/6", with no sea number.** Seas 2 and 3 say "SEA 2 SHIP", "SEA 3 SHIP". On voyage 4 and later only the 1 s "SEA 1 GOLDEN SEA" card says where you are.
- **A room line prints across the open choice plate** ("BRIG: 4 captains, 190 bounty" over "TAP A BUTTON TO REPLACE IT", `A_style/shots/005-choice_upg_tip.png`).
- **"tap SAIL ON when you are ready" lingers over the next sea's card** after SAIL ON (`015-voyage3_plate.png`).

# PART B: three fresh blind players

Run as round 6 (three headless sonnet players, `PLAYER.md`, the same three temperament lines, the one-tap hook): 60 taps, 4 s per tap, 844x390. The end questions were round 6's 1 to 11, plus:
- 12: "Did you see a plate telling you what you kept? What did it list?"
- 13: "In the third voyage: where are you, and how do you know?"

The one-tap hook rejected 1 chained call (r7p2: "tap 610 330; tap 530 330"). Neither tap in it ran.

Runs: `runs/r7p1..r7p3`. Per-tap table: `runs/r7a/r7-player-summary.md`. `summarize.js` exited 0.

## How far they got
| | game time | first Sea King rose / died | chest opened | 1st choice | sea 2 from | 2nd king rose / died | 2nd chest | 2nd choice | sea 3 from |
|---|---|---|---|---|---|---|---|---|---|
| r7p1 (reader) | 245.9 s | tap 19 / 22 | tap 24 (23 was "late") | tap 25 PUNCH -> KRAKEN | tap 26 (SAIL ON) | 49 / 52 | 54 (SHADE) | tap 55 KEEP MINE | tap 56 (SAIL ON) |
| r7p2 (impatient) | 246.6 s | 19 / 23 | 25 (24 was "late") | 26 ULT -> KRAKEN | 27 (SAIL ON) | 50 / 54 | **opened by itself** (tap 56) | **tap 58 PUNCH -> SHADE, a rhythm tap with no line** | 60 (SAIL ON) |
| r7p3 (explorer) | 245.9 s | 20 / 22 | 24 (23 was "late") | 25 ULT -> KRAKEN | 26 (SAIL ON) | 49 / 53 | 55 (SHADE) | 56 FRUIT -> SHADE (on purpose) | 57 (SAIL ON) |

- All three reached SEA 3 (the storm) and beat 2 kings.
- All three tapped SAIL ON themselves, twice each. The plate never timed out for anyone.
- The game fired no skill and made no purchase by itself.

## Measures, rounds 1 to 7
| | R1 p1 | R1 p2 | R1 p3 | R2 p1 | R2 p2 | R2 p3 | R3 p1 | R3 p2 | R3 p3 | R4 p1 | R4 p2 | R4 p3 | R5 p1 (reader) | R5 p2 (impatient) | R5 p3 (explorer) | R6 p1 (reader) | R6 p2 (impatient) | R6 p3 (explorer) | R7 p1 (reader) | R7 p2 (impatient) | R7 p3 (explorer) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| taps / game ms per tap | 25 / 2000 | 24 / 2000 | 25 / 2000 | 25 / 2000 | 25 / 2000 | 25 / 2000 | 40 / 3000 | 40 / 3000 | 39 / 3000 | 47 / 3000 | 39 / 3000 | 38 / 3000 | 40 / 3000 | 39 / 3000 | 40 / 3000 | **60 / 4000** | **59 / 4000** | **60 / 4000** | **60 / 4000** | **60 / 4000** | **60 / 4000** |
| dead taps (hit nothing) | 13 | 12 | 8 | 2 | 4 | 3 | 1 | 3 | 1 | 3 | 1 | 0 | 0 | 0 | 1 (the coin counter, top right; he predicted "nothing") | **0** | **0** | **1** (tap 32, the SHIP/SEA plate top left, "to see what it does") | **0** | **0** | **0** |
| refused taps | n/a | n/a | n/a | 12 | 10 + 2 busy | 8 | 16 | 13 | 7 | 6 | 3 | 4 | 3 (GUNS room 1, BUNKS room 1, UPGRADE 1) | 3 (PUNCH 1, BUNKS room 1, UPGRADE 1) | 3 (SLASH 1, BUNKS room 1, UPGRADE 1) | **4** (SLASH 3, chest 26 and 57, UPGRADE 59) | **5** (SLASH 3, UPGRADE 9 and 58, chest 25 and 56) | **4** (SLASH 3, BUNKS room 9, chest 57, UPGRADE 59) | **2** (SLASH 3, chest 23 in flight) | **5** (SLASH 3, UPGRADE 12 and 29, chest 24 in flight, FRUIT 59 eaten by the STRONGER plate) | **5** (PUNCH 3, ULT 8, chest 23 in flight, UPGRADE 59 and 60) |
| of those, understood by the player | | | | | | | 2 | 2 | 2 | 2 | 1 | 2 | 1 (tap 11: "123, so maybe not") | 1 (tap 11: "Not enough yet (132)") | 0 | **1** (UPGRADE 59, "can't afford") | **1** (UPGRADE 9, "probably not") | **2** (BUNKS 9, UPGRADE 59) | **0** | **1** (UPGRADE 12, "maybe not") | **1** (UPGRADE 60, "maybe nothing") |
| of those, unnoticed (no word, then or at the end) | | | | | | | | | | 3 | 2 | 2 | 1 (BUNKS, tap 9) | 1 (PUNCH, tap 3) | 1 (SLASH, tap 3) | **3** (SLASH 3, both chest taps) | **3** (both chest taps, UPGRADE 58) | **2** (SLASH 3, chest 57) | **2** (SLASH 3, chest 23) | **3** (SLASH 3, UPGRADE 29, FRUIT 59); he noticed the chest miss but not why | **3** (PUNCH 3, ULT 8, chest 23) |
| wrong predictions | 17/25 | 15/24 | 16/25 | 8/24 | 10/22 | 14/25 | 18/40 | 16/40 | 15/39 | 8/34 | 6/39 | 7/32 | 2/40 | 2/39 | 5/40 (2 of them mis-aimed taps) | **4/60** | **4/58** (one tap had no line) | **4/60** | **2/59** | **5/22** (he wrote a line for only 22 taps, numbering drifted) | **5/59** |
| taps to first skill fired by the player | 2 | 2 | 2 | 3 | 3 | 3 | 3 | 3 | 2 | 3 | 2 | 2 | 2 | 2 | 2 | **2** | **2** | **2** | **2** | **2** | **2** |
| taps to first purchase by the player | 4 | 4 | 4 | 7 | 10 | 7 | 6 | 6 | 5 | 6 | 5 | 5 | 5 | 5 | 5 | **4** | **4** | **4** | **4** | **4** | **4** |
| skills fired by player / by game | 4/12 | 3/12 | 4/11 | 6/8 | 6/9 | 6/8 | 13/19 | 14/19 | 12/16 | 30/0 | 25/0 | 18/0 | 24/0 | 25/0 | 22/0 | **42/0** | **40/0** | **38/0** | **41/0** | **37/0** | **36/0** |
| purchases by player / auto | 2/1 | 3/0 | 3/0 | 3/0 | 2/1 | 3/0 | 6/0 | 6/0 | 6/0 | 5/1 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | **8/0** | **8/0** | **8/0** | **8/0** | **8/0** | **8/0** |
| page errors | 0 | 0 | 0 | 2 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **0** | **0** | **0** | **0** | **0** | **0** |

Totals for round 7:
- **Dead taps: 0 of 180.** The goal plate, which was dead in R6, now answers (r7p3 tap 36: `goal:chart`).
- **Refused taps: 12 of 180.**
  - The players understood 2 of them.
  - 8 went unnoticed: the 3 opening taps on SLASH or PUNCH, ULT 8, UPGRADE 29, chest in flight 23, and r7p2's FRUIT 59, which the STRONGER plate swallowed as `read`.
- **Wrong predictions: 12 of 140 lines (9 %).** R6: 9 %.

## The players

### r7p1 (careful reader)
- **Goal:** "Sail from ship to ship and beat each one. Ship 6 is a boss, and after it comes a giant Sea King. Each win starts a new sea."
- **Coins:** "Room upgrades." Right.
- **Rooms:** He named four (Guns, Galley, Bunks, Brig) correctly. But: "I didn't tap the room names ... They only seem to light up when I buy something." He never tapped one.
- **Most confused:** tap 2 ("what a legendary fruit does") and tap 25 ("6 seconds to choose and I didn't know what 'replace' would lose").
- **Keep playing:** yes. "Something happens on every tap."
- **7, won:** "a skill called Kraken Grip (Epic), coins, and a captain in the Brig."
- **8, chose:** "I replaced PUNCH with Kraken Grip. The second time I picked KEEP MINE and skipped Lantern Shade."
- **9, stronger:** yes. "The screen said YOU ARE STRONGER", rooms II and III, cannon hits went from 40 to 80.
- **10, sea 2:** "bright blue in the daytime and there's an island ... SEA 2 ... a dark dragon instead of the big fish."
- **11, sail again:** "To see the next sea and the next monster ... I keep coins and rooms, so I start stronger."
- **12, plate:** yes, twice. It listed the rooms (GUNS II GALLEY II BUNKS, then GUNS III GALLEY III BUNKS II), "4 captains in the brig: +190 coins each voyage", "new skill Kraken Grip" (the second time "Your four skills stay"), and "Sea Kings beaten" 1 then 2. All exact.
- **13, voyage 3:** "I'm in Sea 3, ship 2 of 6, and the top says SEA 3 SHIP 2/6. The sea is dark and rainy."

### r7p2 (impatient tapper)
- **Goal:** "beat the enemy ships, then beat the big sea monster at the end of each sea."
- **Coins:** "Upgrades for the ship's rooms." Right.
- **Rooms:** He named Guns, Galley, Bunks and Brig. "I never tapped these. They just light up."
- **Most confused:** tap 24, the chest: "I tapped the wrong spot first and nothing happened." That was the in-flight refusal. Also "a 'replace it' choice that I only had 6 seconds for."
- **Keep playing:** yes. "I'd still want to know what the rooms really do."
- **7, won:** "A chest with a new skill, Kraken Grip. A box also said YOU ARE STRONGER and listed what I got."
- **8, chose:** "I picked Kraken Grip and put it on the Ult button." He does **not** mention the second swap. At tap 58 his rhythm tap on PUNCH landed on the open choice and replaced PUNCH with SHADE, with no line before it. In 13 he found "a new SHADE button".
- **9, stronger:** yes. The roman numerals, "and the box said YOU ARE STRONGER".
- **10, sea 2:** "bright blue and it said SEA 2. The enemies were stone giants."
- **11, sail again:** "To get more skills and rooms, and to see what the next sea looks like."
- **12, plate:** yes. It listed the rooms (Guns II, Galley II, Bunks), "4 captains in the brig, +190 coins each voyage", "the new skill, Kraken Grip", and "sea kings beaten: 1".
- **13, voyage 3:** "Sea 3, ship 1 of 6 ... The top left says SEA 3 SHIP 1/6, the water is dark and rainy, and there's a new SHADE button."
- **DODGE:** he followed the Horned Deep's "JUMP: tap here" at tap 54 and dodged, the only player dodge this round. He tapped the same spot again at tap 55, "to jump over the attack". The bite was already over, so he got "YOUR SHIP: tap a room".

### r7p3 (explorer)
- **Goal:** "beat 6 ships in a row. The 6th is a big boss, a sea monster. Then you go to a new sea."
- **Coins:** "ship upgrades." Right.
- **Rooms:** he named Guns, Galley, Bunks and Brig from "the little sign texts". "The room name signs: I tapped them, but I'm not sure they did anything." His taps 13 and 31 on BUNKS were `act` (a hand joins), and tap 36 on the goal plate was `chart`. On each 4 s still, the answer was already gone (`r7p3/shots/014.png`, `037.png`).
- **Most confused:** tap 13, BUNKS: "Nothing happened that I could see, and I didn't know if the rooms were buttons." Also tap 36, the top sign.
- **Keep playing:** "Yes, for a while ... I'd get bored if I only tapped the same buttons."
- **7, won:** "a treasure box with a new skill, Kraken Grip, and a plate said YOU ARE STRONGER."
- **8, chose:** "I replaced the Ult button. The second time I replaced the Fruit with Lantern Shade."
- **9, stronger:** yes. The rooms' levels, "40 to 80", and the plate's lines.
- **10, sea 2:** "bright blue instead of dark purple ... SEA 2 ... an island ... The Horned Deep, a dragon."
- **11, sail again:** "I get a new skill and the sea looks different, and I want to see the next monster."
- **12, plate:** yes. "the rooms I upgraded, 4 captains in the brig: +190 coins each voyage, the new skill, Sea Kings beaten (1, then 2)."
- **13, voyage 3:** "The top says SEA 3 SHIP 2/6 and BOSS IN 4. The water is dark, and there's rain."

## Gates
| gate | R5 | R6 | **R7** |
|---|---|---|---|
| never tap nothing (dead taps) | fail (1) | fail (1) | **pass (0)** |
| can say what coins buy | 3/3 | 3/3 | **3/3** |
| can say the goal | 3/3 | 3/3 | **3/3** |
| would keep playing | 3/3 | 3/3 | **3/3** (p3 "for a while") |
| can say what they won | | 3/3 | **3/3** (Kraken Grip) |
| say they are stronger | 0/3 sure | 3/3 (0/3 saw the plate) | **3/3, and 3/3 quote the plate** |
| would sail again | | 3/3 | **3/3** |
| **saw the plate, said what it listed** | | 0/3 | **3/3** (all four lines, exactly) |
| **knew they were in sea 3, and how** | | (0/3 in R6's voyage 3) | **3/3** ("SEA 3 SHIP n/6", dark, rain) |
| made the choice themselves | | 3/3 | **3/3 the first time; 2/3 the second** (r7p2 swapped by accident) |
| can say what 3+ rooms do | 2/3 | 2/3 | **3/3** (but 2/3 never tapped a room, and 1/3 tapped one and saw nothing) |
| understood DODGE | 0/3 | 0/3 | **1/3** (p2 dodged once; p1 and p3 never tapped it) |
| understood UPGRADE | 3/3 | 3/3 | **3/3** |

## Top faults
1. **A tap on a skill button swaps it the moment the choice plate opens.**
   - r7p2's second chest opened by itself while he was tapping skills (tap 56). The plate came up during his rhythm, and his next PUNCH tap (58) replaced KEG KICK with SHADE.
   - He wrote no line for it and does not mention it in 8. He found a "new SHADE button" afterwards.
   - The plate arrives without a pause or a warning, under a moving finger.
2. **Rooms still do not read as buttons.**
   - 2/3 never tapped one ("they only light up when I buy").
   - The one who did (r7p3, BUNKS twice, plus the goal plate) "is not sure they did anything". The pop line and the goal chart are gone before the 4 s still. The same thing hid the coin counter's answer in R6.
3. **The chest tapped in flight is refused, 3/3 again.**
   - p1 23, p2 24, p3 23 all got `chest:late` on their first try.
   - r7p2 called it his most confusing moment: "I tapped the wrong spot first and nothing happened."
4. **DODGE is still mostly missed: 1/3.**
   - p2 dodged the Horned Deep once by following "JUMP: tap here", then tapped again after the bite.
   - p1 and p3 never dodged and do not mention it.
5. **Smaller items:**
   - **The opening tap 3 is refused for 3/3:** SLASH or PUNCH is not charged yet, and nobody noticed.
   - **The STRONGER plate covers the skill row,** so r7p2's FRUIT tap 59 became `read` without his knowing.
   - **The roll pool runs dry:** after 8 voyages every chest is KRAKEN GRIP (Part A, voyages 9 to 11).
   - **The goal chart:**
     - Its labels overprint the room signs.
     - From voyage 4 it shows all DONE and no HERE.
     - In sea 1 the top plate has no sea number.
   - **Text left over from the last screen:**
     - A room line prints across the open choice plate.
     - "tap SAIL ON when you are ready" lingers over the next sea's card.
   - **The choice still does not say what you lose:** "I didn't know what replace would lose" (p1).

## Page errors
**0.**
- Part A: 7 runs, 0 errors (`summary.json` → `pageErrors: []`; the driver exits 3 on any error, and all exited 0).
- Part B: all three `pageerrors.jsonl` are empty. `summarize.js` printed "page errors: 0", and `run-player.sh` printed no PAGE ERRORS block.

## How to rerun
From the repo root:
```
U=http://127.0.0.1:8766/fxkit/pages/fight/lab/v4/index.html; H=docs/redesign/v3/fxkit/tools/blindplay
# Part A (output dir is set at the top of cover.js)
for p in main style weapon fruit ult keep extra; do node $H/cover.js A_$p $p & done; wait
# Part B
export TAPS=60 BLINDPLAY_TAP_MS=4000
export EXTRA_Q="7. After you beat the first sea monster: what did you win?
8. Did you choose anything, and what?
9. Are you stronger than at the start, and what on the screen told you?
10. What is different in the second sea?
11. Why would you sail again, or why not?
12. Did you see a plate telling you what you kept? What did it list?
13. In the third voyage: where are you, and how do you know?"
TEMPER="You are a careful reader: you read every word on the screen before you tap." bash $H/run-player.sh r7p1 $U &
TEMPER="You are an impatient tapper: you do not read much, you just want to tap fast and see things happen." bash $H/run-player.sh r7p2 $U &
TEMPER="You are an explorer: you tap things that look interesting, just to see what they do." bash $H/run-player.sh r7p3 $U &
wait; node $H/summarize.js r7p1 r7p2 r7p3
```
- Static server: `cd /tmp/claude-0/s/856526756403/scratchpad/game && python3 -m http.server 8766 --bind 127.0.0.1`.
- A_main takes about 40 min of wall time when the players run beside it (about 10 min alone). The other Part A runs take 1 to 5 min each.

## What the harness cannot see
- Motion inside the 4 s. This round it hides the room lines and the goal chart.
- Taps land on a 4 s grid.
- No sound.
- The players are the same model playing a deterministic game. All three got KRAKEN, then SHADE.
- Wrong predictions and "understood" are my judgement calls.
