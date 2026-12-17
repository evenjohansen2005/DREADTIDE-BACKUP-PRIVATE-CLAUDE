# STORE CATALOGUE: exactly what DREADTIDE sells (brief 280b, 2026-12-17, Opus 5.5 helper)

His words: "Also really think WHAT we're going to sell, do a deepdive on it, figure it all out what we sell" (280); "MONETIZATION IS INCREDIBLY IMPORTANT." (266); "We have to monetize ALOT." (275).
Binding (DECISIONS 02:38 and 02:44, his 275/276): chest KEYS for Ruby, Deep-Sea and Kraken's, with odds shown; FRUITS sold outright in a rotating shop, weapons chest-only; battle pass PREMIUM carries power (extra chests, rerolls, potions, the Ghost Fleet skill); grade REROLLS replace and can go worse, a LOCK charm is sold; a new fruit REPLACES the old, STORAGE slots sold; AFK capped at 8 h, VIP doubles it; GEMS (sold in packs) buy rerolls, rolls, keys and potions, Robux buys passes directly; personal luck potions and SERVER luck are sold. OPEN and marked PROPOSAL below: the crew roll (Q6), revives (Q15), the 4th crew slot as a pass (Q9).
This file REPLACES the catalogue in `MONETIZATION-PLAN.md` section 3 (written before his answers). That plan's section 1 (the Roblox rules) still holds.

**Labels.** [R] = Roblox's own docs (paid-random-items page re-read today, 2026-12-17, plus the sources in `research/2026-12-13-roblox-monetization.md`). [API] = the 13 Dec catalogue pull of 20 top-earning games in that research file (section 3.2). [3P] = third-party pages found by web search today. [GUESS] = my number, not verified; every price below is a [GUESS] anchored to the comparables named beside it, and Roblox's Managed Pricing will test them after launch [R].
**Money sense.** A player pays about $1 per 100 Robux (1,000 Robux = $9.99 on the web; 800 in the app) [3P, progameguides 2026]. We keep 70% and cash out at $0.0038/Robux, so 100 Robux sold = $0.27 to us [R].

---

## 0. The three rules that shape every row (read before the tables)
1. **Almost everything we sell is now a PAID RANDOM ITEM**, because his answers put Robux on the random side: keys open chests; gems (bought) buy rerolls, rolls, keys and potions; the premium pass holds chests and rerolls; luck potions and server luck are "probability modifiers". Roblox, verbatim: "If a sequence of paid purchases ends in a random item, the entire sequence is a paid random item, even if the final item is described as free." [R] So every such product needs: (a) every outcome and its percentage, summing to exactly 100%, behind a button with the WORD "Details" (an (i) alone is not enough); (b) a luck item's effect in numbers before purchase, and the shown odds updating live while it runs; (c) "All purchases must result in a non-zero benefit"; (d) `PolicyService:GetPolicyInfoForPlayerAsync()` -> where `ArePaidRandomItemsRestricted` is true the player "cannot interact with paid random item generators", so we hide the item or offer a non-random alternative (a direct purchase, a fixed disclosed order, or an earnable path) [R]. The RISK column below says which applies and names the alternative.
2. **A paid shop refresh is a paid random item** [R]. So the rotating FRUIT SHOP rotates on a real clock and is never refreshed for Robux or gems.
3. **No pressure** [R]: no fake sales, no restarting timers, no "deal of the day" every login, no "GET IT NOW / LAST CHANCE"; buttons say UNLOCK, BUY, VIEW. Never a buy button in the fight, right after a reveal, or on a loss screen (REVEAL-BIBLE 10, and the Sydney study listed "prompts to spend after losing" as deceptive [3P via research 5.7]).

**THE GEM WALLET (needed for rule 1d, PROPOSAL, my reading of [R]).** Free gems are exempt; bought gems are not. One gem icon on screen, two buckets inside the save: EARNED gems (daily, pass, guild, quests) and BOUGHT gems. Random items spend EARNED first. A restricted player may spend only EARNED gems on random items; their BOUGHT gems still buy every fixed item (fruits from the shop, LOCK charms, storage, looks). This keeps the free path open for everyone and is the simplest legal shape I can find; Roblox's page does not discuss split wallets, so it is to be confirmed before the port.

---

## 1. THE CATALOGUE

### 1a. GAME PASSES (one-time, Robux)
| Pass | What it does | Price | Why this number | Who buys, the feeling | RISK | Where it is offered |
|---|---|---|---|---|---|---|
| **VIP** | gold VIP tag (chat, boards, captain card), AFK cap 8 h -> 16 h (his 276), daily gift 25 gems + Beli (fixed, shown), +10% Beli | 349 | VIP in the 20 games: 199-480, most 249-399 [API]; APL 199, Roll a Username 399, a gacha 349 | the idle player who leaves the game running overnight; "everyone sees I'm VIP" | none random. Free trial (one session) allowed [R]. Can sit on the Buy Robux page (50-800, no random) [R] | STORE PASSES; a soft line on the AFK return screen ("VIP keeps sailing 16 h") at the NEXT login, not on the claim |
| **4th CREW SLOT** (PROPOSAL, Q9) | a fourth crew mate on deck from now; earnable free at a late milestone (sea 40, [GUESS]) | 399 | extra pet/unit slots 249/399/799 [API: Grow a Garden], +15 Pets 375 [API: PS99] | the collector whose crew page is full of mates he can't field: "all my favourites at once" | none random. Power, but reachable free (keeps the free path) | CREW page beside the locked 4th seat; TRY IT in the training room |
| **QUICK OPEN** | skips the chest climb up to EPIC; LEGENDARY and above always play; the "1 in N" card still shows | 99 | Skip Summon Animation 99 [API: APL], Quick Roll 100 [API: Sol's RNG] | the grinder who has seen 300 RARE climbs | none; must never hide the odds or the card | STORE PASSES; a line in SETTINGS |
| **x3 FIGHT SPEED** | the fight runs at 3x (2x stays free) | 149 | 2x Speed 149 [API: APL] | farmers; "more chests per hour" | none random (more chests is more play, earned chests stay exempt... but see note*) | STORE; the speed button in the fight shows a lock on 3x (no buy button IN the fight: tapping it opens the store later, after the wave) |
| **LUCKY FLAG** | permanent personal LUCK x1.2 on every chest climb and fruit roll, shown on the LUCK meter as "FLAG x1.2" | 449 | 2x Luck pass 149, VIP x1.25 luck 399 [API: Roll a Username]; Lucky 99, Super Lucky 2,499 [API]; Ultra Lucky 800 [API: PS99] | the luck chaser; "my LUCK number is always bigger" | **paid probability modifier** [R]: effect in numbers before purchase, odds tables update while owned; hidden for restricted players. The trophy "1 in N" stays the base rarity (DECISIONS 19:44), so bought luck never fakes a trophy | STORE PASSES; ARMORY luck panel |
| **DOUBLE BELI** | x2 Beli from all play | 299 | X2 Money 299 [API: Steal An Egg], 2x Gold 399 [API] | upgraders short on Beli | none random as long as Beli never buys chests, keys or rolls (it must not) | STORE PASSES |
| **BIGGER HOLD** | +50 weapon storage | 149 | Bigger Bag / More Storage 149 [API: APL] | the hoarder who hits "HOLD FULL" | none | the "HOLD FULL" notice after a fight (a pause, never on a reveal) |
| **AUTO-CLAIM** | daily, pass and guild rewards claim themselves | 99 | small convenience passes 65-149 [API] | busy players | none | STORE PASSES |
| **GIFT twin of each pass** | the same pass for a friend | same | 18 of 20 top games [API] | friends, guild leaders | none | GIFT IT pill on every pass card; tap a player -> captain card -> GIFT |

*x3 speed only speeds up earned play; earned chests stay outside the rule. No Robux buys a chest except through a KEY.

### 1b. PRODUCTS (repeatable, Robux)
| Product | What it does | Price | Why | Who, the feeling | RISK | Where |
|---|---|---|---|---|---|---|
| **TIDE PASS PREMIUM** (one per season) | his 276: premium track with extra chests, rerolls, potions and the GHOST FLEET skill, plus the looks already on the pass page | 449 | season passes 399-499 [API: Sol's 499, a gacha 399-499; Grow a Garden 749] | the regular: "a month of rewards for one price"; the 7 already-reached tiers pay out at once | **paid random** (chests, rerolls, potions in it) [R sequence rule]: an odds "Details" per chest card on the track; restricted players get a PREMIUM-FIXED track where every chest is swapped for a named fixed item of the same rarity band (e.g. a named EPIC fruit) and rerolls for LOCK charms. Cannot be on the Buy Robux page (random) [R] | BATTLE PASS page (UNLOCK PREMIUM 449) and STORE FEATURED |
| **PREMIUM + 10 TIERS** | premium and 10 tiers at once | 999 | premium bundles + tier skips: a gacha's skips 79 each, 1,179 for 24 [API] | the late joiner | same as above | BATTLE PASS page only |
| **TIER SKIP** | +1 tier / +5 tiers | 79 / 349 | 79 each [API] | the player 1 tier from the Ghost Fleet | paid random (the free + premium track rewards it unlocks include chests): odds shown on each card it would unlock; hidden when restricted | BATTLE PASS page |
| **SERVER LUCK** (ladder) | everyone in this server: LUCK x2 / x4 / x8 / x16 on chest climbs for 15 min; the buyer's name in the server feed and on a banner | 49 / 99 / 199 / 399 | exactly Roll a Username's 2x/4x/8x/16x 15-min ladder [API]; Steal a Brainrot 249/999/2,999 [API] | the generous show-off: "THE WHOLE SERVER LOVES ME"; his favourite social idea | paid probability modifier: numbers before purchase, every player's odds tables update live, timer is the real remaining time. OPEN [research Q8]: one player's boost changing a restricted player's free chests; safest: restricted players do not receive the boost (their odds don't change; the banner still names the buyer) | STORE BOOSTS; the server feed's "+" button; never after a reveal |
| **BUY A ROUND** | everyone in the server: x2 Beli for 15 / 30 min | 149 / 299 | timed party products 199 [API: Grow a Garden START X1 PARTY] | the friendly buyer | none random (Beli buys nothing random) | STORE BOOSTS; the server feed |
| **SUMMON BELL** | calls the SERVER BOSS event to this server now; buyer named | 249 | Restock Server 549, +1 Server Luck 149 [API: Anime Card Clash]; [GUESS] between | the guild leader, the streamer | the boss pays chests -> the BUYER's sequence ends in random [R]: show the boss chest's odds before buying; for restricted buyers the bell pays a fixed reward instead of a chest (other players' chests stay earned) | the SERVER BOSS banner on the fight screen when no boss is up |
| **FRUIT SHOP** (rotating, his 276) | 4 named fruits for sale, rotation every 6 h on a true clock [GUESS]; RARE 199, EPIC 449, LEGENDARY 999, MYTHICAL 1,999 (MYTHICAL in about 1 rotation in 4, [GUESS]); also priced in gems (section 2) | 199-1,999 | permanent fruits 1,300-5,000 in the biggest fruit game [3P: Magma 1,300, Buddha 1,650, Dragon 5,000]; we launch LOWER: the niche wins with low prices (APL tops at 1,999) [API] | "I KNOW I get the fruit I want"; also the non-random route for restricted players [R] | NOT random: a fixed named item. The rotation is not paid (rule 0.2). The new fruit REPLACES the old one (his 276), so the panel says "REPLACES: <your fruit>" or offers STORAGE | ROLLS page side tab "FRUIT SHOP"; STORE FRUITS tab |
| **SECOND WIND charges** (PROPOSAL, Q15) | revive the captain once in a fight, auto-used when he falls; pack of 3 | 60 gems (or 59 Robux) | revive tokens 19-129 in skip-style products [API]; [GUESS] | the boss chaser one hit short | none random. NEVER a buy prompt when he falls (rule 0.3): the charge count shows on the fight HUD, charges are bought in the STORE or come from daily/pass | STORE BOOSTS; daily and pass rewards |
| **PRIVATE SERVER** | your own server to AFK and fight in peace | 100 / month | [R]; common price | the overnight AFK player | none; Plus subscribers get it free (we are paid) [R] | the play menu |
| **CAPTAIN'S CLUB** (subscription) | monthly: 40 gems a day (1,200/month), a club-only sail each month, a club tag | $4.99 local | [R] tiers $2.99-14.99; one tier only | the daily player who already buys | none random (fixed gems). Benefits honoured all month [R] | STORE GEMS tab, beside the packs |

### 1c. GEM PACKS (Robux -> gems; see section 2 for the table and reasoning)
Six packs, 79 to 3,999 Robux, bonus rising from 0% to +45%. A first-time DOUBLE on each pack (once per pack per account, real, says "FIRST TIME: x2", PROPOSAL; common mobile practice, allowed because it is genuine and does not restart). Gems are a bought currency, so every random gem item carries the full rule-1 kit; the wallet split (section 0) is the restricted-country answer.

### 1d. BUNDLES / STARTER (developer products, one per account unless said)
| Bundle | Contents (fixed) | Price | Why | Feeling | RISK | Where |
|---|---|---|---|---|---|---|
| **STARTER PACK** | 300 gems + CORAL SAILS + one named RARE fruit + 1 LOCK charm | 99 | 12 of 16 starter offers cost 129 or less; new games 29-99 [API] | "this is a steal" (300 gems alone are worth ~270 Robux); the first purchase | none random (no key in it). Offered once after the FIRST boss win, then lives on its STORE card with no timer | the first boss win's return to the deck (after the chest has been opened and closed, a natural pause) |
| **CAPTAIN'S CHEST** | 800 gems + 1 DEEP-SEA KEY + a coat | 499 | one-per-player bundles 199/499 [API] | the player reaching sea 10 | **random** (a key) -> the whole bundle is random [R]: odds Details for the key; restricted: the key is swapped for a named EPIC fruit | offered once at sea 10 |
| **ADMIRAL'S HOARD** (per season) | 3,000 gems + 1 KRAKEN'S KEY + a season ship skin | 1,999 | APL's top bundle 1,999 [API] | the whale; season status | random (key): same treatment | STORE FEATURED during its season; real end date |
| **CREW BUNDLE** (each new crew mate's launch, PROPOSAL tied to Q6) | the crew mate's outfit + 500 gems + 5 crew-roll tickets at the featured rate-up | 699 | update bundles 299-799 [API: Sol's] | the fan of the new mate | random (rolls): odds Details incl. the rate-up; restricted: swap tickets for 750 more gems usable only on fixed items | CREW page during that crew mate's banner |

### 1e. COSMETICS (Robux direct, or gems; never random)
Status in a UI-only game must be SEEN (research 6.2): every look shows on the PODIUM and the leaderboard rows, on the captain card pop-up, in the guild roster, in the server feed, and on the deck in fights. Built with the in-game avatar maker and the game's own figures.
| Look | Price | Why | Feeling | Where it shows |
|---|---|---|---|---|
| **Ship skins** (hull + sail set) | 299 / 499 / 799 | ship and premium skins 399-599 [API: APL] | "my ship is the coolest in the server" | the deck background, the sail, the podium cargo stacks |
| **Weapon finishers** (per weapon family: a trail + an impact + a finisher flash, Valorant-style ladder) | 249 / 499 / 699 | weapon effects 250-699 [3P via research Q4: Blade Ball] | the fight looks like mine | every special move, every fight |
| **Captain outfits** (coat, hat, boots, aura) | 149-499 | crew outfits [GUESS] in the 149-499 band | identity | podium, captain card, deck |
| **Crew outfits** (one per crew mate) | 199 | [GUESS] | "my crew matches" | deck, crew page |
| **Chest skins** (how YOUR chest looks when it slams; odds never change) | 249-499 | [GUESS] | your reveal is yours | every chest reveal |
| **Pets on deck** | 299-499 | deck pets [GUESS], PS99-style status | cute, seen | deck, podium |
| **Emotes** (face reactions) | 49-99 | cheap impulse [API band] | fun | captain card, guild, deck |
| **Titles / name colour / card frames** | 49-149 | leaderboard titles [API: Sol's VIP+ title] | "they read my title" | leaderboard rows, captain card |
None of these is random, none carries odds work. Gifts: every look has a GIFT twin.

### 1f. SERVER-WIDE (summary; rows above)
SERVER LUCK 49/99/199/399; BUY A ROUND 149/299; SUMMON BELL 249. Each names the buyer in the server feed and on a banner (the social reward IS the product). Only 3 of 20 top games sell server luck [API], so it is a differentiator, not a proven earner [GUESS].

---

## 2. THE GEM ECONOMY

### 2a. Packs
| Pack | Robux | Gems | Bonus vs smallest | Robux per gem |
|---|---|---|---|---|
| HANDFUL | 79 | 80 | - | 0.99 |
| POUCH | 199 | 220 | +10% | 0.90 |
| SACK | 399 | 470 | +18% | 0.85 |
| CHEST | 799 | 1,000 | +25% | 0.80 |
| HOARD | 1,699 | 2,300 | +35% | 0.74 |
| KRAKEN'S HOARD | 3,999 | 5,800 | +45% | 0.69 |
Why: APL sells 300/79, 900/199, 2,000/399, 5,500/999 (+14% to +44% over the smallest) [API]; currency packs in 3-5 steps are in 20 of 20 games [API]. The scale (about 1 gem per Robux) is mine [GUESS]: it makes "50 gems = one reroll = about 49 Robux", which matches the field's single reroll (49-129 [API]). First-time x2 per pack: PROPOSAL.

### 2b. What gems buy
| Gem item | Gems | Robux equivalent (at 0.80/gem) | Comparable | Random? |
|---|---|---|---|---|
| **GRADE REROLL** (the WHETSTONE in ARMORY; replaces, can go worse, his 275) | 50; x10 450 | ~40; ~360 | trait reroll 49, x10 449 [API: Anime Crusaders X] | YES: the F-S table in Details before each buy; every reroll lands a grade (non-zero benefit) and, PROPOSAL, also gives 1 TIDE SHARD (10 shards = a LOCK charm), so a worse result still leaves something [R non-zero benefit] |
| **LOCK charm** (keeps your grade if the reroll is worse, his 276) | 120 | ~96 | upgrade protection: no Roblox comparable found [research Q4]; [GUESS] ~2.4 rerolls | changes the outcome table: the Details panel must show the table WITH the lock ("KEEP CURRENT: n%") while a lock is on [R live odds] |
| **FRUIT ROLL** (ROLLS page) | 75; x10 675 (the 10th is RARE or better, stated: a pity, disclosed [R]) | ~60; ~540 | summons/rolls: 10x at about 8x the single price [API egg packs] | YES: full fruit odds table; restricted: the FRUIT SHOP is the alternative |
| **RUBY KEY** | 150 | ~120 | Mythic lucky block 175 [API: Steal a Brainrot] | YES. Odds (from CLIMB 3b step table): RARE 25%, EPIC 45%, LEGENDARY 24%, MYTHICAL 5.946%, CALAMITY 0.054% |
| **DEEP-SEA KEY** | 450 | ~360 | God block 399 [API] | YES: EPIC 40%, LEGENDARY 45.6%, MYTHICAL 13.9104%, CALAMITY 0.4896% |
| **KRAKEN'S KEY** | 1,500 | ~1,200 | Secret block 1,499 [API] | YES: LEGENDARY 50%, MYTHICAL 45%, CALAMITY 5% |
| **LUCK POTION** (personal) | x2 15 min 30; x2 60 min 100; x3 30 min 120 | 24-96 | potions 5-25 for 15 min, luck boosts 49/99/199 [API] | luck modifier: numbers before, live odds while active |
| **FRUIT STORAGE slot** (slot 1 free, his 276) | slot 2: 250, 3: 500, 4: 1,000, 5+: 1,500 each | 200-1,200 | extra slots 249/399/799/1,699 [API: Grow a Garden] | no |
| **SECOND WIND x3** (PROPOSAL) | 60 | ~48 | [GUESS] | no |
| **CREW ROLL** (PROPOSAL, Q6) | 100; x10 900 | ~80; ~720 | [GUESS] above a fruit roll: crew are the anime pull | YES: full table + the rate-up in numbers |
| **FRUIT SHOP fruit** | RARE 220, EPIC 500, LEGENDARY 1,100, MYTHICAL 2,200 | = the Robux price | gems priced to match the Robux price, so neither route feels like a trap | no |

### 2c. Free gems
- PROPOSAL: about one reroll a day = **50 gems/day** from play (DAILY page claim 20 + three daily quests 10 each), plus weekly: guild chests 10/25/60 (guild page mock), and the pass free track (~300 a season [GUESS]). The DAILY page's current mock amounts (3 gems, "30 gems" on day 30) are on the old scale and must be multiplied about x10 when that page is rebuilt.
- A free player's month: ~1,500 + ~300 + guild ~400 = **about 2,200 gems [GUESS]**.

### 2d. Is it fair next to the free path? (the check)
- A month of free gems (~2,200) buys about 44 rerolls, or 29 fruit rolls, or one KRAKEN'S KEY plus 14 rerolls. A free player touches every gem item every month. PASS.
- The cheapest real spend (a 799 CHEST pack, ~$8-10) = 1,000 gems = about 20 days of free gems: buying speeds you up roughly 1.5x for a month, it does not lock anything away. PASS.
- Keys vs play: a Kraken's chest drops for free about once per 28 h of fighting (0.1% of chests at ~36 chests/h, DECISIONS 19:41); its key costs 1,500 gems = ~30 days of free gems. Buying a Kraken's key is clearly a shortcut, not the only way. PASS, and the gap is wide enough that keys are a want, not a need.
- Risk to watch: rerolls going worse at 50 gems each makes S-grade chasing expensive. Simulate grade odds x LOCK before launch (target: the median player reaches A on a main weapon free within 2 weeks [GUESS]).

---

## 3. THE TOP 10 by expected revenue (all [GUESS]; no sales data exists for any game, research Q12)
| # | Product | Price | The moment that creates the want |
|---|---|---|---|
| 1 | **GEM PACKS** (fed by rerolls, keys, rolls) | 79-3,999 | the WHETSTONE tide rising 33% into the next grade and falling back (his 278): "one more"; and seeing a KRAKEN'S chest on someone's podium |
| 2 | **TIDE PASS PREMIUM** (+ 999 with 10 tiers, + tier skips) | 449 | opening the pass page and seeing 7 premium rewards already reached, the GHOST FLEET at tier 30 |
| 3 | **FRUIT SHOP** | 199-1,999 | a MYTHICAL fruit in today's rotation that you have watched another captain use in the leaderboard TRY IT |
| 4 | **VIP** | 349 | coming back after 8 h AFK to "THE TIDE STOPPED AT 8 H" |
| 5 | **SERVER LUCK** | 49-399 | someone else's banner "K0RSAIR GAVE THE SERVER LUCK x8" and the MYTHICAL you pulled under it |
| 6 | **STARTER PACK** | 99 | the first boss win: you know what gems do now |
| 7 | **4th CREW SLOT** (PROPOSAL) | 399 | the crew page with a fourth mate you rolled and cannot field |
| 8 | **Cosmetics** (ship skins, weapon finishers lead) | 49-799 | the leaderboard podium: three captains whose ships and trails are not yours |
| 9 | **LUCKY FLAG** | 449 | the LUCK meter of a friend reading x1.2 higher than yours |
| 10 | **CAPTAIN'S CHEST / ADMIRAL'S HOARD** | 499 / 1,999 | reaching sea 10; the season's ship skin on the top 3 |
Why gems sit at #1: in the 20 games, currency packs are the one thing every game sells (20/20) [API], and his answers route every random item (the strongest pull in the genre) through gems.

---

## 4. WHAT WE DO NOT SELL, and why
1. **Anything random without odds in numbers behind a "Details" word, live odds under a boost, and the PolicyService check** [R]. Hard limit.
2. **Paid refreshes of the fruit shop** [R: a paid shop refresh is a paid random item].
3. **Random rewards for rewarded video ads**, and any ad reward for under-13s [R]. Ad rewards, if used, are fixed (e.g. +100 pass XP).
4. **Fake urgency**: restarting timers, a sale that never ends, a "deal of the day" every login, "LAST CHANCE / GET IT NOW", struck-out prices that were never real [R]. The fruit shop clock and season end dates are true and never restart.
5. **Offers at the wrong moment**: in the fight, on a reveal, on a loss, at the captain's fall (no revive prompt) [R guidance + REVEAL-BIBLE 10].
6. **Weapons for Robux or gems directly** (his 276: chest-only). Keys are the paid route, with odds.
7. **CALAMITY fruits in the shop** (PROPOSAL, Q5): CALAMITY stays roll and raid only, so the top of the roll keeps its pull.
8. **Auto-reroll / auto-roll "until S"**: it spends paid currency without a decision per spend; too close to the gambling-harm line for a child audience (research section 7 on paid randomness and teens). Each reroll is one tap.
9. **Leaderboard rank** (his free-to-play leaderboard tab): no product moves a rank directly; bought luck is labelled.
10. **Trading the outcome of paid random items** (trading is not now; when it comes, restricted players may not trade those outcomes) [R `IsPaidItemTradingAllowed`].
11. **Control over other players** (admin panels, Steal a Brainrot sells one at 7,999 [API]), Forever Packs with rising prices, always-on "discount" twins, 150 skip buttons [research].
12. **Robux as a reward**, off-platform sales, donations that give items [R].

---

## 5. THE STORE PAGE (the rebuild brief, to the LEADERBOARDS bar)
**Tabs (6):** FEATURED · GEMS · PASSES · FRUITS · BOOSTS · LOOKS. (Bundles live on FEATURED; the pass is on FEATURED and links to its page.)
- **FEATURED**: one big rotating banner (3 offers, ~4 s each, dots): this season's TIDE PASS, the FRUIT SHOP's best fruit today, and one bundle. Rotation is a carousel, not urgency. Under it: STARTER PACK (if not bought), VIP, the newest look.
- **GEMS**: the six packs as candy cards rising in size left to right (the KRAKEN'S HOARD hero breaks out of its card), the CAPTAIN'S CLUB beside them, then "WHAT GEMS BUY" (reroll, lock, roll, keys, potions, storage) so the gem has a use on the same screen.
- **PASSES**: VIP, 4th CREW SLOT, LUCKY FLAG, QUICK OPEN, x3 SPEED, DOUBLE BELI, BIGGER HOLD, AUTO-CLAIM. Owned = green pill with a tick.
- **FRUITS**: the 4-slot rotating shop, the true next-rotation clock (plain text, no red flashing), "REPLACES: <your fruit>" on every card, STORAGE beside it.
- **BOOSTS**: SERVER LUCK ladder, BUY A ROUND, SUMMON BELL, LUCK POTIONS, SECOND WIND, the three KEYS (each with its Details table).
- **LOOKS**: shelves for ships, finishers, outfits, chest skins, pets, emotes/titles; each shelf opens a grid.
- **Featured rotation rule**: the banner changes with real events (season start, fruit rotation, a new crew mate), never a fake "today only".
- **TRY IT (the training room: the last boss chained, 30 s, old vs new split screen)**: every FRUIT in the shop, the 4th CREW SLOT (fight with 4), x3 SPEED, every WEAPON FINISHER, the GHOST FLEET skill (pass), LUCKY FLAG (a sample climb with the odds table side by side). Try-before-you-buy is the honest version of the pull.
- **Every card**: the hero object from the game's own art (real chests, real fruits, the avatar maker's captains), ONE concrete line, the lime pill, GIFT IT where a twin exists, and for anything random a "DETAILS" button (word, not an icon) and the line "NOT AVAILABLE IN YOUR REGION" swap for restricted players.
- Polish note from his 280 ("polishing on the coloring ... showing a chest or ships"): the current page's ship, chest and pet drawings are quick sketches (treasury NOTES "Weak"); the rebuild uses the real chest art and the ship from the deck, at pixel-grid parity with the captain.

---

## 6. Open questions for him (each with my recommended answer)
1. **Where do crew mates come from (Q6)?** RECOMMEND: a CREW ROLL on the ROLLS page (100 gems, x10 900, odds shown), with a 24 h rate-up of the people-boss you just beat, plus each new crew mate launching with a CREW BUNDLE. Free players reach crew through free gems and the pass. (This is the master v3 pick: roll only, no direct boss drops.)
2. **Revives (Q15)?** RECOMMEND: sell SECOND WIND charges (3 for 60 gems) in the store and give some through daily/pass; auto-used at the fall; NEVER a buy prompt at the fall.
3. **The 4th crew slot as a pass (Q9)?** RECOMMEND: yes, 399 Robux, AND free at a late milestone (sea 40 [GUESS]) so it is a shortcut, not a wall.
4. **The gem wallet: one visible gem with two hidden buckets (earned / bought)?** RECOMMEND: yes. It is how players in restricted regions keep the free random path while bought gems still buy fixed items; without it, every gem in those regions must be blocked from rolls and rerolls.
5. **Does the fruit shop ever sell the top fruits?** RECOMMEND: MYTHICAL yes at 1,999 in about one rotation in four; CALAMITY never sold, roll and raid only.

---
Sources read: `briefs/280-STORE-DEEPDIVE.md`, `atlas/MONETIZATION-PLAN.md`, `research/2026-12-13-roblox-monetization.md`, `research/2026-12-15-item-uniqueness-and-equipment-money.md`, `atlas/brainstorms/BS-267-2-roblox.md` 2b, `briefs/BUY-BUTTONS.md`, `redesign/v3/fxkit/pages/treasury/NOTES.md`, `DECISIONS.md` (last sections), `atlas/CLIMB.md` 3b (key odds, computed). Web today: create.roblox.com/docs/production/monetization/paid-random-items (rules quoted above); progameguides.com Robux price guide 2026; Blox Fruits permanent prices (progameguides, timesaver.gg Oct 2026). A DevForum thread "Clarifying Requirements for Paid Random Items" dated 16 Oct 2026 was listed but not readable: read it before the port.
