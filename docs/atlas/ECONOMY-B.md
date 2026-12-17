# ECONOMY B: the numbers and the rules (brief 282, RUN B, Opus 5.5 helper, 2026-12-17)

His words (282): "Gems, what are gems for? What is even the currency for the game? ... Are we going to add ITEMS aswell, used to upgrade, enchant or forge weapons later on too, perhaps that can be trading aspect of the game later on too?" and "You should be able to buy fruit rerolls, and crew rerolls, and gems." (282); "We have to monetize ALOT." (275).
Binding: DECISIONS 02:38, 02:44, 02:51, 03:17 (keys with odds, fruit shop, premium pass with power, rerolls can go worse, LOCK charm, AFK cap 8 h / VIP 16 h, revives probably not at all, crew rolls sold). STORE-CATALOGUE.md is the price list I balance against; where I change one of its numbers I say so and why.

**Names.** RUN A invents the names and the look. Mine are WORKING names so the tables can be read: DOUBLOONS, GEMS, SCRAP; IRON, RELICS, CORES, SEA GOODS, TIDE MARKS. Swap in RUN A's names when merging.
**Labels.** [R] Roblox's own docs (paid-random-items page re-read today, quoted below). [3P] third-party guide found today by web search. [FACT] a project file. [CALC] my arithmetic on the numbers in this file (script: scratchpad eco.py, re-runnable, results pasted). [GUESS] my number, not verified. **Every price, rate and drop chance below is a [GUESS] unless labelled otherwise.** All prices are knobs in one place (COMMON rule 8).
**Baseline player used everywhere:** 36 boss chests an hour of play [FACT: chain-sim planning rate], sea 15 ("mid-game"), 1.5 h active a day + one 8 h AFK claim [GUESS]. AFK pays 30% of the active rate [GUESS], so a normal day = 1.5 + 2.4 = **3.9 "play-hours"** [CALC].

---

## 1. THE THREE CURRENCIES

| | DOUBLOONS (soft) | GEMS (hard) | SCRAP (salvage) |
|---|---|---|---|
| For, in one sentence a 10-year-old gets | "Gold you win by fighting; you spend it to make your stuff stronger." | "Shiny gems for luck: rolls, rerolls and keys. You get a few free every day, or buy more." | "Break a weapon you don't want and you get scrap; scrap fixes your grade up to B, for sure." |
| Comes from | every wave, every boss, fishing, salvaging weapons, AFK | Robux packs; free: daily, quests, pass free track, guild | salvaging weapons; +5 per grade reroll |
| Goes to | forge (upgrade, enchant, awaken), crew levels, fishing gear, market fee (later) | grade rerolls, fruit rolls, crew rolls, keys, luck potions, LOCK charms, SURE HAMMER, storage, upgrade transfer, shop fruits | TEMPER (sure +1 grade step, F up to B), crafting a LOCK charm (1 a day) |
| Robux? | never sold. Boosted only by passes (DOUBLE DOUBLOONS, BUY A ROUND). Buys nothing random | yes, the only currency Robux buys | never sold, never bought |
| Tradeable later? | used as the market price, not traded directly | never | never |
| On screen | top strip | top strip | ARMORY only (a third number on the top strip is clutter) |

**Why three and not two.** 36 weapons an hour [FACT rate] means ~860 weapons a day for a heavy player; something must eat them, or the hold fills and the chest moment turns into a chore. Salvage pays SCRAP, and SCRAP is the only thing that turns "junk" into a certain result. It is also the restricted-region answer for grades (section 6) and it makes every reroll leave something behind [R non-zero benefit].

### 1b. The old money, folded in (FACT: the brief's list)
| Today | Becomes |
|---|---|
| Beli (shell top strip) | DOUBLOONS (another show's money word goes) |
| fight coins (separate wallet) | DOUBLOONS (one wallet: the fight finally persists) |
| fishing coins | DOUBLOONS (fishing pays into the same wallet; no swap when you change page) |
| pearls (fishing bubble upgrades) | a SEA GOOD (material), spent on rods and on enchants |
| dice (daily rerolls) | gone; the DAILY page pays gems (and on day 7 a key) |
| reroll stones | gone; a reroll costs gems directly (one less thing to explain) |
| LOCK charm | a consumable ITEM (gems, a rare drop, or 1 a day crafted from scrap) |
| chest keys | ITEMS (gems, daily day 7, pass) |

---

## 2. ITEMS / MATERIALS (four tiers + event)
Rule: UPGRADE uses a GENERIC material (so any boss feeds it); ENCHANT uses ONE boss's material (so you go back to that boss). Gems never buy materials (keeps the trade layer clean later, section 7).

| Tier | What (working names) | Drops from | Rate (baseline) | Used for |
|---|---|---|---|---|
| 1 IRON (generic) | one kind | every boss kill 1; salvage of EPIC+ 1-3 | ~45 / h [CALC: 36 + salvage] | upgrade +1..+10 |
| 2 BOSS MATERIAL (one per boss) | Warden's rivet, Bishop's censer ash, Moray's lantern glass, Old Lance's tusk shard, one per new boss | that boss only, 1 per kill; 2 per kill when you REPLAY a sea you have cleared (FARM) | 36 / h on its sea, 72 / h farming | enchant ranks I-III |
| 3 RELIC (one per boss) | the boss's heart piece (the Moray's lamp-heart ...) | that boss, 1 in 40 kills | ~0.9 / h | upgrade +6..+10 (any relic), enchant II-III (that boss's) |
| 4 CORE (one per giant) | the Lantern Maw's core ... | giant hunts: 1 per win, 3 hunts a day free | 3 / day | upgrade +10, enchant III, awaken |
| SEA GOODS | pearl, kelp rope, abyss coral, (fishing's own list) | fishing; rarer goods at deeper water | ~40 common, ~2 rare per fishing hour [GUESS] | rods/bait (fishing), the SEA enchant line, awaken |
| EVENT | Dread Tide material (one per event) | the event only | event-sized | the event's enchant and looks; never needed for base power |

**Why farm a boss again:** its enchant (only its material makes it), its relic for upgrades, and FARM pays double. A new boss = a new material + a new enchant + a new relic: content that fills the forge every time a boss ships.
**Old materials piling up:** the SHIPWRIGHT trades up 10 of any boss material -> 1 IRON, 20 IRON -> 1 RELIC of your choice (a doubloon fee each). A sink for the early seas' leftovers and a pity path for unlucky relic drops.

---

## 3. THE FORGE (inside ARMORY, when you look at a weapon)
No timers anywhere: nothing waits, so nothing is sold as a "speed-up" (honest, and one less pressure trick).

### 3a. UPGRADE +1..+10 (doubloons + IRON; relics and a core at the top)
Base costs are for a RARE weapon; multiply by rarity: COMMON 0.25, UNCOMMON 0.5, RARE 1, EPIC 2, LEGENDARY 4, MYTHICAL 8, CALAMITY 16 (doubloons and IRON). Damage per level +6% of base [GUESS].

| Level | Doubloons (RARE) | IRON | Relic / core (on success only) | Success | Expected tries [CALC, with HEAT] |
|---|---|---|---|---|---|
| +1..+5 | 600 x L² (600 / 2,400 / 5,400 / 9,600 / 15,000) | 4 x L | - | 100% | 1 |
| +6 | 21,600 | 24 | 1 relic | 80% | 1.22 |
| +7 | 29,400 | 28 | 1 relic | 65% | 1.45 |
| +8 | 38,400 | 32 | 2 relics | 50% | 1.77 |
| +9 | 48,600 | 36 | 2 relics | 40% | 2.06 |
| +10 | 60,000 | 40 | 2 relics + 1 core | 30% | 2.44 |

- **A fail never drops a level and never breaks the weapon** (the game never takes your weapon; The Forge on Roblox drops a level on a fail [3P gamewith], we do not). A fail costs the doubloons and IRON of that try, keeps the relics/core, and adds **HEAT +10%** to the next try (shown on the anvil; resets on success).
- **Totals [CALC]:** RARE +0 -> +10 = ~417,000 doubloons, ~360 IRON. EPIC x2 = ~834,000 / ~720. LEGENDARY x4 = ~1.67 M / ~1,440.
- **Time at baseline [CALC]:** income ~35,000 doubloons per play-hour (section 5) -> EPIC +10 ~24 play-hours = **~6 days** for a normal player; LEGENDARY +10 ~48 play-hours = **~12 days**; IRON is never the wall (EPIC ~16 h).
- **SURE HAMMER (gems, FIXED, not random):** this try cannot fail. +6: 60, +7: 100, +8: 160, +9: 240, +10: 400 gems. A sure result is a direct purchase, so it carries no paid-random load [R: a guaranteed outcome is the allowed alternative]. All five = 960 gems: about two weeks of free gems, or ~$8-12 [CALC].
- **TRANSFER when you replace the weapon:** free route keeps the + level minus 2; gems route (150 gems) keeps it all. Without transfer, every new drop would make upgrading feel wasted.
- **Restricted regions:** upgrade with doubloons is random with in-game currency; the policy's exemption wording names only actions "that [do] not involve the payment of Robux or other in-game currency" [R]. Safest reading: for players where `ArePaidRandomItemsRestricted` is true, the anvil always succeeds and charges the EXPECTED cost of that level (the table's tries x the cost), which is Roblox's own "direct, guaranteed purchase priced based on the expected value" treatment [R].

### 3b. ENCHANT (a boss's power in your weapon; it must be SEEN)
One enchant slot (two from MYTHICAL). Deterministic: you choose the boss, pay, you get it. No random layer here on purpose: stacked random layers on one item are what players hated most in the research (Genshin artifacts) [FACT: research 12-15 Q1].
| Rank | Cost | What it shows (RUN A draws the looks) |
|---|---|---|
| I | 40 of that boss's material + 20,000 doubloons | the glow on the blade (e.g. lantern glass: green ghost-fire on hit) |
| II | 150 material + 2 of that boss's relics + 80,000 | + a trail on every swing |
| III | 400 material + 5 relics + 1 core + 250,000 | + a death effect on kills; the effect's power doubles |
Time to rank III on one boss [CALC]: ~5.5 h farming its sea (material) and ~5.5 h of relics: a reason to go back for a week. Swapping enchants replaces the old one (no refund): a steady material sink.

### 3c. REROLL GRADE = THE TIDE (gems; replaces; CAN go worse, his 275/278)
- One reroll 50 gems, x10 450 (catalogue prices kept). Table = the drop table: F 15, E 20, D 22, C 20, B 13, A 7.5, S 2.5 % [FACT chain-sim GRADE_P].
- **TIDE MARKS (pity, disclosed):** every reroll that lands below A adds a mark; at 30 marks the next reroll is A or better; at 100 rerolls without an S the next is S. Roblox: a pity that changes at a threshold must "disclose the number of purchases required" [R]. P(no A+ in 30) = 4%, P(no S in 100) = 8% [CALC], so pity is a ceiling, not the usual path. It gives every parent and every player a true "the most this can ever cost": 1,500 gems for A, 5,000 gems for S.
- **Expected costs [CALC, 200k simulated chains]:** any grade -> A or better: 10 rerolls = 500 gems. Any grade -> S: 40 rerolls = 2,000 gems. A -> S with a LOCK on every try at 120 gems: ~6,300 gems.
- **I change the LOCK price: 120 -> 40 gems.** At 120 the math says a player chasing S should never lock (no lock: 2,000; lock: 6,300), so the product only ever sells to people who don't do the math. At 40 a locked chase costs ~3,400 [CALC]: a fair price for "I keep my A whatever happens". LOCK is consumed only when it saves you; its "KEEP CURRENT: n%" line shows in Details while it is on [R live odds].
- Every reroll also pays +5 SCRAP: a worse grade still leaves something [R non-zero benefit].

### 3d. TEMPER (scrap; SURE +1 grade step, up to B only)
F->E 50, E->D 100, D->C 200, C->B 400 scrap = 750 from F to B. Scrap income ~216 / h [CALC: 6 scrap per chest x 36], so **F -> B in ~3.5 play-hours, free, certain.** A and S are only ever rolled (a drop or THE TIDE), which keeps the chase where the money is and keeps the free floor at "B, guaranteed". Also: craft 1 LOCK charm a day for 300 scrap.

### 3e. AWAKEN (the endgame doubloon sink; LEGENDARY and up, at +10)
Five stars, each a visible change to the weapon's special move. Star 1-5: 1 M / 2 M / 4 M / 8 M / 16 M doubloons x (LEGENDARY 1, MYTHICAL 2, CALAMITY 4) + cores (1/2/3/4/5) + sea goods. A LEGENDARY to star 5 = 31 M doubloons = ~190 play-hours at sea-100 income [CALC]. This is what stops doubloons piling up at the top (section 8).
FUSE (two weapons -> one): LATER, earned inputs only, deterministic; a paid fuse with a chance is a "combination item" [R] and would add a compliance build for little.

---

## 4. CREW AND FRUITS, in the economy
- **CREW ROLL (his 282: crew rerolls are sold):** 100 gems, x10 900 (x10 guarantees one EPIC+). Odds [GUESS]: RARE 70, EPIC 25, LEGENDARY 4.5, MYTHICAL 0.5 %. Pity disclosed: LEGENDARY+ at 80 rolls. Expected rolls per LEGENDARY+ = 20 = ~1,900 gems [CALC]. Duplicates star a mate up (5 dupes to star 5): the dupe sink. Crew LEVELS cost doubloons (level L: 1,500 x L, 50 levels = ~1.9 M per mate [CALC]).
- **CREW SLOTS (mine to decide, his 282 doubt):** 2 on deck now; **slot 3 free at sea 12** [GUESS], or now with the CREW SLOT pass (399, the catalogue's 4th-slot pass re-aimed at slot 3). **No 4th slot:** captain + 3 is already four figures in a thin fight band [FACT GAME-REFERENCE 7], and he worried it crowds the page.
- **FRUIT ROLL:** 75 gems, x10 675 (catalogue). The ROLLS page owns the odds. FRUIT SHOP: gem prices = Robux prices (catalogue) so neither route is a trap.
- **REVIVES:** none (his 282). The catalogue's SECOND WIND charges are dropped from every table here.

---

## 5. THE FLOW: every source and sink per play-hour (baseline mid-game player, sea 15)

Doubloon income per active hour = 12,000 + 1,500 x sea [GUESS], linear on purpose (an exponential curve made sea-40 players able to max a LEGENDARY in 5 h in my first draft). Sea 15 = 34,500 from fights; salvage adds ~11,000 if he salvages what he doesn't keep [CALC: 310 per chest average x 36]; I count 35,000 total (he keeps some weapons).

| Currency / item | Sources per play-hour | Sinks per play-hour (what he would spend it on) | Balance |
|---|---|---|---|
| DOUBLOONS | fights 34,500; salvage ~11,000 (counted at ~0 because some is kept); fishing ~15,000 per fishing hour [GUESS] | main weapon upgrade ~35,000 (EPIC +10 over 24 play-h); then enchant fees, crew levels, rods, awaken | spends ~all of it for 6-12 days per main weapon; the next drop (or a crew mate) restarts the want |
| IRON | ~45 | ~30 on an EPIC climb, ~60 on a LEGENDARY | slight surplus -> SHIPWRIGHT trade-up to relics |
| BOSS MATERIAL | 36 on the current sea (72 farming) | enchants on demand; 10:1 trade-up | surplus on old seas by design; swapping enchants eats it |
| RELICS | ~0.9 | 8 per +10 climb; 2-5 per enchant rank | the tightest material: the pity is the IRON trade-up (20 : 1) |
| CORES | 3 a day (hunts) | +10, enchant III, awaken | fine until awaken, which eats them |
| SCRAP | ~216 (+5 per reroll) | TEMPER 750 per weapon F->B; LOCK craft 300 a day | ~1 weapon tempered to B per 3.5 h |
| GEMS (free) | **50 a day** (daily 20 + 3 quests x 10), not per hour; pass free track ~300 a season; guild ~400 a month [catalogue] | 1 reroll a day, or save | a free month ~2,200 [catalogue, CALC] |
| WEAPONS | 36 | auto-salvage below a rarity you pick (a setting); the hold (BIGGER HOLD pass) | the hold never fills if auto-salvage is on by default below RARE |

**A normal day (3.9 play-hours) [CALC]:** ~136,000 doubloons, ~175 IRON, ~3.5 relics, 3 cores, ~840 scrap, 50 gems, ~140 chests. In a week: one EPIC to +10, one weapon tempered to B every day, one enchant rank II, ~7 rerolls or 3-4 crew rolls of free gems.
**Nothing piles with nothing to buy:** doubloons -> forge/crew/awaken; old materials -> trade-up; scrap -> temper/LOCK; weapons -> salvage; gems -> consumables only. **Nothing is a wall:** every gem item has a free route at ~50 gems a day, B is guaranteed free, every upgrade succeeds eventually (HEAT), relics have a trade-up pity, keys' chests also drop free (Ruby ~1 an hour, Deep-Sea ~every 3 h, Kraken's ~every 28 h of play [FACT chain-sim]).

---

## 6. GEMS: exactly what they buy, and the packs against it

### 6a. The gem list (final, replaces catalogue 2b where different)
| Item | Gems | Random? | Free route |
|---|---|---|---|
| GRADE REROLL (THE TIDE) | 50; x10 450 | YES: table + TIDE MARKS in Details | free gems; TEMPER to B with scrap |
| LOCK charm | **40** (was 120) | changes the table: shown live | rare drop; 1 a day for 300 scrap |
| FRUIT ROLL | 75; x10 675 | YES | free gems; daily |
| CREW ROLL | 100; x10 900 | YES (rate-up shown in numbers) | free gems; pass tickets |
| RUBY / DEEP-SEA / KRAKEN'S KEY | 150 / 450 / 1,500 | YES (CLIMB 3b odds) | the same chests drop free |
| LUCK POTION (personal) | x2 15 min 30; x2 60 min 100; x3 30 min 120 | modifier: numbers before, live odds | pass, daily |
| SURE HAMMER | 60-400 by level | no (fixed) | HEAT pity |
| UPGRADE TRANSFER (keep all levels) | 150 | no | free transfer keeps level minus 2 |
| FRUIT STORAGE slot | 250 / 500 / 1,000 / 1,500 | no | slot 1 free |
| FRUIT SHOP fruit | 220 / 500 / 1,100 / 2,200 | no | rolls |
Gems never buy: doubloons, materials, scrap, weapons, rank, or a revive.

### 6b. What a gem costs in Robux and dollars [CALC on catalogue 2a packs]
Packs run 0.99 (HANDFUL 79 -> 80) to 0.69 Robux per gem (KRAKEN'S HOARD 3,999 -> 5,800). A player pays ~$1 per 80-100 Robux [catalogue, 3P].
| Buy | Gems | Robux (small pack .. big pack) | Rough $ |
|---|---|---|---|
| 1 reroll | 50 | 50 .. 35 | $0.35-0.60 |
| A or better from anywhere (expected) | 500 | 495 .. 345 | $3.50-6 |
| S from anywhere (expected / pity cap) | 2,000 / 5,000 | 1,980 .. 1,380 / 4,950 .. 3,450 | $14-25 / $35-60 |
| All five SURE HAMMERs | 960 | 950 .. 660 | $7-12 |
| 1 LEGENDARY+ crew (expected) | ~1,900 | 1,880 .. 1,310 | $13-23 |
| 1 KRAKEN'S KEY | 1,500 | 1,485 .. 1,035 | $10-18 |
| 1 CALAMITY from Kraken's keys (5% each, expected 20 keys) | 30,000 | 29,700 .. 20,700 | $210-370 |
Read: the everyday gem buys sit at $0.35-6 (impulse range, the field's reroll is 49-129 Robux [catalogue, API]); the chase items (S, a LEGENDARY crew) at $15-25; CALAMITY by keys is a whale number by design and must never be the only way (it drops free, ~every 9 days of play [FACT chain-sim]).

### 6c. Free gems and how a free player feels
- 50 a day = one reroll a day, or three days for a Ruby key, or a 10-pull of crew every ~18 days. A month (~2,200) = e.g. 10 crew rolls + 20 rerolls + 2 Ruby keys.
- Free player in his first month [CALC]: an EPIC main at +10 (day ~6-8), tempered to B on day 1, rolled to A with ~10 rerolls (10 days of gems), ~1 LEGENDARY crew. He sees every gem item work for him. The cheapest real pack (CHEST, 799 -> 1,000 gems) = ~20 free days: a shortcut, not a gate.
- **Two catalogue numbers I would change:** (1) VIP's daily 25 gems = 750 a month forever for a one-time 349 Robux: after month one VIP out-earns its price in gems and eats pack sales -> **10 a day**. (2) LOCK 120 -> 40 (section 3c).
- **The gem wallet split** (catalogue section 0: EARNED and BOUGHT buckets, random items spend EARNED first) stays: it is what lets restricted players keep THE TIDE and rolls with free gems. Unconfirmed by Roblox: the policy defines paid random items by Robux "directly or indirectly", including "paid in-game currency" [R]; it does not discuss split wallets.

---

## 7. TRADING (LATER) and the rules
**The rule:** weapons, fruits and crew are **bound to you**, always. The chest moment stays honest ("he pulled that", not "he bought that"), serials stay meaningful (#312 is who pulled it), and nothing Robux-touched can ever be traded in a way the policy forbids. **What trades:** earned materials (boss material, relics, cores, sea goods, event materials) and event looks that were never sold. That is the "natural trade layer" the brief names, and materials are exactly what a forge player needs from other seas.

**When it opens:** not at launch. After ~4 weeks live with a clean dupe audit (below) [GUESS]. Gate per player: sea 15, 3 days since first play, 10 h played [GUESS] (Warframe ties trades to rank, Tarkov opens its market at level 15 [FACT research 12-15 Q3]).
**How:**
1. The MARKET board: list a material stack for doubloons; 5% fee in doubloons (a sink; a 1% booth tax is reported for one big pet game [3P, one source]). Direct trades: both sides in the grid, any change re-arms a 3 s confirm, no "add later" (the classic scam [FACT research Q3]).
2. Daily trade count: 10 + 1 per 5 seas [GUESS]. New materials are trade-locked 24 h (the window to catch a dupe before it spreads).
3. Every BOUND flag is set at birth: anything from Robux, bought gems, the premium pass track, keys, or a bundle is bound forever. Only earned-from-play stacks trade.

**Roblox rules for trading [R]:** check `PolicyService:GetPolicyInfoForPlayerAsync()` per player; where `IsPaidItemTradingAllowed` is false, "creators must not allow them to access the ability to trade the resulting outcome of a paid random item or other paid items". A DevForum answer recommends switching trading off entirely for those players [3P DevForum, not official]; I do that (simplest, safe). Community Standards: no off-platform sales of game items, no gambling with items of value [FACT research 12-15 citing about.roblox.com]. So: no coin-flip trades, no wagers, no "trade for Robux".
**Anti-dupe (the thing that kills trading economies: MM2 and New World had to shut trading [FACT research Q3]):** server-authoritative inventory; one UID per stack-change log; session lock on the save; a trade is one record with an ID, applied to both saves idempotently (re-applying the same ID does nothing); a nightly audit per material: total held + total spent = total ever minted; a kill switch that freezes the MARKET in one flag.

---

## 8. INFLATION (what grows, what stops it, what we watch)
- **Doubloons** are the risk: income rises with the sea, old costs do not. Brakes: (1) income is LINEAR in the sea, not exponential; (2) costs scale with RARITY (x2 per tier) and anything can drop from sea 1 [FACT HIS-TASTE B], so a sea-40 player is chasing MYTHICAL/CALAMITY costs (x8/x16); (3) AWAKEN is a 31 M - 124 M sink per weapon; (4) enchant swaps, crew levels, market fee; (5) doubloons never convert to gems or to anything random, so they cannot leak into the paid side.
- **Watch:** median balance / median hourly income ("hours of savings"). Target under 10; above 20 for a week = add a sink (a new boss's enchant line is the cheapest one to ship). [GUESS thresholds]
- **Gems** cannot inflate: the free supply is a fixed ~50 a day, no gem farming, never traded, and every gem item is a consumable. Watch the EARNED/BOUGHT spend ratio by item: if an item is bought only with earned gems, it is underpriced for payers or over-given for free.
- **Materials:** generous on old seas by design; the SHIPWRIGHT trade-up drains them. Relics are the one tight item: watch relic stock per player; if relics block +8..+10 for more than ~3 days, lower the 20:1 trade-up.
- **Weapons:** 36 an hour cannot be stored; auto-salvage below RARE by default, the player sets the bar.

---

## 9. ROBLOX RULES, item by item [R: create.roblox.com paid-random-items, fetched today]
Verbatim anchors: random items bought "directly or indirectly with Robux", including "paid in-game currency"; examples: enhancement ("Upgrade spell with some chance of working"), combination ("Consuming or synthesizing two rare eggs for a better chance"), probability modifiers ("Luck boosts", "Pity systems", "Enhanced resource drops", "Rate-up scrolls"); "All purchases must result in a non-zero benefit for the user"; a pity that changes odds each purchase: "display the updated odds before each purchase"; a fixed-until-threshold pity: "disclose the number of purchases required". Allowed treatments where `ArePaidRandomItemsRestricted` is true: an "unpaid, earnable path", "a pre-determined, non-random order", "direct, guaranteed purchase (priced based on the expected value of the outcome)" (their example: a 5% sword from a 10-Robux box is sold at 200), hide, block with a message, or keep the player out of those parts.

| Our thing | Paid random? | What it needs | Restricted players get |
|---|---|---|---|
| THE TIDE (reroll with gems) | yes | Details table, TIDE MARKS thresholds disclosed, LOCK table live, +5 scrap each | rerolls with EARNED gems only; TEMPER to B |
| LOCK charm | modifies odds | "KEEP CURRENT: n%" in Details while on | buyable (fixed item) |
| Fruit / crew roll, keys, potions | yes | full tables, rate-up and pity in numbers | earned gems; FRUIT SHOP (direct); keys hidden |
| UPGRADE with doubloons (+6..+10 can fail) | likely yes (in-game currency, see 3a) | success % and HEAT on the anvil | always succeeds at the expected cost |
| SURE HAMMER, TRANSFER, TEMPER, ENCHANT, AWAKEN | no (fixed results) | price only | the same |
| Premium pass with chests and rerolls | yes (sequence ends in random) | catalogue's PREMIUM-FIXED track | that track |
| Trading | n/a | `IsPaidItemTradingAllowed` gate; BOUND flags | no trading |
| Rewarded ads | must not give random rewards [R] | fixed rewards only | - |
Plus the pressure rules already in the catalogue (no restarting timers, no offer on a reveal, a loss or in the fight).

---

## 10. WEAK POINTS (weakest first)
1. **Nothing here is measured.** The doubloon curve, drop rates, AFK 30%, 1.5 h a day and every price are guesses; only the chest rates and grade table come from the project's own sim. The first two weeks of real data must re-tune sections 3 and 5.
2. **The doubloon-paid upgrade chance in restricted regions** rests on my reading of one sentence of the policy; the 16 Oct 2026 DevForum clarification thread (catalogue: unread) must be read before the port.
3. **The earned/bought gem split** is not discussed by Roblox anywhere I found.
4. **Free S is slow.** A free player gets an S-grade drop about every hour [FACT chain-sim] but an S on HIS LEGENDARY needs ~2,000 gems (~40 days free). Intended (it is the chase), but watch churn at that point.
5. **The catalogue's 4th crew slot and SECOND WIND are dropped/re-aimed here**: STORE-CATALOGUE needs the edit when the runs merge (not mine to edit).
6. Not checked: fruit roll odds (ROLLS page), the Tide Pass reward amounts in materials, guild boss rewards, how many bosses ship at launch (each one adds a material, relic and enchant).

Sources: project files named above; create.roblox.com/docs/production/monetization/paid-random-items (fetched 2026-12-17); devforum.roblox.com "Seeking Clarifications for IsPaidItemTradingAllowed" (search summary, not official); gamewith.net The Forge enhancement guide (fail drops one level; search summary); u7buy PS99 trading guide (1% booth tax, one source); Blox Fruits fragments guides (a second currency from bosses/raids that pays for awakenings; alphr, beebom; search summary).
