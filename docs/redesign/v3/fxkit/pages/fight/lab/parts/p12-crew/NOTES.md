# P12 CREW IN COMBAT (parts lane, brief 063, 2026-12-15)

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p12-crew/index.html (starts on ALL = every item 14 s; `?item=<id>` opens one; `&clean=1` hides the lab controls; tap the fight = next item).
Every item is a LIVE fight on the swarm deck: the real captain (PEOPLE avatar), dojo + m1 enemies (spitter/kiter shoot), Brasswick as boss, the builder's crewmates (Brakka, Oro, Hale, Quill, Wren, Pim, Tide, Sorrel). Every enemy has a RED bar (blinks gold at FINISH 25 %), the captain a GREEN bar over his head + the plate top left, every mate his own small GREEN bar with a tick in his colour, and the plate shows one mini bar per mate (grey when knocked out).
Files: `kit.js` (live fight copied from ../p4-defence/kit.js and renamed P12K, plus THE CREW system), `items.js` (18 items + 5 reusable ROLE functions), `page.js`, `index.html`, `shoot.js` (sheet, phone sheet, check, sim), `check.txt` (last full run). Nothing outside this folder edited.
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p12-crew/shoot.js --sheet --phone --check --sim`.
API: `window.P12CREW` (= `window.P12`) `= { ready, items(), play(id), state(), seek(id, ms), best(id), resume(), log(), errors() }`. `state()` gives `crewDmg, crewKills, crewHealed, taken, specs` (count per idea event) and every mate's hp/state/dmg/kills/rank.

## Lane rules (mine)
1. Crew have NO buttons: every job fires from a timer, a threshold (HP line, low enemy), or the captain's card.
2. Allies GREEN bars, enemies RED; a mate's damage number is in HIS colour, so you learn who did what; his name plate pops only while he acts.
3. Mates are HALF size at the back of the deck (as the m5 lane) unless the job puts them in the front line (wall, launch, rope, anchor, tag: full size).
4. Proof on the plate: CREW n (damage), or the item's own tally (HEALED, FINISHED, BRAKKA TOOK, STOPPED, CREW %).
5. A mate can be knocked out, never lost: KNOCKED OUT (stars), BACK UP with half after 5-6 s.

## Items (idea / cost to put on a fight page)
| # | id | item | idea | cost |
|---|---|---|---|---|
| 1 | cannon | ORO'S CANNON | timer assist: a fill line under Oro, every 3 s a ball arcs over the captain, 90-120 orange number, knockback | low |
| 2 | quill | QUILL'S CLEAN-UP | a mate FINISHES: any enemy under 30 % -> Quill dashes out, gold FINISH! number = its HP left, x2 coins, runs home | low |
| 3 | wall | BRAKKA HOLDS THE LINE | full-size tank in front: melee blows land on his 600 HP bar; KO -> blows reach the captain; BACK UP 6 s later | medium |
| 4 | medic | HALE PATCHES HIM UP | under 70 % HP: a spinning green vial, big +130-170, crosses float; plate counts HEALED | low |
| 5 | volley | BROADSIDE ON CARD | every card: 3 mates fire 2 shots each, ONE gold number per enemy that counts up | low |
| 6 | launch | BRAKKA LIFTS, YOU SLAM (wild) | crew COMBO with the card: 0.7 s before the card Brakka uppercuts the front enemy into the air, the card hits it mid-air x1.6, freeze, COMBO! | medium |
| 7 | kofight | DOWN, NOT OUT (AVENGE) | shooters aim at the crew (110 HP each); KO -> captain AVENGE!: next 3 hits sure crits; BACK UP after 5 s | medium |
| 8 | mark | PIM'S SPYGLASS | Pim on a kite marks the toughest enemy (red sight): +50 % to it; its death = BOUNTY x3 coins, sight jumps | low |
| 9 | tempo | TIDE'S WAR SONG (wild) | notes fly from Tide to a ring over the captain each swing; 4 pips; every 4th hit ENCORE x2.5 in a gold plate | low |
| 10 | keg | ORO'S POWDER KEG (wild) | a keg rolled into the enemy line; fuse burns -> BOOM 150 each; a card on it first -> CHAIN BOOM x1.8, line flies | medium |
| 11 | rally | THE CREW CHEERS (RALLY) (wild) | 5 mates hop on every kill; under 40 % HP the cheer runs down the rail -> RALLY!: +250 shield, faster swings 6 s | low |
| 12 | tag | TAG TEAM: WREN STEPS IN (wild) | under 45 %: TAG!, the captain rests at the rail (+40/0.5 s) while full-size Wren fights 6 s and takes the blows | medium |
| 13 | hands | ALL HANDS! (wild) | a rope meter fills with his hits/kills; full = 4 mates charge through the whole line, one counting gold number per enemy | medium |
| 14 | rope | BRAKKA'S ROPE (wild) | an elite is roped 5 s: HELD!, cannot swing, +50 % taken; its struggles drain Brakka; BROKE FREE | medium |
| 15 | anchor | ANCHOR STOPS THE SLAM (wild) | every other boss slam tell: Brakka's anchor hits the boss: INTERRUPTED!, 2 s BREAK (x2); the other slams land | medium |
| 16 | rank | CREW RANKS UP MID-FIGHT (wild) | mates snipe the weakest; each kill = a star; 3 stars = RANK UP (gold column, chevron): faster, then fire shots | medium |
| 17 | flank | PIM FLANKS THEM (wild) | Pim kites over and lands behind the line; the back two turn round to fight him; turned enemies take BACKSTAB x2; ESCAPE when low | medium |
| 18 | whole | THE WHOLE CREW (COMBINED) | roles 1-4 at once (wall, cannon, medic, finisher) on x2.6 enemy damage: does it read, or is it noise? | the sum of 1-4 |

## My top 3 (reasons; the judges decide)
1. QUILL'S CLEAN-UP (2): gives the low enemy (FINISH) a second meaning without a button, and makes the captain's half-kills pay: 17 mate kills in 60 s, first at 2.6 s. Most portable: one check + dash + one number.
2. BROADSIDE ON CARD (5): the card becomes the ship's move; one counting gold number per enemy keeps it readable; crew 21 % of all damage, 42 volley hits in 60 s.
3. ANCHOR STOPS THE SLAM (15): a mate reading the boss tell is the clearest "crew saves you" moment; alternating slams show what was saved. Strongest single frame (INTERRUPTED! + BREAK + 200).
Close: BRAKKA HOLDS THE LINE (3): the captain took 135 in 60 s vs ~1,000-1,300 in the other items: real defence by a body, but see worst list for the danger it kills.

## My worst 3
1. PIM FLANKS THEM (17): Pim lands at the right edge behind full-size enemies; half size, he is nearly invisible; "turned round" reads only in motion. Crew 2 % of damage.
2. THE WHOLE CREW (18): four roles at once on x2.6 damage still ends at 941/1,000 HP: the crew erases all danger, and the screen has 5 allies + 4 enemies + numbers: noise. Proves: pick ONE or TWO roles per fight.
3. BRAKKA LIFTS, YOU SLAM (6): the best idea for a combo, but the airborne enemy overlaps the WAVE text and the numbers; the full-size Brakka's run reads as a slide. Crew 3 % of damage (it is about the card).
Also weak: HALE (4) heals only after the captain is under 70 %, first heal at 14 s; RALLY and TAG start the captain at 52-56 % HP in this lab so they show within 14 s (natural first trigger was 24-32 s).

## Numbers (60 s, stepped, same code; `--sim`; full output in check.txt)
Crew share of all damage: rope/mark/rally 0 % (they multiply or protect), flank 2, launch 3, anchor 4, tag 15 (in the full run), quill 9, wall 9, kofight 10, cannon 12, tempo 12, rank 18, volley 21, whole 21, keg 25, hands 31.
Captain HP after 60 s (1,000 max): wall 1,000 (took 135), whole 941, hands 978, quill 1,000, medic 852 (healed 1,252 of 2,240 taken on x2.2 damage), anchor 165 (boss 4,000 HP lab boss not dead in 60 s), flank 286.
First idea event: mark 0.8 s, cannon 1.9 s, wall 2.4 s, quill 2.6 s, tempo 2.8 s, flank 2.8 s, rally 3.3 s, tag 2.3 s, launch 4.4 s, keg 4.3 s, volley 5.3 s, rank 8.5 s, hands 11.1 s, anchor 12.9 s, medic 14.2 s, kofight (avenge) 30.7 s.
Finding for p11: one strong role (wall, medic, or 4 roles) removes the danger the brainstorm wants (wave end 70-90 %); crew roles need their own numbers, not the captain's.

## How to plug an item into a fight page
1. Mates: `m = F.addMate(id, { x, size: 'half'|'full', max, koMs, cd })`; the page draws them with the kit's `drawMate` + `mateBar` (half size = the m5 halve, copied).
2. Jobs (items.js `P12ITEMS.roles`): call in your update each frame, e.g. `roleCannon(F, m, { every: 3000, dmg: [90, 120] })`, `roleFinisher(F, m, { cd: 1800, thr: 0.3 })`, `roleMedic(F, m, { cd: 4500, below: 0.7 })`, `roleWall(F, m)` + `foeTarget: (F, f) => wallTarget(F, f, 'brakka')`, `roleAssist(F, m, { every, dmg, kind, pick: 'low' })`.
3. The fight object needs: `F.now, F.r(), F.target(), F.alive(), F.hitFoe(f, amt, kind, {by})`, `F.hitHero(amt, src, kind)` with an `item.defend(F, ev)` hook, `F.after(ms, fn)` (must allow scheduling inside a callback: see the fix note below), `F.shot({...})`, `F.mnum(foe, amt, key, col, shade)` (the counting number), `F.word / F.say / F.burst / F.shk / F.tint / F.freezeUntil`.
4. Enemy side: a foe's attack asks `item.foeTarget(F, f)` for a mate to hit instead of the captain; the enemy's lunge goes to that mate. Card hooks: `preCard` (700 ms before), `cardMul(F, foe, amt)`, `afterCard`; boss tell hook `onTell(F, boss)`; `onKill(F, foe, kind, by)` with `by` = the mate.
5. Bug that will bite any port: the copied fight loop dropped `F.after` calls scheduled inside another `after` callback (the list was filtered while pushed to). Fixed here by swapping the list before running it.

## Run (shoot.js --sheet --phone --check --sim, 2026-12-15 ~08:10 UTC; check.txt)
Every item played live 6 s at 1280x720 and 2.5 s at 844x390, plus the sheet and phone-sheet runs (a second sheet/phone run after the last fix): **pageerror 0, console-error 0, failed-request 0, PEOPLE errors 0**; fps 61 at both sizes. Page ready (warm-up of sprites) about 6.5 s after load on this machine.

## Port to Roblox (COMMON 12)
Sprites moved and swapped; half-size mates = a pre-halved sheet per mate (the halve runs at load here). Counting numbers = one label updated. Hard: ALL HANDS hit check per frame (fine), the rope (a stretched rope sprite + 2 loop sprites), the red sight (4 corner sprites), the gold column (one stretched sprite). Nothing uses blend modes; tints are flat full-screen rectangles.

## Could not make work / not checked
- Flank (17): half-size Pim behind full-size enemies is too small to read; turned enemies have no clear "back" frame (the sprite just flips).
- No mate walks off when knocked out; KO = defeated pose where he stood. No sound.
- Mates attack with their builder poses (cast/attack); there are no job-specific poses (no cannon-firing pose, no throw); Oro's deck gun is a few rectangles.
- Enemy damage multipliers differ per item (1.0-2.6) so each idea shows; RALLY/TAG start at 52-56 % HP; the lab boss has 4,000 HP not 6,000. Not balanced against each other (p11's job).
- Not checked: a real phone, the 76 px dock, more than 8 enemies, judges, the seat notebook (brief: touch only this folder).
