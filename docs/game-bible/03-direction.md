> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Game bible 3: where the game should go

A brainstorm built on `01-flows.md` and `02-flaws.md`. These are proposals to argue about, not decisions.

## What the game actually is (and the gap)

**The core worth keeping:** a turn-based One Piece build-crafting game.
- 308 skills with combos (Slow then Barrage, Exposed then Lion Draw).
- 18 arcs with per-boss mechanics (shadow steal, gas fields, phases, execution timers).
- Rolling a fruit, style or weapon hands you a new moveset.

That's more depth than most Roblox anime games have.

**What surrounds it:** an idle economy that grew one system at a time, each with its own scaling rule, and a dashboard UI that hides the combat. Players see numbers going up (quadrillions of Beli), not the thing that's actually fun.

**So the direction is not "add more".** It's: put the build-and-fight core in the centre, and make every other system feed it with one shared set of rules.

## 1. One economy rule

**Problem:** income uses 1.42^B, 2^B and x2.75 per job, while power adds into one pile, so Beli inflates and loses meaning (flaws 7-13).

**Idea:** one value curve for everything, keyed to the arc. Every income source and every cost is "N x arcValue(arc)". Jobs, fish, fights, dungeons, crew missions, offline earnings, shop prices and products all use the same curve. A fish is worth "about 3 seconds of your job" at every point in the game, not 140x early and 0.002x late.

**Player feel:** numbers still grow arc to arc (that's the fun), but a 1-hour crew mission always feels like an hour's worth, and buying something always means something.

**Navigation impact:** none. It's invisible plumbing.

## 2. Power in layers, so gacha stays exciting

**Problem:** everything adds into one damage pile, so a Mythical fruit is +7% late game (flaw 17).

**Idea:** three multiplied layers. **Build** (bloodline, fruit, style, weapon) x **Training** (upgrades, haki) x **Legacy** (rebirth). A better fruit is always a visible jump, because it isn't diluted by 40 upgrade levels.

**Player feel:** "I pulled a Mythical and my damage went from 12K to 19K." Every roll can change your run.

**Risk:** more multiplication means faster growth, so it must be tuned against enemy HP with the simulator.

## 3. Rolling becomes collecting

**Problem:** a roll replaces your active item, even with a worse one; your collection can't be equipped; multi-rolls keep one result (flaws 28-29).

**Idea:**
- **Every roll goes into your collection.** You equip whatever you own, any time.
- **Duplicates level the item up** ("Flame Fruit Lv.3"): more damage, and at Lv.5 the awakened version.
- **Commons stay useful** as upgrade material.
- **A multi-roll gives you all of its results.**

**Player feel:** no more "I lost my Mythical to a spin". Every roll is progress. Collection books are a strong reason to return (gotta catch them all), and duplicates give spending a purpose. Monetization improves because rerolls stay valuable forever.

**Navigation impact:** "Rerolls" becomes "Gacha + Collection". The stash UI disappears. It needs a loadout screen, which merges with Skills and Equipment (see section 7).

## 4. Fights: short, dangerous, readable

**Problem:** 150 turns per boss, bosses can't hurt you, and the first fight is 13 near-identical clicks (flaws 22-23).

**Idea:**
- **Targets:** normal fights 4-8 turns, bosses 12-20.
- **Bosses must be able to kill an under-built player.** Their mechanics (already coded) should be the reason you win or lose.
- **First clears are manual. Repeats can auto-fight at 2x speed,** since you've proven you can win.
- **Show the move, not the log.** Skill cards with icons, the enemy's next move (Observation Haki already supports this), damage numbers.

**Player feel:** "I almost died to the Smoke Marine, then swapped to my fire build and won." That's the moment that makes people tell friends.

**Navigation impact:** Fight becomes the centre of the game, not one of 18 pages.

## 5. First 10 minutes (new players)
Ordered by what a player feels, measured in seconds.

| Time | What happens | Exists today? |
|---|---|---|
| 0-10s | Short intro splash, straight into fight 1 on the beach. One big button: attack. | Intro exists (`IntroSplash`); the fight starts later |
| 10-40s | Win in 3-4 turns, Beli flies out, Swordsman cutscene hint | No, it's about 13 turns today |
| 1-2 min | **First Devil Fruit roll, guaranteed Rare+ fruit.** New skills appear in your hand. | Rolls exist; the guarantee doesn't |
| 2-4 min | First upgrade, fight 2-3 with your fruit skills | Partly |
| 4-8 min | Captain Ironaxe boss, real mechanics, crew member joins | Boss exists |
| 8-10 min | Unlock the ship (jobs, fishing, crew mission sent), "your crew returns in 1h" | Exists, but unlocks are scattered |

Arc 1 should take about 10 minutes and end on a high (boss, crew member, ship). Later arcs get longer.

## 6. The ship: idle systems with roles
**Problem:** jobs are dead (fishing beats them), training gives +2 damage per level, and crew are stat sticks with timers (flaws 10, 11, 21, 24).

**Idea:** one "Ship" screen where your crew works while you fight or sleep.
- **Navigator** runs jobs.
- **Cook** boosts training (finally making the dead XP boost real).
- **Sniper and Swordsman** go on missions.
- **Fishing** is an active minigame for bursts and rare catches, not the main income.

Each crew member has one clear job, so collecting crew feels like building a pirate crew, not stacking %.

**Player feel:** "I log in and my crew has brought me stuff." That's the main return hook, paired with offline earnings that actually scale (flaw 12).

**Navigation impact:** Jobs, Fishing, Train and Crew (4 pages today) become one Ship page with 4 stations.

## 7. Navigation, derived from the loops

> **Superseded:** see "Navigation" in `05-roadmap.md`. The 5-tab idea below was written before reading the client navigation; the existing Home hub + primary tabs + More drawer model is kept instead.

A player's loop: **fight → get stronger → fight the next boss**. Getting stronger has 3 parts: build (rolls, gear, skills), training (upgrades, haki) and ship income. Rebirth is the long loop.

| Tab | Holds | Why it's a tab |
|---|---|---|
| **Voyage** | world map, story stages, boss fights, dungeons | where you spend most time, the core |
| **Build** | collection, loadout (fruit, style, weapon, bloodline, gear), skills | everything that changes your moves, in one place |
| **Gacha** | rolls, pity, rates | the excitement and Robux page, deserves its own spot |
| **Ship** | crew, jobs, fishing, training | the idle and return systems |
| **Shop** | Robux, gem shop, battle pass | money, kept separate from gameplay |

Rebirth, upgrades, daily, leaderboard, achievements and settings get reached from the header or from where they're relevant. Upgrades live in Build or Ship depending on what they boost.

That's 18 pages down to 5 tabs. Hotkeys stay (1-5 for tabs).

**Risk:** returning players have muscle memory. Since saves are being wiped, this is the cheapest moment to change it.

## 8. Bounty, rebirth and the long game
- **Bounty becomes your identity:** a wanted poster that updates, leaderboard rank, and bounty hunters who ambush you (event fights) when your bounty is high. It stops being a dead number (flaw 15).
- **Rebirth must always be worth it:** cost and reward on the same curve, plus something new each time (a new rebirth-only fruit pool, a cosmetic, a title) so it isn't just "+20% again" (flaw 14).
- **The New World** (arcs 14-18) is the late game. Elbaf can be arc 19 when it's ready, and its dungeon already exists in the data.

## 9. Monetization that doesn't fight the game
- **Gems stop buying gamepasses** (flaw 19). Gems buy rerolls and cosmetics.
- **Products scale with arc,** so a Beli pack is always "about 2 hours of income".
- **Gamepasses stay convenience,** not power walls: auto-fish, an extra crew slot, faster timers.

## What I still don't know (and you might)
- How the game did when it was live: concurrent players, session length, day-1 and day-7 return. Roblox's Creator Dashboard has this for your place even now. It would tell us where real players quit.
- What players said: Discord, comments.
- Whether players played manually or idled.
- The client tutorial, step by step, and what `AnalyticsService` records. Neither is read yet.
