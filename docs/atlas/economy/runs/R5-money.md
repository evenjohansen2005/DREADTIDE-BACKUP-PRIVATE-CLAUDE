# R5: MONEY THROUGH THE ECONOMY (brief 284, run R5, Opus 5.5 helper, 2026-12-17)

His words, the ones this run serves:
- "We sell re-rolls, we sell everything basically. We want to make as much money as possible, so if 1000 people in total spend 15 robux each on rerolls, thats money to be made. Have an entreprenurial mindset, its a bit about ethics vs money made tho ... you think about F2P people not being able to pass P2W players, but thats where I already have an idea.. On the leaderboard page you have a F2P page so you can see players who've never spent robux and how far they are" (13)
- "Server luck, sure it can go down, early revenue is important, after game is released we drag up prices after seeing analytics" (13)
- "Reminder to think what makes a player WANT to press a button, like a monetization button for robux ... We need to make robux to survive." (74)
- "like have tags on them like #312 sword in the world or something which gives people something to show off, perhaps trading in the game aswell with like limit to how strong weapons they can get based on how far they are in the game" (68)
- "MONETIZATION IS INCREDIBLY IMPORTANT." (266) / "if you reroll you cant get worse, like why? We have to monetize ALOT." (275)
- "You should be able to buy fruit rerolls, and crew rerolls, and gems. Revives im not sure if we add that at all haha." (282)
- "is luck only for chest, or is luck also for rerolling? Why people want to trade items" (284)

Read: the brief, STORE-CATALOGUE.md, DECISIONS.md (money answers 02:38 / 02:44 / 02:51 / 03:17 and the luck sections), ECONOMY-A.md, ECONOMY-B.md, COMMON.md, HIS-TASTE.md, the OWNER-LOG lines above, research `2026-12-13-roblox-monetization.md` and `2026-12-15-item-uniqueness-and-equipment-money.md`. Did not read other runs.
Labels: [R] Roblox's own rules as quoted in STORE-CATALOGUE / ECONOMY-B (fetched 2026-12-17 by those runs, not re-fetched by me). [FACT] a project file. [CALC] my arithmetic. [GUESS] mine, unmeasured. Every price and share is a [GUESS] unless labelled; numbers are knobs (COMMON 8). Currency names follow ECONOMY-A (DOUBLOONS / PEARLS / GEMS); the catalogue's "Beli" is the old word.

---

## 0. The money model in five lines (PROPOSAL)
1. **Robux buys GEMS, PASSES, LOOKS and the PASS. Gems buy TRIES and TIME. Nothing sold is a boss's material, a pearl, or a named weapon.** (Keeps A's rule; it is also what keeps trading legal later.)
2. **THE CLEAN LINE: every random thing you can pay for is bought with GEMS, and only with gems.** Doubloons and pearls buy nothing random, ever. So the whole Roblox paid-random kit (Details table, live odds, pity disclosure, region check) lives on ONE kind of button, and every doubloon pass (DOUBLE DOUBLOONS, BUY A ROUND, VIP's +10%) stays clean enough for the Buy Robux page [R: passes there "can't grant paid random items"].
3. **Every chase sells a TRY and has a SURE path beside it**: the roll (gems, random) next to a fixed-price route (fruit shop, temper to B, a crew CONTRACT). Certainty is a product too, and it is Roblox's own restricted-region answer [R: "direct, guaranteed purchase (priced based on the expected value of the outcome)"].
4. **Every new boss ships a money kit that sells his LOOK, never his POWER** (section 1). "SO SO SO MANY bosses" (284) becomes a revenue rhythm, not a pay wall.
5. **The fairness line is written on the button**: odds behind DETAILS, the most a chase can cost (the pity cap) printed on it, no prompt at a fall, no auto-spend (section 8).

---

## 1. ITEMS AT SCALE, seen through money: THE BOSS KIT
Every new boss or enemy family is a row in one template. Each row has an EARNED half (power, tradeable later) and a SOLD half (looks, tries). A designer fills the row; the economy and the store pick it up with no new system.

| Slot in the kit | What | Earned or sold | Random? | Money role |
|---|---|---|---|---|
| MATERIAL | 1 per kill, always (ECONOMY-A rule) | earned only, tradeable later | no (a fixed count) | none directly; it is why he farms, and farming is what passes speed up |
| RELIC (B) | **every 40th kill, on a visible bar ("RELIC 31/40")**, not a 1-in-40 chance | earned only, tradeable later | no | a counter can be doubled by a paid boost without becoming a "probability modifier" (Roblox lists "Enhanced resource drops" as one [R, via ECONOMY-B 9]) |
| ENCHANT | his power in the blade, ranks I-III, deterministic (A/B) | earned only (material + pearls + doubloons) | no | none; it is the SHOW that sells the next row |
| FLAME SET | 4 rare colours of his enchant flame (A's RARE FLAME) | gems (FLAME REROLL 30) | yes, cosmetic only | the gem sink of every boss, forever; a new boss = 4 new colours to chase |
| LOOK LINE | his sail, his CHEST SKIN (your chest slams in his colours), his deck pet or emote | Robux or gems, fixed | no | the cosmetic revenue of the update; shows on the podium, the captain card, the deck |
| ROTATION SLOT | 24 h after you first beat him: his fruit in the FRUIT SHOP rotation if he has one; a crew RATE-UP if he is a people-boss | gems / Robux | rolls yes, shop no | the "I just beat him, I want what he had" moment |
| HUNT DAY | on a true clock he is ANGRY (A): x2 material | free | no | the day FORGE FIRE (gems, x2 on top) sells best |

Families keep the inventory sane: materials stack (one tile per boss, one number), relics stack, flames are a colour on the enchant (not an item), looks live in LOOKS, not the hold. A player with 60 bosses beaten has 60 material tiles + 60 relic tiles in two scrolling rows, sorted by sea; nothing sold ever adds an inventory tile he must manage. Tier naming: material (COMMON-RARE by sea), relic (EPIC), giant core (LEGENDARY), event material (MYTHICAL), as A's rim colours.

**Why this is the money answer to "tons of bosses":** each boss launch carries ~3 new sellable looks + 4 flame colours + a rotation slot, and sells NO power. Revenue grows with content; the free player's power path grows with the same content. [GUESS: a look line per boss is ~6 small sprites; the art cost is the real limit, not the design.]

---

## 2. WHAT GETS USED WHERE, with the money column
| Item | Upgrade | Enchant | Forge new gear | Temper / reroll | Awaken / fuse | Crew | Fishing gear | Quests / pass | Trade later | Can money touch it? |
|---|---|---|---|---|---|---|---|---|---|---|
| DOUBLOONS | yes | fee | fee | - | yes | levels | rods | rewards | market price + fee | passes multiply earning; never sold as a sack (change from A, section 7) |
| PEARLS | - | yes | - | - | awaken | - | - | rewards | no | never |
| IRON / SCRAP (generic) | yes | - | yes | TEMPER to B | - | - | - | - | yes (earned) | never sold |
| BOSS MATERIAL | +5 / +10 breakthrough | yes | yes (set pieces) | - | - | - | - | boss quests | yes | never sold; FORGE FIRE (gems) doubles a fixed drop for 30 min |
| RELIC | +6..+10 | II-III | yes | - | - | - | - | - | yes | never sold; boosts move the bar, not a chance |
| GIANT CORE | +10 | III | top pieces | - | awaken | - | - | - | yes | never sold |
| SEA GOODS (fishing) | - | the SEA line | charms | - | awaken | - | yes | - | yes | never sold; FISHING passes speed the catch |
| TIDE SHARD | - | - | - | 10 = 1 LOCK | - | - | - | - | no (bound) | from rerolls, so from gems |
| LOCK charm | - | - | - | keeps a grade | - | - | - | pass | no | gems (fixed item) |
| KEYS | - | - | - | - | more copies -> FUSE stars | - | - | pass, daily d7 | no | gems only (random) |
| GEMS | - | FLAME | - | TIDE | - | crew roll / contract | - | - | no | Robux packs; free 50/day |
Rule I read off this table: **money reaches power only through TRIES (rerolls, rolls, keys) and TIME (multipliers), never through the earned materials themselves.** The materials are therefore the honest trade goods (section 5).

---

## 3. REROLLS AND GEMS: the full price sheet, with the reason each sells
| Reroll / roll | Price | Free route | Pity (disclosed) | Luck applies? | The moment that creates the want |
|---|---|---|---|---|---|
| GRADE (THE TIDE) | 50 gems; x10 450 | 1 free a day (daily); TEMPER to B with scrap | TIDE MARKS: 30 -> A+, 100 -> S (ECONOMY-B) | **no** (section 4) | the tide rising a third into S and falling back (his 278): "one more" |
| LOCK charm | 40 gems; 3 for 100 | 10 tide shards; 1 a day from scrap | - | - | holding an A and wanting the S without the risk |
| FRUIT ROLL | 75; x10 675 (10th RARE+) | 1 free a day | stated in Details | yes | watching another captain's fruit in the leaderboard TRY IT |
| CREW ROLL | 100; x10 900 (x10 one EPIC+) | pass tickets | LEGENDARY+ at 80 (B) | yes | beating a people-boss: his 24 h rate-up |
| CREW CONTRACT (new, section 9) | named EPIC 1,200 / named LEGENDARY 4,000 gems; MYTHICAL never | - | - (it is the sure thing) | - | "I don't want to gamble, I want HER" |
| KEY: Ruby / Deep-Sea / Kraken's | 150 / 450 / 1,500 | the same chests drop free | none (each key's table is fixed) | yes | a Kraken's chest on someone's podium |
| FLAME REROLL (cosmetic) | 30 | 1 free per enchant rank reached | black flame at 50 rerolls on one weapon [GUESS] | no | an enchant III HAUNT firing in another captain's fight |
| ENCHANT rank, UPGRADE level | not rerollable; deterministic | - | - | - | - |

What is free, by design: 1 grade reroll, 1 fruit roll and 50 gems a day; TEMPER to B; every enchant; every upgrade. A free player presses every paid button at least once a week (ECONOMY-A 5 and the catalogue's check hold).

**x10 must say what it does.** With "replaces, can go worse" (275), ten rerolls in a row are meaningless (only the last counts). PROPOSAL: **x10 rolls ten grades at once, shows the ten seals, and you KEEP the one you pick (or your current grade).** The Details table for x10 is the best-of-ten table (S at least once: 1 - 0.975^10 = 22% [CALC on B's 2.5% S]), printed before the buy. It is the most attractive product on the anvil and the most honest one: no "kept the worse one by accident".

**Gems buy random things only.** Every random item has NO direct Robux button (one purchase path, one wallet rule). Fixed items (fruit shop fruit, LOCK, storage, looks) have both a Robux and a gem price that match.

---

## 4. LUCK, from the money side
**What luck is (DECISIONS 19:41, 20:13):** how far up a RARITY ladder your result climbs; LUCK xN is the score, "1 in N" the trophy. So luck belongs wherever the result is a rarity: **chests, fruit rolls, crew rolls, fishing catches.** It does not belong where the result is a grade, an enchant rank or a flame colour.

**Is luck on rerolls? No, and that is the money answer too.**
1. The grade is "how good", not "how lucky" (his 190). Luck on it would blur the one number players compare.
2. Selling luck on a paid reroll stacks two paid random layers on one power stat: the exact pattern behind the worst pay-to-win stories in the research (Diablo Immortal's stacked gem odds, estimates over $100,000 to max one character) [FACT research 12-15 Q4, "Never do"].
3. The grade already has its own paid levers (LOCK, x10 pick-one, pity). A fourth would make the Details panel unreadable for a 10-year-old.
4. It keeps a reroll's price legible: 50 gems is always the same 50 gems.

**Sources of luck, and which ones are sold**
| Source | Paid? | Shown as a tag on LUCK xN | Touches |
|---|---|---|---|
| ENDLESS STAGE bonus (191) | free | STAGE x1.15 | everything with a rarity |
| EVENTS (weather, festive, blood moon; his 23) | free | the event's name | the event's ladder |
| GUILD (a weekly guild-goal buff) [GUESS] | free | GUILD x1.1 | chests |
| SERVER LUCK (ladder x2-x16, 15 min) | paid by someone | the buyer's name x8 | chests (+ fruit rolls [GUESS]) |
| LUCK POTION (personal) | gems or free from pass/daily | POTION x2 | chests, rolls, fishing |
| LUCKY FLAG pass | Robux | FLAG x1.2 | chests, fruit rolls |
| VIP | none (no luck in VIP, see 7) | - | - |

**Rules for bought luck:**
- Multiplies, is shown in numbers before the buy, and every odds table updates live while it runs [R].
- **Bought luck is capped at x24 in total [GUESS]** (x16 server x 1.2 flag x 1.25 of a potion slot, rounded): no paid stack makes CALAMITY ordinary, and the free sources still add on top, so the stage grinder always has a reason to grind.
- The trophy "1 in N" stays the base rarity (DECISIONS 19:44): you can buy a better chance, never a bigger trophy. That is what lets the F2P board (section 8) mean something.
- Restricted regions: they don't receive another player's server luck (catalogue's safe answer); potions and the flag are hidden.

---

## 5. WHY PEOPLE TRADE, and where money fits around it
Value between players comes from what money CAN'T buy: boss materials (by sea and boss), relics, giant cores, event materials, sea goods, earned looks (the pearl shelf, event looks). A fisher has moon scales, a Moray farmer has lantern glass; each is the other's shortcut.

Money's job is to stay **beside** the market, never in it:
- Gems, keys, LOCK charms, anything from Robux, bought gems, the premium track or a bundle is BOUND forever (ECONOMY-A / B). Then `IsPaidItemTradingAllowed` never bites a random outcome [R], and nobody can turn Robux into trade goods through us.
- What money sells around trading: TIME (FORGE FIRE, x3 speed, VIP's 16 h AFK) so a payer has more to trade; LOOKS for the plank (a TRADE SHIP skin, a crate skin, a plank flag: cosmetic only).
- What it never sells: trade slots, extra daily trades, a market fee discount, listing priority. Paying for trade throughput is the shortest road to real-money trading (players selling stacks for Robux through donation passes or clothing, outside our control) and it makes the market feel bought. The market fee is a doubloon SINK, not income.
- The safety line (B's anti-dupe list + his "limit ... based on how far they are" (68)): trading opens per player at a sea gate; a material is only usable in a forge recipe up to the trader's own sea tier [GUESS], so a sea-3 player can hold sea-40 relics but not slot them, which kills the "buy power from an older account" route without banning the trade.

Money that trading creates indirectly: a material that sells well on the plank is a reason to farm, and farming is what VIP, x3 speed, DOUBLE DOUBLOONS and FORGE FIRE speed up. [GUESS: trading mainly lifts pass and time-product sales, not gems.]

---

## 6. THE FORGE through money: where it earns, where it must not
| Forge action | Inputs | Sold piece | Why it sells / why it stays clean |
|---|---|---|---|
| UPGRADE +1..+10 | doubloons + iron + relics/cores | DOUBLE DOUBLOONS pass, VIP's +10% | **deterministic** (change from B: no fail chance, no SURE HAMMER). Doubloons are the clean currency, so nothing they buy may be random (rule 0.2). Revenue lost: SURE HAMMER is at most 960 gems once per main weapon [CALC from B]; revenue kept: every doubloon pass stays a clean pass |
| FORGE NEW GEAR (hat, coat, charm; crafted weapons later) | boss materials + doubloons | the piece's LOOK variants (a sold recolour of a crafted coat) | a crafted piece is a fixed recipe; its alternative looks are the money |
| SETS (3 pieces from one boss = a set effect) | that boss's materials | nothing sold; the SET LOOK (the three pieces glow together) is earned | a set is the proof-of-farm flex; it drives the boss kit's look line indirectly |
| ENCHANT I-III | material + pearls + doubloons | FLAME REROLL (gems, cosmetic) | the HAUNT is seen by everyone; the black flame is the chase. No power for money |
| TEMPER (scrap, sure to B) | scrap | none | the free floor; also the restricted-region grade answer |
| REROLL GRADE (THE TIDE) | gems | rerolls, x10 pick-one, LOCK | the single biggest gem sink (section 7) |
| FUSE stars (duplicate -> star) | a second copy | KEYS (more chests, more copies) | duplicates are never worth nothing (COMMON 13); keys sell because fuse exists |
| AWAKEN | doubloons + cores + pearls + ink | none | the endgame doubloon sink; earned only, so an awakened weapon is a pure flex |
| TRANSFER the + level to a new copy | gems 150 for all; free keeps level - 2 (B) | yes, fixed | sells at the best moment there is: a better copy just dropped |

---

## 7. WHAT WILL SELL MOST, and the moment that makes each want
Ranked by expected revenue share at launch. All shares [GUESS]; no game publishes sales data (catalogue section 3). The ranking leans on the API pull in the catalogue (currency packs in 20 of 20 top games) and on where our random items sit.

| # | Product | Share [GUESS] | The moment in the game | Why |
|---|---|---|---|---|
| 1 | GEM PACKS, spent on THE TIDE | 30% | an A-grade main weapon; the tide climbs a third into S and falls back (278) | the near-miss is the strongest "one more" in the game; S is the visible gap between two captains with the same weapon |
| 2 | TIDE PASS PREMIUM (+ tier skips) | 15% | opening the pass: 7 premium tiers already reached; the GHOST FLEET skill at the end | a month of rewards for one price; the best value-per-Robux, so the most-bought item by small spenders |
| 3 | GEM PACKS, spent on CREW ROLLS + CONTRACTS | 12% | beating a people-boss and seeing him offered as a crew mate for 24 h | crew are the anime pull; the contract catches the buyer who hates gambling |
| 4 | SERVER LUCK ladder | 8% | a banner "K0RSAIR GAVE THE SERVER LUCK x8" and a MYTHICAL under it | the show-off product, cheap at the bottom (49); his favourite social idea (13) |
| 5 | VIP | 8% | coming back after 8 h AFK to "THE TIDE STOPPED AT 8 H" | AFK is the game's real life (74); one-time, so it sells early and to everyone |
| 6 | FRUIT SHOP (Robux or gems) | 8% | a MYTHICAL in today's rotation, the one you watched in someone's fight | a sure thing at a fixed price; also the restricted-region route |
| 7 | LOOKS: boss look lines, ship skins, chest skins | 8% | the podium: three captains whose sails and chest slams aren't yours; a new boss's sail on launch day | grows with every boss (section 1) |
| 8 | KEYS (via gems) | 5% | the Kraken's chest on a podium; owning a weapon with 4 of 5 FUSE stars | power-adjacent but slow; the free drop keeps it a want, not a need |
| 9 | STARTER PACK / CAPTAIN'S CHEST | 4% | the first boss win; reaching sea 10 | the first purchase; conversion, not volume |
| 10 | FORGE FIRE + FLAME REROLL + small passes | 2% | the HUNT day; another captain's black-flame HAUNT | small, steady, many touches |

**The 15-Robux player of his entry 13:** the HANDFUL pack (79) is the floor today. PROPOSAL: a 25-Robux "ONE TIDE" product (exactly 1 grade reroll, no gems left over) sits on the anvil's gem price chip for players with fewer than 50 gems [GUESS]. It is the cheapest honest yes in the game, and the first purchase is the hardest one.

**Which moments we must NOT sell at** (each is the strongest want, so each is the biggest temptation): the falling tide, a lost boss fight, the captain's fall, the reveal's end card, a trade that fell through. The buy button exists on the anvil as a plain price chip; it never pulses, shimmers or moves after a failed step.

---

## 8. THE FAIRNESS LINE (hard limits first, then ours)
### 8a. Roblox's hard limits [R] (from the catalogue and ECONOMY-B, every one applies)
1. Every paid random item: all outcomes with percentages summing to 100%, behind a button with the WORD "DETAILS".
2. Luck items: their effect in numbers before purchase; odds shown live while active.
3. Pity: "disclose the number of purchases required"; a pity that changes odds each purchase shows the new odds before each purchase.
4. "All purchases must result in a non-zero benefit" (a reroll always lands a grade and pays a tide shard).
5. `PolicyService:GetPolicyInfoForPlayerAsync()`: where `ArePaidRandomItemsRestricted`, hide or replace every paid random item with a fixed-price or earnable route; where `IsPaidItemTradingAllowed` is false, no trading of paid outcomes (we switch trading off for them).
6. No paid shop refresh; rewarded ads never random and never for under-13s; passes on the Buy Robux page are never random; no fake urgency (restarting timers, endless sales, "LAST CHANCE").

### 8b. Our own lines (stricter, because our players are about 9-17, COMMON 3)
1. **No offer at a low point**: not in the fight, not on a reveal, not on a loss, not at the captain's fall, not on the falling tide. Revives: none (282).
2. **No auto-spend**: no "reroll until S", no auto-roll, no auto-key. Each paid random try is one tap. (x10 is one decision with one disclosed table.)
3. **One paid random layer per power stat**: the grade is the only random power layer you can pay for. Upgrade and enchant are deterministic; luck never touches the grade; flames are cosmetic.
4. **The cap is on the button**: every chase button prints its worst case ("A FOR SURE BY 30", "S FOR SURE BY 100"). Certainty in numbers is the fairest thing we can show a child and a parent, and "for sure" sells.
5. **A sure twin beside every gamble** (section 9, idea 3).
6. **Gems never hide real money**: under each gem price a small grey "about N Robux" line at the player's last pack rate [GUESS: needs a check against the EU consumer authorities' 2025 principles on in-game currencies, which a source says ask for the real-money price to be shown; not verified by me]. And packs line up with prices: no pack leaves a useless remainder (PROPOSAL: 100 / 250 / 500 / 1,100 / 2,400 / 6,000 instead of 80 / 220 / 470 ...; same Robux).
7. **Broadcast the gift, never the price**: SERVER LUCK names the buyer, never the Robux. No "X spent 3,999" anywhere. No "ask a friend to buy you this" button (children nagging each other is the trap); GIFT is only initiated by the giver.
8. **Bought luck never fakes a trophy** (the "1 in N" is base), and the leaderboard gets his **F2P tab** (13): captains who have never spent Robux, ranked on their own. It is fairness made visible, and it is marketing: "the top free captain is sea 61" tells a new player the game is winnable.
9. **A spend line the player can see**: SETTINGS shows "gems bought this month" and "Robux spent this month" for that account [GUESS on the wording]. Roblox's own parental spend limits apply on top.
10. **Earned gems first**: random items spend EARNED gems before BOUGHT gems (the catalogue's two-bucket wallet), so a restricted player keeps the free random path, and a refund dispute never hits a free reward.

### 8c. Where the line moves if he pushes for more money (what I would still refuse)
- Paid stat rerolls stacked on paid grade rerolls (Genshin artifacts): no.
- Gems for boss materials: no, it kills trading and the proof in an enchant.
- Upgrade failure that DROPS a level (The Forge on Roblox does [FACT via B]): no; COMMON 5 "the game never takes anything from the player".
- A "fail streak" offer after 5 bad tides: no, that is selling into a loss.
Everything else (prices, how many looks, server luck tiers, pass value) can move up after analytics, exactly as he said (13).

---

## 9. MY 3 BOLDEST IDEAS
1. **THE PATRON LEDGER (server luck that pays the buyer forever in status).** When you buy SERVER LUCK, every EPIC+ pulled by anyone under it is written into YOUR ledger: "YOUR LUCK MADE 3 MYTHICALS AND 1 CALAMITY". The pulled weapon's card carries a small line forever: "pulled under K0RSAIR's luck". The buyer gets his personal reward (COMMON 16: "the buyer must ALSO get something only for himself"), the server gets the luck, and every rare weapon in the game becomes an advert for the person who paid. A season PATRON board on the leaderboard (count of rares your luck made) [GUESS]. Not random for the buyer (the ledger only counts), so no extra disclosure.
2. **EVERY BOSS IS A STOREFRONT, NOT A PAYWALL (the BOSS KIT, section 1).** Each launch ships: an earned enchant with a HAUNT, a sold look line in his colours (sail, chest skin, pet), four gem flame colours, and a 24 h rotation slot. The free player gets his power; the payer gets his look. "SO MANY bosses" (284) becomes the revenue calendar, and nobody can ever say "you had to pay to beat the Moray".
3. **A SURE THING BESIDE EVERY GAMBLE.** Grade: TEMPER to B, the pity cap printed on the button. Fruit: the FRUIT SHOP. Crew: the CREW CONTRACT (a named EPIC 1,200 gems, a named LEGENDARY 4,000 gems, roughly 2x the expected cost of rolling for any LEGENDARY+ [CALC on B's ~1,900], so rolling stays the cheaper gamble and the contract is the honest certainty; MYTHICAL never sold). Keys: the same chests drop free. Built once, it is the restricted-region compliance [R] AND a product for every parent who says "no gambling", and it lets us say truthfully: everything random here can also be bought for sure, or earned.

---

## 10. WHAT I WOULD CHANGE IN V1 (ECONOMY-A / B, STORE-CATALOGUE)
1. **Doubloons buy nothing random.** Drop B's +6..+10 fail chance, HEAT and SURE HAMMER; keep A's never-fails upgrade (with its FREE master strike as a surprise on top). Keeps every doubloon pass clean and removes B's restricted-region fork for the anvil.
2. **No gem DOUBLOON SACK** (A sells one). Gems -> doubloons would make doubloons "paid in-game currency" [R wording] and drag rule 1 back in. DOUBLE DOUBLOONS (pass) and BUY A ROUND do the job.
3. **Relics on a visible counter, not 1 in 40**, so a doubled drop is a fixed amount, not an "Enhanced resource drop" modifier [R].
4. **Luck stays off the grade, flames and enchants**; bought luck capped at x24 total.
5. **x10 reroll = ten seals, keep the one you pick**, with the best-of-ten table in DETAILS.
6. Agree with B: LOCK 40 (and a 3-pack at 100); VIP daily gems 25 -> 10; no SECOND WIND; slot 3 as the crew-slot pass (399, free at sea 12), no 4th slot.
7. **Pack sizes that divide into prices** (section 8b.6) and a 25-Robux ONE TIDE product.
8. **CREW CONTRACT** added; MYTHICAL crew and CALAMITY fruit never sold directly.
9. **Trade throughput never sold**; plank looks sold instead.
10. STORE-CATALOGUE still says "Beli" and lists SECOND WIND and the 4th crew slot: to be edited at the merge (not mine to edit).

---

## 11. Weak points (weakest first) and what I did NOT check
1. Every share in section 7 is a guess; no game publishes revenue by product. The order is reasoned, not measured.
2. The x24 luck cap, the contract prices and the ONE TIDE product are untested ideas; the sim (R6) should price the contract against the crew odds once they are fixed.
3. The "about N Robux" line under gem prices rests on a source I did not open; check the 2025 EU principles before the port.
4. Removing the upgrade fail chance removes a gem product (SURE HAMMER). I judged the clean line worth more; he may disagree ("monetize ALOT").
5. The two-bucket gem wallet is still not discussed anywhere by Roblox (same open point as the catalogue).
6. The THE TIDE near-miss (33% rise and fall) is the most gambling-like moment in the game. It is honest (the same on every failed step, decided by him) but it is exactly where young players are most at risk; the guard is 8b.1 (no offer on the fall) and 8b.4 (the cap on the button).
7. Not checked: fishing's own sales (rods, bait passes), the guild boss's rewards, the DevForum 16 Oct 2026 clarification thread (still unread by any run I know of), regional prices under Managed Pricing.
