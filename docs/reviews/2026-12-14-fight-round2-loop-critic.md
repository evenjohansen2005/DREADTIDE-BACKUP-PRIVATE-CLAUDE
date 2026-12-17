# Fight page round two: the core loop, played and judged (2026-12-14)

Played `fxkit/pages/fight/index.html` in headless Chromium, 1280x720, real clock (60 fps), real mouse clicks. Repeat from `/home/user/Ny mappe`: `node docs/redesign/v3/fxkit/pages/fight/lab/critic3/session.js <auto|parry|kid|bossauto|bosstap|boss2auto|boss2tap> 200`, then `analyze.js auto parry kid`, `robots.js`, `more.js`. Logs, 10 s screenshots and `sheet_*.png` are in that folder. Limits: a script clicked (reaction 200 to 330 ms); no hand, phone or sound. "Felt" is my reading of frames and timelines.

## 1. Three sessions of 200 s

| | Auto | Tap every white | Careless kid (143 random clicks) |
|---|---|---|---|
| Kills | 30 | 30 + 3 bosses | 37 (left the page twice, restarted) |
| Beli / min | 29,900 | 92,400 (x3.1) | 46,900 (inflated: boss 1 twice) |
| Reached | lost to boss 2 at 149 s, losing again at 200 s | island 4 | island 2, twice |
| Clicks / min | 0 | 15 (robot ceiling 24) | 43 (7 lucky parries of 18) |
| Hits taken | 22 (lowest farm life 895 of 1,000) | 0 | 15 |
| Events / min | 47 | 54 | 53 |
| Longest stretch of only blow, kill, tell, super | 21 s | 24.5 s | 28.5 s |
| Last NEW kind of thing | 83 s (then the defeat, 149 s) | 59 s: nothing new for 141 s | 63 s |

- **Auto.** Minute 1: good (poster tear, rich enemy, crew drop-in, boss poster at 40 s). Minute 2: the boss is the best 40 s here. Minute 3: island 2 is island 1 in the rain; I lose, the card says UPGRADE ATTACK, I farm ten more and lose again 75 s later. Flat, then insulted.
- **Tapper.** Minute 1: the clang and the x8 finisher land. Minute 2: the same seven things. Minute 3: island 3 is Brasswick again; I am servicing a metronome.
- **Kid.** Minute 1: fine. Minute 2: a random tap hit the NEXT UPGRADE READY plate, which sits inside a scene that is one big tap target, and threw him to the upgrades page; coming back was island 1, nothing kept. Again at 159 s.

## 2. Blunt answers

**Is the parry worth having?** In farm, no: Auto never drops below 895 life, so a wind-up threatens nothing; a parry is +34% Beli per second (471 against 351 over 200 kills). On bosses it is everything: a robot tapping every 0.9 s with its eyes shut beats bosses 1 to 4 taking one hit, while Auto loses bosses 2, 3 and 4. Cosmetic where you spend 80% of the time, an on/off switch where it matters.

**Tap 5, 50, 500.** Tap 5: good; dim, clang and hit-stop are the right bones. Tap 50: identical; no timing grade, no streak, no varied wind-up, no second attack. Tap 500: a chore. Two thirds of the taps are SUPER, which is "press when lit" every 5 s for x3.2 instead of x2.6.

**24 taps a minute?** Not sustainable and not idle (I measured 14 to 15 in real play). Aim for 4 to 8 meaningful inputs a minute, in bursts.

**What does the player decide?** Nothing. Tapping is execution (never punished, always better). SPEED is free. No target, skill, timing, line-up or risk choice; even the boss arrives by itself.

**Where is the build?** Nowhere but the weapon and top on the sprite; attack and life read two upgrade levels. The real game has 308 skills (129 fruit, 109 style, 67 weapon; five tags), five or six slots with cooldowns and condition bonuses, status effects, crit, dodge, speed deciding the opener, three Haki tracks, 10 crew passives, four gear slots with 169 pieces. Two players with different fruits would see the same fight.

**Enemy 1 against enemy 30.** Life 450 to 500, bounty 900 to 1,500, five new sprites, rain. Behaviour identical, five blows to kill both times, hero identical.

**Why come back tomorrow?** No reason yet. No drop, no offline haul, no collection; "NEW CREW MATE" changes nothing; the next boss is the same boss.

**Dopamine schedule.** Predictable: kill every 3.4 s, super every 5 s, crew every 5th kill, boss every 10th, fixed reward card. Random: the wind-up (40%) and the rich enemy (1 in 14, seeded: always enemy 1). Rare: nothing. No drop, crit, jackpot or near miss. Against `docs/DOPAMINE.md` this is a payroll.

**Against an auto-battler with a team.** The team game gives a decision before every fight, your collection on screen, variance (who dies first), several small stories at once and a reason for every pull. This has better hit feel and readability and about a twentieth of the depth: one figure, one verb, one outcome. A very good 90-second demo.

## 3. The boss

| | Boss 1 Auto | Boss 1 taps | Boss 2 Auto | Boss 2 taps |
|---|---|---|---|---|
| Result | win, 360 life left | flawless | LOSS at 26.8 s, boss at 38% | flawless |
| Entrance to last blow | 32.8 s | 20.6 s | n/a | 24.2 s |
| Clicks | 0 | 7 | 0 | 8 |

- **33 s is right the first time; the mix is wrong.** Tapped boss 1: about 10 s of blows, 7 s of cards, 4.6 s of rally, then 1.9 s finish and a 7 s reward card. Kill 10 to farming again is 43 s on Auto. Repeats should be 15 s.
- **The half-life stop does not matter.** A 3 s card (HE HITS HARDER) and a free super: no choice, no change in what I do. On Auto it is the "you now die" card; boss 2 kills 3.8 s later.
- **Losing to boss 2 is a wall with a false signpost.** The card says UPGRADE ATTACK. Per the page's own robot, Auto needs +13 to +16 attack levels (one is +5%), or +60 life levels, or +10 of both; the hint offers one. Six lazy taps win it unscratched and the card never says so. The real lesson is "you must tap", which contradicts AUTO FIGHT IS ON and makes upgrades irrelevant. The gate measures presence, not build.
- The rally (x2, x4, x8) is the best mechanic here: escalation, a shrinking window, a named finisher.

## 4. Twelve loop problems, ranked, with fixes

1. **No build in the fight.** Equipped skills fire on cooldown as 3 to 4 named moves in the fruit's colour; conditions chain visibly (EXPOSED, then the burst shows "+30%").
2. **Zero decisions.** One choice per fight (which charged skill to spend), one per island (a risk card: double bounty, enraged enemies).
3. **Parry trivialises stats; bosses gate on presence.** Block 50 to 70%, counter x2; Auto with the right build wins, taps make it faster and richer.
4. **Defeat points to the wrong fix.** Show the gap ("about +70% attack") and two real routes, not a +5% button.
5. **Nothing rare.** Ground drops (gear, fruit shard, map), crits, a 1 in 200 golden poster, a wandering mini-boss; unseeded.
6. **Tap rate; SUPER is a chore.** Super fires itself at full value; taps are for wind-ups and the rally, about 6 a minute.
7. **Enemy 30 equals enemy 1.** Three behaviours per island (a shield to break, a pair, a fast double wind-up); elites.
8. **Two islands recycle; the boss repeats.** Follow the 18 real arcs, one gimmick per boss.
9. **Crew are a 1 s cutscene on a fixed counter.** See section 6.
10. **No reason to return.** Offline bounty chest scaled to the furthest island, a daily wanted target.
11. **Navigation inside the tap target; progress not kept.** Move the NEXT plate and defeat buttons out; save island and kills.
12. **The parry has no depth.** Two wind-up lengths, a PERFECT window, a streak multiplier that an eaten hit breaks.

## 5. Five good things to keep

1. The white tell as a whole-screen event (dim, outline, white button).
2. The bounty poster the body tears through: reward, cause and target in one object.
3. The boss entrance through the giant poster, and the rally finisher.
4. "Never punished": a masher earns exactly Auto (verified at 212 taps a minute).
5. The stage plate (ten pips, a skull, BOSS IN 3) and the 3.4 s heartbeat.

## 6. My answers

- **Parry: yes, changed.** Rarer (bosses, elites, 1 in 5 normal enemies), partial block, graded timing, streak. Spice for active play, never the gate.
- **Crew: yes, three on screen behind the hero, always.** One job each, from the real passives: the sniper shoots every 4 s and marks for crit, the doctor heals at low life, the swordsman doubles the super, the navigator pulls the gold. Choosing the three is the missing pre-fight decision and gives the auto-battler payoff at a third of the cost.
- **Second player on a boss: future, asynchronous first.** A friend's or random captain's hero is called in as an assist with his real build and saved look; he earns a share while offline. Later a live island boss: one life bar on the server, each player sees their own fight plus portraits and damage ticks of the other ships, and a rally where the ball passes between players. No positions to sync, which suits a UI-only game.
- **Animation, by how much each gap hurts the loop:** (1) walk and run, seen every 3.4 s; (2) a guard pose for the hero and a stagger for the enemy: the one rule has no pose of its own; (3) at least three attack families (style, fruit, weapon), or the build can never show; (4) a second enemy attack for a second tell; (5) crew idle, attack and cheer at stage size; (6) boss throw, boss stagger, a Leviathan phase 2; (7) victory pose and loot pick-up.
