> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# FIGHT PAGE, round three "WANTED DECK": NOTES (2026-12-14)

## ROUND 3b (2026-12-14, after a fresh-eyes stranger read t01 and t05): nine fixes, no rule or number changed

Sim rerun: output identical to `sim.txt`, 12 of 12. Check rerun: **ALL PASS of 23 checks, 270 s, errors []** (37 kills, 5 calls, 2 forks, 1 boss in the untouched 3 minutes; longest nothing-new 13.2 s; most floats 6; no text overlaps in 697 samples; smallest text 22). All stills, `sheet.png` and `strip.png` retaken. `fight.js` is now edited directly (the coordinator's two strings "AUTO PICKS THIS" and "THE HOLD STAYS AT RISK" are kept).

Weakest after 3b, first:
- **Enemies still touch each other when one lunges** (slots are now 44 art px apart instead of 38, there is no room for more before the bounty post). The swinger is drawn first, so a slash no longer covers a neighbour's face, but it can still cross the swinger's own body.
- **The WANTED stars shrank from 30 to 20 px** so the permanent tag fits beside them without touching the stage plate.
- **The boss is drawn at two thirds** (2 screen px per art px, the crew are 3) so his feet stand on the deck; his pixels are finer than the crew's. In the wind-up his horn reaches the anchor of the stage plate.
- Still unplayed by hand, on a phone and with sound.

What changed:
1. Captain's Call is a raised, gold-rimmed button from the start: "CAPTAIN'S CALL / FILLS BY ITSELF / TAP WHEN GOLD", the fill rises behind the text; full = gold, pulsing, "TAP!" ("CALL NOW: +30%", in a boss fight "OR SAVE THE CALL"); white "BREAK IT!" unchanged. It is 12 px taller (top 540).
2. Beside the stars, always: "NO STARS: NORMAL GOLD" or "GOLD +X% · ENEMIES +Y%" (from `starGold`, `starDmg`), 22 px.
3. Stage plate: "WAVE 2 OF 5" before the five squares, and under them "THEN: PORT OR STAY OUT".
4. The boss plate shows only from 50%; at 100% it says "BOSS AT NEXT PORT". (The fork's port card still says "BOSS 100% READY".)
5. Broadside wind-up: `white` 0.2 (was 0.4 / 0.6) so his colours survive, plus a thick pulsing white outline drawn by the page; boss at two thirds with feet and shadow on the deck. t09 passes unchanged (white only on him and the button).
6. Enemy slots spread (26, 70, 114), whoever swings is drawn first.
7. The fork's bar carries "AUTO CHOOSES IN 3 s", counting; "CHOSEN" after a pick. Floating words are removed while a fork is open. In a WOULD SINK YOU card the "ENEMIES HIT" line is dropped so the card's lines fit.
8. BOUNTY label hidden during the weapon reveal; the sparkle squares on the golden card removed.
9. `check.js` forces a broadside nobody breaks (still `shots/x_unbroken.png`): two mates down, up again, no errors.

Read below with these in mind: points 5, 6 and 8 of "WHAT IS WEAKEST" are answered by 3b; the check now has 23 lines.

Built once, to `lab/judge3/SPEC.md`. Round two's page and notes are kept in `lab/round2/`; round two's pictures are in `shots/_old/`.

Open: http://127.0.0.1:8765/fxkit/pages/fight/index.html (`?seed=N` picks the run).
Files: `index.html`, `rules.js` (every number, shared by page and sim), `fight.js` (pictures only; it reads the events the rules emit and never changes them), `sim.js` + `sim.txt`, `check.js`, `shots/`.

## WHAT IS WEAKEST (read this first)

1. **Nobody has played it by hand, on a phone, or with sound.** Every number below is from a script. The sound calls are round two's files at round two's volumes or lower, but no one has listened.
2. **Island 1's first minute has only two kinds of wave** (SHIELDS, BRAWLERS, in turn). It moves, but it is the same picture twice. More enemy kinds on island 1 is a content job, not done.
3. **The figures crowd at the fight camera.** Four heroes and three enemies at this size overlap each other; the bars under their feet and the YOU / YOUR CREW tags carry the reading, not the silhouettes.
4. **A kid's worst stretch with nothing new is 25 to 27 s** in the sim (worst seed of 8); Auto's is 19 s, the untouched page measured 13.2 s over 3 minutes.
5. **The broadside is usually broken**, because Auto holds the call for it. The unbroken broadside (mates knocked down, get up) was forced once by hand and ran without error, but it is not in `check.js` and has no still.
6. **The boss's lower body is behind the HUD** (he is drawn large on purpose). In the wind-up his hat also runs behind the enemy bar.
7. **The economy is a placeholder.** The numbers pass the 12 checks; they are not tuned against the real game's data.
8. **Confetti on the GOLDEN WANTED card can cover a letter for a frame** (seen in `shots/x_golden.png`).

## WHAT WAS BUILT

- The deck: your captain (tag YOU), three mates (tag YOUR CREW), enemies on the right with a WANTED poster showing the bounty; four skill chips cast left to right, a LINK (gold bar and ring between the two chips, the word LINK!) when a skill meets the mark the earlier one left.
- The voyage: Beli goes IN THE HOLD and is "YOURS AT PORT". After a wave set a fork opens for 3.5 s: PORT (hold banked, life mended, upgrades bought, one star off) or STAY OUT (+1 WANTED star: +25% gold, enemies hit +30%, the card prints the estimated life cost, "WOULD SINK YOU!" when it exceeds your life). Wren's pick has a gold frame and happens by itself. Sinking at sea = WASHED OVERBOARD: half the hold and two stars go, the bank is untouched.
- Top moments: the numbered weapon reveal (rays, the weapon alone, turning; serial on the banner and then on the plate), the GOLDEN WANTED card (third fork card, bell, rays, x20), the CAPTAIN'S CALL (face band, big bang), the boss BROADSIDE (3 s wind-up, the only white on screen is his outline and the BREAK IT! button) and BROKEN! (stun, hits +50%).
- The boss: enters when the trial says Auto wins; a loss is soft (YOU RETREAT card, nothing lost, one gold button with the one fix, 8 s timer presses nothing and sails on).
- Auto is always on. The page plays itself forever. Taps only ever do three things: pick a fork card, fire the call early (+30%), cycle a crew card (applied at the next port).
- Words: at most six floating at once (five when a banner is up), none overlap each other or fixed text (a word that would drift into fixed text is removed), smallest text 24 px, 22 on crew cards.
- `window.FIGHT`: `state()`, `rects()`, `K`, `S`, `V`, `errors`, and `FIGHT.test`: `speed, pause, run, until, setup, tap, pick, press, fork, golden, boss, nuke, weapon, lose, link, call, hurt, stars, hold, frame`.

## SIM (`node sim.js 30 > sim.txt`): 30 minutes, mean of 8 seeds, ALL 12 CHECKS PASS

|                                   | AUTO  | ATTENTIVE | KID   |
|-----------------------------------|-------|-----------|-------|
| Beli / min                        | 6,809 | 8,313     | 4,512 |
| Share of attentive                | 82%   | 100%      | 54%   |
| Taps / min                        | 0.0   | 2.4       | 1.4   |
| Kills / min                       | 12.4  | 13.3      | 16.4  |
| Stars held (time average)         | 1.22  | 3.09      | 1.05  |
| Washed overboard in 30 min        | 0.0   | 2.0       | 4.8   |
| Bosses won / lost                 | 2.0 / 0 | 2.0 / 0 | 1.9 / 0 |
| First boss beaten, min            | 1.7   | 1.7       | 3.3   |
| Golden-card Beli / min (separate) | 1,706 | 1,653     | 1,814 |
| Longest nothing-new, s (worst seed) | 19.2 | 21.3     | 27.0  |

Check 12 (the caller's addition, reached on the first try): an attentive player with quill + tide + hale earns 9,295 Beli/min against the default crew's 8,313, holding 3.20 stars. How: at 2+ stars Tide's shell stays up and every blow on it bounces `shellBounce x stars x attack` back.

## CHECK (`node docs/redesign/v3/fxkit/pages/fight/check.js` from `/home/user/Ny mappe`, about 4.5 minutes): ALL 22 PASS, errors []

- Untouched 3 minutes at real speed: errors [], rules clock 179.9 of 180 s, 37 kills, 5 calls, 2 forks, 10 LINKs, 1 boss won; longest nothing-new 13.2 s; most floating words 5; text overlaps none in 699 samples; smallest text 22 (crew card).
- Random tapper 60 s (317 taps in the page area): still on the page, 15 kills, not stuck, no errors.
- The twelve picture tests t01 to t12 pass with measured values (written to `shots/check.txt`); t10 (BROKEN on boss 1 with no input) seen in the untouched run.
- Soak outside check.js: 30 simulated minutes in the page, kid inputs (seeds 13, 16, 12) and Auto: errors [], most floats 6, no overlaps after the last fixes.
- Pictures: `shots/t01..t12.png`, `t12b`, `x_golden`, `x_call`, `x_broken`, `shots/strip.png` (untouched minute, a frame every 5 s), `shots/sheet.png` (deck, fork, port beat, boss wind-up, defeat card, weapon reveal, each 1280x720, labelled).

## DEVIATIONS FROM THE SPEC, AND WHY

- **No Auto switch.** Auto is always on; the attentive player acts inside the 3.5 s fork window and by tapping the call. One less control for a kid to turn off by accident.
- **"SAFE AT PORT" is the port panel's title; the hold plate says "YOURS AT PORT".** The spec put it under the shell counter, which belongs to the shell (not mine to edit).
- **The shell's Beli counter is not charged for the levels Auto buys at port** (the rules do charge; the shell number is a display stub).
- **GOLDEN WANTED pays x20 of this voyage's take, not of the whole hold, and then ports.** x20 of the hold made one card worth more than the rest of the half hour; its Beli is listed on its own row.
- **The hourly WANTED CAPTAIN is not built**; only the third-card slot it would use.
- **The defeat card has a fourth fix, "save the call for his broadside" (REMATCH)**, and in this prototype a "levels" card gives the levels free (`cardGrantsLevels`), because there is no way to earn them in 8 s. The sim never presses levels cards.
- **The fork closes 1 s after a pick** instead of running its timer out.
- **The boss trial uses two seeds** (one was too lucky), and the port mends before the boss.
- **Scroll and stowaway odds are 0** (knobs exist; no picture was built for them).
- **Mates' move names are not floated**, only their effect words, to stay under six words.
- **Crew change is a tap on a crew card that cycles the next mate, applied at the next port.** No drag, no menu.
- **Added a YOUR CREW tag** (not in the spec) because a stranger could not tell mates from enemies in the 5 s still.
- **The fight stands on round two's quay art** (harbour and reef painters copied from round two).
- **Skills are four real ones from `Data/Skills.lua`** (CROSS CUT, LION DRAW, DETONATE, CROSS FANG) with weaker multipliers than loop A; enemy damage 14.5. Needed for the Auto 70 to 85% band.
- **An unbroken broadside knocks down only the two nearest mates.**
- **The quick 1.1 s boss entrance is used only after a loss**, the full 3.4 s one otherwise.
- **The LINK ring between chips that are not neighbours is a bar with a ring.**
- **The weapon serial is fake** ("NUMBER 312 OF 48,210"); the real one needs a server counter.
- **The random tapper taps only the page area**; the dock at the bottom is the shell's navigation and would leave the page by design.
- **Every figure's attack carries a trail colour** (enemies dull red), so white is kept for the broadside; the staggered boss is lifted 5 px so his bell stays above the floor.

## HOW TO REPEAT

```
cd "/home/user/Ny mappe/docs/redesign/v3" && (nohup python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &)
cd "/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight" && node sim.js 30 > sim.txt      # K=name=value overrides a knob
cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/check.js                 # writes shots/ and shots/check.txt
```
A single moment in the browser console: `FIGHT.test.fork({hold:8000,stars:3})`, `FIGHT.test.golden()`, `FIGHT.test.boss()`, `FIGHT.test.weapon()`, `FIGHT.test.lose()`, `FIGHT.test.speed(4)`.
`fight.js` is one file; it was assembled from four parts in a scratch folder that is gone with the container, so edit `fight.js` directly.
