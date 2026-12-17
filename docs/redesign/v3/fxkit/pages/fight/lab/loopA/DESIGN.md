# LOOP A: THE CREW FIGHTS (Designer A, 2026-12-14)

You plus THREE mates on deck, each acting alone on a timer. Each wave poses ONE problem; one mate is its answer. You decide which three and in which slot; your one input is the captain's call ALL HANDS!
Rules: `core.js`, run by both `sim.js` and the proof. Numbers: `sim.txt` (6 seeds) and `proof/check.js` (real clock, real clicks). All knobs are placeholders.

## 1. THE MINUTE
Proof on Auto (seed 7, Brassgate, default crew): 15 kills, 1 to 2 calls, boss at about 47 s.
- 0 to 9 s: wave 1, SHIELDS. Blows read "50 CLANG" until Oro's DECK CANNON prints CRACKED!; Quill FINISHES the cracked ones.
- 9 to 50 s: waves 2 to 5, never the same problem twice running. ALL HANDS! fills at about 25 s; Auto fires it 3 s later.
- About 47 s: five pips full and READY: the boss.

Frequent: blow 1 s, crew move 1.4 s (41 a minute), kill 3 to 5 s at level, new problem 8 to 11 s, 2.2 calls a minute.
Beats a minute that are not blows or hits: 88 to 97. Longest stretch without a new problem, call, knock-down, drop or boss beat: **20.9 s Auto, 24 s kid and attentive: misses the 20 s target** when a wave above your level lasts 20 s.

## 2. DECISIONS
1. Which three of eight (56 crews). Beli a minute, farm, same level, no answers / default / answers: Brassgate 1,262 / 3,031 / 3,762; Fair 2,763 / 4,750 / 5,331; Armada 3,633 / 9,815 / 7,912.
2. Which slot. FRONT: 25% faster, takes 35% of blows for you, knocked down 6 s by heavy ones. MID: hit only by the broadside. REAR: never hit.
3. Greed against safety: Wren (double Beli) and Pim (rare finds) kill slowly.
4. When to fire ALL HANDS!, and when to go for the boss (Auto waits for READY).

30 minutes: Auto 219,564 Beli = **74% of attentive** (295,632); random-crew kid 72%. Auto bosses: 3.0 won, 0.2 lost; it only goes when the server's trial says it wins.

## 3. INPUT
No parry. ONE button. Tap = +30% at YOUR moment; untouched it fires itself 3 s late (on a boss, 1.5 s into the wind-up).
Perfect player: **1.6 taps a minute**; kid 1.1. At tap 500 it is still a choice of moment (a fresh wave, a gold carrier about to run, the broadside), not a reflex, and it plays the three mates you chose.

## 4. THE BUILD ON SCREEN
- Hero: three skill pips (style, fruit, weapon) fill and fire alone as NAMED moves in their own colour (RISING CUT teal, EMBER BURST orange, SUNFANG DROP gold). 
- Weapon: drawn on the figure, and its plate under the life bar: "SUNFANG #312 of 48,210".
- Crew: figure, foot bar and card share one colour; the card counts what the mate DID (cracked 12, healed 1,840).
- Gear and Haki: numbers only. Not shown.

## 5. CREW
Three on deck, eight to own, all earned from story bosses as in `Data/Crew.lua`.

| Mate (real crew) | Job | Move |
|---|---|---|
| Quill (Swordsman) | FINISHER | BACKSTAB 3.2 s; kills anyone under 25%, 50% if cracked |
| Oro (Sniper) | BREAKER | DECK CANNON 7 s; hits all, cracks SHIELDS |
| Hale (Doctor) | HEALER | PATCH UP 6 s; waits until you are hurt; lifts fallen mates |
| Tide (Knight of the Sea) | GUARD | SHELL SONG 9 s; WAITS for a heavy wind-up, the blow bounces back |
| Brakka (Shipwright) | ENGINE | FULL STEAM 8 s; everyone else 1.5 s sooner |
| Sorrel (Cook) | BURNER | HOT STEW 8 s; burns all, ignores shields and dodging |
| Wren (Navigator) | GOLD | TIDE MARK 12 s; double Beli, gold carriers cannot run |
| Pim (Marine Captain) | SPOTTER | KITE DIVE 4.5 s; target cannot dodge, +30%; rares x1.5 |

Surprises: a mate HOLDING a ready move for the right moment; CRACKED then FINISHED; a knock-down and Hale's lift; the gold carrier running.
Against the reference game's complaints: no crew gacha, published odds, no paid revive or skip.

## 6. RARITY AND RETURN
Odds, with the count per 30 minutes from the sim:
- **Numbered weapon** (owner, entry 68), "#312 of this sword in the world": 1 in 300 kills (0.7 to 2.0).
- Golden poster, x25 Beli: 1 in 200 kills (2.5).
- Gold carrier, x5 Beli, runs after 7 s: 1 in 14 waves (6 to 18 seen).
- Move scroll (bond): 1 in 25 waves (4 to 6). Stowaway captain, FIGHT or IGNORE: 1 in 200 waves (0.5). Legendary: 1 in 200 boss chests (0).

The weapon is the tail of every kill: 8 bases x 7 finishes (ghost 2%, blood-moon 1%); serials 1 to 100 marked EARLY, #777 and #1000 LUCKY; shown on the fight plate. Only this tier is numbered; each new weapon restarts at #1. The proof's serial is FAKE (needs one server counter per weapon).
Clocks: hourly boss rush; daily WANTED captain with a posted problem mix; crew missions (1, 3, 8 h, in the data).
Tomorrow: offline chest by furthest island, the daily wanted, bonds. Ten more minutes: the gauge "BOSS 84% READY".

## 7. BOSSES
Five waves, then the boss. 43 s mean on Auto; he escapes at 80 s; +15% damage every 10 s.
- SWEEP every 9 s: heavy, knocks down FRONT.
- BROADSIDE at 12 s, then every 20 s, 3 s wind-up: 42% of your life, knocks down FRONT and MID. Three answers: BREAK it (6% of his life inside the wind-up: 4 s stun, +50% damage; the call's purpose), SHELL it (Tide), HEAL through (Hale).
Proof robot, Auto off, one click in the wind-up: won both runs (604 and 860 of 1,000 life left).
Losing: keep everything, drop two waves. The server replays the SAME fight with one change at a time and prints the first that wins, with ONE button: "BRING HALE (HEALER) INSTEAD OF WREN" (clicked in the proof), or "YOU NEED +5 ATTACK AND +5 LIFE".

## 8. CO-OP (nothing live built)
- ASSIST: a friend's captain in a fourth GUEST slot with his look, numbered weapon and one move; he earns a share offline.
- WORLD BOSS on a clock: own copy each, one shared life pool, personal tiers, half reward if it escapes.
- LIVE RALLY later: hero + ONE mate each, one shared ALL HANDS! meter.
Must hold now: a fight stays a small record (seed, build, mates in slots, call ticks), no positions to sync, room for a fourth figure, items carry serial and owner.

## 9. ANIMATION
The proof runs on the six animations `people.js` has today (idle, attack, cast, hit, victory, defeated) for every figure; the hero needs nothing new.
- Crew: attack or cast = the move, hit = "took it", defeated held = knocked down. Missing: get-up (snaps today), a cast WITHOUT white.
- Enemy: missing walk-in (slides today) and a held wind-up (flickers today).
- Boss: missing a stagger for BROKEN.
Request list: 4 poses. State machine: idle -> act (0.6 s) -> idle; hit 0.5 s unless acting; down holds 6 s or until Hale. Words on deck at once: 0 to 10 (measured); one colour per mate; burn ticks print no numbers.

## 10. SERVER
`core.js` has the server's shape: seeded RNG, 0.1 s ticks, no clock. Statuses are the resolver's own (Break = CRACKED, Exposed = SPOTTED, Burn, Stun).
The client reports only the line-up and, per call, "tapped at tick T". The server checks the meter was full at T and adds +30%. A cheat can at most pick the best tick, which is what a good player does. READY and the advice are server replays on Auto.

## 11. NUMBERS
`node sim.js > sim.txt`. Auto / kid / attentive: kills 359 / 350 / 266; Beli a minute 7,319 / 7,097 / 9,854; island 4.0 / 3.7 / 4.0; bosses won-lost 3.0-0.2 / 2.7-1.7 / 3.0-1.0; taps a minute 0 / 1.1 / 1.6.

## 12. RISKS AND CUTS
1. **Thinking buys Beli, not progress**: all reach island 4; the attentive player kills FEWER (266) because he brings the gold mate, and going early at "85% ready" lost him 1.0 bosses.
2. **A line-up change is inside one minute's luck.** By mouse at the Fair, 45 s each: default 22 kills, 3,280 Beli; Pim + Sorrel 20 kills, 2,128. Probably a gold carrier (not checked). You SEE the change (SPOTTED, fire); the Beli meter needs five minutes.
3. **One posted answer is wrong**: Tide against BRUTES earns less than the default (7,912 against 9,815). Guard and healer matter only above your level and on bosses.
4. Wren is in nearly every best Beli crew. 12 kills a minute over 30 minutes (20 at level). 1.6 taps a minute may be too few.
5. Mates' attacks flash white; three islands and one boss drawn.
Cut: parry, crew gacha, mate life bars (knock-downs instead), elements, duo moves.
