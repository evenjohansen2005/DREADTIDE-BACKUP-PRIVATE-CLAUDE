> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# P9 LOSING: going down and coming back (parts lane, brief 063, 2026-12-15)

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p9-losing/index.html (starts on ALL: every item in turn, 14-42 s each, long enough to see the fall AND the comeback; `?item=<id>` opens one; `&clean=1` hides lab controls; tap the fight = next item).
Each item is a LIVE fight on the swarm deck: the real captain (PEOPLE avatar), dojo + m1 enemies, Brasswick as boss, crew Brakka / Oro / Hale. Every enemy has an HP bar, the captain a bar over his head and on the plate (top left), damage numbers on both sides.
Files: `kit.js` (live fight, COPIED from p4-defence's kit and extended; nothing outside this folder edited), `items.js` (19 items), `page.js` (switcher), `shoot.js` (sheet, phone sheet, check, sim). `sheet.png` (19 items at their key frame), `sheet_phone.png` (19 at 844x390), `check.txt` (last run).
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p9-losing/shoot.js --sheet --phone --check --sim`.
API: `window.P9LOSING = { ready, items(), play(id), all(), seek(id, ms), best(id), state(), log(), errors() }`; `state()` gives wave, coins, downs, best, hero hp, down, foes.

## The numbers used (brainstorm 31 numbers, pushed so the LOSS shows inside 4-15 s)
Hero 1,000 HP but most items START him at 260-420 HP and use enemy damage x2.2-2.6 (elite blow 130-170). That is NOT a balance proposal: it is how to make the fall happen in a 14 s look. The comeback states are real: push back = -1 wave, full HP, coins untouched; second-wind type saves = 1 HP then 30-50%. p11 owns the real tuning.
Measured (30 s stepped sim, check.txt): first fall 3.3-6.6 s in 10 items, 9.7-23 s in the others; from the fall to fighting again: SNAP BACK 1.0 s, CREW FIGHTS ON 2.0 s, SO CLOSE 1.9 s, DRAG 2.5 s, KEPT 2.9 s, HINT 2.5 s, BOSS SCARS 3.5 s, ENDLESS 4.1 s (the tally).

## Items (idea / cost to put on a fight page)
| # | id | item | the rule | cost |
|---|---|---|---|---|
| 1 | laststand | LAST STAND | at 0 HP: 3 s slow motion, the screen darkens, ONE free card fires; if it clears the wave he stands at 30% | medium: a time-scale knob in the fight loop, bars + dark overlay, a card sprite, a kneel frame |
| 2 | breath | SECOND BREATH | once a fight: a lethal blow leaves him at 1; he kneels, the bar REFILLS to 50% in 1.2 s, a shockwave pushes the foes back; a gold pip on the plate shows the spare life | low |
| 3 | drag | CREW DRAGS HIM BACK | at 0: foes cheer, Brakka runs in, hauls him off; plate rolls back one wave (ALL KEPT); both walk back in, full HP | medium |
| 4 | kept | EVERYTHING KEPT | at 0: a board drops: coins, loot, XP, each STAMPED KEPT one by one; then -1 wave | low |
| 5 | hint | THE HINT | at 0: his killer framed + ONE gold button UPGRADE SWORD 8.0s > 6.1s; a hand taps it (lab), +30% shows on the plate, same wave again | medium (needs the upgrades page link) |
| 6 | close | SO CLOSE | if the killer had under 15% HP: its bar blown up across the screen, "63 LEFT"; retry the SAME wave at full HP, no push back | low |
| 7 | revenge | REVENGE (wild) | the killer gets a WANTED poster; -1 wave; when it comes back it is marked, he hits it +25%, it pays x3 (REVENGE!) | medium |
| 8 | endless | ENDLESS: RUN END | endless until he falls; WAVE 8 counts up, NEW BEST, pay counts, IDLE 32 > 36/min; RUN 2 starts at wave 1 by itself | medium |
| 9 | grog | GROG FLASKS | three bottles on the plate; under 20% one flies in, +40%; the run ends only when the shelf is empty; refill on push back | low |
| 10 | rope | NOT TODAY (wild) | a lethal blow: Hale's rope yanks him out of the swing, the blade bites the deck; 20 s cooldown on the plate | medium |
| 11 | mist | RED MIST (wild) | under 30% HP: attack speed x2, crit 45%, kills heal 4%; red screen edge + red outline; low HP is the fun part | low |
| 12 | crewfights | CREW FIGHTS ON (wild) | at 0 he lies down, three mates fight; each crew kill = gold thread into his bar (1/3); 3 = BACK UP | medium |
| 13 | bargain | DAVY'S BARGAIN (wild) | at 0: a sea locker, two plates: GOLD -1 WAVE (safe, what AUTO takes) / VIOLET RISE NOW (foes +50% HP, loot x2); lab shows the gamble | medium |
| 14 | sea | THE SEA SAVES (wild) | once a fight, the lethal blow calls a wave that sweeps the deck and throws ordinary foes overboard (they pay); he holds on | medium |
| 15 | wall | THE WALL | the IRON CHIEF beats him; the easy wave repeats, a POWER bar fills per kill to the wall's red notch; READY; he breaks the wall (sim: broken at 40 s) | medium |
| 16 | silly | KNOCKED SILLY (wild) | comic KO: stars round his head, OOF!, the ship parrot pecks him awake, -1 wave | low |
| 17 | ember | EMBER REVIVE (wild) | fruit build: his body becomes a flame pillar, he steps out at 40% and the blast hits every foe 300 + burn; once a fight | medium |
| 18 | snap | SNAP BACK | no ceremony: tape-rewind bands, foes walk off, AGAIN, fighting 1.0 s after the fall; the yardstick for what a loss costs in seconds | low |
| 19 | scars | BOSS SCARS | falls on the boss: the boss keeps its wounds (hatched SCAR part of its bar, SCARS KEPT 77%); next try starts it there and he wins (sim: boss dead at 21.7 s) | low |

## My top 3 (reasons; the judges decide)
1. BOSS SCARS (19): the cheapest item here and it fixes the cruellest case (a boss wall): progress is never wiped, the retry is visibly shorter, the player can count down to the win. Pairs with p8.
2. CREW FIGHTS ON (12): the loss becomes the crew's scene and teaches that the crew matter, with no menu; the revive bar (1/3, 2/3) is a clear goal the player watches. Pairs with p12.
3. THE WALL (15): the whole idle loop in one bar (fall > farm > power crosses the wall's notch > break it); it answers "why did I lose and what now" without words. Long (40 s) in its current tuning.
Honourable: SO CLOSE (6) as a RULE on top of any other item (near miss = retry the same wave), and the shared PUSH BACK plate ("WAVE 8 > 7, -1 WAVE ALL KEPT") which every push-back item uses.

## My worst 3
1. DAVY'S BARGAIN (13): two plates with text over the fight is a menu, not a moment; four words of rules a 9-year-old must read; on a phone the plates are small. Keep the locker, lose the choice.
2. GROG FLASKS (9): works, but a consumable is economy (who refills it, can it be bought) and three tiny bottles on the plate are hard to see at 844 x 390; the fall comes late (23 s).
3. REVENGE (7): the poster over the foe's bar is cluttered (poster + bar + damage numbers in one spot) and the "same foe" only reads if you watched the first fall; at phone size the bust inside the poster is unreadable.
Also weak: KNOCKED SILLY's parrot is a block of colour, not a drawn bird; THE SEA SAVES' wave is flat shapes; the HINT's small lines (8.0s > 6.1s) are too small on a phone.

## How to plug an item into a fight page
1. Route every blow on the captain through one function: `F.hitHero(amt, src, kind)` (kit.js). If the blow would empty the bar it calls `item.onLethal(F, ev, amt)`: return true to save him (set `ev.cancel = true` for no damage, or leave him at 1); otherwise `F.down(src)`.
2. `F.down(src)` sets `hero.down` (defeated pose, foes stop swinging, captain stops attacking) and calls `item.onDown(F, src)`; with no hook it does `F.pushBack(1)` after 1.4 s.
3. Building blocks the items use: `F.pushBack(n, {gap, walk, hp, noRevive})` (foes walk off, plate rolls WAVE n > n-1 with ALL KEPT, revive full, next wave), `F.revive(frac, {immune, silent})`, `F.slowmo(realMs, rate)` (needs the fight loop to read `F.scale`), `F.after(ms, fn)`, `F.word/F.num/F.coin/F.thread/F.burst`, `hero.immuneUntil`, `hero.noAttack`, `F.heroMul` (upgrade multiplier), `F.best`.
4. Optional hooks: `on(F, event, value)` (wave, kill, hurt...), `update(F)`, `onDamage`, draw hooks `behind/mid/front/over` (256x144 pixel canvas) and `hud` (text pass), `heroDraw`, `chips(F)` (plate words), `waveLabel(F)`.
5. Each item needs only: fight loop with `down` state + the push-back plate. Items 1, 2, 10, 14 only need `onLethal`; 3-8, 12, 13, 15-19 only need `onDown`; 9 and 11 only `update`.

## Run (shoot.js --sheet --phone --check --sim; full output in check.txt)
2026-12-15: sheet (19 frames at 1280x720), phone sheet (19 at 844x390), every item played LIVE 9 s at 1280x720 and 3 s at 844x390, plus the 30 s stepped sim of all 19:
**pageerror 0, console-error 0, failed-request 0, PEOPLE errors 0**; fps 61.5 (1280x720) and 61 (844x390).
Stepped sim, every item: the fall (or the lethal save) happens and the comeback runs (revive / push back logged) in all 19; BREATH has no fall in 30 s (the save holds). In the 9 s live look at real speed 8 items (laststand, breath, revenge, endless, grog, mist, sea, wall, scars) show no completed fall + comeback yet: they need their full ALL slot (16-42 s).

## Could not make work / not checked
- Slow motion is the whole fight at 0.3 speed (no per-object time); SO CLOSE has no real freeze (foes just stand idle while he is down; a freeze shifted every timer and was dropped).
- Foes "cheer" with their victory frames in DRAG only; they are not drawn turning away or walking off in other items except the push back.
- The HINT's tap is scripted for the lab; in the game it must wait for the player (and the fight must go on after 3 s without a tap: rule 5). Its before > after numbers (8.0 s > 6.1 s) are invented, not from p11.
- Endless pay and idle rate (x22 per wave, 4/min per wave) are placeholders; best wave is not stored between page loads.
- 844 x 390: plate chips (LAST STAND USED, ROPE 20s) and the small lines on HINT, ENDLESS and BARGAIN fall under 15 px; the headline words read.
- Hard to port (rule 12): the red outline in RED MIST / violet in BARGAIN (outline copies of every hero frame), the per-column sea wave, the tape bands are fine (rects), slow motion needs a time scale in the Roblox fight loop.
- Not checked: sound, a real phone, the 76 px dock, more than 6 enemies, the seat notebook (brief: touch only this folder).
