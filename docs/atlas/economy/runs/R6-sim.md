# R6: THE PLAYER'S STORY + A ROUGH SIMULATION (brief 284, run R6, Opus 5.5, 2026-12-17)

His words: "numbers can get tuned later in a MULTIPLE DAY simulation, WIDE-game testing with several of my friends, likely in a month or something" (284); "We have to monetize ALOT." (275); "On the leaderboard page you have a F2P page so you can see players who've never spent robux and how far they are" (13); on fishing feeding the fight: "you get tons and tons and TONS of pearls ... craft or purchase a FIGHTING game pearl which ties the fishing into the rest of the game" (139).

Lens: walk real players through the v1 numbers (docs/atlas/ECONOMY-B.md) and let a script find what piles up and what hits a wall, so the friends test in a month starts from numbers that are already roughly right.

**Labels.** [SIM] printed by `sim.py` (median of 60 simulated players, 90 days, seed 284). [B] a number from ECONOMY-B. [MODEL] from `fight/lab/reveal4v2/model.js` (chest, rarity and grade odds, weapon damage). [GUESS] mine. Everything here is a rough model: the sea difficulty curve, the power formula and the players' spending choices are my guesses, so **trust the RATIOS (what piles, what blocks, who is how far ahead), not the exact days.**

---

## 0. The simulation, in short
`docs/atlas/economy/runs/sim.py`, standard library only, runs in ~15 s.
- **Five players:** FREE-CASUAL (0.6 h a day, skips 30% of days), FREE-NORMAL (B's baseline: 1.5 h + an 8 h AFK claim), FREE-GRINDER (4 h), PAYER-$30 (normal play; STARTER, VIP, DOUBLE DOUBLOONS, the TIDE PASS, CAPTAIN'S CLUB and a 399 SACK of gems a week: ~3,300 Robux in month 1), WHALE-$200 (2.5 h; everything + a KRAKEN'S HOARD every week: ~22,000 Robux in month 1). Session length varies every day (random, weekends x1.4).
- **Every day:** AFK claim at 30% of the active rate [B], free gems (daily 20 + quests 3 x 10 [B], pass free track, guild), 3 giant hunts, then 15-minute ticks of fighting (80%) or fishing (20%) [GUESS]. Every boss kill drops a chest with the real odds [MODEL], plus IRON, boss material and a 1-in-40 relic [B]. The player keeps the better weapon (transfer keeps the level minus 2, payers pay 150 gems to keep all) and salvages the rest [B].
- **Spending, after every tick:** temper to B with scrap, upgrade (HEAT, relics, core at +10), enchant I-III, awaken (LEGENDARY+ at +10), crew levels with doubloons the upgrade cannot use yet, rods, the SHIPWRIGHT trade-up when iron or relics block. Gems: free players reroll a MYTHICAL+ main up to A and put the rest into 10-pulls of crew; payers chase S (with LOCK, SURE HAMMER, TRANSFER); whales also buy KRAKEN'S keys.
- **Tracked:** doubloons, gems (earned vs bought), iron, scrap, relics (per boss), boss material (per boss), cores, common and rare sea goods, chests, crew mates and wasted duplicates, Robux spent. Printed: snapshots on day 1/3/7/14/30/60/90, every flow per day by source and sink, what blocked the next forge step at the end of each day, and milestone days.
- **Run it:** `python3 sim.py` (v1 as written) and `python3 sim.py --knob AFK_RATE=0.15 --knob ...` (section 4 lists the tuned set). Every knob sits in one dict at the top (COMMON rule 8).
- **Not modelled:** fruits (their power is unknown), luck potions and server luck, the restricted-region branch, trading, events, the guild boss, endless-stage luck, retention. The sea curve (power needed for sea s = 100 x 1.17^(s-1), at least 30 min a sea) is a [GUESS]: there is no fight-power model of the economy yet.

---

## 1. The stories (v1 numbers as written)

### The free player (FREE-NORMAL: 1.5 h a day + one 8 h AFK claim)
**Day 1 [SIM].** About 54 boss chests in his first 1.5 h. A LEGENDARY drops in the first hour (the odds give ~1 LEGENDARY and ~0.2 MYTHICAL per hour of fighting [MODEL, CALC]), so he ends the day with a **LEGENDARY C at +1**, sea 2, 74 gems, 110 scrap. Every upgrade so far was certain. He has not rerolled: his gems wait for a better weapon.
- What feels great: a gold weapon on day 1 and a chest every 100 s.
- What feels off: within one session the rarity ladder is half climbed. COMMON to EPIC are gone forever after hour one.

**Week 1 [SIM].** Day 2 brings a **MYTHICAL**. By day 3 a drop hands him **grade A for free** (36 chests an hour with 10% A-or-better [MODEL] = ~3.6 A-grade drops per hour, so the A reroll target is reached by drops, not gems). Day 7: **MYTHICAL A +5 with enchant I, sea 16**, 268 gems, 3,550 scrap, 18 relics, 18 cores, 226 boss material.
- His wall is **doubloons**: a MYTHICAL costs x8 the RARE table [B], so +6 alone is 172,800 doubloons; the 14 relics and 20 cores he holds have nothing to do.
- **AFK pays more than playing:** his AFK claim brings 136k doubloons a day against 76k from his fights [SIM, flows]. The 8 h of sleep at 30% beat his 1.5 h of play.

**Month 1 [SIM].** Day 24: **+10**. Day 27: **enchant III**. Day 30: **MYTHICAL A +10, enchant III, sea 35**, ~690k doubloons (9.8 hours of savings), 344 gems. His first 10-pull of crew comes around day 19 (900 gems saved); his first LEGENDARY crew mate around day 30.
- **Piles:** 20,000 scrap (he needs 750 per new main), 78 cores (used: 1), 74 relics (B calls relics "the tightest material"), 1,000 IRON, 1,600 boss material.
- **What next:** only AWAKEN is left, and a MYTHICAL star costs 2 M, 4 M, 8 M ... [B x2]. From day ~30 the end-of-day blocker is "awaken: doubloons" on 53% of days. By day 60 he holds **3.6 M doubloons = 49 hours of savings**, more than twice B's own alarm (20 h, B section 8).
- A **CALAMITY** arrives around day 38 (median). B says one drops free "~every 9 days of play"; the model's odds give 0.013% of chests = about **1 per 210 play-hours**, ~50 days for him. One of the two numbers is wrong.

### The paying player (PAYER-$30: same play, ~3,300 Robux in month 1)
**Day 1.** He buys the STARTER (99): 300 gems + a LOCK. Same LEGENDARY C +1, sea 2, 224 gems.
**Week 1 (2,095 Robux, ~$21).** VIP (349), DOUBLE DOUBLOONS (299), the TIDE PASS (449), the CAPTAIN'S CLUB, a 399 SACK. Day 7: **MYTHICAL A +8, enchant II, sea 14**. Two sea-levels behind the free player: they push the same seas, and his lead is in the forge.
- His AFK is 16 h (VIP) x 2 (DOUBLE) = **4x the free player's night**.
**Day 12-14.** **S grade** on day 12 (rerolls + LOCK), **+10** on day 11, MYTHICAL S +10 by day 14, and already **2.0 M doubloons** in the bank.
**Month 1 (3,292 Robux, ~$33).** **MYTHICAL S +10, enchant III, awaken 1, sea 38**, crew levels at the cap (50) on both mates. **7.5 M doubloons = 105 hours of savings and rising** (57 M on day 90, 728 h). AFK is 572k of his ~860k doubloons a day (66%) [SIM].
- He is walled by **rare sea goods** for awaken (80% of days; the goods cost is my [GUESS], B names "sea goods" with no number), not by anything he can buy or play for in the fight.
- **575 gems** (~$5) went into the grade of weapons he later replaced: the grade lives on the weapon, and the next MYTHICAL/CALAMITY throws it away.

### The whale (~22,000 Robux in month 1, 56,000 by day 90)
- A LEGENDARY crew mate on day 1, S grade on day 8, +10 on day 8, CALAMITY day 23, sea 46 on day 30.
- After day 8 he has **nothing left to buy except crew rolls and keys**: 82,000 bought gems, 930 gems a day into crew rolls, **890 wasted duplicates** (the crew pool and the star cap are full) [SIM; the pool size of 6 mates per rarity is my GUESS].
- His doubloons reach 81 M (1,000 hours of savings).

### The gap (power at day 30, median, v1) [SIM]
| | FREE-CASUAL | FREE-NORMAL | FREE-GRINDER | PAYER-$30 | WHALE |
|---|---|---|---|---|---|
| power | 8.5k | 22k | 25k | 35k | 118k |
| x free normal | 0.4 | 1 | 1.1 | 1.6 | 5.4 |
| sea | 20 | 35 | 35 | 38 | 46 |
The $30 player is 1.6x ahead, a gap a free grinder nearly closes; the whale is 5x ahead, mostly through crew rolls. That is a healthy shape for "monetize ALOT" (275) next to his F2P leaderboard tab (13). The real problem is not the gap: it is that everyone's forge runs dry and their stocks pile up after week 3.

---

## 2. What piles up and what hits a wall (v1, FREE-NORMAL unless named) [SIM]

| Thing | In per day | Out per day | Day 30 stock | Day 90 stock | Verdict |
|---|---|---|---|---|---|
| DOUBLOONS | 255k (AFK 136k, fights 76k, salvage 38k, fishing 5k) | upgrade 77k, awaken 67k, crew 33k | 690k (9.8 h) | 5.3 M (74 h) | **piles from day ~30**; payer 57 M (728 h) |
| GEMS (free) | 66 | crew 60, reroll 6 | 344 | 369 | fine; ~2,000 a month [B confirmed] |
| IRON | 141 | 61 | 1,000 | 7,500 | **piles**; but blocks 13% of days in weeks 1-3 |
| SCRAP | 746 | 22 | 20,000 | 65,000 | **30x over**: nothing to spend it on after B |
| RELICS | 3.0 | ~0.2 | 74 | 249 | **piles**; B's "tightest material" never binds, because TRANSFER means a new main only re-climbs the top 2 levels, and AFK pays relics too |
| BOSS MATERIAL | 155 | 34 (enchant 7, shipwright 26) | 1,600 | 11,000 | **piles** |
| CORES | 2.7 | ~0.05 | 78 | 238 | **piles**: 3 a day, used 1 per +10 / enchant III / awaken star |
| SEA GOODS, rare | 0.6 | 0.5 | 12 | 15 | **the late wall** for awaken (my guessed cost), worse for a player who rarely fishes |
| CREW DUPES | - | - | - | 33 free / 890 whale | wasted past star 5 |

**What blocked the next forge step at the end of the day** [SIM, share of play days, v1]:
- FREE-CASUAL: doubloons 54%, iron 22%, awaken doubloons 23%.
- FREE-NORMAL: awaken doubloons 53%, doubloons 23%, iron 13%, rare goods 11%.
- PAYER: rare goods 80% (he can't buy or fight past it).
- Relics and cores: **0%**, never the blocker for anyone.

**The ten problems, worst first:**
1. **The rarity ladder is climbed in two days.** Everyone has a LEGENDARY in hour 1 and a MYTHICAL on day 2 [SIM, all profiles]. B's forge timeline ("EPIC +10 in ~6 days", "LEGENDARY ~12 days") describes weapons nobody keeps: the real mid-game main is a MYTHICAL at x8 cost from day 2. B's doubloon table must be re-anchored on MYTHICAL, and the long chase is CALAMITY + S + awaken.
2. **AFK out-earns playing.** 30% for 8 h = 2.4 play-hours, more than the normal 1.5 h session: 53% of a free player's doubloons and 66% of a payer's come from AFK. The fight is the core loop (78, 79, 91); the economy rewards not fighting.
3. **VIP x DOUBLE DOUBLOONS = 4x the AFK night**, so a $30 player's doubloons explode (105 h of savings on day 30, 728 h on day 90). Doubloons lose their meaning for exactly the players who paid for more of them.
4. **Scrap, cores, relics, boss material, iron all pile** (table above). Five of B's eight resources have no sink after the first weeks, so they are a number that only goes up.
5. **The doubloon sink after +10 is only AWAKEN**, at x2 / x4 for MYTHICAL / CALAMITY (a CALAMITY star 5 = 64 M). The free player saves for weeks towards one star with nothing in between. Crew levels (1.9 M per mate for all 50 levels [B]) are maxed by a payer in ~2 weeks.
6. **Grade A is free; only S costs.** Drops give A-or-better 3.6 times an hour, so B's "A from anywhere = 500 gems" is a product nobody needs past day 3. The gem value is all in S (2,000 gems expected) and the LOCK.
7. **Gems and materials vanish on a weapon swap.** Grade gems: 100 (free) to 650 (whale) wasted per 90 days. Enchants: B does not say whether they move with TRANSFER; if not, 80-590 boss material is lost per player per 90 days (~5 main swaps each).
8. **The whale runs out of things to buy by day 8** (after S): crew rolls into a full pool, 890 dead duplicates.
9. **The CALAMITY "free every ~9 days" claim in B** does not match the model's odds (~50 days for the normal player; 81 days casual).
10. **Sea goods only come from fishing**, at 0.6 rare goods a day for a player who fishes 20% of the time. Good for his "ties the fishing into the rest of the game" (139), but awaken (and rods, which B prices nowhere) need real numbers, or a fighter is walled by a page he doesn't play.

---

## 3. One tuned run (to show the direction, not the final numbers)
Same script, these knobs changed: `AFK_RATE=0.15`, `DOUBLE_ON_AFK=0`, `RELIC_PER_KILL=0.01`, `CORE_HUNTS_PER_DAY=1`, `SALV_SCRAP=[0,1,2,4,8,15,40]`, `MAT_PER_KILL=0.5`, `ENCHANT_FOLLOWS_TRANSFER=1`, `AWAKEN_RARITY_MULT={4:1,5:1.5,6:2}`, `AWAKEN_RARE_GOODS=[5,10,15,20,25]`.

| FREE-NORMAL | v1 day 30 | tuned day 30 | v1 day 90 | tuned day 90 |
|---|---|---|---|---|
| weapon | MYTH A +10, ench III | MYTH A +9, ench II | CALAM A +10, ench III, awaken 2 | CALAM A +10, ench III, awaken 1 |
| doubloons (hours of savings) | 690k (9.8 h) | 221k (3.7 h) | 5.3 M (74 h) | 1.7 M (22 h) |
| scrap | 20,000 | 2,800 | 65,000 | 9,300 |
| cores / relics | 78 / 74 | 27 / 16 | 238 / 249 | 76 / 56 |
| boss material | 1,600 | 570 | 11,000 | 3,500 |
| AFK share of doubloons | 53% | 38% | | |

| Milestone (median day) | casual v1 / tuned | normal v1 / tuned | payer v1 / tuned | whale v1 / tuned |
|---|---|---|---|---|
| main at +10 | 59 / 87 | 24 / 36 | 11 / 16 | 8 / 12 |
| enchant I | 3 / 46 | 2 / 19 | 2 / 2 | 2 / 2 |
| grade S | - / 86 | 76 / 39 | 12 / 12 | 8 / 7 |
| awaken 1 | - / - | 39 / 56 | 26 / 21 | 15 / 15 |
| payer doubloons day 90 | | | 57 M / 12 M | 82 M / 18 M |

Read: the piles shrink 3-7x and the payer's doubloon flood falls ~5x, while every milestone still arrives. Two things went too far: **enchant I is now day 19 for a normal player and day 46 for a casual one**, too late for the first visible magic, so enchant I needs a cheaper material price (below). **Scrap still piles** (112 in, 9 out a day): the fix there is a sink, not only less income.

Checked: the same tuned set plus enchant costs 15/120/300 material puts **enchant I back on day 2-3 for every profile** (casual 3, normal 2), enchant III day 50 (normal) / 34 (payer) [SIM, 40 players]. The grade-S days move between runs (39-58 for a free normal player) because the free gem script spends on crew first: read them as noise, not as a tuning effect.

---

## 4. Numbers to tune, and by how much (all [GUESS] until the friends test)
| Knob | v1 | Change to | Why (the sim's evidence) |
|---|---|---|---|
| AFK rate | 30% of active | **15%** (8 h = 1.2 play-hours) | AFK must pay less than a normal session; v1 AFK = 53-66% of doubloons |
| DOUBLE DOUBLOONS | x2 on all play | **x2 on fights and fishing only, not AFK** | with VIP it made the night 4x; payer savings 728 h |
| AFK pays relics, cores, boss material | yes (implied) | **AFK pays doubloons, IRON and chests only** | boss things should need the boss |
| UPGRADE cost anchor | RARE = 1 | **MYTHICAL = 1** (rescale the table so MYTHICAL +10 ≈ today's LEGENDARY: ~1.7 M); RARITY_COST_MULT [.1,.15,.25,.4,.6,1,1.6] | mains are MYTHICAL from day 2 |
| Salvage scrap | ~6 per chest | **~1.5 per chest**, plus a scrap sink: LOCK craft for everyone (300 → 150 scrap, no daily cap) and scrap into fishing bait | 30x surplus |
| Giant hunts | 3 cores a day | **1 core a day** (3 hunts, 1 core per 3 wins) | 2.7 a day in, ~0 out |
| Relic chance | 1 in 40 kills | **1 in 100**, and upgrade relics **1/1/2/2/3** at +6..+10 | 249 relics on day 90, never a blocker |
| Boss material | 1 per kill | **0.5 per kill**, with enchant I at **15** material (was 40), II 120, III 300 | 11,000 stock; but enchant I must stay day 1-3 |
| Enchant on TRANSFER | not stated | **moves with the weapon (free)** | up to 590 material lost per player |
| Awaken rarity multiplier | x2 MYTH, x4 CALAM | **x1.5 / x2** | a CALAMITY star 5 at 64 M is ~10 months for a normal player |
| Crew level cost | 1,500 x L | **4,000 x L** (~5 M per mate to 50) | payer maxes two mates in 2 weeks |
| Crew duplicates past star 5 | wasted | **become CREW SCRIP** (a fixed shop of mates: pick the one you want after N dupes) | 890 dead dupes for a whale |
| Grade reroll target | B prices "A from anywhere" | **drop the A pity (30 marks)**, keep the S pity (100); A is free from drops by day 3 | the A pity never fires |
| CALAMITY "free every ~9 days" (B) | 9 days | **correct to ~50 days at 3.9 play-hours**, or raise the Kraken's/Deep-Sea CALAMITY step if 9 days is the intent | B vs model mismatch |
| Rod/awaken sea goods | none / guessed | **price them** so a fighter needs ~1 fishing hour per awaken star | the late wall sits on a page he may not play |
| Doubloon alarm | 20 h of savings | keep; the tuned run still crosses it at day 90 (22 h): **one more doubloon sink** for month 2+ (section 6) | |

---

## 5. The seven questions, from the player's story

**1. ITEMS AT SCALE.** The sim says the danger is not too few items but **too many piles**: each new boss adds a material, a relic and a pile. Template so a new boss fits by itself: (a) the boss drops **its material at 0.5 per kill**, IRON 1, its relic 1 in 100, from the same table; (b) its tier (and the number in its costs) comes from its SEA BAND, never from the boss: sea 1-10 = tier 1, 11-25 = tier 2, and so on; (c) one enchant line per boss, costs read from the tier; (d) materials stack under ONE row per sea band in the hold, so 100 bosses show as ~8 rows; (e) the SHIPWRIGHT turns any old material into the next band's generic one automatically if you tap "TIDY HOLD". Measured need: one boss's enchant line uses ~435 material [tuned]; at 0.5 per kill that is ~24 play-hours of one boss: a week of "go back to him".

**2. WHAT GETS USED WHERE (and where the sim found nothing).** Doubloons: upgrade, enchant fee, crew levels, awaken, rods, shipwright, (proposed) set forging. IRON: upgrade, forged gear. Boss material: enchant, forged gear (proposed), trade-up. Relics: upgrade +6..+10, enchant II-III. Cores: +10, enchant III, awaken. Scrap: temper, LOCK craft, (proposed) bait. Sea goods: rods, bait, awaken, the fishing-to-fight "FIGHTING PEARL" (his 139). Gems: rerolls, rolls, keys, potions, LOCK, SURE HAMMER, TRANSFER, storage. **Sinks the sim showed as idle: scrap past B, cores, relics.** Each needs a second use or a smaller income (section 4).

**3. REROLLS AND GEMS.** The sim's surprise: **A is free** (drops give it by day 3), so the TIDE is an S machine. Keep 50 gems a reroll [B]; S at ~40 rerolls = 2,000 gems; S pity at 100 rerolls [B]. Free: TEMPER to B with scrap (sim: done within hours, never a wall). Fix the waste: **TIDE MARKS belong to the player, not the weapon** (already true in B; say it on screen: "your marks carry to your next weapon"), and rerolling is offered only on a weapon at +6 or more (a soft "this one is worth it" hint). Fruit roll 75, crew roll 100 [B] are fine; the free player's ~2,000 gems a month buys two crew 10-pulls, which was the right feeling in the story (first LEGENDARY crew around day 30).

**4. LUCK.** From the story: rarity comes too fast already, so **bought luck must not touch the low rarities**, only the steps that are still rare after day 2: the MYTHICAL and CALAMITY steps, the variant (SHINY/GILDED/ABYSSAL), and the fishing depth/second luck. Luck should NOT touch the grade reroll: S at 2,000 gems is the cleanest paid chase, and luck on it would halve it silently. Sources: the endless stage bonus (191), potions, server luck, VIP/LUCKY FLAG, events. Show: LUCK xN with the live table, as the decisions say.

**5. WHY PEOPLE TRADE.** The sim gives a hard reason: **different players pile different things.** At day 90 the grinder holds 3,200 common sea goods, the casual 200; the fighter's boss material piles while his awaken waits on rare sea goods he doesn't fish. A fisher has goods and no boss glass; a fighter has glass and no goods. That is the market: earned materials only, bound items stay bound [B 7]. Keep trades on stacks, with the fee in doubloons, which is also the month-2 doubloon sink the sim says is missing.

**6. THE FORGE.** The sim says the forge has a big hole from day ~25 to day 90: after +10 and enchant III there is only awaken. **Forged gear fills it:** HAT, COAT, CHARM made from one boss's material + IRON + doubloons, three pieces from one boss = a set effect you can see (the boss's colour on the captain). Sized from the tuned pile: a set at ~3 x (150 material + 300 IRON + 400k doubloons) eats about one week of a normal player's surplus, so a set per boss is a 1-2 week goal, and 50 bosses are years of sets. Gear also gives the old seas' materials a use.

**7. WHAT I WOULD CHANGE in v1:** section 4 (AFK 15%, DOUBLE not on AFK, MYTHICAL as the cost anchor, smaller core/relic/scrap income, enchant follows transfer, cheaper awaken multipliers, crew scrip, drop the A pity). **My three boldest ideas:**
- **THE MORNING HAUL.** AFK pays CHESTS, not coins: you come back to a pile of chests on the deck that open one after another (QUICK OPEN skips the small ones). The night stays exciting, the reveal is the reward, and doubloons only come from fighting and fishing, so the fight is the money (fixes problems 2 and 3 at the root).
- **SCRAP BUILDS THE SHIP.** The pile no one can spend becomes the ship you sail: scrap (and old-sea materials) buy hull, sail and figurehead stages, seen on every page and on the captain's card. A free player's 65,000 scrap becomes a famous ship; it is a pure, visible sink that sells nothing random.
- **THE FRIENDS-TEST KIT.** Before the multi-day test (284), ship two things: a hidden "LEDGER" overlay showing each player's income, spend and hours-of-savings per currency live, and a save export the sim can read (`sim.py --from-save`). Then each test day ends with: what piled, what walled, which knob moves. The friends find the feeling; the ledger finds the numbers.

---

## 6. What I did NOT check (weakest first)
1. **The sea curve and the power formula are mine.** Sea timing (sea 15 on day 7, a cap near sea 40-47) could be off by weeks; the piles and blockers depend far less on it.
2. **The player's choices are scripted.** Real players hoard, waste and quit; retention is not modelled at all.
3. **Fruits, luck potions, server luck, events, the guild boss and trading** are not in the sim.
4. **Sea goods costs** (rods, awaken goods) are my placeholders; B gives none.
5. **The crew pool** (6 mates per rarity) is a guess, so the whale's dupe count is too.
6. I did not read the other runs (brief rule). Their numbers may change mine.

Files: `docs/atlas/economy/runs/sim.py` (re-run: `python3 sim.py`, ~15 s; the tuned set is in section 3). Sources: ECONOMY-B.md, ECONOMY-A.md (names), STORE-CATALOGUE.md (packs, passes), DECISIONS.md (luck, AFK, Tide), model.js (odds), OWNER-LOG entries 13, 139, 275, 284.
