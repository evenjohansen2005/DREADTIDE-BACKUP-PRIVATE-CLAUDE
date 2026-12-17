# Fight loop research: why Anime Pixel Legends holds players, and what a fight minute needs (2026-12-14)

Builds on `2026-12-13-anime-pixel-legends.md` (numbers, bot question), `2026-12-14-anime-pixel-legends-art.md` (look of the fight) and
`2026-12-13-idle-game-craft.md` (first minutes, pacing maths). Nothing from those is repeated.
Labels: **FACT** = stated by the source in brackets. **GUESS** = my reasoning. **NOT VERIFIED** = looked, not found.
Method: 14 searches using only game names, about 20 pages read through a summarising tool, plus Roblox's public endpoints [R], the only
primary source. NOT done: playing, reading its Discord, YouTube comments or Reddit (no usable results). Guide sites copy each other.

## 1. Anime Pixel Legends (APL)

**The fight (FACT).** Four heroes on a 2x2 grid (two front, two back) [A1]. Each attacks on its own Speed timer; every hit charges its
special, which fires by itself when the meter fills, tagged AOE or single target [A1][B2]. Player input: Pause, speed, Auto. With Auto off
you "fire your ultimates yourself" [R]. Most people farm on Auto; no reward for manual timing found [B2]. Five elements in two counter rings [A2].
- Infinite mode: every fifth wave is a boss; wave 30 can wipe a level-29 team [A1][A2].
- Losing: the run goes back to wave 1, everything kept, with the line "AWAKEN, SUMMON OR EQUIP GEAR TO GET STRONGER" [A2].
  A "Revive" is sold for 49 Robux [R].
- Bosses are the only place with fight mechanics: a nuke gauge charging 18 s in and then every 26 s; +15% boss damage every 10 s; a 10 s
  shield at 20% HP; nukes are broken by damage, interrupted by stun or freeze, or survived with shields [W][B2].
- Speed: 2x and 3x sit behind a 149 Robux pass [R]; one guide says 2x is free [P]. Conflict.

**Units (FACT).** Pull 100 gems. Standard odds: Rare 79.98%, Epic 15%, Legendary 5%, Mythic 0.02%; Mythic pity at 5,000 pulls shared across
banners [A1]. Awakening at level 60 for 5,000 gems (Mythics also need raid medals) [A2]. Two gear slots with rolled stat tiers [A1]. 14 crests rolled with tokens [A2][P]. Bond levels, food buffs and pets add stat layers [P]. Heroes cannot be traded; pets, gear and eggs can [G].

**Gates and clocks (FACT).**
| Mode | Structure |
|---|---|

| Raids | Three bosses, three difficulties (team power 20k to 135k), up to 4 players; top tier cleared in 30 to 60 s [W][B2] |
| World Boss | 00:00, 06:00, 12:00, 18:00 UTC on every server; 60 minutes or 35B shared HP; personal damage tiers 500K to 250M give 1 to 5 loot bags; top 10 get 2 to 5 extra; if it escapes you keep half [W] |
| Boss Rush | Hourly, ten bosses in a row; a wipe ends it [W] |
| Elemental Rush | 3 wins a day, needs a key (0.1% per infinite wave) and a team of one element [W] |
| Guild | Shared boss with three loot bags a day [B2][GG] |
| Secret boss | 0.5% chance at any wave start, FIGHT or IGNORE [W] |

**Multiplayer (FACT).** 24-player servers [R]. In a party raid each player brings ONE hero and the leader fills empty slots [B2]. Friends
in the server: +5% gems each, up to 20% [GG]. Auction house from level 50, timed bidding [G].
Live duels are named on the page [R]; how they work: NOT VERIFIED.

**Offline (FACT).** Offline rewards scale, in rate and in storage, with the highest stage cleared [GG]. Cap in hours: NOT VERIFIED.

**Codes and cadence (FACT).** Three numbered updates in five weeks. Codes are named after player-count milestones (40KCCU to 310KCCU),
gated by level 30 to 55, and five live ones total 1.4M gems, which is 14,000 pulls [GG][B3]. One code followed "an unexplained reset" [B4].

**Money (FACT, [R]).** Passes: Skip Summon Animation 99, Instant Crest Roll 99, 2x Speed 149, two storage passes 149, VIP 199
(+25% gems, 500 a day, gold tag), 2x Drops 399. Products: gems 79 to 999, bundles 99 to 1,999, Revive 49, Guild Boss Reset 100, Skip
Incubation 28, skins 399 to 599. Top Earning rank 7, Top Playing rank 1 [T].

**Complaints (FACT that they were reported, [B4]).** The paid summon skip is the top one. Summon luck. Guides pushing second accounts. Unpublished drop rates. The like share fell from 97.4% (8 Dec) to 93.4% (14 Dec) [B4][R]. Lag or "boring combat" complaints: NOT VERIFIED, none found.

**Tracker signals (FACT, [T]).** Average session 60.6 minutes (99th percentile). Favourites per 1,000 visits: 49th percentile. Top
Revisited rank 29.

**Why players stay (GUESS, ranked).**
1. The fight needs nothing from you, so the game is left open. A 60-minute session with revisit rank 29 reads as "left running", by people or bots, more than "loved".
2. Six clocks of different lengths mean something is always nearly ready.
3. Many lottery tails (0.02% Mythic, 0.01% Secret gear, 0.5% secret boss, 0.1% key): any wave can be the lucky one.
4. Free currency by the million through codes, gated by level: codes are a goal and a shared countdown.
5. The wipe to wave 1 is a small prestige: early waves fly, then the same wall asks for one more upgrade.

The fight itself is not the reason. No source praises it.

## 2. Comparable loops

| Game | Fight input | Pacing (FACT) | Co-op |
|---|---|---|---|
| Clicker Heroes | Click, plus cooldown skills | 10 kills a zone, boss every 5th zone on a 30 s timer [C1] | Clan raid |
| AFK Arena | Five heroes auto-attack; "the only input needed being to choose if/when to trigger their special attack", with an AUTO button [D1] | Boss every 5 stages; chest fills for 12 hours; sessions from 5 minutes to an hour, twice a day [D2] | Guild hunt: two attempts each at a timed boss, reward by damage [D1] |
| Legend of Mushroom | None in fights; the player opens lamps and chooses gear, skills, pals | 1 to 2 hours of lamps a day; 11 systems opened over 14 days [D3] | Guild raids "fully idle" [D3] |
| Nonstop Knight | Auto move and attack, a few skill buttons | Ascension and pets added in soft launch [N] | Tournaments |




**(a) Active input.** No measured retention figure for timed taps exists in anything I read (NOT VERIFIED). The pattern everywhere: the fight runs alone, ONE optional decision (when to fire a special), and an Auto switch [D1][N]. Clicker Heroes keeps
both camps with separate "idle" and "active" builds, the active one made for bursting bosses inside the timer [C2]. AFK Arena's analyst: "Flexibility over control" [D2]. GUESS: input
survives day one only where a boss timer or a nuke makes it worth it.
**(b) Companions.** Four or five at once in every hit. Faction or element sets give bonuses (25% in AFK Arena) [D1]. The summon is the
loudest moment: APL sells a skip yet "A Mythic still plays its cutscene" [R].
**(c) Co-op bosses.** Nobody is blocked in any of them. Shared HP pool or a few personal attempts, a window of an hour to days, reward by personal damage tiers plus a small top-rank bonus [W][D1]. APL's "bring one hero each" raid is the one live form.
**(d) Build expression.** Element icons, status arrows, the special's name, a larger awakened sprite, a gold tag. Players "peacock" in compare panels and "don't play for the complex gameplay" [D3].
**(e) Numbers.** Kills every 2 to 3 s (10 per zone); boss 30 to 60 s, every 5th step; one boss mechanic every 18 to 26 s; sessions of 5
to 60 minutes, twice a day. First-prestige timing: still not found.

## 3. Conclusions

**TAKE**
1. A boss every fifth wave on a visible timer, with one telegraphed nuke the player can break. It is the only fight content these games have.
2. One optional input: the captain's ultimate. It auto-fires after a short delay, so idle play loses little; a tap in the window gives a
   visible bonus.
3. Soft loss that points at the fix (their wave-1 line), but ours drops five waves, not all of them.
4. World boss on a clock with a shared pool, personal damage tiers, half reward on escape. Solo-safe.
5. Party raid where each player brings one crew member: other people's builds appear inside your fight.
6. Clocks of several lengths; codes tied to shared milestones; crew sets and elements visible in the fight.


**AVOID**
1. Selling relief from an annoyance we built (summon skip, crest roll, speed). It is their most-reported complaint.
2. Unpublished odds and 0.02% top tiers with pity 5,000 pulls away.
3. A paid revive on a loss, and a full reset to wave 1 for new players.
4. Building for hour-long idle sessions: Roblox counts at most 60 minutes a day and counts return days.
5. Economies that reward second accounts.

**OPEN**
1. Does timed input hold after day one? Nothing measured; test it ourselves with the auto-fire delay as the dial.
2. APL's offline cap, duel rules and guild-boss attempts.
3. Do real players watch the fight or leave it running?

## 4. Proposal: what a fight minute should contain (GUESS; starting values)

| Second | What happens |
|---|---|
| 0 to 40 | Five waves of about 8 s, three or four enemies each, a kill every 2 to 3 s. Crew of four auto-attacks. |
| about 20, 40 | Captain's ultimate is ready (20 s charge). A 3 s window: tap for the full move with a name banner and +30% damage; no tap, it fires plain. |
| 40 to 60 | Every fifth wave a boss, 20 to 45 s, visible timer. At 10 s it winds up a nuke for 3 s: a tap breaks it (boss stunned 2 s); ignored, the crew drops to about half HP but lives at equal power. |
| 60 | Boss chest: one loot roll with a rare tail around 1 in 200. |

Per minute: about 15 kills, 2 optional taps, 1 boss, 1 chest, 1 feed line from another player. Idle play earns about 80% of active.
Every 30 to 60 minutes the server boss. A loss costs five waves and shows
"Power 120, needed 200" with one button.

## Sources (all read 2026-12-14)
- [R] Roblox endpoints: `games.roblox.com/v1/games?universeIds=10774764208`, `apis.roblox.com/game-passes/v1/universes/10774764208/game-passes`, `apis.roblox.com/developer-products/v2/universes/10774764208/developerproducts`
- [A1] https://allthings.how/anime-pixel-legends-units-and-upgrades-guide-roblox/ [A2] https://allthings.how/anime-pixel-legends-guide-how-infinite-mode-and-story-mode-work/
- [P] https://www.pocketgamer.com/roblox/anime-pixel-legends-beginners-guide/ [W] https://www.game.guide/anime-pixel-legends/bosses
- [B2] https://www.ofzenandcomputing.com/anime-pixel-legends-boss-guide/ [B3] https://axeetech.com/anime-pixel-legends-updates/ [B4] https://axeetech.com/anime-pixel-legends-review/
- [G] https://grindnstrat.com/anime-pixel-legends-auction-house-guide/ (search summary only) [GG] https://games.gg/roblox/guides/how-to-get-gems-in-anime-pixel-legends/
- [T] https://www.rotrends.com/game/10774764208/Anime-Pixel-Legends
- [C1] https://en.wikipedia.org/wiki/Clicker_Heroes and https://blog.clickerheroes.com/clicker-heroes-boss-battle-guide-tactics-and-tips-for-success/ (search summary) [C2] https://clickerheroes.fandom.com/wiki/Builds (search summary)
- [D1] https://www.deconstructoroffun.com/blog/2019/6/6/afk-arena-puts-lilith-into-the-billionaire-club [D2] https://gamedeveloper.com/design/flexible-time-session-design-in-afk-arena (2020)
- [D3] https://deconstructoroffun.com/blog/2024/4/15/the-magic-of-legend-of-mushroom
- [N] https://www.pocketgamer.biz/the-making-of-nonstop-knight/ (2016)
