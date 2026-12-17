# R2: LUCK, EVERYWHERE (brief 284, run R2, Opus 5.5, 2026-12-17)

His question, verbatim: "what is luck, is luck only for chest, or is luck also for rerolling?" (284)

Labels: FACT (in the files), HIS (his words, with entry numbers), PROPOSAL (mine), [GUESS] (a number nobody measured), [CALC] (computed in this run from model.js's own tables; the script is in my scratchpad, not in the repo).

---

## 0. The answer in four sentences (PROPOSAL)

1. **LUCK FINDS THINGS. THE FORGE MAKES THINGS.** Luck works on everything you FIND or ROLL: chests, the drops from bosses and waves, fish, fruit rolls and rerolls, crew rolls and rerolls. It never touches the FORGE: the grade (THE TIDE), upgrades, enchants and flames have their own earned helpers (TIDE MARKS, HEAT, the LOCK charm), never luck.
2. **ONE LAW.** Every random thing is a ladder of rungs. LUCK xL makes every rare rung L times as likely to be reached, up to a lid. "LUCK x2" means "rare things twice as likely" on every page, with no exceptions.
3. **THE COIN-FLIP LID.** Luck can bring the rarest rung of any ladder up to a coin flip (1 in 2), never to a sure thing. Only a better chest (or bait, or a better rod) makes a step CERTAIN. The chest buys certainty; luck buys odds.
4. **ONE NUMBER, SHOWN THE SAME WAY EVERYWHERE.** Your LUCK is a badge on the HUD (LUCK x2.3). When you roll anything, the big meter STARTS at your luck (each source pops in as a tag), then CLIMBS by how rare your result is. The end card shows that big score and the honest "1 in N", which is the same for every player.

Why this split answers his question cleanly: his own model already says the grade is not luck ("you have luck weapon 1 in N then the grade, which doesnt affect the luck like 1 in N, but how good it is" (190)). So the WEAPON is found (luck), the GRADE is how good it is (the Tide, no luck). Fruit and crew rerolls are rolls of a new thing (luck). A grade reroll re-makes the thing you have (no luck). One sentence a 10-year-old keeps: **"Luck helps you find. The forge helps you make."**

---

## 1. What exists today (FACT) and the three faults I found

What the files say:
- LUCK = how lucky you are = the result's "1 in N" (DECISIONS 19:41, his 190). Grade on top, separate.
- Starting luck = 1 + endless stage / 100, "stage 15 --> 1.15x luck" (191). The bonus must be REAL: it raises the odds (DECISIONS 19:44).
- The big meter = (true 1 in N of the exact drop)^1.5 x the stage bonus; median COMMON x85 ... CALAMITY x27M (DECISIONS 20:13, tools/luck-scale.py).
- Chest odds: six chest types with step hazards; a better chest makes its low steps CERTAIN (model.js `TYPES[].haz`).
- Store: LUCK POTIONS (x2 15 min 30 gems; x2 60 min 100; x3 30 min 120), SERVER LUCK x2/x4/x8/x16 for 15 min (49/99/199/399 Robux, chest climbs only), LUCKY FLAG pass x1.2 on chest climbs and fruit rolls (STORE-CATALOGUE, ECONOMY-B 6a).
- Fishing (approved page): luck is additive points: weight = w + lk x luck (fishing/logic.js line 46). His fishing luck: "the rod goes deeper and deeper depending on luck"; "you have the luck to get a fish, then a luck to get the fish improved" (22); LUCK BUBBLES collected on the way down (50); bait "deeper, luckier or more bubbles paid for by pearls" (52); weather "STARLIT can give STARLIT ... and a higher luck" (32).

**Fault 1 (a real bug, [CALC]): model.js multiplies EVERY step's chance by the bonus** (`haz.map(p => min(1, p * bonus))`). Steps chain, so the effect compounds by the number of steps:

| Luck on a REGULAR chest | what "LUCK xL" should do to CALAMITY | what model.js does to CALAMITY |
|---|---|---|
| x1.15 (stage 15) | x1.15 | **x2.31** |
| x2 (potion) | x2 | **x64** |
| x8 (server) | x8 | **x26,522** |
| x16 (server top) | x16 | **x139,588** |

So the stage-15 player is already lied to in his favour, and the first bought server luck would make a regular chest's CALAMITY 139,588 times likelier while the label says x16. It must change before any luck is sold (Roblox: the effect of a luck boost is shown "in numbers"; ours would be off by four zeros). The fix is section 2's law. model.js also has a second, unused formula `boost(p, m)` ("m tries"), so two luck maths already live side by side.

**Fault 2: three luck maths across the game.** Chests multiply steps; fishing adds points to weights; the store sells "x2" without saying x2 of what. One law fixes all three.

**Fault 3: a bought key chest prints a false "1 in N".** The 1 in N multiplies in the chest TYPE's rarity (Kraken's = 1 in 1,000). A KRAKEN'S KEY bought for gems did not roll that 1 in 1,000, so its trophy would claim a rarity nobody rolled. Rule (PROPOSAL): **"1 in N" counts only what the game rolled for you.** A keyed chest starts its meter at your own luck, not at x1,000. The free Kraken's chest that fell from a boss stays the legendary story with the giant number; the keyed one gives the weapon and an honest, smaller score. That also makes the LUCKIEST leaderboard un-buyable for free (section 7).

---

## 2. THE LAW (one formula for every ladder)

Every random thing is a LADDER: COMMON -> UNCOMMON -> ... with a base chance to REACH each rung (r_k). This already describes the chest climb, the hook sinking past borders, the fruit roll, the crew roll, a boss's material drop (material -> relic -> core) and the variant layer (plain -> SHINY -> GILDED -> ABYSSAL).

**With LUCK xL, the chance to reach rung k becomes min(1, L x r_k), with L first cut to the ladder's lid.** The climb is then re-cut into steps (step k = new reach k+1 / new reach k), so the show is still a rung-by-rung climb and every step's chance is the truth (the model.js rule "the chance before each step is the truth" survives).

What this gives ([CALC], every row exact):
- LUCK x2 on a regular chest: LEGENDARY+, MYTHICAL+ and CALAMITY are each exactly x2.00 as likely. The old per-step rule gave x16, x32, x64.
- The common rungs simply lose share to the rare ones. Nothing is taken away; you just stop lower less often.
- It is the genre's meaning ("a 1 in 1,000 becomes 1 in 500 at x2"), so a kid who played any RNG game already knows it.
- It is also, for the rare rungs, the same as "L tries, the best one kept" ([CALC]: x2, x4, x8 match to two decimals on MYTHICAL and CALAMITY). That makes his fishing bubble line literally true: "LUCK x2 = two come for the bait, the BEST one bites" (48). The bubble can SHOW two fish and be honest.

**THE COIN-FLIP LID (per ladder).** L is cut to 0.5 / (base reach of the ladder's top rung). In words: no luck can make the top thing better than a coin flip.

| Ladder | Top rung base | Lid on luck | At the lid |
|---|---|---|---|
| REGULAR chest | CALAMITY 1 in 206,539 | x103,270 | never reached in practice |
| GOLD | 1 in 50,858 | x25,429 | never reached |
| DIAMOND | 1 in 10,277 | x5,138 | never reached |
| RUBY | 1 in 1,852 | x926 | never reached |
| DEEP-SEA | 1 in 204 | x102 | never reached |
| **KRAKEN'S** | 1 in 20 | **x10** | MYTHICAL certain, CALAMITY 1 in 2 |

[CALC from model.js TYPES]. The lid only bites where it matters: a KRAKEN'S KEY with stacked bought luck. Without the lid, LUCK x20 on a keyed Kraken's chest = a guaranteed CALAMITY for about 1,500 gems, and CALAMITY dies as a trophy. With the lid, the best a whale can buy is a coin flip, and the screen can say why: "LUCK x25 (this chest uses up to x10)".

**THE GLOBAL MAX: LUCK x25** [GUESS]. All sources together stop at x25, shown as **LUCK x25 MAX** in the meter's top style (reaching MAX is itself a moment). Why 25 [CALC, 140 chests a day, the v1-B normal day]: at x1 a player sees a MYTHICAL+ on 58% of days and a CALAMITY every ~56 such days; at x8, MYTHICAL+ every day and CALAMITY every ~7 days; at x25 a CALAMITY every ~3 days; at x100 nearly every day (dead). x25 keeps CALAMITY rare even inside a full stack.

**Rule against wasted purchases:** if a timed boost would push you past MAX (or past a lid everywhere you are rolling), its timer PAUSES and the tag shows "WAITING". A bought minute is never burned for nothing (Roblox: "All purchases must result in a non-zero benefit for the user" [R, quoted in ECONOMY-B 9]; and his game never takes anything, COMMON 5).

**Mid-roll luck** (THUNDERSTRUCK, a fishing bubble caught on the way down): it changes only the steps AFTER it, never a rung already shown (the existing model.js rule, kept). It pops as a tag on the meter at that moment, so it is FELT (his complaint about the first bubble: "Why does it feel like it doesnt actually do anything? I might click it, when the fish im getting is already showing" (44)).

---

## 3. WHERE LUCK WORKS: the full map

| Thing that is random | Luck? | How it shows | Notes |
|---|---|---|---|
| CHEST CLIMB (rarity) | YES | the big meter, tags, climb | the law + lid |
| CHEST TYPE (which chest a boss drops) | **NO** | - | the chest is what the fight earned: boss, sea, event. Luck then works inside it. (A luck on the type AND the climb would square every bonus.) |
| WHICH WEAPON of the rarity's pool | NO | - | a flat pick, not a ladder |
| VARIANT (SHINY 1/40, GILDED 1/400, ABYSSAL 1/25,000) on weapons, fish and materials | YES | a second, short meter beat ("SECOND LUCK", his 22 phrase) | one variant ladder for everything that drops (section 5) |
| GRADE on a drop, and THE TIDE reroll | **NO** | the Tide, TIDE MARKS bar | his 190 ("doesnt affect the luck"); the forge's own helpers |
| UPGRADE success (+6..+10) | NO | HEAT on the anvil | forge |
| ENCHANT | NO (never random, v1-B) | - | forge |
| FLAME REROLL (cosmetic, v1-A) | NO | - | forge; keeps the gem sink honest |
| BOSS / WAVE DROPS (material -> relic -> core) | YES | small tag on the drop if a rare rung hit | the guaranteed material is never luck; the bonus rung is |
| FISHING: depth (which border the hook passes) | YES | the hook sinks; tags pop on the line | the law replaces the additive points |
| FISHING: second luck (improved fish) | YES | the variant beat | the shared variant ladder |
| FRUIT ROLL and FRUIT REROLL | YES | the same meter, a fruit climb | his 282 "fruit rerolls" are rolls |
| CREW ROLL and CREW REROLL | YES | the same meter | |
| Pity counters (crew pity at 80, TIDE MARKS) | NO | a visible bar | luck never shortens or lengthens pity; pity counts rolls only |
| Server boss, guild boss rewards | YES (the chest they drop) | | |

Rule for future systems: **if it FINDS a new thing, luck works. If it CHANGES a thing you own, luck does not.** A new system answers one question and its luck rule is decided.

Why the forge stays luck-free (three reasons):
1. His 190: the grade is "how good it is", not luck.
2. Money: if potions boosted rerolls, every reroll buyer would also need a potion, and a potion would quietly halve the Tide's price. Kept apart, each product sells on its own. (R5 may argue the other way; this is the luck lens.)
3. Roblox and fairness: stacking two paid random layers (a paid modifier on a paid random reroll) on POWER is what the v1 research warned against ("never stack random layers on power you can buy", ECONOMY-A 3b). Chests, fruit and crew are FINDING; the grade is the weapon's strength.

The forge gets its own "luck-like" feelings that are earned, not bought: HEAT (+10% per failed upgrade, v1-B), TIDE MARKS (A+ guaranteed at 30, S at 100, v1-B), the LOCK charm. Each is a visible bar.

---

## 4. WHERE LUCK COMES FROM (the sources) and HOW IT STACKS

### 4a. The sources

| Source | Family | Value [GUESS unless FACT] | Earned / bought | Works on |
|---|---|---|---|---|
| **STAGE** (highest endless stage) | PERMANENT | 1 + s/100 up to stage 100 (x2), then +1 per 200 stages (x3 at 300, his "3x at 300" (191)), then +1 per 500 (x4 at 800) | earned | everything luck touches |
| **GUILD BANNER** (guild level perk) | PERMANENT | x1.05 / x1.10 / x1.15 at guild levels 5 / 10 / 20 | earned (team) | everything; gives the guild page a reason |
| **COLLECTION SEALS** (finish a page's collection row: all fish of a sea, all weapons of a rarity, all crew of a ship) | PERMANENT | +0.02 each, in THAT domain only, max +0.3 | earned | that domain (a full fish row raises fishing luck) |
| **LUCKY FLAG** (pass, 449 R$, FACT catalogue) | PERMANENT | x1.2 | bought | everything luck touches (catalogue said chests + fruit; I widen it to crew and fishing so "one luck" stays one) |
| **LUCK POTION** | PERSONAL (timed) | x2 15 min, x2 60 min, x3 30 min (FACT catalogue) | bought with gems; 1 free 15-min potion from DAILY; pass rewards | everything luck touches |
| **SERVER LUCK** | SERVER (timed) | x2 / x4 / x8 / x16, 15 min (FACT catalogue) | bought by ONE player for the server | chests, drops, fishing (the shared world). NOT fruit/crew rolls (those are your own purchases; a stranger's gift should not change a paid roll's price) |
| **STIRRED SEA** (new, section 9) | SERVER (timed) | x1.5 for 2 min | earned: anyone in the server pulls MYTHICAL+ | chests, drops, fishing |
| **SERVER BOSS DOWN** | SERVER (timed) | x2 for 10 min, for everyone who hit him | earned | chests, drops, fishing |
| **WEATHER** (STORM, STARLIT, BLOOD MOON, FOG; his 32) | WORLD (timed, real clock) | x1.5 in its domain + its own event-only variant | earned (be there) | STORM: chests (THUNDERSTRUCK more often). STARLIT: fishing. BLOOD MOON: boss drops. FOG: the variant ladder |
| **BAIT** (pearls, his 52) | FISHING (one cast) | bait I/II/III: x1.5 / x2 / x3 on that cast, or deeper start, or more bubbles | earned (pearls) | that cast |
| **LUCK BUBBLES** caught on the way down (his 50) | FISHING (mid-cast) | each caught bubble x1.25 on the rest of that cast, about 3 per deep cast (his "regularly 3 each run") | earned (skill: catch them) | the borders AFTER it |
| **THUNDERSTRUCK** and other chest storms | not luck: a LIFT | lifts the chest one stage (FACT, model.js) | earned | that chest |

Two things are deliberately NOT luck sources: card timing, crits, combos and boss phases (his 190: "thats just grinding"), and VIP (VIP doubles AFK, his 276; giving it luck too would make it a must-buy).

### 4b. How it stacks (PROPOSAL)

**YOUR LUCK = PERMANENT x PERSONAL x SERVER x WORLD (x FISHING on a cast), cut to MAX x25, then to the ladder's lid.**

- Inside a family, ONE source counts: the strongest. A weaker one PAUSES (its timer waits, the tag shows WAITING). So a potion bought just before someone gifts x8 is never wasted: it runs after.
- Across families, they MULTIPLY. That is how the genre shows it (LUCK xN multiplies and climbs, his 171/182), and it is how his 191 sentence works ("your luck starts at 1.15x, and then AFTER that things affect it").
- PERMANENT is the one exception: its parts multiply each other (stage x guild x flag x seals), because they are all small and slow.

Worked examples [CALC]:
| Player | Stack | LUCK | Regular chest MYTHICAL+ | Kraken's CALAMITY |
|---|---|---|---|---|
| Day 1, free | stage 3 | x1.03 | 1 in 9,625 | 1 in 19 |
| Week 2, free, daily potion on | stage 40 x potion x2 | x2.8 | 1 in 3,540 | 1 in 7 |
| Month 1, free, guild 10, under a stranger's server x8 | stage 120 (x2.1) x guild 1.10 x server 8 | x18.5 | 1 in 536 | 1 in 2 (lid x10) |
| Payer | stage 120 x guild x flag 1.2 x potion 3 x server 16 | x133 -> **MAX x25** | 1 in 397 | 1 in 2 (lid) |

Read: the free player in a busy server gets most of the way; the payer's extra money buys the last steps to MAX and the time (more potions, more hours at MAX), not a different ceiling. That is the fairness line from the luck side.

---

## 5. THE VARIANT LADDER ("the second luck", one for everything)

His fishing idea is the same as the chest's variant proposal: "you have the luck to get a fish, then a luck to get the fish improved" (22). PROPOSAL: ONE second-luck ladder for weapons, fish AND boss materials:

| Variant | Base | Look | On a weapon | On a fish | On a material |
|---|---|---|---|---|---|
| SHINY | 1 in 40 | white-blue sparkle pass | the Shiny finish | sells x3 | counts as 2 |
| GILDED | 1 in 400 | gold leaf, a slow glint | the Gilded finish | sells x10, its own entry in the fish row | a GILDED material: the enchant made with it burns GOLD (cosmetic), and it is the top trade good (section 8) |
| ABYSSAL | 1 in 25,000 | navy + teal, CALAMITY colours | the Abyssal finish | sells x100 | an ABYSSAL material: the enchant takes the abyss look |
| event-only (STARLIT, BLOOD, STORMBORN) | 1 in 200, only in its weather | the weather's palette | the weather finish | its own entry | an event material look |

All four use the law (luck raises them, lid 0.5/(1/25,000) = x12,500, never reached). The event variants exist ONLY in their weather: that is a timing scarcity, which section 8 turns into trade. His fish words (gold, diamond, rainbow, 22) can be the fish-only names if he wants them; one ladder underneath either way.

---

## 6. HOW IT SHOWS (LUCK xN), screen by screen

Binding: the Snipe-style counter that "shake[s] and pop[s] upwards whenever something happens" (182), BIG in the centre on every rise (188), no next-step odds on screen (182), "1 in N" on the end card as a trophy (184), luck as a counter, not an in-world metaphor (171), luck has no colour of its own (COMMON 17).

1. **THE BADGE (HUD, always):** one small plate next to the currency strip: `LUCK x2.8`. Tap it: the LUCK SHEET pop-up, one row per active source, its family, its value, its timer, and icons for where it works (chest, fish, roll, drop). Paused sources sit greyed with WAITING. That one pop-up answers "why is my luck x2.8?" for any player.
2. **THE START OF EVERY ROLL:** the big meter appears at x1, then each source flies in as a tag and multiplies it, one pop each: `STAGE x1.20` -> `POTION x2` -> `SERVER x8` (his 191 order: "your luck starts at 1.15x, and then AFTER that things affect it"). At MAX: the reels lock and `MAX` stamps on.
3. **THE CLIMB:** the score multiplies at every rung reached (the existing ^1.5 score, DECISIONS 20:13). For a fruit roll, a crew roll or a fish, the same counter, the same pops: a child learns it once on the chest and reads it everywhere.
4. **THE END CARD:** the big LUCK score, and under it `1 in N`: the base rarity of what the game rolled for you (same for every player; a key chest leaves out the type, Fault 3). If bought luck was active, a small line names it plainly: `with POTION x2 · SERVER x8`. Honest and still a brag.
5. **THE ODDS TABLE (Details, word on the button):** two columns, `BASE` and `YOURS NOW`, live, summing to 100. Every chest, key, roll and bait has it.
6. **THE STORE:** a potion shows its proof on your own numbers before the buy: `MYTHICAL+ 1 in 3,540 -> 1 in 1,770` (COMMON 20: "sells by proof, not by paint").
7. **FISHING:** the line carries a small LUCK tag; a caught bubble pops `x1.25` on it and the hook visibly speeds up past the next border. Bait shows its tag at the cast.
8. **SERVER LUCK BANNER:** `K0RSAIR GAVE THE SERVER LUCK x8 · 12:40` (STORE-CATALOGUE's own example). The timer is a fact, never "hurry".

---

## 7. ROBLOX RULES FOR BOUGHT LUCK (a source says; quotes from ECONOMY-B 9 and STORE-CATALOGUE, read today; UNTESTED on a live game)

1. **A bought luck boost is a "probability modifier"** (the policy's own examples: "Luck boosts", "Pity systems", "Enhanced resource drops", "Rate-up scrolls" [R]). Paid with gems counts too ("paid in-game currency" [R]).
2. **Show its effect in numbers before purchase, and live odds while it is active.** Our Details table with BASE / YOURS NOW does both, and the law makes the label true ("x2" = x2 on every rare rung).
3. **Every purchase must give a benefit.** The WAITING rule (a boost that would be wasted pauses) covers the case where a stack is already at MAX or at a lid.
4. **Pity that changes at a threshold: disclose the number** ("disclose the number of purchases required" [R]). Luck never moves a pity threshold, so the disclosed number stays true.
5. **Restricted players** (`ArePaidRandomItemsRestricted`): no luck potions or server luck for sale to them; they keep every earned source (stage, guild, seals, weather, stirred sea, server boss, bait, bubbles, the free daily potion if it is marked earned). [GUESS, unchecked] A server luck bought by SOMEONE ELSE should still apply to them: they paid nothing. Read the DevForum clarification (ECONOMY-B weak point 2) before the port.
6. **No pressure:** no luck offer on a reveal, a loss or in the fight (catalogue rule); no restarting timers; calm words ("VIEW", "TRY") for minors (COMMON 16).
7. **The buyer of server luck must also get something for himself** (COMMON 16: "buyers feel robbed in public servers"): his banner and name, plus his own personal x1.25 on top for the same 15 minutes [GUESS].
8. **Trading and luck:** an item found under a bought potion is the outcome of a paid random sequence [inference]. Where `IsPaidItemTradingAllowed` is false, trading is off entirely (ECONOMY-B's choice), so no per-item flag is needed; elsewhere, earned materials found under bought luck stay tradeable [GUESS, R4 to confirm].

---

## 8. THE 7 SHARED QUESTIONS, from the luck lens

### Q1. ITEMS AT SCALE (a new boss fits automatically)
Every drop table is ladders, so a new boss needs FOUR numbers and luck works on day one:
- **BOSS CARD** = `sea`, `family`, `tier`, `name`. From these the template writes: its MATERIAL (always 1, no luck: COMMON 5 "no empty kill"), its BONUS LADDER (material x2 -> its RELIC -> a CORE: base reach 1/4, 1/40, 1/400 by tier [GUESS]), its CHEST TYPE weights (by sea and tier), and the VARIANT ladder (shared). The lid computes itself (0.5 / top reach). No designer touches a luck number for a new boss.
- **FAMILIES keep the inventory small:** bosses come in families (the reef family, the drowned family, the iron family ... [GUESS names]); a family shares ONE relic and ONE core, each boss has only its own material. 100 bosses = 100 materials + ~12 relics + ~12 cores, not 300 kinds. Variants are a corner mark on the same tile (GILDED x3), never a new kind. Old seas' materials trade up (v1-B SHIPWRIGHT).
- **The luck lens adds one thing: the "LUCKIEST FIND" per boss.** Each boss card in the collection shows your rarest drop from him ("GILDED Lantern Glass, 1 in 1,600"). A new boss = a new row to chase, free.

### Q2. WHAT GETS USED WHERE (only the luck items and the luck rule)
| Item | Used in |
|---|---|
| LUCK POTION | any FIND (chest, drop, fish, fruit, crew) |
| SERVER LUCK | chests, drops, fishing (shared world) |
| BAIT I/II/III (pearls) | one fishing cast |
| GILDED / ABYSSAL / event materials | the same enchant as the plain one, with its look; the main trade good |
| LOCK charm, TIDE MARKS, HEAT | forge only (not luck) |
| COLLECTION SEALS | permanent luck in their own domain |
Every other item's use (upgrade, enchant, forge, temper, awaken, crew, quests) is luck-free by the FIND/MAKE rule, which keeps the map short.

### Q3. REROLLS AND GEMS (luck lens)
- **FRUIT REROLL, CREW REROLL (his 282): luck works.** A potion before a 10-roll is the genre's big moment: the meter starts at x6 before the first fruit even spins.
- **GRADE REROLL (THE TIDE): no luck.** Its own odds (F 15 / E 20 / D 22 / C 20 / B 13 / A 7.5 / S 2.5 %, FACT), its own pity (TIDE MARKS), its own insurance (LOCK). The Tide's 33% rise-and-fall (his 278) stays honest because no hidden multiplier sits under it.
- **FLAME REROLL: no luck** (cosmetic forge).
- **Gems buy luck** only as potions (fixed effect, numbers shown). Gems never buy a permanent luck source; permanent bought luck is only the LUCKY FLAG pass (Robux, once).
- **Free:** stage, guild, seals, weather, stirred sea, server boss, bubbles, bait (pearls), 1 daily 15-min potion.
- Prices stay v1's (R5 tunes). One luck-lens change: the 15-min x2 potion at 30 gems is 60% of a free day; to make the daily potion feel like the real thing, the free one is the SAME potion, not a weaker one.

### Q4. LUCK (this whole file). In one line: luck is one multiplier on every FIND, one law (rare rungs L times as likely), the coin-flip lid, MAX x25, shown as LUCK xN from the start of every roll.

### Q5. WHY PEOPLE TRADE (luck creates the scarcity)
- **Variant materials are the market.** A GILDED Lantern Glass (1 in 400 per drop) makes your green ghost-fire burn GOLD. Only one in a few hundred farmers has one; every enchanter wants it. Luck makes it more likely, never certain, so its value holds.
- **Weather scarcity:** STARLIT fish and STORMBORN materials exist only in their weather. The player who was there sells to the one who was not. Real-clock, never refreshed for gems (v1-A "THE HUNT" rule), so timing is a real skill.
- **Luck as a service, not an item:** a captain under SERVER LUCK x16 farms GILDED materials for his guild. Server luck makes a social moment AND a market moment.
- **Safety:** luck never touches anything tradeable directly (no luck item trades; potions and the flag are bound); the "1 in N" trophy is on bound weapons only; no gambling with items (Community Standards, v1-B 7).

### Q6. THE FORGE (luck lens)
- The forge is luck-free by rule; that is its identity: "the place where effort is certain". HEAT, TIDE MARKS and LOCK are its versions of luck, each a visible bar.
- Luck reaches the forge only through WHAT you bring: a GILDED material gives a gold enchant look, an ABYSSAL one the abyss look. So luck colours the result; it never decides whether the forge works.
- **SETS (3 pieces from one boss family) may carry ONE small luck bonus in ONE domain** [GUESS]: the ANGLER's set (hat, coat, charm from the reef family) = fishing luck x1.15; the SALVAGER's set = drop luck x1.1. Counted in PERMANENT. Every other set effect is power, not luck, so luck sets stay a choice, not a must.

### Q7. WHAT I WOULD CHANGE IN v1, and my 3 boldest ideas
Changes:
1. **model.js: replace per-step luck with the reach law** (Fault 1; x64 instead of x2 on a potion). Before any luck is sold or filmed.
2. **Key chests: "1 in N" without the type** (Fault 3).
3. **Fishing: drop the additive luck points** for the same law (math only; the approved look stays).
4. **The stage curve:** x2 at 100, x3 at 300 (his number), x4 at 800, instead of linear (which gives x4 at 300).
5. **SERVER LUCK scope:** chests, drops, fishing; not paid fruit/crew rolls. **LUCKY FLAG scope:** widened to every FIND (one luck).
6. **No luck on the grade or the forge** (written down, so no later helper adds "lucky rerolls").
7. **The LUCKIEST leaderboard ranks by "1 in N"**, not by the luck score (the score includes bought luck; N does not). The F2P tab (his 13 idea) needs nothing extra.

Boldest ideas:
1. **THE COIN-FLIP LID.** "Luck can make anything a coin flip. Only a better chest makes it sure." One sentence that protects CALAMITY forever, keeps the chest ladder meaningful, and gives whales a visible ceiling that is still exciting (a 1 in 2 at CALAMITY on screen).
2. **STIRRED SEA.** When anyone in the server pulls MYTHICAL or better, the sea itself reacts and the whole server gets LUCK x1.5 for 2 minutes, with the puller's name on the tag (`STIRRED BY K0RSAIR`). Free, social, and it turns every big pull into good news for strangers. In a busy server, luck chains: one MYTHICAL makes the next likelier. His social layer ask ("really figure this out" (13)) answered with zero new pages.
3. **ONE METER FOR THE WHOLE GAME.** The chest's LUCK counter becomes the game's single language for chance: the fruit roll, the crew roll, the hook sinking and a boss drop all start the same counter at your luck and climb it. The ONE GAME (his ask) gets one dopamine grammar; a child learns LUCK xN once and reads it on every page.

---

## 9. Numbers to tune (every one a knob in one place, COMMON 8)
`MAX_LUCK 25` · `LID_TOP 0.5` · `STAGE_CURVE [100:2, 300:3, 800:4]` · `POTION x2/x3, times` · `SERVER [2,4,8,16] x 15 min` · `BUYER_BONUS 1.25` · `STIRRED x1.5 / 2 min / MYTHICAL+` · `BOSS_DOWN x2 / 10 min` · `WEATHER x1.5` · `BAIT [1.5,2,3]` · `BUBBLE x1.25, ~3 per cast` · `GUILD [1.05,1.10,1.15]` · `SEAL +0.02, max +0.3` · `FLAG 1.2` · `VARIANTS 1/40, 1/400, 1/25,000, event 1/200` · `BONUS LADDER 1/4, 1/40, 1/400`. R6's sim should run MAX_LUCK at 10 / 25 / 50 and watch days-per-CALAMITY and potion gem spend.

## 10. Weak points (weakest first)
1. **Nothing is played.** Every source value is a guess; only the chest tables and the grade table come from the project's sims.
2. **Server luck x16 sits above what most stacks can use** once a player has stage and a potion (MAX x25): the top rung may sell less. R5's call: keep it as the generous gift, or re-cut the ladder (x2/x3/x5/x8).
3. **Leaving the Tide luck-free** may cost potion sales (R5 could want "potion before rerolls"). My reasons are in section 3; if he wants luck on rerolls, the law works there too with a lid of x2 [GUESS], and TIDE MARKS stay.
4. **The key-chest trophy change shrinks a paid show** (a keyed Kraken's chest no longer starts at x1,000). Honest, but he may prefer the big start; the alternative is labelling it `KEY` on the card.
5. **Restricted-player and trading readings** of bought luck are my inferences from the policy text quoted in v1; unchecked against the newer DevForum thread.
6. Not checked: the fruit roll's own odds (the ROLLS page owns them), how the frozen fishing page takes a new luck formula visually, the guild level numbers, whether STIRRED SEA chains too often in a full server (sim it: 12 players x 36 chests/h).
