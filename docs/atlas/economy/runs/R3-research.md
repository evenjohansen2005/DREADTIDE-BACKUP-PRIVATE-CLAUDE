# R3: RESEARCH. How today's top Roblox games run items, materials, crafting, enchanting, luck and trading (brief 284, Opus 5.5, 2026-12-17)

His words this run answers:
- "I want you to plan items, what gets used where, rerolls/gems for rerolling, what is luck, is luck only for chest, or is luck also for rerolling? Why people want to trade items, how items are going to be used to forge equipment/weapons, or for enchantment etc, reminder we're going to make probably SO SO SO SO SO MANY enemies and bosses" (284)
- "Reminder to research this game ALOT ... Anime-Pixel-Legends for the trading, crafting, and items. Its the most popular game doing what we're doing right now." (285)
- "Are we going to add ITEMS aswell, used to upgrade, enchant or forge weapons later on too, perhaps that can be trading aspect of the game later on too? Get creative, amaze me, dont bore me." (282)
- "tags on them like #312 sword in the world ... perhaps trading in the game aswell with like limit to how strong weapons they can get based on how far they are in the game" (68)
- "if you go on fishing page you get tons and tons and TONS of pearls, whether its some kind of SPECIAL pearl ... or if you need a bunch, and a bunch of pearls to craft or purchase a FIGHTING game pearl which ties the fishing into the rest of the game" (139)
- "We sell re-rolls, we sell everything basically" (13); "We have to monetize ALOT." (275)

## How this was done
1. Read the project first: ECONOMY-A, ECONOMY-B, DECISIONS (luck scale, 275-282), and the research files `2026-12-15-item-uniqueness-and-equipment-money.md`, `2026-12-15-coreloop-1-reference-game.md` (the Anime Pixel Legends study of 14 Dec), `2026-12-13-roblox-monetization.md`, `2026-12-13-r2-social-layer.md`. I do not repeat what they hold (CS2 float, Warframe trade caps, Diablo Immortal, Black Desert, Genshin): I point to them.
2. Web, 2026-12-17: about 30 searches on generic topic words and public game names only, 9 page fetches, and Roblox's public game APIs for Anime Pixel Legends (live player count, votes, the 46 developer products and 8 passes with prices). Roblox's paid-random-items page was fetched as markdown today (`last_updated: 2026-12-17T00:54:26Z`).
3. Nothing was played or tested. Guide sites disagree often; where they do, I say so. Two other runs go deep on Anime Pixel Legends (coordinator, 285); my section A0 is the comparison layer.

Labels: **[ROBLOX]** official Roblox page or API, fetched today. **[SEVERAL]** two or more independent guides agree. **[ONE]** one source. **[PROJECT]** our own files. **[GUESS]** mine, unmeasured. Every number for DREADTIDE below is a [GUESS] knob (COMMON rule 8).

---

# PART A. WHAT THE TOP GAMES DO, WITH NUMBERS

## A0. Anime Pixel Legends (his reference, 285): items, crafting, trading, money

**Size today [ROBLOX API, 2026-12-17 03:45 UTC]:** 1,136,234 playing (870,486 on 14 Dec), 196.2 M visits (137.2 M on 14 Dec), 164,380 up / 11,947 down (93.2%), updated 2026-12-16. It grew about 30% in three days.

**Items and materials (what exists):**
| Thing | How it works | Numbers | Label |
|---|---|---|---|
| GEMS (one soft currency for everything) | AFK and raids pay gems; gems buy summons, gear levels, auction bids, guild things | raid clear 1,500-2,000 gems every 20-30 s at the top (~280k an hour, [GUESS] arithmetic) | [PROJECT] SEVERAL |
| PAID GEMS (a second, separate wallet) | sold as "Pouch / Sack / Chest / Vault of Paid Gems"; a PAID x10 summon uses them at about 100x luck (Mythic 1%, Secret 0.1%, Divine 0.001%) | 79 / 199 / 399 / 999 Robux | [ROBLOX API] product names; odds [PROJECT] SEVERAL |
| ORE | rerolls (reforges) gear stats; from salvage (+1 ore and +10 gems per Common) and wave drops | reforge 15 ore on Epic (one guide); 4 Common / 50 Legendary / 450 Secret (two others) | SEVERAL, numbers conflict |
| FRAGMENTS (per map) | craft that map's gear at the Blacksmith; a FIND FRAGMENTS button shows where they drop | 15 Common / 50 Epic / 150 Legendary per piece; ~120 / 400 / 1,200 to fill all 8 slots | SEVERAL |
| CREST TOKENS | 1 token = 1 crest reroll; 20% drop per defeated enemy | crest odds Common 88.9 / Epic 10 / Legendary 1 / Mythic 0.1 / Secret 0.001 %; Secret pity 10,000 | [PROJECT] SEVERAL |
| MYTHIC TOKENS | 10 tokens craft any Mythic fighter (bad-luck protection) | 10 | SEVERAL |
| CAPSULE TOKENS | sold, and listable on the auction | 49 Robux each, 10 for 399 | [ROBLOX API] |
| EVENT SHARDS (a winter event currency now) | "Frost Shards" sold in four packs | 700 / 2,000 / 4,400 / 12,000 for 79 / 199 / 399 / 999 Robux | [ROBLOX API] |
| KEYS, EGGS, LOOT BAGS | Elemental Keys (0.1% per Infinite wave), pet eggs (0.2% per wave), Beast Eggs (hourly rush), loot bags (world boss) | as left | [PROJECT] |

**Gear and crafting:**
- 2 gear slots per fighter; Common gear has stats only, Epic/Legendary add a passive, Mythic+ an ability you fire by hand [PROJECT].
- UPGRADE with gems to +5 (Common +1 40, +2 80, +3 120 gems; Epic +1 100, +2 200), about +20% a level; one guide: a DUPLICATE of the same item breaks the +5 cap [SEVERAL on gems, ONE on duplicates].
- GRADE: every drop rolls D, C, B, A, S or X (X perfect, about 0.001%); one guide: S needs a 90%+ roll. REFORGE with ore rerolls it, with an auto-target (stop at C/B/A/S/X). One guide: Legendary and Secret gear GUARANTEE an S on the 500th reforge (25,000 ore Legendary, 225,000 Secret) [SEVERAL on reforge, ONE on the 500 pity].
- Drops: normal enemy Common 30% / Epic 5%; story boss Mythic 0.1%; raid Mythic 0.1-0.3%, Secret 0.01-0.03%; a 0.5% SECRET BOSS at the start of any wave drops its own gear set [PROJECT].
- 2x DROPS pass 399 Robux doubles drops [ROBLOX API].

**Trading and the auction (the "real endgame", [PROJECT] coreloop-1):**
- AUCTION HOUSE from account level 50; 2 active listings (VIP +2); 1, 2 or 3 hours; each bid at least +10%; a late bid extends the timer (no sniping); 2% sale fee plus a gem listing fee by tier (500 low, 2,500 Mythic, 5,000 Limited, 10,000 Secret) [ONE: grindnstrat, 2026-12-08]. Another guide says 10% tax + 2,500 listing fee [ONE]: the two disagree.
- What can be listed: gear, pets, eggs, Beast Eggs, Elemental Keys, Mythic tokens, capsule tokens, loot bags. FIGHTERS cannot be traded (one guide, 2026-12-08); our 14 Dec file said heroes trade in-server. **Conflict, unresolved;** the newer guide is more specific.
- Prices: a Secret about 2.75-5.5 M gems, the Divine 25-35 M; at ~280k gems an hour that is 10-20 h of AFK per Secret [PROJECT, SEVERAL + GUESS].
- ROBUX ENTER SIDEWAYS: 19 of the 46 developer products are "... Gift" versions (VIP Gift 199, 2x Drops Gift 399, every bundle and skin). A gift becomes a tradeable voucher that sells on the auction "for millions of gems" [ROBLOX API for the gifts; PROJECT SEVERAL for the auction sale]. So a payer buys a pass to sell it to a free player for gems, and the free player's AFK hours become the payer's Secret.
- No official price list: "neither the developer nor any site publishes Auction House prices as of December 8, 2026" [ONE, AxeeTech]. Fan flipping guides appeared within days (start with ~300k gems) [SEVERAL, all December 2026].

**Luck and rerolls in it:** luck is mostly the SUMMON type (Normal, Gold, Diamond, PAID at ~100x). Pity: one Mythic per 5,000 pulls, shared by every banner. Nothing guarantees Secret or Divine. Rerolls: gear grade (ore), crests (tokens), pet boosts (75-125% with a grade, 1% shiny). Paid helpers: INSTANT CREST ROLL 99, SKIP SUMMON ANIMATION 99 (players complain about this one), Revive 49, Guild Boss Reset 100, Skip Incubation 28 [ROBLOX API; complaint PROJECT].

**What its players praise and complain about [PROJECT coreloop-1]:** praise huge codes, AFK, the auction, fast updates. Complain about LUCK (odds too low), the paid skip-animation, and alt accounts pushed by guides.

### A0b. Anime Pixel Legends beside the others
| System | Anime Pixel Legends | The others (A1-A7) | What it means for us |
|---|---|---|---|
| Currencies | 1 soft (gems) + a separate PAID gem wallet + many tokens | Blox Fruits: beli + fragments; Grow a Garden: cash + trade tokens | the EARNED / BOUGHT gem split in our catalogue is not theory: the market leader does it by name ("Paid Gems") |
| Crafting | fragments per map (15/50/150), 10 Mythic tokens = any Mythic | Sol's RNG: old items are the ingredients; The Forge: ore mix decides the weapon | APL's craft is a pity path, not a joy. Ours can be both (answer 6) |
| Upgrades | gems to +5, duplicates break the cap, never fails | The Forge drops a level on fail (hated) | matches v1 (no level loss) |
| Grade reroll | ore reforge D-X, auto-target, S guaranteed at reforge 500 | Anime Vanguards traits 0.1% with pity 1,500 | THE TIDE + a printed count pity is the field's standard |
| Luck | mostly by summon type; paid summons ~100x | Sol's: one formula, potions, biomes, bonus roll | APL has no visible luck NUMBER on the hero; our LUCK xN can beat it here |
| Trading | auction from level 50, fees, no fighters, vouchers from Robux gifts | Blox Fruits 5 trades a day; Grow a Garden ticket per trade; PS99 1% booth tax | the auction is APL's endgame; ours should come later but be planned now |
| Scale of content | 89 fighters, 13 maps, a gear set per map, events with their own currency | Fisch 7 relic types; Sol's eras | APL adds a material PER MAP (fragments) and per event (shards): the same template as answer 1 |

**The three APL lessons I would take:**
1. **The auction turns AFK into the exact thing you want** and lets Robux flow to free players without us selling power directly (gift vouchers). It is the most powerful thing in their economy.
2. **Every wall has a "find it" button** (FIND FRAGMENTS). ECONOMY-A says the same ("no wall without a face"): APL proves children use it.
3. **Two gem wallets by name** make paid-luck summons and region rules easy.

**The two APL things I would not copy:** odds so low that players say the game is rigged (Divine 0.0001%, nothing guaranteed above Mythic), and a paid "skip the animation" (it sells impatience and is the second-most named complaint).

## A1. Crafting where old items are the ingredients

| Game | How it works | Numbers | Label |
|---|---|---|---|
| Sol's RNG (aura rolling) | Gear (gloves, gauntlets) is crafted at a workshop from AURAS you rolled plus a base part ("Gear Basing", called the backbone of crafting). The best gauntlet needs a mix of auras including only 1 Exotic. Some auras are crafted from others (Eclipse = Divinus + Solar + Lunar). | Luck Glove +25% luck; Exo Gauntlet +100% luck; inventory starts at 6 auras | SEVERAL (Gamezebo, DroidGamers, Pro Game Guides "Era 8"); recipes change every era |
| The Forge (mining + forging) | Put ORES in a crucible; the ORE COUNT sets which weapon class can come out (about 3 ores: daggers; more ore raises the chance of bigger classes); three short minigames (smelt, pour, hammer) set the quality roll; trait ores (volcanic zones) add effects. Weapons cannot be dismantled, only sold. | Crusader's Sword guide: 30-35 ores; gauntlets 10-20 | SEVERAL on the shape; ore counts ONE each, differ |
| Anime Vanguards (tower defence) | EVOLVE a Mythic unit: gold + unit-specific items + essence stones; stones climb 3:1 (3 green = 1 yellow) or drop from challenges | 15,000 gold + per-unit items | SEVERAL |
| Anime Pixel Legends | fragments per map, Mythic tokens (A0) | 15/50/150; 10 tokens | SEVERAL |
| Fisch (fishing) | The EXALTED ROD needs seven different relic types (Hexed, Crystallized, Greedy, Translucent, Atlantean, Fossilized, Mosaic) | 7 kinds, each from its own place | ONE (Beebom, 2025-02-25) |

**What works:** the thing you already own becomes the ingredient. In Sol's RNG every old aura has a second life in a recipe, so no roll is junk, and a top recipe sends you back for one specific aura. Fisch's seven-relic rod turns "seven places" into one goal.
**What hurts:** recipes that change every era break guides and anger players [SEVERAL]. A small inventory makes players delete what a later recipe needs [ONE].

## A2. Combine ladders (duplicates into a better copy)

| Game | Ladder | Numbers | Label |
|---|---|---|---|
| Adopt Me | 4 full-grown copies = 1 NEON; 4 neons = 1 MEGA NEON | 16 base pets per mega; value roughly x4 per step on fan lists (Blue Dog 5.25 / 21.2 / 84.8) | SEVERAL on the rule; values ONE, 2021-23 lists |
| Pet Simulator 99 | 10 copies = 1 GOLDEN; 10 golden = 1 RAINBOW | about 100 copies per rainbow | SEVERAL |
| Anime Vanguards | essence stones 3:1 | 3:1 | ONE |
| Anime Pixel Legends | first 5 duplicate fighters +1..+5 grade (+8% HP and ATK each), later ones 20-40 gems; a duplicate gear piece breaks +5 | as left | [PROJECT] ONE |

**What works:** ONE fixed ratio per ladder is understood by a nine-year-old, gives every duplicate a job, and the top step (mega neon, rainbow) is a trade object because it shows hours. The step is a LOOK (neon glow, rainbow), not only a number.

## A3. Enchanting

| Game | How | Numbers | Label |
|---|---|---|---|
| Fisch | Hold an ENCHANT RELIC at an altar at night: the enchant is rolled AT RANDOM from about 30. Relics: bought for 11,000 cash (level 30), fished at 1 in 350 (1 in 100 in the deep zone, 1 in 33 during the Aurora event), or 6.39% per treasure chest. Targeting one enchant takes "more than 20-30 relics". One enchant (Lucky) is called the worst in the game. | as left | SEVERAL on the process; rates ONE (Beebom 2025-02-25) |
| The Forge | ENHANCE with gold + essence raises stats and unlocks RUNE slots; runes (fire over time, poison, life steal) drop from mobs, bosses, quests. A failed enhance can lose a level AND a rune slot. | slot counts disagree | ONE-SEVERAL |
| Blox Fruits | AWAKENING a fruit's moves costs FRAGMENTS from raids: per move 500 / 3,000 / 4,000 / 5,000 / 2,000 | about 14,500 per fruit (Phoenix 18,500) | SEVERAL |
| Anime Pixel Legends | no enchant; the CREST (one per fighter) is its rolled add-on, with tokens and a 10,000 Secret pity | A0 | [PROJECT] |
| Pet Simulator 99 | enchant books | no reliable numbers found | not verified |

**What works:** Fisch's relic is one clear ITEM with a known rate, boosted by an EVENT (1 in 33 in the Aurora): events make the item rush. Blox Fruits shows "a second currency from bosses pays the big upgrade" at scale.
**What failed:** random enchants burn many relics, and a trap enchant punishes players who don't read guides. Fail-drops-a-level is called risky in every guide [SEVERAL]; our v1 already refuses it.

## A4. Rerolls

| Game | What rerolls | Odds and pity | Label |
|---|---|---|---|
| Anime Vanguards | unit TRAITS, 1 crystal per reroll | Monarch 0.1% (pity 1,500, average 777 with pity); Ethereal 0.175% (858); Deadeye 0.375% (400); Solar 0.5% (300); counter starts from the last time you got that trait | ONE calculator (SeeMeta, updated 2026-12-16); other guides give other rates, one says no pity |
| Anime Pixel Legends | gear grade (ore, S at 500), crests (tokens), pet boosts | A0 | SEVERAL / ONE |
| Anime trait games | trait rerolls for Robux | 49-129 Robux a single, bulk 8-39% off | [PROJECT] roblox-monetization §3.2 |
| Fisch | APPRAISE a fish for 450 cash: rerolls weight and mutation, about 10-15% for a new mutation; SHINY and SPARKLING survive | community estimates | SEVERAL on cost, ONE each on chance |
| Grow a Garden | weather rolls mutations on every ripe crop (the WORLD rerolls) | see A5 | SEVERAL |

**What works:** pity at about 1.5x the expected count (AV: 0.1% = 1,000 expected, pity 1,500; APL reforge: S guaranteed at 500) is a ceiling few hit and can be printed (Roblox requires the count, A8). Fisch's appraisal is a reroll paid in the SOFT currency that keeps the rare layer safe: a sink with no Robux in it.
**What failed:** guides about the same game cannot agree on reroll odds, so players live on fan calculators. Our Details table must be the one true source.

## A5. Luck

| Game | What luck is | Numbers | Label |
|---|---|---|---|
| Sol's RNG | One formula: Final = ((1 + gear luck) x bonus-roll multiplier + special luck) x VIP. Every 10th roll is a BONUS ROLL x2 (x6 with one gauntlet); potions and biome buffs ADD; VIP multiplies. BIOMES open native auras that only roll there. | Lucky Potion +100% for 60 s (an April patch cut it to +25%); Fortune III +250% for 10 min; Heavenly: one roll at about +1,000,000%. "A 1 in 3,000,000,000 aura needs extreme luck AND the right biome" | SEVERAL on the parts; formula ONE (fan site), another calculator multiplies instead |
| Fisch | LUCK is a ROD stat (one rod 200%, another 35%); more luck = rarer fish and more mutations; event-only mutations (a "Mutation Surge" with no warning) | as left | SEVERAL |
| Grow a Garden | WEATHER: rain, snow or lightning gives every ripe crop a chance at that event's mutation. Gold about 1% (x20 value), Rainbow 0.1-0.5% (x50); Electric from lightning (x25 in part 2) | numbers differ by source | SEVERAL on the shape |
| Anime Pixel Legends | summon TYPE is the luck (Normal / Gold / Diamond / PAID ~100x); 2x DROPS pass; friends in server +5% gems each, up to +20% | A0 | [PROJECT] |

**What works:** (1) luck as ONE number from a few named parts, shown big (Sol's whole game is that number); (2) a PLACE or TIME condition decides WHICH rares can appear (biome, weather), so players stay online through it; (3) a fixed rhythm bonus (every 10th roll x2) is free joy.
**What failed:** stacking rules nobody can explain; a potion nerfed after players stocked it; an enchant named Lucky that is worse; APL's luck hidden in summon types with odds so low the community calls it rigged.

## A6. Upgrades that can fail (short; most is in our research already)
- The Forge: fail can drop a level and a rune slot. Black Desert, MapleStory: level loss or destruction, later eased; Diablo Immortal: stacked random layers, review bombing [PROJECT item-uniqueness Q4]. APL upgrades never fail.
- Roblox: "there cannot be a possible outcome which results in the user simply losing their payment" [PROJECT, Community Standards]. Our v1 HEAT pity (no level loss, chance rises after a fail) is the accepted fix.

## A7. Trading

| Game | Rules | Numbers | Label |
|---|---|---|---|
| Anime Pixel Legends | auction from level 50, fees, no fighters, Robux gift vouchers sold for gems | A0 | ONE-SEVERAL |
| Blox Fruits | trade only in two hub places (2nd sea café, 3rd sea mansion); permanent (Robux) fruits and some passes CAN be traded after "storing" them | 5 trades a day; level 300 or 700 (sources differ) | SEVERAL on places, ONE on 5/day |
| Pet Simulator 99 | direct trades + a TRADING PLAZA with booths; a "Pro" plaza for owners of big pets | booth tax 1% of each sale, capped at 10 M diamonds | ONE on the tax |
| Grow a Garden | trading arrived 2 Aug 2025; each trade needs a TRADING TICKET (100,000 cash or 19 Robux, limited stock); later a FARMERS MARKET hub with its own TRADE TOKENS and booths of 4 listings. Pet gifting was switched off after a dupe exploit (July 2025 and again later); accounts holding a duped pet get trading locked | as left | SEVERAL on tickets and the dupe; market ONE |
| Adopt Me | TRADE LICENSE: a 3-question "safe or scam?" quiz, then 30-day history and reports | | [PROJECT] SEVERAL |
| Warframe, Tarkov, WoW, MapleStory | trades per day = rank; market from level 15; group loot tradeable only if not an upgrade; 7-day lock on new accounts | | [PROJECT] |
| Fisch, Sol's RNG | no item trading found as a core system | | search result |

**What creates value between players:** (1) a LOOK that proves time or luck (neon, rainbow, shiny, chroma); (2) scarcity by PLACE and TIME (weather mutation, event relic, biome aura, a 0.5% secret boss's set); (3) a fixed ladder that prices commons; (4) a small number on the copy (serial, "only 500 exist") [PROJECT]; (5) APL: an auction that lets AFK hours buy exactly one wanted thing.
**What failed:** dupes (MM2, New World, Grow a Garden each shut trading or gifting); real-money markets and value lists grow around every trading game; rollbacks and reversals become scams [PROJECT].

## A8. Roblox's rules (fetched today; `last_updated` 2026-12-17)
Quoted from create.roblox.com/docs/production/monetization/paid-random-items:
- Paid random = bought "directly or indirectly with Robux ... includes random items purchased with paid in-game currency". Types: capsule (chests, eggs), ENHANCEMENT ("Upgrade spell with some chance of working"), COMBINATION ("Consuming or synthesizing two rare eggs for a better chance"), PROBABILITY MODIFIERS ("Luck boosts", "Pity systems", "Enhanced resource drops", "Rate-up scrolls").
- Odds in percent summing to exactly 100; a "Details" or "Info" word, not a bare (i).
- A paid luck item: "these impacts must be numerically explained", odds "dynamically updated when these items are active".
- New to our notes: "If players can only obtain one instance of an outcome, the odds for the remaining obtainable outcomes must be updated"; "a sequence of paid purchases [that] ends in a random item" is a paid random item as a whole; a "paid random shop refresh" is one too.
- Pity: per-purchase change: show updated odds before each; fixed until a threshold: "disclose the number of purchases required".
- "All purchases must result in a non-zero benefit"; a skin for a weapon you don't own is zero benefit.
- Free randomness is exempt: "a key that opens a treasure chest" found in play needs no odds.
- Restricted players (`ArePaidRandomItemsRestricted`): earnable path, fixed order, direct purchase at expected value (5% sword at 10 Robux -> 200 Robux), hide, block, or move them.
- Trading (`IsPaidItemTradingAllowed` false): must not trade "the resulting outcome of a paid random item or other paid items". APL's gift vouchers on its auction are exactly the case this flag governs.
- Rewarded video ads may not give random items.
- Not found today: the DevForum "clarifying requirements" thread the catalogue mentions. Roblox's Robux TRANSFERS update (DevForum, posted 2026-05-15) covers Robux gifting between users, not items in games.

**The consequence that matters most for v1:** if a currency can be BOUGHT with gems, and gems with Robux, everything random paid with it is paid random. ECONOMY-A sells DOUBLOON SACKS for gems. That makes every doubloon-paid chance (the HEAT upgrade at +6..+10, an appraisal, a re-temper) a paid random item with tables and region work. [GUESS reading of the "indirectly" sentence; it matches the DevForum answer ECONOMY-B cites.]

---

# PART B. WHAT WORKS, WHAT FAILED (the lessons in one list)
1. **Old things as ingredients keep old content alive** (Sol's auras in recipes, Fisch's seven relics, AV essence 3:1, APL fragments per map). With "so many bosses", this is the only way the first boss still matters in month six.
2. **One fixed combine ratio per ladder** (4:1, 10:1). Children learn it once; traders price by it.
3. **A signature item per place/boss + one shared generic ladder** (Fisch relic types + the plain relic; APL fragments per map + ore; Blox Fruits fragments). Two kinds of material per source, never five.
4. **Luck = one number from a few named parts; a place/time condition picks WHICH rares exist.** A rhythm bonus (every 10th) is free joy.
5. **Random enchants waste materials and confuse** (Fisch). Deterministic enchant + a cosmetic random layer is gentler.
6. **Fails that take progress are hated; pity printed as a count is trusted** (AV 1,500; APL reforge 500).
7. **Value between players is mostly LOOKS + scarcity by time and place,** plus APL's auction that turns AFK hours into one wanted thing.
8. **Trade sinks work**: PS99 1% booth tax, APL listing fee + sale fee, Grow a Garden's ticket per trade (also 19 Robux: a fixed purchase, not random).
9. **Dupes end trading.** Every big trading game had one; the cure was switching it off for weeks.
10. **Never nerf what players already stocked** (Sol's potion +100% -> +25%).
11. **Two gem wallets by name** (APL "Paid Gems") keep paid luck and region rules simple.

---

# PART C. THE 7 ANSWERS FOR DREADTIDE (recommendations; every number a [GUESS] knob)

## 1. ITEMS AT SCALE: a template so every new boss fits by itself
The Fisch + APL + Anime Vanguards shape: **every boss drops exactly two things of its own; every sea band shares one generic ladder.**

| Slot | What | Rate | Kind count grows by |
|---|---|---|---|
| GENERIC | the sea band's ore: IRON (seas 1-10), CORAL (11-20), MOON SCALE (21-30), ABYSS INK (31-40) ... | 1-3 every kill | +1 kind per 10 seas |
| SIGNATURE | the boss's own piece (Lantern Glass, Shell Plate ...), named "[boss] [part]" | 1 per kill, 2 on a clean kill | +1 per boss |
| HEART | the boss's rare piece | 1 in 40 | +1 per boss |
| TROPHY | SHINY variant of the signature | 1 in 40 of signatures | 0 new kinds: a look on an existing tile |
| EVENT | the running event's material | event rate | 1 per event |

- Naming law: `[boss name] [body part]` for signatures, `[boss name] heart` for the rare one; the icon is one of ~8 shapes (shard, scale, plate, glass, tusk, ash, link, spine) tinted in the boss's colour. New art per boss: one tint.
- **The hold never shows 400 kinds:** grouped by SEA BAND (one tab per band), showing that band's ore and its bosses only; a finished band folds into one "sea bag" tile. Every missing item has APL's "FIND" button: tap it, the fight that drops it starts.
- **Old signatures never die (Sol's lesson):** each band has one CAPTAIN'S RELIC recipe needing ONE signature from every boss in it (Fisch's seven-relic rod).
- **Two ratios in the whole game (Adopt Me / PS99):** 10 of a band's ore = 1 of the next band's; 10 signatures of one boss = 1 HEART of that boss (the pity path, like APL's 10 Mythic tokens).

## 2. WHAT GETS USED WHERE
| Item | Upgrade +1..+10 | Enchant | Forge new gear | Grade | Awaken | Crew | Fishing gear | Quests | Trade (later) |
|---|---|---|---|---|---|---|---|---|---|
| DOUBLOONS | yes (fee) | fee | fee | - | fee | levels | rods | reward | auction price |
| Band ore | yes | - | body of every piece | - | - | - | - | daily "bring 20" | yes |
| Boss signature | +5 breakthrough | YES (that boss's enchant) | the piece's theme | - | - | crew gift (bond) | - | weekly "beat X" | YES (main trade good) |
| Boss heart | +8..+10 | rank II-III | the set piece | - | - | - | - | - | yes |
| Shiny signature | - | the SHINY finish (look) | shiny piece look | - | - | - | - | - | YES (the flex) |
| Giant core | +10 | rank III | - | - | YES | - | - | - | yes |
| PEARLS (fishing) | - | YES (every enchant rank) | the charm | - | yes | - | bait | - | no (proof currency) |
| BLACK PEARL (1 in 200 catches, or 50 pearls pressed into one at the dock; his 139) | - | the pearl INSIDE rank III | - | - | yes | - | - | - | yes |
| Tide shard (from grade rerolls) | - | - | - | 10 = 1 LOCK | - | - | - | - | no |
| Gems | - | - | - | rerolls | - | crew rolls | - | - | never |
| Event material | - | event finish | event set | - | - | - | event bait | event quests | yes, after the event |

Fishing makes the PEARLS every enchant costs and the BLACK PEARL the top enchant needs; fighters make the signatures fishers want for rods. Fisch shows a 1-in-350 fishing drop can carry a whole enchant economy.

## 3. REROLLS AND GEMS
| What | Rerollable? | Paid with | Free route | Odds rule (research) |
|---|---|---|---|---|
| Weapon grade (THE TIDE) | yes | gems (50) | daily x1; pass | table + pity as a COUNT (AV, APL): A+ by reroll 30, S by 100 (v1-B, kept) |
| Fruit | yes (roll) | gems (75) | daily | Details table; pity count printed |
| Crew mate | yes (roll) | gems (100) | pass tickets | same |
| Enchant TYPE | NO, chosen (Fisch lesson) | - | - | - |
| Enchant FLAME colour | yes (cosmetic) | gems | 1 free per new enchant | table; zero power |
| Fish variant (APPRAISE) | yes | DOUBLOONS (Fisch 450-cash appraisal) | - | stays free randomness ONLY while doubloons are never sold (A8) |
| Crafted gear QUALITY | yes, "re-temper" (APL's ore reforge with auto-target) | doubloons + band ore | - | same condition |

**The research rule:** keep two worlds apart. GEMS (split EARNED / BOUGHT by name, as APL does) buy disclosed random tries. DOUBLOONS pay for doubloon-random things (HEAT upgrade, appraise, re-temper) and are NEVER sold, not even as gem sacks.

## 4. LUCK
- **What luck is:** one number, LUCK xN, that multiplies the chance of everything RARER than common in a FIND: chest tier, weapon rarity, variant (shiny/gilded/abyssal), fish, a boss's heart and shiny signature, fruit and crew rolls.
- **What it does NOT touch:** THE TIDE grade reroll, enchant ranks, upgrades. Those have pity and LOCK. AV and APL keep rerolls on fixed odds + pity; a paid boost on a paid reroll stacks two paid random layers (the Diablo lesson) and doubles the live-odds work.
- **Where it comes from, one printed formula:** LUCK = (1 + gear + potion + daily streak) x SERVER x EVENT x VIP. Personal parts ADD (ten potions do not explode); rare social parts MULTIPLY. Friends in the server add, like APL's +5% each up to +20%.
- **THE TENTH CHEST (Sol's bonus roll):** every 10th boss chest is a LUCKY CHEST at x2, counted on the chest icon (7/10). Free and predictable.
- **SEA WEATHER (Grow a Garden weather + Sol's biomes):** a server condition (storm, fog, blood moon) that OPENS a pool: during a storm the THUNDERSTRUCK chest and the storm variant of every signature can drop. Weather decides WHICH rare; luck decides how often.
- **How it shows:** LUCK xN big on the HUD, parts on tap, paid boosts in numbers with the live table [ROBLOX]. The BIG LUCK SCALE trophy (DECISIONS) is the "1 IN N" result; keeping the two names apart would be clearer [GUESS, needs his eye].

## 5. WHY PEOPLE TRADE
- **Scarcity by boss and sea:** your signature is someone else's missing CAPTAIN'S RELIC piece.
- **Scarcity by time:** storm variants, event materials, the BLACK PEARL (fishers have them, fighters need them), a secret-boss set (APL's 0.5% boss).
- **Looks over power** (Adopt Me, MM2, PS99): shiny signatures, flame jars, event finishes. Weapons, fruits, crew stay BOUND (v1 rule kept; APL also keeps fighters out of trade).
- **The APL auction, later:** list materials for doubloons, bids +10%, late bids extend the clock, a listing fee + a 2% fee as the sink. Do NOT copy the Robux gift vouchers at first: they make paid items tradeable and pull in `IsPaidItemTradingAllowed` for every player.
- **Safety, all seen working:** TRADE LICENSE quiz (Adopt Me); a sea gate (APL level 50, Blox Fruits); a daily cap (Blox Fruits 5); grid-only; a fee per trade; every stack with an id and a nightly mint audit; a kill switch (Grow a Garden, MM2, New World).
- **Order:** guild gifting first (one-way, no scam possible), then the auction for earned materials.

## 6. THE FORGE
- **Crafted gear is its own slot** (Sol's crafted gloves never compete with rolled auras): the forge makes HAT, COAT and CHARM; weapons stay chest-only (DECISIONS 276 Q2). APL crafts the SAME gear that drops, which makes crafting only a pity path; ours makes things the chest never gives.
- **The crucible, AFK-friendly (The Forge):** lay materials on the anvil; the MIX decides the piece. Band ore sets the body (more ore = higher tier chance, a bar with the odds); the SIGNATURE sets the theme (Moray glass = a lantern coat). No minigame. One QUALITY number per copy rolled free with doubloons, CS2-float style [PROJECT item-uniqueness]; re-temper with an auto-target like APL's reforge.
- **SETS:** three pieces themed by ONE boss = a set effect that is that boss's gimmick in small (three Moray pieces: a ghost-fire lantern floats beside the captain). A look first, a stat second, and a reason to trade for that boss's signatures.
- **ENCHANT stays deterministic** (choose the boss, pay pearls + signatures), with v1-A's look ladder (glow, trail, HAUNT). The only random layer is the flame colour.

## 7. WHAT I WOULD CHANGE IN v1, AND MY 3 BOLDEST IDEAS
**Changes:**
1. **Drop the DOUBLOON SACK for gems** (ECONOMY-A §5). It makes doubloons a Robux-bought currency and every doubloon chance a paid random item (A8). Sell DOUBLE DOUBLOONS as a pass.
2. **One material plan:** v1-A has 16 named materials, v1-B four tiers. Use answer 1's template; v1-A's names become the first band's signatures.
3. **Name the two gem wallets** like APL ("gems" and "paid gems" in Details), so paid luck and region rules are one switch.
4. **Print pity as counts near 1.5x the expected number, and print the luck formula.** Every game that hid them has a fan calculator.
5. **Luck out of THE TIDE;** the "1 IN N" trophy named apart from LUCK xN.
6. **Plan the auction now (APL's endgame), open it later,** with a fee per trade, a license quiz and a dupe kill switch.

**Boldest ideas:**
1. **SEA WEATHER that opens pools:** storms, fog and blood moons roll on the server and decide WHICH variants can drop (storm-forged signatures, thunderstruck chests). Timing matters, trading gets real scarcity, and "server luck" shows on the sky.
2. **THE CAPTAIN'S RELIC per sea band:** one signature from every boss of a band forges a relic that hangs on the ship. With "SO MANY bosses", every old boss stays worth killing, and the last piece is the one you trade for.
3. **THE BLACK PEARL bridge (his 139):** fishing makes the one pearl the top enchant needs; fighters make the signatures fishers need. The two halves of the game trade with each other, in one player or between two.

## Weak points (weakest first)
1. Almost every game number comes from fan guides that disagree; I give the spread. None was played.
2. APL: whether fighters can be traded is contradicted between our 14 Dec file and a 8 Dec guide; the auction fee is 2% in one guide and 10% in another. The two deep APL runs should settle both.
3. My reading that doubloon-paid chance stays exempt if doubloons are never sold rests on one sentence plus one DevForum reply.
4. PS99 enchant books and Fisch enchant odds: no reliable numbers.
5. Sea weather and the Captain's Relic need art and a server clock that do not exist.
6. Not checked: other runs' proposals; how the frozen fishing page would show a black pearl.

## Sources (searched or fetched 2026-12-17; page dates where given)
**Roblox (official)**
- Paid random items policy, last_updated 2026-12-17: https://create.roblox.com/docs/production/monetization/paid-random-items (markdown: same URL + .md)
- Anime Pixel Legends public APIs (read 2026-12-17 03:45 UTC): https://games.roblox.com/v1/games?universeIds=10774764208 ; https://games.roblox.com/v1/games/votes?universeIds=10774764208 ; https://apis.roblox.com/developer-products/v2/universes/10774764208/developerproducts?limit=100 ; https://apis.roblox.com/game-passes/v1/universes/10774764208/game-passes?passView=Full&pageSize=100
- DevForum "Update on Roblox Plus, Transfers, and Community Gifting", posted 2026-05-15: https://devforum.roblox.com/t/update-on-roblox-plus-transfers-and-community-gifting/4637912
**Anime Pixel Legends**
- Auction rules, 2026-12-08: https://grindnstrat.com/anime-pixel-legends-auction-house-guide/ ; other auction guides (December 2026): https://roonby.com/2026/12/11/anime-pixel-legends-auction-house-guide-how-to-flip-items-and-earn-gems/ ; https://www.rosenberryrooms.com/anime-pixel-legends-auction-house-guide-items-earn-gems/ ; value list note (2026-12-08): https://axeetech.com/anime-pixel-legends-value-list/
- Gear, ore, fragments, updated 2026-12-09: https://allthings.how/anime-pixel-legends-gear-and-upgrades-guide-gem-and-ore-costs/ ; reforge 500 pity and ore costs (December 2026): https://www.rosenberryrooms.com/how-to-upgrade-gear/ ; https://www.ofzenandcomputing.com/how-to-upgrade-gear/ ; crafting 8 slots: https://axeetech.com/anime-pixel-legends-gear-crests/ ; FIND FRAGMENTS: https://progameguides.com/roblox/best-gear-in-anime-pixel-legends-for-tank-dps-support-units/
- Pity 5,000: https://allthings.how/anime-pixel-legends-units-and-upgrades-guide-roblox/
- Everything else on APL: [PROJECT] docs/research/2026-12-15-coreloop-1-reference-game.md (links inside, read 2026-12-14)
**Crafting / forge**
- Sol's RNG crafting: https://www.gamezebo.com/walkthroughs/sols-rng-crafting/ ; https://www.droidgamers.com/guides/sols-rng-crafting/ ; items "Era 8": https://progameguides.com/roblox/all-sols-rng-items-list-how-to-get-effects-crafting/
- The Forge (search summaries; two pages returned 403): https://www.destructoid.com/the-forge-crafting-guide/ ; https://progameguides.com/roblox/the-forge-crafting-guide-best-quality-forging-chances-mini-games/ ; https://allthings.how/how-to-upgrade-weapons-and-armor-in-the-forge-roblox/ ; https://insider-gaming.com/roblox-all-forge-weapons-how-to-craft/
- Anime Vanguards evolution: https://www.ginx.tv/en/?p=67557 ; https://techwiser.com/anime-vanguards-evolution-guide/ ; https://progameguides.com/roblox/anime-vanguards-evolution-guide-roblox/
**Combine ladders**
- Adopt Me: https://beebom.com/roblox-adopt-me-pets-trading-value-list ; https://www.gfinityesports.com/roblox/adopt-me-trade-values (lists 2021-23)
- Pet Simulator 99: https://twinfinite.net/guides/rainbow-pets-pet-simulator-99/ ; https://progameguides.com/roblox/where-is-the-rainbow-machine-in-pet-simulator-99-roblox/
**Enchant / awaken / reroll**
- Fisch relics, published 2025-02-25: https://beebom.com/how-to-get-enchant-relics-in-fisch/ ; tier list: https://progameguides.com/roblox/fisch-enchants-tier-list/
- Fisch appraisal: https://www.destructoid.com/fisch-roblox-appraise-guide/ ; https://dotesports.com/roblox/news/guide-to-appraising-in-fisch
- Fisch luck and mutations: https://beebom.com/all-fisch-mutations ; https://allthings.how/fisch-mutations-explained-every-multiplier-and-how-to-trigger-them/
- Blox Fruits awakening: https://www.alphr.com/blox-fruits-awaken/ ; https://beebom.com/blox-fruits-how-awaken-fruits ; https://blox-fruits.fandom.com/wiki/Fragments
- Anime Vanguards traits, updated 2026-12-16: https://seemeta.com/en/anime-vanguards/reroll-calculator ; conflicting: https://beebom.com/anime-vanguards-traits ; https://axeetech.com/anime-vanguards-trait-reroll-calculator/
**Luck**
- Sol's RNG (undated, "© 2026"): https://sol-s-rng.pages.dev/guides/luck-formula/ ; https://rblxguide.com/games/sols-rng/updates/how-luck-works ; https://ginx.tv/en/roblox/sols-rng-potions ; April patch: https://www.sportskeeda.com/roblox-news/sol-s-rng-april-fool-s-update-guide
- Grow a Garden: https://www.pockettactics.com/grow-a-garden-mutations ; https://allthings.how/grow-a-garden-2-mutations-and-multipliers-june-2026/ ; https://bo3.gg/games/articles/all-weathers-and-mutations-in-grow-a-garden
**Trading**
- Blox Fruits (pages May-Oct 2026): https://timesaver.gg/blog/blox-fruits-trading-guide ; https://rowatcher.com/news/blox-fruits-trading-guide-2026-permanent-fruit-values-after-update-29 ; https://rblxguide.com/games/blox-fruits/updates/how-to-trade-fruits-safely
- Pet Simulator 99 plaza and 1% tax: https://www.u7buy.com/blog/ps99-trading-plaza-booth-guide ; https://progameguides.com/roblox/where-is-the-trading-plaza-in-pet-simulator-99-roblox
- Grow a Garden tickets and market (June-July 2026; trading launched 2025-08-02): https://beebom.com/grow-a-garden-trading-guide ; https://www.ofzenandcomputing.com/how-to-get-trading-tickets-grow-a-garden/ ; https://progameguides.com/roblox/grow-a-garden-farmers-market-complete-guide/
- Grow a Garden dupe and gifting shutdown (from July 2025): https://www.sportskeeda.com/roblox-news/why-pet-gifting-disabled-grow-garden ; https://ggwtb.com/blog/grow-a-garden-how-to-avoid-and-fix-new-dupe-glitch-and-trading-disabled
- Other trading caps, quizzes, dupes: [PROJECT] docs/research/2026-12-15-item-uniqueness-and-equipment-money.md

## How to repeat
`curl -s https://create.roblox.com/docs/production/monetization/paid-random-items.md` and check `last_updated`; the four APL API URLs above (universe 10774764208). Searches (generic words + public game names): "Anime Pixel Legends auction house trading", "Anime Pixel Legends blacksmith crafting gear fragments ore reforge", "Sol's RNG crafting", "Sol's RNG luck formula biome", "The Forge ores crafting enhancement runes", "Fisch enchant relic", "Fisch appraise mutation chance", "Blox Fruits awakening fragments", "Blox Fruits trading rules", "Grow a Garden trading tickets", "Grow a Garden mutations weather", "Grow a Garden pet duplication trading disabled", "Anime Vanguards trait reroll pity", "Adopt Me neon mega neon", "Pet Simulator 99 rainbow machine", "Pet Simulator 99 trading plaza booth tax".
