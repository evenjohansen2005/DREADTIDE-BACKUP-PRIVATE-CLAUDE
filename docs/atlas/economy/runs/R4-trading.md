# R4: TRADING, the economy between players (brief 284, RUN R4, Opus 5.5 helper, 2026-12-17)

Lens: why players would want each other's things, a market that is fun and safe, what trades and what never does, how new bosses keep the market alive, and the Roblox rules. Worked alone (no other run's file read).

Labels: **HIS** (his words, entry number) · **FACT** (a project file) · **[R]** Roblox's own docs, fetched today · **[3P]** third party, not official · **PROPOSAL** (mine) · **[GUESS]** every number here, a knob for the multi-day test with his friends.

## 0. His words this run stands on
- "like have tags on them like #312 sword in the world or something which gives people something to show off, perhaps trading in the game aswell with like limit to how strong weapons they can get based on how far they are in the game (probably goes in the economy research THATS WAY in the future, not nearly there)." (68)
- "Are we going to add ITEMS aswell, used to upgrade, enchant or forge weapons later on too, perhaps that can be trading aspect of the game later on too? Get creative, amaze me, dont bore me." (282)
- "Why people want to trade items, how items are going to be used to forge equipment/weapons, or for enchantment etc, reminder we're going to make probably SO SO SO SO SO MANY enemies and bosses" (284)
- "We sell re-rolls, we sell everything basically." (13, point 2) and "We have to monetize ALOT." (275)
- From his own reference game's store text he showed me: "Trade with friends or sell in the Auction House" (FACT, OWNER-LOG line 163).

What v1 already says (FACT, ECONOMY-A 4 and ECONOMY-B 7): trading comes later; weapons, fruits and crew never trade; materials and looks do; anything Robux-touched is BOUND; anti-dupe before opening. I keep most of that. Two things I change, because the Roblox page and his entry 68 both push on them (section 9).

---

## 1. The Roblox rules first, because they shape everything
Fetched today from create.roblox.com/docs/production/monetization/paid-random-items (page "last updated 2026-12-17T00:54:26Z") [R]:
- "When IsPaidItemTradingAllowed is true, the user can trade virtual items that they purchased with game currency or Robux."
- "For ineligible users defined by the API, creators must not allow them to access the ability to trade the resulting outcome of a paid random item or other paid items."
- The policy covers random items "purchased directly or indirectly with Robux. This includes random items purchased with paid in-game currency."
- "Paid items that augment the odds of other random outcomes must also be explained before purchase." (Luck potions, server luck, LOCK.)
- Community Standards (from our research file of 12-15, citing about.roblox.com) [R]: no off-platform selling of game items, no gambling with "in-game items of value", "Some users are ineligible to trade paid items based on their local laws."

How others read "paid item" [3P, DevForum, posters not shown as staff]: "An item is only considered not a 'paid item' if there is no way to pay for it with robux, directly or indirectly like through an in-game 'coin' currency which can be purchased with robux." and "If it's possible to pay for it, purchases can't be verified to not be affiliated with spending robux so its trading has to be restricted."

**What that means for us (PROPOSAL, my reading; must be re-checked before trading ships):**
1. A currency that a pass DOUBLES or a gem SACK buys is a "paid currency" under the broad reading. In v1 that is DOUBLOONS (DOUBLE pass; A's gem doubloon sack). So doubloons must never move between players, and must not be the price on a market.
2. A material that a paid boost multiplies (A's FORGE FIRE: boss materials x2 for gems) becomes "possible to pay for". If that material trades, restricted players lose trading of it, and every stack becomes a provenance question.
3. The clean way out is not a flag on each stack. It is a CLASS of goods that no Robux path can create, multiply, speed up or luck. I call it CARGO (section 3). If cargo is truly Robux-proof, it is not a paid item at all, and trading it can be open to every eligible player, including those where `IsPaidItemTradingAllowed` is false [GUESS: my reading; a cautious port can still switch trading off for those players, as v1 planned].
4. Anything that IS touched by Robux (bought gems, keys, the premium pass, a bought luck potion or server luck running when it dropped) is stamped BOUND at birth, on the item record, forever.

## 2. WHY PEOPLE WOULD TRADE (question 5, the heart of this run)
Trading only lives when two players each hold something the other wants more than what they hold. Eight sources of that in our game, each one something the game already has or plans:

| # | Source of value | How it works here | Who sells to whom |
|---|---|---|---|
| 1 | **SEA SCARCITY** | Each boss drops its own material, only on its own sea. Players are spread across seas. | Old-sea players sell early-boss goods UP to veterans; veterans sell deep goods DOWN (capped, section 6) |
| 2 | **THE BACKWARD PULL (the newcomer's income)** | Every boss enchant is a different effect (SHACKLE, GHOST-FIRE ...). A sea-60 veteran who wants SHACKLE on a new weapon needs WARDEN'S LINKS from sea 1 and does not want to replay it. | A day-2 player farms the Warden and sells links to veterans for pearls. The newest player has something the richest player needs. This is the single most important flow |
| 3 | **SPECIALISTS** | Fishing is the best pearl and sea-goods source (A); fighting gives boss materials. AFK fishers and active fighters end up holding different things. | The fisher sells moon scale and abyss ink; the fighter sells boss relics |
| 4 | **TIMING: THE ANGRY BOSS** | A's daily HUNT: one boss is ANGRY on a real clock and drops x2. | Players who were online that day sell the surplus to those who weren't. A price that moves daily, for a reason a child can see (the boss's face on the market tile) |
| 5 | **EVENTS** | DREADWATER exists only during THE DREAD TIDE (A). After it ends, the supply is fixed. | Event players sell to late joiners. A MINT MARK on event goods ("DREAD TIDE I") makes each event's goods their own collectible, so a later Dread Tide never crashes the first one's value |
| 6 | **GUILD NEEDS** | Guild projects (the guild sail, the guild boss's weak point; A's GUILD HOLD) ask for large amounts of one material, often from a sea most members have not reached. | A guild posts a bulk ORDER; solo players fill it |
| 7 | **COLLECTIONS** | One BOSS TROPHY per boss (section 4), shown on the deck, a shelf the captain card shows. Completing a WATERS shelf (all bosses of one region) gives a title and a deck look, never power. | Collectors pay most for the one trophy they lack |
| 8 | **THE NEW BOSS** | Every new boss ships a new material and trophy (section 7). | The first players to beat him own the only supply for a week |

What is NOT a reason, on purpose: prices that come from us selling things. Nothing in cargo is sold for Robux, so no player can "buy the market".

## 3. WHAT TRADES AND WHAT NEVER DOES
**The rule a 10-year-old can say:** "Stuff you FOUND can be traded. Stuff you ARE, or stuff you BOUGHT, can't."

### 3a. The three holds (one inventory, three tile frames)
| Hold | Frame on the tile | What is in it | Trades? |
|---|---|---|---|
| **CARGO** (Robux-proof) | a rope border | boss materials, relics, sea goods, cores, event goods, boss trophies, pearls, crafted gear made only from cargo | YES, between eligible players |
| **BOUND** | a small padlock in the corner | anything born from or touched by Robux: bought-gem rerolls, keys and key chests, premium pass rewards, store items, drops while a bought luck boost ran | NEVER |
| **YOURS** (always personal) | no frame | weapons in a card slot, fruits, crew, upgrade levels, enchants, skills, doubloons, gems (both buckets), LOCK charms, titles, the "1 in N" trophy record | NEVER |

### 3b. What makes CARGO Robux-proof (the rules that must hold forever) PROPOSAL
1. No Robux product, gem product or pass ever GIVES cargo (no material packs, no pearl packs, no "starter bundle with 50 lantern glass").
2. No paid boost MULTIPLIES cargo drops (drop A's FORGE FIRE for boss materials, or make it a doubloon-only boost; see 9).
3. No paid luck touches cargo drop rates. Cargo drops are COUNTED, not lucky: a boss always drops its 1 (A's rule), the relic and trophy chances are fixed and printed.
4. No paid currency is an INPUT to make cargo (crafting cargo gear costs cargo + pearls only; the forge's doubloon fee is charged on BOUND/YOURS work only).
5. Pearls are earned only (A already says "never, in any form"). They must also not come from the premium pass track (A lists "the pass" as a pearl source: free track only).
6. VIP and the AFK doubling (DECISIONS 02:44, Q7) do not extend cargo income: AFK pays doubloons and common salt/scrap, which are not tradeable (section 3c).

### 3c. Inside CARGO: what is worth listing
Not every found thing should trade. Commons that everybody has in thousands only make spam listings.
| Tradeable | Not tradeable (stays as a count in the hold) |
|---|---|
| boss MATERIAL (one per boss), boss RELIC, giant CORE, rare SEA GOODS (moon scale, abyss ink, lure core, kraken beak), EVENT goods, BOSS TROPHIES, PEARLS, crafted cargo gear | IRON SCRAP, BRINE SALT, CORAL BRANCH (too common), TIDE SHARDS (they come from rerolls, which gems buy) |

### 3d. Weapons: his #312 idea, made legal (PROPOSAL, a later phase, section 8)
v1 says weapons never trade. His entry 68 imagined the opposite: tagged weapons, traded, capped by progress. I think there is a narrow safe door, and it makes the serial number matter:
- A weapon can trade only if it is **CLEAN**: dropped from a FREE boss chest, no key, no premium pass, no bought luck running, never rerolled with BOUGHT gems (earned gems keep it clean: they are exempt [R "unpaid, earnable path"], and B's wallet split already tracks which bucket was spent).
- Only weapons with a **serial** trade (EPIC and up [GUESS]); commons are salvaged, never listed.
- Upgrades and enchants live on the **card SLOT**, not on the steel (A already puts the upgrade on the slot; I extend it to the enchant). A traded weapon arrives bare: no doubloon value moves with it.
- The **PEDIGREE** stays on the card forever: "#312 · PULLED BY [name] · 3 OWNERS". The "1 in N" trophy and the LUCK leaderboard count only the PULLER. So A's promise "if you hold it, you pulled it" becomes "you can always see who pulled it". The chest moment stays honest.
- Risk, labelled: if CLEAN weapons trade, a player with a lucky week becomes a seller of chases that others pay Robux to roll for. That might eat key sales. That is why this is phase 3 and needs his yes.

## 4. ITEMS AT SCALE (question 1, from the trading lens)
"SO SO SO SO SO MANY enemies and bosses" (284) means hundreds of kinds. A market with 400 kinds is unreadable, so the template must make every new boss obvious on a market tile.

**THE DROP TEMPLATE (every boss, the same four lines) PROPOSAL:**
| Line | What | Rate [GUESS] | Trades? | Market tile shows |
|---|---|---|---|---|
| 1 MATERIAL | "[Boss]'s [thing]" (lantern glass, shell plate) | 1 per kill, always; 2 on its ANGRY day | yes | the boss's face + the material |
| 2 RELIC | the boss's heart piece | 1 in 40 kills (B) | yes | the face + a gold rim |
| 3 TROPHY | a small deck ornament: the Warden's broken key, the Moray's lamp | 1 in 250 kills; first kill ever always gives one | yes | the face + a shelf icon |
| 4 MINT MARK | not an item: a stamp on lines 1-3 in a boss's first 7 days live ("FIRST TIDE") and during events | automatic | travels with the item | a small wave stamp |

**FAMILIES by WATERS (to stop the drowning):** bosses are grouped by region (one "waters" per 10 seas [GUESS]). The hold and the market show one row per waters, folded; tap to open the row of boss faces. A player at sea 15 sees 2 rows, not 400 tiles. Searching the market is "tap a boss face": the face IS the item name.

**RECEIVE CAP = his progress cap (68):** each item carries the waters it comes from. You can RECEIVE items from your own waters and one beyond [GUESS]. A sea-3 player cannot be handed a Kraken beak; a veteran can buy sea-1 links freely. It protects the climb (a rich friend can't skip the game for you) and it also stops alt accounts from being fed deep goods.

## 5. A MARKET THAT IS FUN AND SAFE
### 5a. Three places, opened in this order
1. **THE PLANK (direct trade, players in your server, friends and guild).** A's design kept: their ship pulls alongside, each side lays goods on its end of a plank, both hold READY, crates slide across. Barter, plus pearls. Additions:
   - Any change to either side re-arms the hold (3 s [GUESS]) and FLASHES the changed tile, so the last-second swap scam is visible.
   - Only what fits on the plank exists ("I'll add more after" is the classic scam; Adopt Me support says the same [FACT research 12-15]).
   - **THE SCALE**: an official balance beam above the plank tips toward the side giving more, using the market's last-trades average. Past 3:1 [GUESS] it tips hard and the plank asks "SURE? THIS IS A BIG GIFT". It's a lifeguard for kids that needs no words beyond those.
   - No free text needed: quick faces (thumbs, shrug, "MORE?"). Roblox chat filtering still applies where chat is used.
2. **THE FLOATING MARKET (cross-server listings).** A harbour of moored boats on a page; every listing is a little stall-boat with its goods hanging from the mast and a pearl price. Your own stall is your ship, flying your guild flag. Tap a stall, see the goods big, BUY. Up to 5 listings per player [GUESS], each lasts 48 h [GUESS], unsold goods come home (the game never takes anything, COMMON 5).
   - Price unit: **PEARLS only** (Robux-proof, section 3b). Never doubloons, never gems.
   - **THE PRICE BELL**: every item shows "LAST 10 SALES: ~n pearls" from our own ledger. An official price kills the outside value-list sites (which is where off-platform selling starts) and protects new players.
   - Fee: 5% of the price, taken in pearls and destroyed [GUESS]. Every sale drains pearls.
3. **THE ORDER MAST (buy orders).** "Buying 40 lantern glass at 6 each": the pearls are held in escrow when posted, anyone who has the goods fills it in one tap, partial fills allowed. Guilds post here for projects. This is the fastest way for a newcomer to turn his farming into pearls.

### 5b. The guild layer
- **THE GUILD HOLD** (A's idea, kept, and it ships FIRST, before any trade): one-way donations of cargo to guild projects. No scam is possible, and it teaches "my goods are worth something to other people" months before trading exists.
- Guild projects post on the ORDER MAST automatically when the hold is short: guild demand becomes market demand.
- The guild boss (roadmap, his 280) drops a GUILD SEAL: tradeable only between members of the same guild, used for the guild's own looks. Gifting inside a crew of friends without feeding outside markets.

### 5c. Safety, the full list (PROPOSAL; dupes first, because dupes kill trading)
| Threat | Defence |
|---|---|
| DUPES (MM2 and New World had to shut trading [FACT research 12-15]) | server-authoritative inventory; every tradeable stack has an id and a mint record; a trade is ONE record with an id, applied to both saves idempotently; session lock on the save; nightly ledger audit per item kind (minted = held + spent + destroyed); a 24 h trade lock on freshly minted rare goods (relics, cores, trophies, event goods) to catch a dupe before it spreads; a kill switch that freezes the market in one flag |
| Last-second swap, "add more after", fake trust trades | the plank: re-arm + flashing tile; only the plank counts |
| A child giving away too much | THE SCALE + PRICE BELL; a daily cap on pearls given away free [GUESS 200] |
| Alt accounts feeding a main | RECEIVE CAP by waters; trading opens at sea 10 + 3 days + 10 h played [GUESS]; trades per day = 5 + 1 per waters reached [GUESS, Warframe ties this to rank, FACT research] |
| Bots farming cargo to sell | cargo income is fight- and fishing-bound, no AFK cargo; daily listing cap; watch "pearls in from sales vs pearls earned" per account |
| Off-platform selling for money (banned [R Community Standards]) | no links, no outside price names; the official PRICE BELL; nothing tradeable is sold by us, so there is no "cheaper than the store" angle |
| Gambling (banned with "in-game items of value" [R]) | no coin-flips, no wagers on duels (he has mentioned duels, 102), no "mystery box" trades: every crate on the plank shows its contents |
| Reversal-button scams (CS2's 7-day reversal became a scam [FACT research]) | no player-side reversal; support can freeze an account and roll back a proven dupe from the ledger |
| A sale that hurts owners | we never sell cargo, so we never undercut a holder |

## 6. KEEPING VALUE ALIVE: sinks, floors and ceilings
A market dies two ways: everything becomes worthless (too much supply) or nothing moves (no demand). Each tradeable kind needs a floor and a sink:
- **SINKS (consumption):** enchants EAT materials (A: 5/15/40 per level; B: 40/150/400), swapping an enchant eats half (A) or all (B) [I prefer A's half: it keeps players swapping]; awaken eats cores and ink; guild projects eat big amounts; the 5% market fee eats pearls.
- **THE FLOOR:** the SHIPWRIGHT (B's trade-up, 10 boss material -> 1 iron, 20 iron -> 1 relic of choice) gives every material a minimum worth. Nothing in cargo is ever worthless.
- **THE CEILING:** anyone can farm any boss on his own sea. The price of a sea-1 material can never be more than about an hour of sea-1 farming is worth to a veteran. That keeps the backward pull (section 2, row 2) fair to both sides.
- **TROPHIES** have no sink and no ceiling on purpose: they are the collectibles. Their supply is the real kill count of the whole game, which only grows slowly.

## 7. HOW NEW BOSSES KEEP THE MARKET ALIVE (his "SO MANY bosses")
Every boss we add drops the four template lines, so the market grows by itself. Three rules make each new boss MOVE the market instead of only adding a tile:
1. **LAUNCH SCARCITY.** In his first days only the strongest players reach him, so his material is the most valuable thing on the market. Prices fall as more players arrive. The FIRST TIDE mint mark keeps the first week's goods special after the fall.
2. **THE ECHO RECIPE.** Every new boss's enchant III asks for a RELIC of one OLDER boss (a named, fixed one, shown on the anvil with that boss's face). So each release also wakes up one old sea's prices, and the newcomers farming that old sea get a payday. Hundreds of bosses become hundreds of links between old and new seas instead of hundreds of dead tiles.
3. **SET PIECES ACROSS WATERS.** Crafted sets (section 10) ask for goods from two waters, so a set always needs a trade or a long trip.
A market check for every boss shipped [GUESS]: if his material's price is still above 3x the waters' average after 14 days, his drop is too stingy; if it is at the floor within 3 days, too generous.

## 8. WHEN IT OPENS (phases) PROPOSAL
| Phase | When [GUESS] | What opens |
|---|---|---|
| 0 | launch | THE GUILD HOLD (donations only); the hold already shows rope / padlock / plain frames; every rare item already has an id, mint record and serial (so trading can open later without a wipe) |
| 1 | after ~4 weeks live and a clean ledger audit | THE PLANK with friends and guild in your server; barter + pearls |
| 2 | after phase 1 runs a month without a dupe | THE FLOATING MARKET + ORDER MAST, cross-server |
| 3 | his yes needed | CLEAN serial weapons on the plank and the market, with pedigree and the receive cap |

## 9. WHAT I WOULD CHANGE IN v1 (question 7)
1. **Drop A's gem DOUBLOON SACK and FORGE FIRE (for boss materials).** Either one puts Robux into goods or currency that move between players. FORGE FIRE can live as "x2 doubloons" instead. (B already has no doubloon sack.)
2. **PEARLS become tradeable and the market's only price.** A said pearls never trade. But doubloons are pass-doubled (a paid currency in the broad reading [3P]) and gems are bought, so pearls are the one coin that is honestly earned. Selling pearls for goods is also the fisher's reason to fish.
3. **B's market priced in doubloons -> pearls.** Same reason. The doubloon fee stays only for forge work on YOURS items.
4. **Pearls from the free pass track only** (A lists "the pass").
5. **Enchants live on the card SLOT** with the upgrade, so weapons can be bare if phase 3 comes.
6. **BOUND is stamped at birth on every item record** (both v1 files say it; I add: also when a bought luck potion or bought server luck was running at the drop. Server luck one player buys is a gift to the server (his entry 13), so goods dropped under it are BOUND for everyone in that server. That is the honest cost of the gift [GUESS: may feel bad; the alternative is cargo staying luck-blind, which section 3b already guarantees, so in practice only chest outcomes are affected]).
7. **TIDE SHARDS are not tradeable** (they come from rerolls, which gems buy).
8. **Add a BOSS TROPHY line** to every boss: the collectible that gives trading its long life.

## 10. The seven shared questions, short, from the trading lens
1. **ITEMS AT SCALE:** the four-line drop template (material, relic, trophy, mint mark), grouped in WATERS rows with the boss's face as the name; tradeability and the receive cap are part of the template, so a new boss fits the market on day one.
2. **WHAT GETS USED WHERE (trade column):**
   | Item kind | Upgrade | Enchant | Forge new gear | Awaken | Guild | Collection | Trades |
   |---|---|---|---|---|---|---|---|
   | boss material | breakthroughs (A) | its own enchant | sets | - | projects | - | yes |
   | relic | +6..+10 (B) | II-III, echo recipe | set centrepiece | - | - | - | yes |
   | core / rare sea goods | +10 | III | top gear | yes | - | - | yes |
   | event goods | - | the event finish | event looks | - | - | mint marks | yes |
   | trophy | - | - | - | - | - | the shelf | yes |
   | pearls | - | yes | yes | yes | - | - | yes (the price) |
   | scrap, salt, coral, tide shards | yes | - | - | - | - | - | no |
   | doubloons, gems, keys, LOCK | yes / rolls | fees | - | yes | - | - | never |
3. **REROLLS AND GEMS:** rerolls never create tradeable goods. A reroll with BOUGHT gems binds the weapon; with EARNED gems it stays CLEAN (matters only in phase 3). Tide shards stay personal.
4. **LUCK:** luck is for chests and rolls, never for cargo. Cargo drops are counted and printed, so no paid modifier ever touches a tradeable item, and the market never needs an odds table.
5. **WHY PEOPLE TRADE:** sea scarcity, the backward pull (newcomers sell early-boss goods to veterans), fisher vs fighter specialists, the ANGRY boss's daily timing, mint-marked events, guild orders, the trophy shelf, and each new boss's launch week. Safety: the plank's re-arm, THE SCALE, the PRICE BELL, the receive cap, escrowed orders, dupe ledger, no gambling, no reversals.
6. **THE FORGE:** crafted gear made only from cargo + pearls is itself cargo and trades, so a player can be a CRAFTER who sells hats and charms; a 3-piece set from one boss gives a set effect [GUESS: small, visible: the boss's colour on the captain's coat trim], and sets that span two waters create trade demand.
7. **CHANGES:** section 9.

## 11. My three boldest ideas
1. **ROBUX-PROOF CARGO.** One whole class of goods that no Robux path can create, multiply, speed or luck. Then a "rich kid" cannot buy the market, the market needs no odds tables, and trading can be legal for every eligible player instead of a provenance maze. The money stays on rolls, keys, luck and looks (where he wants it, 275), and the market stays the place where playing well makes you rich.
2. **THE ECHO RECIPE + LAUNCH WEEK.** Every new boss is the hottest thing on the market for a week, and his enchant III asks for one old boss's relic, so each release also wakes an old sea. With hundreds of bosses, the market becomes a living map of the whole game, and the newest players always have something veterans need.
3. **THE PEDIGREE (his #312, made legal).** Phase 3: a CLEAN serial weapon can change hands, but the card says forever "#312 · PULLED BY [name] · 3 OWNERS", and the "1 in N" trophy stays with the puller. Owning a famous blade and pulling one become two different, both-showable stories.

## 12. Weak points (weakest first)
1. The whole legal footing is my reading of one Roblox page plus a non-staff forum answer; the October 2026 DevForum thread "Clarifying Requirements for Paid Random Items" was not read (only its title was seen). Read it before phase 1.
2. Making pearls tradeable changes A's "proof currency": a big pearl counter no longer proves you fished. Trophies and enchant looks still prove play, but he should hear the trade-off.
3. BOUND-under-server-luck may annoy players who never paid. Untested.
4. Phase 3 (weapons) could eat key sales; it needs his call and real data.
5. A cross-server market needs MemoryStore/DataStore work that nobody here has built or load-tested.
6. Every number (caps, fees, rates, gates) is a [GUESS].
7. Not checked: how the frozen fishing page shows pearls leaving the hold; how many bosses ship at launch; the Korea paid-item trading change mentioned by one community page (the page refused to load, so it is not used).

Sources: create.roblox.com/docs/production/monetization/paid-random-items (fetched 2026-12-17, last updated 2026-12-17T00:54:26Z); create.roblox.com/docs/reference/engine/classes/PolicyService (fetched; it does not define the trading flag); devforum.roblox.com/t/seeking-clarifications-for-ispaiditemtradingallowed/3623462 (fetched, non-staff answers); project files: docs/atlas/ECONOMY-A.md, ECONOMY-B.md, STORE-CATALOGUE.md, DECISIONS.md, briefs/HIS-TASTE.md, research/2026-12-14-brainstorm-12-show-off-items.md, research/2026-12-15-item-uniqueness-and-equipment-money.md, OWNER-LOG.md entries 13, 68, 275, 280, 282, 284.
