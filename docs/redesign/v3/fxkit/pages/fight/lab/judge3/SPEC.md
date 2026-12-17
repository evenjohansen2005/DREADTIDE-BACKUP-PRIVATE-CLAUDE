> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# FIGHT SPEC, round three: WANTED DECK (judge 3, 2026-12-14)

Spine: loop A. Grafts: C's voyage layer (one fork per voyage), B's chips and callouts. Why: `VERDICT.md`. Numbers: `node sim.js` here (rules = `../loopA/core.js` plus the voyage layer; 11 checks pass). The builder ports `sim.js` to the build's rules file and keeps it passing. Every number is a knob.

## 1. The loop in five sentences
1. Your hero and three mates you chose fight waves on deck by themselves; the hero's four skills fire left to right as named moves in the colour of their source.
2. Kills pay into the HOLD; it becomes yours only at PORT.
3. After every fifth wave, one fork with two cards: PORT (bank, mend, minus one star) or STAY OUT (plus one WANTED star: enemies hit 30% harder, gold +25%, no mending); life 0 at sea costs half the hold and two stars.
4. One button, the CAPTAIN'S CALL, fills from crew moves and fires itself 3 s late; a tap fires it at your moment for +30%, and it is what breaks a boss's broadside.
5. When the server's trial says Auto would win, the port card becomes the boss; losing costs nothing and names one tested fix.

## 2. The minute on Auto (sim, seed 11)
| s | what |
|---|---|
| 0.9 | wave 1 boards (three SHIELDS); blows 1 s apart; Oro's cannon CRACKS, Quill FINISHES |
| 12.4, 21.2 | waves 2 and 3, never the same kind twice running |
| 30.5 | the call was full at 27.5 and fires itself: fruit move + all three mates at once |
| 31.2, 40.4 | waves 4 and 5 |
| 50.7 | THE FORK, 3.5 s. Left PORT, right STAY OUT; a gold frame shows Wren's pick |
| 54 | port beat, 5 s: coins leave the hold for the counter, upgrades bought, life mended |
| 60 | next voyage (or the boss: first boss at 1.6 minutes on Auto) |

Per minute: 12.5 kills, 2.0 calls, 0.9 forks, 87 beats that are not blows. Longest stretch with nothing new: 18.0 s (worst of 8 seeds).

## 3. Decisions
1. **PORT or STAY OUT** (every 50 s). The red card prints the server's estimate: "ABOUT -24% LIFE", or "WOULD SINK YOU!". Under 30% life it is not offered ("THE CREW REFUSES").
2. **Which three of eight mates** (changed at port only). Jobs as in loop A. No slots, no "answer" line.
3. **When to fire the call.**
4. Outside this page: which four skills. The bar order is set by the server.

Careless against thinking: Auto 7,194 Beli a minute = 83% of attentive (8,708); kid who taps red 7 times in 10 with a random crew: 66%, washed overboard 3.9 times in 30 minutes. Stars held: 1.25 / 3.46 / 1.61. Wren never flies more than 2 stars; her cap rises with her bond (later).

## 4. The single input rule
**Gold and pulsing means "you may tap"; nothing ever has to be tapped.** Two things pulse: the call button when full, and the fork cards. No parry, no guard, no skill taps, no timing grade. Attentive: 2.6 taps a minute (cap 8). Navigation sits outside the scene.

## 5. Build on screen
- Four skill chips bottom left: source strip (STYLE teal, FRUIT orange, WEAPON violet), name, cooldown shade. On a cast the chip jumps and the name pops over the hero in that colour.
- LINK: when a skill lands on the status it likes (the data's ConditionBonus), "LINK!" and a gold ring between the two chips. Real bonus values; no invented x2, no carry.
- Weapon plate under the hero's bar: "GILDED CUTLASS #312". The weapon is drawn on the figure.
- The fruit's big move is the hero's part of the call (round two's camera push).
- One public number: WANTED stars.

## 6. Crew
Three on deck behind the hero, eight to own, earned from story bosses (no gacha). Each has one move on his own timer, a foot bar and a card in his colour that counts what he did ("cracked 12"). Moves: loop A's table; Wren's gold cut from x2 to +25% (she was in every best crew), and she steers Auto. A mate may hold a ready move for its moment (Tide waits for a wind-up). Knock-downs only from the boss broadside.

## 7. Drops and the numbered weapon
Per kill: Beli to the hold; golden poster 1 in 200 (x25); **numbered weapon 1 in 300** (about 2 in 30 minutes). Rare and above only; base x finish; the server stamps the serial at the roll from one counter per weapon; #1 to #100 marked EARLY. Reveal: the fight dims, the weapon turns once at 3x, banner "STORM-CHARGED CUTLASS #312", then it rides in the hold (a serial is never lost overboard). Gold carrier 1 wave in 14 (x5, runs after 7 s). Odds are printed in the game.

## 8. Clocks
Kill 5 s; wave 9 s; call 30 s; voyage 50 s; boss when READY ("BOSS 84% READY" on the stage plate); third card GOLDEN WANTED 1 fork in 40 (about every 45 minutes, x20 hold, bell rings); hourly WANTED CAPTAIN as a third card that waits 24 h. Ten more minutes: a star streak, a full hold, the gauge. Tomorrow: the offline chest, the waiting captain.

## 9. Bosses
- **Structure (loop A):** blows, a SWEEP every 9 s, the BROADSIDE at 12 s then every 20 s: 3 s wind-up with round two's white tell (dim, white outline, the call button turns white "BREAK IT!"). 6% of his life inside the wind-up breaks it: stunned 4 s, +50% damage. Unbroken: 42% of your life, mates down 6 s. +15% damage every 10 s; he escapes at 80 s.
- **First time:** round two's poster entrance (3.4 s). 35 to 44 s.
- **Hundredth time:** a beaten boss does not return in the loop (in A's proof I farmed him back to back for more than the waves pay). Repeats live in the hourly rush (reserved): entrance 1.1 s, life x0.4, target under 12 s. NOT measured: boss 1 at +24 levels still takes 18.7 s.
- **Never gated on presence:** Auto fires the call 1.5 s into the wind-up. Auto: 2.0 won, 0.0 lost in 30 minutes.
- **Soft loss:** nothing taken, hold kept, back two waves. The server replays the same fight with one change at a time and prints the first that wins, on ONE gold button: a mate swap, else levels. Measured: boss 2 with Quill, Oro, Wren at +4 levels loses with 60% left; card "YOU NEED +6 ATTACK AND +6 LIFE LEVELS"; at +6 the replay wins in 45 s. Slot swaps are removed from the tries.

## 10. An hour away
Wren sails safe: ports only, no stars, 50% of your Auto rate on your furthest island, 8 h cap; one chest per hour away with the kill odds of ten minutes.

## 11. Co-op later; reserved now
- Assist: a friend's captain as a fourth figure on deck with his weapon plate and one move; he earns a share offline.
- World boss: a third card for everyone during a window; one shared life pool; personal tiers; half if he escapes.
- Reserved now: room for a fourth figure left of the crew; the third card slot; a fight is a record (seed, build, crew, choices, call ticks); a build is serialisable; items are records (id, serial, owner). Nothing live is built.

## 12. Server contract
Deterministic 0.1 s ticks, seeded. Voyage state: seed, counter, wave, life, hold, stars, call meter. The client may send only:
1. `crew [a,b,c]` at port.
2. `fork port|stay` inside the fork window; silence = Wren's rule (also offline).
3. `call tick T`: accepted if the meter was full at T; else ignored. Worth +30%.
4. `boss` when the trial says ready, and `card` on a defeat.
No positions, no timing grades. A cheat's best case is a good player's play. A voyage cannot be requested before the last one's duration has passed.

## 13. Animation request list
| figure | pose | status |
|---|---|---|
| all | idle, attack, cast, hit, victory, defeated | EXISTS |
| enemy | walk-in, 2 frames | NEW |
| enemy, boss | held wind-up, 1 frame, tintable white | NEW |
| boss | stagger (BROKEN), 1 frame held | NEW |
| mate | get-up, 2 frames | NEW |
| mate | attack and cast with trail in the mate's colour, never white | recolour rule |

Hero: nothing new. NOT requested: run, guard, rope swing, a pose per skill. States: idle -> act 0.6 s -> idle; hit 0.5 s unless acting; down holds 6 s. White appears only in the broadside wind-up.

## 14. Screens and HUD
One page, five states: deck, fork, port beat, boss, defeat card. Kept from round two: bars with faces in the top corners (HUD A); the stage plate (now five wave pips and an anchor; "BOSS 84% READY"); the bounty poster the body tears through (coins fly to the HOLD plate, top right, under "SAFE AT PORT"); the white tell (boss only); the poster entrance; the super's camera push (the call); the one-button defeat card; smallest text 24 px. New: stars under your bar; crew cards and chips along the bottom; the call button bottom right; two fork cards (C's layout) with Wren's gold frame. At most six floating words at once.

## 15. Numbers the build must hit (`sim.js`, 30 minutes, 8 seeds)
| | Auto | Attentive | Kid |
|---|---|---|---|
| Beli a minute | 7,194 | 8,708 | 5,775 |
| share of attentive | 83% (70 to 85) | 100% | 66% (at least 50) |
| kills a minute | 12.5 (9 to 22) | 14.9 | 14.3 |
| taps a minute | 0 | 2.6 (at most 8) | 1.5 |
| stars held | 1.25 | 3.46 | 1.61 |
| washed overboard | 0.0 (at most 1) | 1.9 (0.5 to 4) | 3.9 (at most 6) |
| bosses won / lost | 2.0 / 0.0 | 2.1 / 0.6 | 2.0 / 3.1 |
| first boss, minutes | 1.6 (at most 6) | 1.6 | 6.2 |
| longest nothing-new, s | 18.0 (under 20) | 23.1 | 27.8 |

Knobs: star = +30% enemy damage, +25% gold; fork 3.5 s; port 5 s; Wren stays out when life after the estimate is 40% or more and stars are under 2.

## 16. Kill list (not built)
Parry, guard, PERFECT, any graded timing. Skill saving, charging, the bar editor, chain carry. Slots. The "X IS THE ANSWER" line. A fork per leg; wrecks, rafts, storms. A hull as a second life bar; ship sprites. Boarding decks. Boss re-farm in the loop. Hero run pose. Crew gacha, paid revive, paid speed. Elements, duo moves. Ghost crews, world boss, live rally, trading. Gear on screen. A second meter (the fruit move is inside the call).

## 17. Twelve picture tests
1. Still at 5 s: a stranger names who he is, who the enemies are and that the crew is his.
2. Any deck still: four chips, three crew cards, hold, stars, at most six floating words.
3. A cast: its name over the hero matches its chip's colour.
4. A LINK: gold ring between two chips and the word in the same frame.
5. The fork: two cards, a reward and a cost in numerals on each, one gold frame.
6. "WOULD SINK YOU!" appears on the red card when the estimate exceeds life.
7. The port beat: the hold reads 0 and the counter has risen by the same sum.
8. Washed overboard: the hold halves, two stars go dark, the bank is unchanged.
9. Broadside wind-up: the only white on screen is the boss's outline and the button.
10. Auto, untouched: BROKEN appears on boss 1.
11. Defeat card: one gold button; pressing it and refighting wins.
12. A weapon drop: the serial is on the banner and afterwards on the plate.
Plus a film strip of an untouched minute: no two frames 20 s apart show the same state.

## 18. Top ten risks
1. No playable proof of the merge; only its rules ran.
2. The fork may still be subtraction; the estimate carries no variance yet.
3. All players reach the same island in 30 minutes: thinking buys Beli and stars, not islands.
4. Bringing the island's "answers" earns less (last lines of `sim.txt`): crew choice is taste until guard and healer are tuned for high stars.
5. Attentive and kid exceed 20 s with nothing new (23 and 28 s).
6. Repeat bosses are too long (18.7 s).
7. Two tappable things may read as two rules to a nine-year-old.
8. Three mates, four chips and cards: text density on a phone is untested.
9. LINK with real bonuses (about 7%) may be too small to feel.
10. Serials need a global counter that is never reset or duplicated.
