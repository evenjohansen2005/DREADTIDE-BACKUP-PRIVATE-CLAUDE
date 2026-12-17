# LOOP B: THE ROTATION (one hero, the build is the show) (2026-12-14)

Play: http://127.0.0.1:8765/fxkit/pages/fight/lab/loopB/proof/index.html (keys 1-4, 5, space; presets and EDIT top left).
Rules: `core.js` (sim and proof share it). Numbers: `node sim.js`. Stills: `capture.js`, then `strip.py`.
In one line: four skills from your fruit, style and weapon fire by themselves LEFT TO RIGHT; a skill that lands on what it LIKES is a LINK (x2); links chain, charge the fruit's big move and carry into the next enemy. Arranging the bar is the decision.

## 1. THE MINUTE (Auto, island 1, measured)
| per minute | number |
|---|---|
| kills | 19.7 (3.05 s each); every 10th is followed by the boss |
| named skill casts | 21.8, each in its source's colour |
| LINKS | 12.1 (a chain of 2 or more about 5 times; longest seen x5) |
| fruit's big move | 2.4 |
| mate's move | 3.3 (every 18 s) |
| elites with a white wind-up | 2.7 |
| one-shots by a carried combo | 2.6 |
| things that are not a plain blow | 97 |
| gap between highlights | median 2.3 s, 9 in 10 under 7.5 s, worst 18.1 s |

Second by second: 0 Cross Cut (EXPOSED); 1 Lion Draw lands on it, LINK; 2 Cross Fang, CHAIN x2, the rest carries into the next enemy; 7 Pim marks; about 23 an elite glows white; about 25 INFERNO STORM; about 40 the boss.
Rare: chest 1 in 45, golden poster 1 in 300, numbered weapon 1 in 400, skill scroll 1 in 1,200.

## 2. DECISIONS
- Before: which 4 skills, their ORDER, which mate. A skill waits (charging, so waiting is free) only for a skill to its LEFT. Same four skills, payoffs first: 72% of the chained order, 3.7 links a minute instead of 12.1, 0.7 big moves instead of 2.4. Other builds: 81 to 94%.
- During: save a skill or the big move; guard a wind-up.
- Auto with a good bar = 79% of an attentive player in farm. Careless kid (unordered bar, 20 random taps a minute) = 55%; random taps on a good bar cost 5% of Auto.
- Bosses: Auto wins boss 1 in 27 s with no upgrades (40 of 40); attentive 21 s. Over 30 minutes Auto loses 0.6 bosses, attentive 0.

## 3. INPUT
Three targets, one meaning each. Skill = padlock (it waits and charges up to +50%, then lets go by itself). Big move = the same. GUARD in a white wind-up: no tap = automatic OK (half blocked); GOOD = 80% blocked + counter; PERFECT (last 0.3 s) = all blocked, counter x4, EXPOSED, +60% bounty. A tap outside a window rests the button.
Attentive player: 5.5 taps a minute in farm, 6.7 over 30 minutes. Tap 500 still chooses which enemy gets the charged hit; the right moment moves with the cooldowns.

## 4. THE BUILD ON SCREEN
- The bar IS the build: source strip (STYLE teal, FRUIT orange or ice blue, WEAPON violet with its serial), GIVES / LIKES in words, gold LINK rings between linked slots, cooldown shade, charge line.
- Each cast: name over the hero in its colour; style = dash and arc, weapon = crossed arcs, fruit = cast pose and projectile.
- Statuses: marks on the enemy and chips with seconds.
- Gear and upgrades: numbers only (attack, life). Not solved here.

## 5. CREW
One mate in the rotation, no party. He drops in on his own cooldown with one move that is a build piece: Pim MARKS (Exposed), Oro cracks boss armour, Hale heals under 70% life. Worth 8% in farm. The others stay passives (`Crew.lua`).
Why: every colour on screen stays mine; three always-on mates would be a second build to read. Surprise: ALL HANDS (every owned mate fires once), rare. NOT built.

## 6. RARITY AND RETURN
- Per kill: Beli always; shard 1 in 6 (levels the skill that dropped it); chest 1 in 45; golden poster 1 in 300 (x50 bounty); skill scroll 1 in 1,200. Elites and bosses roll at x3.
- NUMBERED WEAPON, 1 in 400: the lottery tail. The server stamps the world serial at the roll ("STORMCLEAVER #41 IN THE WORLD"); the callout names it; the equipped weapon's serial sits on the hero's plate and on the weapon skill's strip. Only rare-and-up are numbered; a new weapon starts at #1. A weapon brings its own skill, so a drop is also a new bar to try. Odds are placeholders and are shown.
- Clocks: hourly wanted captain (an elite with a weapon roll); daily trial with a bar rule ("fruit skills only"); offline chest by furthest island.
- Ten more minutes: BOSS IN 3, a skill one shard from a level.

## 7. BOSSES
After 10 kills. Life x13, an ARMOUR bar (takes 80% while armoured). Skills crack it, LINKS twice as fast; at zero BREAK for 5 s (x1.6 damage, his wind-up is cancelled). A white nuke every 14 s (30% life; Auto blocks half). +12% damage every 10 s is the timer. 15 to 35 s.
Loss: "HE HAD 31% LEFT. NOTHING IS LOST. ONE STEP: ABOUT +4 UPGRADE LEVELS." He returns only when the server's power check says Auto can win, or when called.

## 8. CO-OP
- Assist first: a friend's hero fills the MATE slot with his look and his best skill; he earns a share offline.
- World boss: one server life pool; a player's share is his own replayed 60 s fight, paid in personal tiers.
- Live rally later: a shared armour bar.
- True now: a fight is (seed, build snapshot, timed taps); the mate slot takes any build snapshot; boss life is a server number.

## 9. ANIMATION
| figure | poses | in people.js today |
|---|---|---|
| hero | idle, attack, cast, hit, victory, defeated | all six |
| hero, new | run (between enemies), guard | MISSING (the proof hops; guard is a ring of sparks) |
| mate | idle, attack at stage size | yes |
| enemy | idle, attack (white ticks held for the wind-up), hit, defeated | yes |
| enemy, new | walk in | MISSING (slides) |
| boss | idle, attack, hit (held = broken), defeated | yes |

Three skill families come from two poses plus motion and effects: no pose per skill. States: walk 0.7 s -> fight (blow every 0.8 s; one skill per 0.9 s; big move 1.4 s) -> kill -> walk. White only in the wind-up.

## 10. SERVER
`core.js` is a deterministic tick machine (0.1 s): the server replays (seed, build, taps) and gets the same kills and drops. The client may send at most: slot toggles, big-move toggles, guard taps, each with a tick. The server accepts a guard only inside the window it computed, caps taps at 12 a minute, and can replay with no taps for the floor. A perfect bot gains at most 27% over Auto in farm. Progress never needs a tap. Real data used: names, DamagePercent, Cooldown (1 turn = 2 s), statuses, ConditionBonus. Thrown away: the resolver's fitted fight lengths.

## 11. NUMBERS
`sim.txt`, 30 minutes, mean of 5 seeds:
| | kills/min | island reached | bosses won / lost | taps/min | worst gap |
|---|---|---|---|---|---|
| Auto | 8.3 | 22.4 | 21.4 / 0.6 | 0 | 18.8 s |
| Attentive | 9.5 | 26.2 | 25.2 / 0 | 6.7 | 18.7 s |
| Kid | 6.4 | 17.0 | 16.0 / 0.8 | 19.8 | 20.9 s |

Kills a minute fall from 20 to 8 as the placeholder shop falls behind the islands.
Farm, island 1, bounty Beli a minute: Auto 2.9K, Attentive 3.7K, Kid 2.0K.
In the browser (`shots/capture.json`): first Auto minute 13 kills, 12 links, boss 1 beaten; a real-clock minute with 3 clicks: 15 kills, no errors; one minute per preset: CHAIN 20 kills, 12 links; NO ORDER 17 kills, 4 links.

## 12. RISKS AND WHAT I CUT
1. No human has played it. "Worth watching" is my reading of frames.
2. Order is worth 28% only because of two knobs I invented: LINK x2 and the carry (35% of a chained build's damage). With the real bonuses alone it was about 7%.
3. Real fruit skills (320 to 385%) dwarf style skills (135 to 235%); a raw fruit bar is within 15% of a clever one.
4. After about 90 s no new KIND of thing appears; rare drops are a text callout.
5. The boss gives an attentive player 1 or 2 taps; Auto almost never loses, so the soft loss is hardly tested.
6. An unordered bar gets 72% and one red sentence; an "arrange for me" button would remove the decision.
7. Saving a skill is unproven by hand.
8. Enemy 30 behaves like enemy 1.
Cut: party of mates, target choice, risk cards, live co-op, gear on screen, sound, phone, the shell.
