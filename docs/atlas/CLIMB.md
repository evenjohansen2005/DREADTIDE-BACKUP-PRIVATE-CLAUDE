# THE CLIMB: the headline of the reveal (design, mine). Written 2026-12-16 16:06 UTC by Opus 5.5 after owner entry 172.
"the chest etc going from your weapon common - mythical or the level beyond is the most important part of the entire cinematic moment, the grade is not the HEADLINE moment, you must really think." (172)
Status: DESIGN to be tested in motion (variations below). Numbers come from tools/climb-sim.py (the chain-sim tables). References: research/references/snipe, eggs, rng (R1-R3 done), grades (R4) and climbs (R5, brief 129) running.

## 1. The idea in one breath
The chest lands on the deck holding a light. Every PULSE asks one honest question: "does it climb one more?". If yes, the light inside bursts into the next rarity colour, and the SAME chest is visibly more (lifted, glowing, rays, the world reacting). If no, the light settles and the lid opens: the weapon comes out at the rarity the chest reached. LUCK xN (the egg/Snipe counter) is what makes the next pulse likelier, and the chance of the next step is on screen before every pulse ("NEXT: LEGENDARY 1 in 6").

## 2. Why this is honest (the problem he raised in 170)
"it might not make sense for your weapon to get higher luck AFTER its drawn" (170). Answer: the weapon is NOT drawn until the chest stops climbing. A climb of pulses, each with the chance P(up from k) = P(final > k) / P(final >= k), gives EXACTLY the same final odds as one roll of the table (tools/climb-sim.py). So:
- the odds line before each pulse is the truth;
- an event that hits the chest BETWEEN pulses (THUNDERSTRUCK x3) truly raises the NEXT pulse's chance (REGULAR chest at EPIC: LEGENDARY 1 in 18 -> 1 in 6 when struck);
- nothing changes after the weapon is out. The grade is the weapon's own test, after.

## 3. What the numbers give (climb-sim, chain-sim tables as they stand; PROPOSALS)
| chest | LUCK | starts at | steps a climb has |
|---|---|---|---|
| REGULAR | x1 | COMMON | 0: 55%, 1: 30%, 2: 13%, 3: 1.9%, 4: 0.1% |
| GOLD | x4 | COMMON | 0: 20%, 1: 35%, 2: 30%, 3: 12%, 4: 2.7% |
| DIAMOND | x20 | UNCOMMON | 0: 15%, 1: 40%, 2: 33%, 3: 10% |
| RUBY | x100 | RARE | 0: 25%, 1: 45%, 2: 24%, 3: 6% |
| DEEP-SEA | x1,000 | EPIC | 0: 40%, 1: 45%, 2: 14% |
| KRAKEN'S | x10,000 | LEGENDARY | 0: 50%, 1: 45%, 2: 5% |
So most chests climb 1-2 steps; a better chest STARTS higher (it lands already glowing in a higher colour); 3+ steps is a story. Open question (tuning, not design): REGULAR climbing 0 steps 55% of the time means most regular chests never climb. Clash Royale's lesson (climbs_and_grades.md section 3): the most likely end should be ONE step up. Proposal to test: every chest starts one tier BELOW its floor ("it always climbs at least once" is then false; instead let the arrival pulse be the first, free, step). Decide after seeing it move.

## 3b. EVERY chest starts at COMMON; a better chest makes the low steps CERTAIN (added 2026-12-16 16:25 UTC, his 175: "we could really see it going up from a common to a calamity, see how much better the chest is than a regular one")
Instead of a better chest STARTING higher, every chest starts at COMMON and climbs; the chest's luck makes the steps below its floor CERTAIN (the hazard is 1.0), so they fly by, honestly, shown as "CERTAIN". Same odds as the table, and the difference between chests is FELT: a REGULAR chest struggles at its first step (UNCOMMON 1 in 2), a KRAKEN'S chest blasts COMMON -> UNCOMMON -> RARE -> EPIC -> LEGENDARY as CERTAIN, then slows for the real gambles (MYTHICAL 1 in 2, CALAMITY 1 in 10).
Exact step chances (tools/climb-sim.py, COM->UNC, UNC->RAR, RAR->EPI, EPI->LEG, LEG->MYT, MYT->CAL): REGULAR .45 .33 .13 .055 .095 .048 | GOLD .80 .56 .33 .20 .095 .007 | DIAMOND 1 .85 .53 .27 .16 .005 | RUBY 1 1 .75 .40 .20 .009 | DEEP-SEA 1 1 1 .60 .24 .034 | KRAKEN'S 1 1 1 1 .50 .10.
Certain steps still get their colour, word and a quick burst (each word readable, >= ~700 ms; the momentum accelerates), never skipped: "we could really see it going up".

## 4. The anatomy of ONE step (every step has the same five parts, so the eye learns them; each later step is longer and bigger)
1. CHARGE (anticipation, the cause): the light inside gathers (seams brighten, pixels of light drawn INTO the chest), the chest trembles, the odds line pulses. Uncertainty is highest here, which is where anticipation peaks (BRAIN: Fiorillo 2003, the ramp under uncertainty).
2. PULSE: a tap (or auto); 1-2 frames of impact, hit-stop 60-120 ms.
3. BURST: the new colour floods out of the seams and the lid crack; the aura grows; light rays; the deck lit in the new colour.
4. NAME: the rarity word in its colour (ART-DIRECTION 3), appearing AFTER the colour (the colour is the first honest cue; the word confirms it), held long enough to read and savour.
5. SETTLE: the chest breathes in its new colour; LUCK xN and the next odds line update.
NO STEP (the climb ends): CHARGE, then the light sinks back gently into the seams (no "almost" flash, no fake near-miss), and that release becomes the lid opening. Every climb ends this way, so it must feel like "here it comes", not "you lost".

## 5. The escalation ladder (cumulative: each rung keeps what the rung below had and adds one more layer)
Same template, colour + size + extra beats, as Sol's RNG does it (board research/references/rng/sols_1_cutscene_ladder.png): one star whose colour is the tier, bigger and hotter for rarer, extra beats only at the top.
| rung | colour | adds | charge | name held |
|---|---|---|---|---|
| COMMON (start) | #C8D0DC | the chest on deck, pale light at the seams | - | 800 |
| UNCOMMON | #5CE06A | seam light floods green, a pop of sparks | 600 | 900 |
| RARE | #4AA0FF | + the lid rattles a crack open, blue rays leak, 2-px shake | 750 | 1000 |
| EPIC | #B060FF | + the chest LIFTS off the deck and hovers, rays turn, the deck darkens around it | 950 | 1150 |
| LEGENDARY | #FFD23C | + hit-stop before the burst, a coin geyser, the crew turn to look, letterbox bars slide in (RNG Heroes), word bigger with a thick outline | 1200 | 1300 |
| MYTHICAL | #FF2E63 | + the sea answers (waves rise past the rail), lightning, the screen tints, the LUCK counter shakes, server shout | 1500 | 1500 |
| CALAMITY (beyond) | navy #0B1026 + teal #19D3C5 + foam #E8FFF9 | BREAKS the template: the climb stops, dark, the sea itself opens; its own short film (Genshin's "Capturing Radiance": a variant above the top tier) | - | - |
(ms are starting values to tune IN MOTION; the length ladder of REVEAL-BIBLE 2 is superseded: pace by feeling.)
Sizing (his 170 "does it get bigger"): the chest grows by LIFT + AURA + the world shrinking back (vignette, letterbox) at every rung; a real scale step (2 -> 3 px pixels) only ever happens UNDER a burst flash, never as a visible jump. To test.

## 6. LUCK xN, how it sits in the climb (from R1 Snipe + R2 eggs + R3 RNG boards)
- Top-centre "LUCK x1" with a clover-like sea mark (Snipe: green, ~7% of screen height at x1). It grows and changes colour as it climbs (Snipe: rainbow and 15-25% of the screen height at x360+; Roll For Units chips: x2 green, x4 blue, x8 purple, x16 pink, x32 red). Our version: the counter's colour follows OUR rarity ladder by size of the multiplier (never a rainbow: ART-DIRECTION 3).
- The CAUSE pops above the counter ("x3 THUNDERSTRUCK", "x4 GOLD CHEST"), flies into it, the counter swells and ticks up (Snipe dice: each die's "xN" pops above it as it lands).
- Under the chest: "NEXT: EPIC 1 in 7" (odds name the item everywhere, R3; "1 in N" is the trophy players put in their titles, R2). When luck rises, this line visibly improves.
- At the end: the result card has three parts (R2): rarity word in its colour, the weapon's name, one number (its POWER), then the grade (second), then EQUIP NOW / COLLECT.

## 7. Variations to build and judge IN MOTION (brief to follow, after R5 + the 121/122 results)
- V1 LUCK FIRST (Snipe order): the luck climbs first (chest type, events hit the chest as it lands), THEN the rarity climb pulses. Simplest to read.
- V2 STORM DURING THE CLIMB: events strike between pulses, each strike raising the next pulse's odds on screen (THUNDERSTRUCK starting slow then faster, his 157).
- V3 TAP TO CLIMB (Starr Drop): the player taps each pulse (auto after ~1.5 s); the tap IS the cause, felt in the hand.
- V4 the best CAUSE from brief 121 (bands burst / lock tumblers / sea gives / crew pries / thunder) as the pulse animation.
Judge: consecutive frames + tools/motionlint.py + his asks A0-A9 in briefs/PACK-CHEST.md; pick, then build the full film (W7) with the grade (second) and the end screen.

## 8. The brain, tied to THIS climb (BRAIN-MAP-CHEST.md has the full table)
- Each step is a small reward prediction error: the odds line sets the expectation, beating it is the surprise; a longer climb is a chain of surprises, each bigger.
- Anticipation peaks under uncertainty: the CHARGE is where it lives, so it gets time, and the better the stakes the longer the charge.
- Attentional blink (200-500 ms): never put the name inside the burst flash; colour first, word after.
- Habituation: each rung must add something new, or the third step feels like the first (that is why the ladder is cumulative).
- Peak-end: the peak is the top rung reached; the end is the pose with the weapon and its power (W6).

## 9. The whole film around the climb (order of importance, his 172), and what already exists
1. ARRIVAL: the chest lands on the deck; its TYPE sets the starting LUCK and the starting colour (a better chest lands already glowing higher).
2. LUCK: causes pop and fly into LUCK xN (brief 127); events hit the chest (brief 124), before or during the climb (V1/V2).
3. THE CLIMB (the headline, this file).
4. THE WEAPON comes out at the rarity reached (the lid opening IS the end of the climb).
5. THE GRADE: the weapon's own test, F -> S, never rushed, shown as POWER (what the letter does to its damage), second to the climb (brief 128 after R4).
6. THE END (W6): the hero pose holding the weapon (he liked it, 169) WITH the strength shown and kept on screen until he chooses EQUIP NOW or COLLECT (169: "they dont get to see how strong their weapon is all that long"). Existing base: chest/finale2 (hero-leg: name plate, "1 in 533", "+141% DMG" counting up, the A seal, EQUIP NOW / COLLECT) but it fades on a timer; W6 = no timer, the card stays until the choice, the power line is the biggest number on it, and it compares with the weapon he holds now.
