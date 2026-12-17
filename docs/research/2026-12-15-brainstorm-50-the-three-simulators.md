# Brainstorm 50: the three simulators, designed on paper (Opus 5.5, 2026-12-15, machine time 17:28 UTC; for later)
His words: "begin planning economy (not creating, that takes SUCH a long time and we need to probably create simulators etc to make that, thats for the LONG distant future before we release.)" (136). So: what each simulator takes in and prints, so that when the time comes they are quick to build. Nothing here is built now.

## 1. RUN SIMULATOR: "which wave does this build reach?" (HALF BUILT ALREADY)
- On the shelf: parts/p11-numbers-model (15 Dec): the fight's maths as ONE seeded stepper (sim.js, no DOM, node + browser), 100-run Monte Carlo in ~120-200 ms, 18 scenarios, knobs in NM.BASE (hero swings, cards on cooldowns, enemy wind-ups, the defence chain dodge -> crew save -> parry -> block -> armour -> shield -> HP).
- To add later: (a) EQUIPMENT as inputs (the six slots' stats, upgrade level, inserts, the weapon's card), (b) the endless ladder (wave N enemy HP and damage), (c) a sweep: for each gear power, the median and 10th-percentile best wave.
- Prints: a table "gear power -> best wave (median / bad luck)", the wall waves where most runs end, and how long a wave lasts (to keep his pacing: "Its still a bit TOO FAST", 108).

## 2. DROP SIMULATOR: "what does a player find per hour?"
- Starting point: core-loop 9's model (about 60 lines of Python, described in full there): reveals per hour, an odds ladder, variants, new seas unlocking.
- Inputs: the drops table (brainstorm 42 § 2: sources, rates, pity), the ONE rarity ladder (common ... calamity, § 12), the per-copy layers (quality roll, inserts count, finish chance), luck boosts, server luck, the AFK share of a raid.
- Prints per player type and per hour 1, 10, 50, 200: new items found, the chance of a first legendary/mythical/calamity, how many "new entries" per hour (core-loop 9's lesson: the odds ladder, not the item count, sets the pace after hour 10), how fast the index fills.

## 3. ECONOMY SIMULATOR: "gold and gems in and out, per day"
- Inputs: the sources and sinks of § 4 (gold, gems, scrap, pearls, keys), upgrade costs to +15, reforge and roll prices, the offline pay from the best wave (capped), the products of § 5.
- Three player types: the AFK player on PC (his player: "like 17, very smart, and on PC going afk on it all day and night to be competetive and spends some robux. But that might not be reality", 13), an active player (1 hour a day), a spender.
- Prints: days to each milestone (sea 2, the first legendary, +10 on a weapon, the top of the first story arc); the gem balance per day; what a spender can buy and how far ahead it puts him; THE F2P GAP (how far the best never-paying player is behind the best spender after 7 and 30 days): the number behind his F2P board (13).
## Rules for all three
- Seeded and repeatable; one file of knobs each; a table printed in plain words; run in seconds in node.
- They check the PLAN, they never decide taste: he judges how it feels.
## When
After the fight page's finish line and equipment on the fight page; before any prices are set. His order (136): "thats for the LONG distant future before we release".
