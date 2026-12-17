# Item uniqueness, numbered copies, trading with limits, and the money around equipment (researcher, 2026-12-15)

## The brief (the owner's words, verbatim)
- "if we have rolling weapons, we make like tons of weapons, cool weapons, like have tags on them like #312 sword in the world or something which gives people something to show off, perhaps trading in the game aswell with like limit to how strong weapons they can get based on how far they are in the game" (entry 68)
- "a though for the drops / equipment / weapons, if it can have like rarities, inserts or upgrades, like a chance to differ from other peoples stuff, someone might have a chance to get rare equipment like nr #3158 best sword in the game if you get my drift?" (entry 136)
- "we WANT (NO WE NEED TO MAKE TONS OF ROBUX)" (entry 136); "We sell re-rolls, we sell everything basically" (entry 13)

## How this was done
Web searches (topic words and public game names only), plus the official Roblox docs fetched as markdown with curl on 2026-12-15 (each page said `last_updated: 2026-12-14`). Nothing was tested in a game. Labels:
**[SEVERAL]** several independent sources agree. **[ONE]** one source. **[GUESS]** mine. **[ROBLOX]** official Roblox docs.

## What this file does NOT repeat (read these instead)
- Variant ladders, item counts per game, Anime Vanguards serials on 7.5% of shinies, PS99 "only 500 will ever exist", the product-to-moment table, the paid random item basics: `2026-12-15-coreloop-9-content-volume-and-money-in-the-loop.md` (A1, B2, B3).
- The reference game's gear: grades D to S, "X" at about 0.001%, reforge with ore, +5 upgrades, trading and auction house from level 50: `2026-12-15-coreloop-1-reference-game.md` (Gear and Trading rows; line 317 "decide the anti-alt and anti-scam rules first").
- Trait reroll prices in Roblox anime games (49 to 129 Robux a single, bulk 8 to 39% off), country lists, enforcement: `2026-12-13-roblox-monetization.md` §3.2 and §5.1.
- MapleStory Star Force (failure that drops a level or destroys the item, since eased), "upgrades never go backwards", Legend of Mushroom evaluation moment: `2026-12-14-character-and-equipment.md` §2.1 to §2.3.
- Our own earlier sketch of the serial number (counter per item, traps: duped serials, wipes, low numbers pile up with day-one players): `2026-12-14-brainstorm-12-show-off-items.md` §1 and §4.
- How to stage a shop: `2026-12-14-shop-staging.md`.

---

## Q1. How games make each COPY of an item different

| Method | Example | How it works | Label |
|---|---|---|---|
| One quality number per copy | CS2 "float" (wear) | Every skin copy gets a float from 0 to 1. Lower is cleaner. Wear names are bands of it (Factory New up to 0.07, Minimal Wear to 0.15, Field-Tested to 0.38, Well-Worn to 0.45, Battle-Scarred to 1.00). "Low float" copies sell for more. | SEVERAL (SteamAnalyst, exitlag, CSFloat blog) |
| A pattern seed per copy | CS2 "paint seed" | A second number, 0 to 999, decides where the texture lands. Some seeds are famous (most blue on a "Case Hardened"). Fan databases rank seeds. Float and seed are independent. | SEVERAL (csdb.gg, CSFloat blog) |
| A counter that grows with use | CS2 StatTrak | An orange kill counter on the weapon. StatTrak copies cost roughly 20 to 40% more (one guide says 2 to 5x). Counter resets when traded; a paid "swap tool" moves a count. | SEVERAL (bo3.gg, csmarketcap, cs.money); price premium ONE each, numbers differ |
| Random affixes, plus a rarer "greater" version | Diablo 4 | Ancestral items can roll Greater Affixes, about 1.5x a normal affix. Tempering adds affixes and can be rerolled a limited number of times (about 5). Masterworking raises all affixes to rank 12. Later seasons added ways to turn a temper into a Greater Affix. | SEVERAL (Icy Veins, PC Gamer, Maxroll); details change each season |
| Rarity upgrade item | Hypixel SkyBlock "Recombobulator 3000" | Raises an item's rarity by one step. Reforge stones add a named prefix; reforge stats grow with rarity. | ONE (Hypixel wiki) |
| Paid-for "perfect copy" duplication | Path of Exile "Mirror of Kalandra" | Duplicates one rare item. The copy is locked. Owners of "mirror-tier" items sell copies for a fee. The best rolled items become famous objects. | SEVERAL (poedb, PoE wikis) |
| Upgrade levels with failure | Black Desert | Failing above a level drops the level; accessories are destroyed on failure. "Failstacks" raise the next chance after each fail. "Cron stones" prevent the drop. A player reported about 23,520 Cron stones per armour piece. | SEVERAL (official BDO wiki for rules; forum for the anecdote = ONE) |
| Layered stat rolls | Genshin artifacts | Main stat, four substats, then random upgrades to random substats. The most complained-about system; the maker added a craftable "choose your stats" item and in 5.5 guaranteed at least two upgrades on it. | SEVERAL (GamesRadar, Icy Veins, Game Rant) |
| Shiny and serial layer on top | Anime Vanguards | Shiny 1.5% on Mythic and up; a serial rolls only on top of a shiny; the serial survives evolving. Sources disagree on the serial chance (0.5% of shinies vs 0.004%). | ONE each, conflicting (ofzenandcomputing, SeeMeta) |
| Visual effect layer | Murder Mystery 2 effects, chromas | A "chroma" is a colour-cycling version of a godly knife. Effects add particles on top of a knife and change nothing in play. | SEVERAL (MM2 wiki, rblxguide) |

**What makes a copy worth showing [GUESS from the table]:**
1. ONE simple number per copy that people can compare (float, kill count). Many stats do not create a culture; one number does.
2. A named prestige zone of that number ("low float", "Factory New 0.00x", "blue gem seed"). Players invent the names; the game only has to show the number.
3. The number is permanent and visible to others before trade.
4. Systems with stacked random layers (Genshin) are loved by spenders and hated by everyone else; makers keep adding ways to remove one layer.

---

## Q2. Numbered and ranked copies

### Serial numbers
- **Roblox Limiteds** carry a serial per copy. Demand is for specific serials (#1, #14, #42, #1337), not just low ones. Serials are not guaranteed to be contiguous. [SEVERAL: Roblox wiki on fandom, DevForum bug report]
- **Each copy also has a hidden id (UAID).** A fan site, Rolimons, scans owners and shows per copy: serial, current owner, "owned since", and an owner history. Roblox's own API cannot look up a UAID. [ONE: Rolimons pages, DevForum thread]. So the "story of this copy" (who owned it, since when) is something players built themselves because they wanted it.
- **Anime Vanguards**: serials only on a small share of shinies, only on event/secret units, kept through evolution. [ONE, see Q1]. PS99 "only 500 will ever exist" (cited in coreloop-9).

### A GLOBAL QUALITY RANK of a copy ("the 3,158th best sword")
- **Yes, it exists, for CS2, but outside the game.** Fan databases rank each skin copy by float among all copies they have seen. One claims "over 1.2 billion unique float records", "sourced from Steam inspect links", and "A #1 ranked skin has the lowest (best) float ever recorded for that item." [ONE: sih.app]. SteamAnalyst keeps a "Top 100 Lowest Float" list. [ONE]. Steam groups used to require "rank #5 or better" for membership. [ONE: Steam group page]
- **How it is computed**: rank = position of this copy's float among all KNOWN copies of the same weapon and skin, lower first. It is only as good as the scan coverage, and sites disagree. [SEVERAL]
- **Why players care**: it turns a common skin into a one-of-a-kind object, and it is a fact anyone can check. Rank lists and "low float" groups were built by players, not by Valve. [GUESS from the above]
- **No game found that shows an official live global rank of an item copy in its own UI.** I searched for "global rank", "item percentile", "top 1% roll". Nothing came back. [My search result: not found]. That makes the owner's "#3158 best sword" idea unusual on Roblox, which is good for standing out and means there is no proven template.
- **Nearby ideas**: Path of Exile "mirror-tier" items are a community label for the best rolled items in a league [SEVERAL]. Diablo 4 guides push players to reroll until a Greater Affix appears [ONE, Icy Veins]. Both are informal "best in slot" status without a number.

### What Roblox gives us to build a rank [ROBLOX]
- `OrderedDataStore` stores **integers** and returns them sorted in pages (`GetSortedAsync`, page size max 100), with optional min and max value. Good for an exact **top 100 list**. It has no "what is the rank of this key" call.
- `MemoryStoreSortedMap` keeps keys sorted, has `GetSizeAsync`, but every key **expires after at most 45 days** (3,888,000 s). Fine for a live "this week" board, not for a permanent rank.
- So an exact rank of copy number 40,000 needs our own counting (see proposals 2 and 3 below). [GUESS from the docs]

---

## Q3. Trading with progress limits

### Games that tie trading to progress
| Game | Rule | Label |
|---|---|---|
| Warframe | Trading from Mastery Rank 2 with two-factor login on; **trades per day = your Mastery Rank**; Riven mods (the randomly rolled weapon mods) tradeable only if **both players are Mastery Rank 8+**; max 6 items each side per trade | SEVERAL (official wiki, official support FAQ, PC Gamer) |
| Escape from Tarkov | Player market opens at level 15 (lowered from 20; at the same time the maker banned more top items from the market). Some weapon classes needed level 20 or 25 to buy there | SEVERAL (wiki, NME, Insider Gaming); the 20/25 locks ONE and older |
| Path of Exile | A patch blocked currency trades until a character reached level 25 (account-wide once one character passes) | ONE (Steam forum about a patch note) |
| Rocket League | Trading from account level 30 | ONE (Shacknews) |
| World of Warcraft | Loot from a group can be traded only if it is NOT an upgrade for the receiver (item level rule) | SEVERAL (Blizzard support) |
| Blox Fruits | Trading only in the second-sea café (level 700) or third-sea mansion; no trade-back system | SEVERAL agree on 700; others say 300/500 (low quality) |
| Pet Simulator 99 | Direct trading open; Trading Plaza after progress; "Pro" plaza needs 5 Huge pets or 1 Titanic | SEVERAL on plaza, ONE on Pro rule |
| MapleStory | 7-day trade lock on new accounts and after some purchases | ONE (Nexon support) |
| Anime Pixel Legends (our reference) | Auction from level 50; trade only in your server | see coreloop-1 |

**Nobody found blocks receiving an item ABOVE your level by item power.** The closest are WoW (item level), Warframe (rank 8 for rolled mods) and Tarkov (level locks per item class). [search result]. The owner's idea (entry 68) is therefore a known shape done in a new way: cap what you can RECEIVE by your sea, not what you can SEND.

### Anti-scam and anti-alt rules that are documented
- **A quiz before trading**: Adopt Me's Trade License is a 3-scenario "safe or scam?" quiz; it unlocks a 30-day trade history and lets you report and tag scammers by scam type. [SEVERAL]
- **Only what fits in the trade grid**: Adopt Me support: if it can't be entered into the trading grid, it is likely a scam. [ONE, official support]. "Trust trades" and "I'll add more after" are the classic scams.
- **Trades per day tied to rank, two-factor login**: Warframe. [SEVERAL]
- **Reversal window**: Steam lets players reverse all CS2 trades of the last 7 days, then locks trading for 30 days. Scammers now abuse it (take outside payment, then reverse). [SEVERAL: PC Gamer, Strafe, Bitdefender]. On Roblox, players say platform rollbacks let the requester keep what they received. [ONE, DevForum]. Lesson: reversal helps victims and also creates a new scam.
- **Dupes kill item economies**: Murder Mystery 2 duping (2017, 2022) crashed values and shut trading servers; New World switched off all trading during a dupe. [SEVERAL]. DevForum threads on preventing dupes in trades exist. [ONE each]
- **Value lists and real-money markets follow trading**: eBay and PlayerAuctions list MM2 chromas, Blade Ball skins, Anime Defenders rerolls and Blox Fruits permanent fruits for dollars. [SEVERAL, seen in results]

### Roblox rules on trading and on paid randomness [ROBLOX]
- **`IsPaidItemTradingAllowed`** (from `PolicyService:GetPolicyInfoForPlayerAsync`): required for "any experience that allows users to purchase virtual items that they can trade with other players". If false, "creators must not allow them to access the ability to trade the resulting outcome of a paid random item or other paid items." This covers items bought with Robux OR with currency bought with Robux.
- **`ArePaidRandomItemsRestricted`**: if true, the player cannot use paid random generators. Allowed treatments: a free earnable path, a fixed disclosed order, a direct purchase "priced based on the expected value" (their example: 5% sword at 10 Robux becomes 200 Robux direct), hide it, block it with a message, or move the player away.
- **The policy names upgrades with a chance**: "Enhancement items" include an "Upgrade spell with some chance of working". "Combination items" include consuming two rare items for a better chance. "Probability modifier items" are luck boosts, pity systems, enhanced drops, rate-up scrolls. A paid "lucky potion" or "magic fishing rod" must state its effect in numbers, and shown odds must update live.
- **Indirect purchases count**: keys, **re-roll tokens**, spin tickets bought with Robux.
- **Free randomness is exempt**: a chest opened with a key found in play needs no odds.
- **Community Standards**: no "off-platform, secondary market transactions for account access or virtual content from games"; no third-party Robux trading; "there cannot be a possible outcome which results in the user simply losing their payment"; no gambling with "in-game items of value"; "Some users are ineligible to trade paid items based on their local laws." [ROBLOX, about.roblox.com/community-standards]
- **[GUESS] Consequence for upgrades**: a paid upgrade that can FAIL and leave you with nothing is very close to "losing their payment". A failure that destroys a paid item is worse. Keep every paid upgrade attempt with a guaranteed outcome (at least progress toward the next level).

---

## Q4. Money around equipment

### What is sold (examples with prices where public)
| Product | Example | Price | Label |
|---|---|---|---|
| Reroll tokens for traits/stats | Anime Crusaders X, Anime Adventures, Anime Reborn | 49 to 129 Robux single, bulk discounts | see roblox-monetization §3.2 |
| Shiny chance pass | Anime Vanguards Shiny Hunter (1.5% → 3%, removes level 10 need) | price not found | SEVERAL on effect |
| Cosmetic weapon skin with effect | Blade Ball "Hallow's Edge" with splash effect | 250 Robux | ONE (guide) |
| Region/event sword skin | Blade Ball "Anime Sword" | 699 Robux (2023) | ONE |
| Skin bundled with an ability (limited) | Blade Ball Cyber Thorn + Phase Bypass | 399 Robux, then removed | ONE |
| Visual effects for weapons | Murder Mystery 2 effects | 499 to 3,399 Robux (or in-game coins/diamonds) | ONE (rblxguide, Dec 2026) |
| Recolours of a power item | Blox Fruits Dragon colours; chromatic skins "for a limited amount of time" | 499 Robux (one colour); needs permanent Dragon owned | ONE (wiki) |
| Permanent power item | Blox Fruits permanent Dragon | 5,000 Robux after Update 24 (sources disagree: 2,600 / 4,000) | SEVERAL, numbers differ |
| Upgrade protection | Black Desert Cron stones (stop level loss) | not on Roblox; BDO numbers above | SEVERAL |
| Premium skin line with upgrade levels | Valorant: bundle about 7,100 VP; individual skin about 1,775 VP; higher levels unlock animations, a kill banner and a "finisher" at the top; upgrade currency (Radianite) costs extra | SEVERAL (Beebom, games.gg, Dot Esports) |

Not found: a Roblox game that sells "upgrade protection" by that name; public Robux prices for enchant or reforge tokens in the newest anime games (search found nothing reliable). [search result]

### What players hated
- **Pay-to-win upgrade chains with stacked odds**: Diablo Immortal. Estimates of maxing one character ran from about $110,000 to over $500,000 because legendary gems had star odds plus a hidden "resonance" layer; streamers spent $4,000 and still missed a 5-star gem. Reviews were bombed on Metacritic. [SEVERAL: PC Gamer, NME, Game Rant; numbers are player estimates]
- **Failure that removes progress or the item**: Black Desert forum complaints (no pity, thousands of protection stones); MapleStory eased its system (see character-and-equipment). [SEVERAL]
- **Too many random layers**: Genshin artifacts; the maker kept adding "choose your stats" tools. [SEVERAL]
- **Sales that undercut owners**: a brief discounted Blox Fruits Dragon sale drew backlash and "threats of legal action" and was fixed quickly. [ONE, wiki-sourced guide]

---

## Q5. Equipment that changes what the player SEES

- **Valorant**: the clearest paid example. Each premium skin has levels: new look, then animation, then kill banner and "finisher" (a cinematic effect on the last kill of a round). Sold in bundles of about 7,100 VP, plus extra currency to unlock levels. Riot keeps making them, which says they sell. [SEVERAL on structure; sales figures not public]
- **Blox Fruits**: awakening changes a fruit's moves and raises damage; skins change the fruit's look and the colour of its attacks only; some skins change the model. Colours sold for Robux. [SEVERAL]
- **Blade Ball**: sword skins and "finisher effects" are listed on the game's own Roblox page; some skins come with a splash effect (250 Robux). [ONE each]
- **Murder Mystery 2**: effects add particles on top of a knife and are purely cosmetic; sold for Robux, and chroma knives are among the most traded items. [SEVERAL]
- **CS2**: I found no official "kill effects". The visible extras are StatTrak counters (a number on the gun) and inspect animations. [search result]. **Fortnite reactive skins**: nothing reliable came back; not verified.
- **[GUESS]** In a UI-only game the weapon must decide the special move's animation, because there is no 3D model to admire. The owner already loves skill animations that evolve with mastery (coreloop-9 A2). The rarest copy should look different IN THE FIGHT, not only on a card.

---

## WHAT THIS MEANS FOR US (GUESS, ours to argue with)

1. **One "Edge" number per weapon copy, like CS2 float.** Every dropped weapon rolls a single quality number, e.g. Edge 0.000 to 1.000, lower is better, shown with 4 decimals on the card. Bands get names (Mint, Keen, Notched, Dull, Rusted). Stats scale a little with it, the look scales a lot (shine, chips, rust). One number is what lets a culture of "low Edge" form. *Risk*: if Edge drives power strongly, it becomes pay-to-win once rerolls are sold. Keep the power spread small (for example ±10%) and the visual spread big.

2. **"#3,158 best Gale Cutlass in the world", way A: a live rank from maths, cheap.** Because we choose the roll's distribution, rank ≈ 1 + (copies dropped so far) × (chance a copy rolls better than yours). We only need ONE global counter per weapon type (copies dropped). Show the rank and a stable percentile ("Top 0.3%"). *Risk*: the rank only gets worse as more copies drop ("was #3,158, now #4,020"), which feels like loss; it is an estimate, not a fact; must say "estimated" or players will catch it.

3. **Way B: an exact rank from a histogram.** Keep, per weapon type, counts in about 1,000 Edge buckets (DataStore increments when a copy drops or is scrapped). Rank = copies in better buckets + your place inside your bucket (by drop time). Top 100 exact from an `OrderedDataStore` (Edge × 1,000,000 as an integer). *Risk*: more writes and DataStore limits; scrapped copies must be removed or the rank lies; bugs here are public and embarrassing.

4. **Way C: a serial at drop time (#312 of the Gale Cutlass), only on Epic and above.** One counter per weapon type, written once, saved on the copy (as in brainstorm 12). Show "#312 of 48,210". *Risk*: low serials go to day-one players; a duplicated serial destroys trust; costs a write per drop, so never on commons. New weapons each start at #1, which is the gift to later players.

5. **Show both numbers, they mean different things.** Serial = "I was early". Rank = "mine is better". A card reads: "Gale Cutlass · #312 · Edge 0.0041 · 3,158th best of 48,210". *Risk*: too many numbers for a child; show rank big, serial small, Edge behind one tap.

6. **The weapon picks the special move's look.** Each weapon family has its own skill animation; Legendary and up add one visible extra (trail, impact, sound); a "Mint" copy (top 1% Edge) adds a gleam on the finisher. This is Valorant's ladder made from drops instead of bundles. *Risk*: art cost; limit to a few families, recolour the rest.

7. **Inserts (the owner's word) as sockets that add one visible thing.** 1 to 3 sockets rolled per copy; gems add a colour to the trail plus one small stat. Gems can be removed for free (no destruction). *Risk*: another random layer (Genshin lesson); keep socket count visible at drop, not rerollable for money.

8. **Upgrades +1 to +10 that never fail backwards.** Each attempt always gives progress (a bar fills; a "master strike" gives two steps). Sell "Whetstones" that add progress, not chance. The card shows "+7" and the kill counter. *Risk*: if attempts can fail with nothing, Roblox treats paid attempts as enhancement items with odds, and "losing their payment" is banned. Design out the failure, not just disclose it.

9. **Trading with a sea cap, in the spirit of entry 68.** You can RECEIVE only weapons whose tier is at most your highest sea + 1; trades per day = your captain level / 10 (Warframe); trading opens after the first boss and a 3-question scam quiz (Adopt Me); new accounts wait 7 days (MapleStory); both sides see full item cards and any change restarts a 5-second confirm. Every copy keeps "3 owners, since 2027-01-02" (Rolimons-style, but official). *Risk*: alts feed mains (cap must be per account, not per character); dupes must be impossible before trading ships (server-side atomic swap, item ids, no client trust); trading invites eBay sales, which Roblox bans off-platform.

10. **Money that sells the show, not the win.** Products: Edge reroll tokens (paid random item: full odds table behind a "Details" button, and the PolicyService gate), a "Mint chance" pass shown in numbers (Anime Vanguards' Shiny Hunter shape), finisher looks and trail colours per weapon family, extra stash and socket-removal convenience, gift versions. Keep the rank itself unbuyable: a copy rerolled with paid tokens is marked "Reforged" on the card, and only drop-fresh copies enter the main rank (a second "Reforged" board can exist). *Risk*: players may still see rerolls as buying rank; the mark and two boards are our defence, to be tested.

**Simplest legal route for trading [GUESS]**: make outcomes of PAID randomness (anything from Robux rerolls or Robux-bought currency) untradeable. Then `IsPaidItemTradingAllowed` only matters for items bought directly, and the riskiest case disappears. We still must read the flag for every player if any paid item is tradeable.

## Never do
- **A paid upgrade or reroll that can end in nothing or in a broken item.** Roblox: "there cannot be a possible outcome which results in the user simply losing their payment." Players hated it in Black Desert and MapleStory. [ROBLOX + SEVERAL]
- **Sell random outcomes or luck without odds in numbers, a "Details" button, live odds while a boost runs, and the `ArePaidRandomItemsRestricted` check.** Re-roll tokens bought with Robux count. [ROBLOX]
- **Let restricted players trade the outcome of paid random items or other paid items** (`IsPaidItemTradingAllowed` false). [ROBLOX]
- **Stack random layers on power you can buy** (Diablo Immortal gems, $100k+ estimates, review bombing). [SEVERAL]
- **Ship trading before dupes are impossible.** MM2 and New World had to shut trading. [SEVERAL]
- **Add a trade-reversal button without thinking through how scammers use it.** CS2's 7-day reversal became a new scam. [SEVERAL]
- **Reset serials or wipe items.** It destroys the meaning of every number (brainstorm 12). [GUESS]
- **Number commons.** Millions of writes, no meaning. [GUESS, brainstorm 12]
- **Fake scarcity or restarting countdowns** on limited weapons. [ROBLOX, see coreloop-9 B3]
- **Run sales that undercut what owners paid** without a plan (Blox Fruits Dragon backlash). [ONE]
- **Point players to value lists or outside trading.** Off-platform selling of game items breaks Roblox rules. [ROBLOX]

## How to repeat
1. Roblox docs: `curl -s https://create.roblox.com/docs/production/monetization/paid-random-items.md`, `.../reference/engine/classes/PolicyService.md`, `.../reference/engine/classes/OrderedDataStore.md`, `.../cloud-services/memory-stores/sorted-map.md`. Check `last_updated`.
2. Community standards: fetch about.roblox.com/community-standards and read the "Roblox Economy" part.
3. Searches used (topic words only): "CS2 skin float value pattern seed low float rank database", "Anime Vanguards serial number shiny", "Roblox limited UGC serial number", "Warframe daily trade limit mastery rank riven", "Escape from Tarkov flea market unlock level", "Steam CS2 trade protection 7 day reversal", "Adopt Me trading license quiz", "Diablo Immortal legendary gem resonance", "Valorant premium skin bundle upgrade levels finisher", "Murder Mystery 2 effects Robux", "Blox Fruits dragon skin Robux".

## Links
**Roblox (official)**
- [ROBLOX] Paid random items (updated 2026-12-14): https://create.roblox.com/docs/production/monetization/paid-random-items
- [ROBLOX] PolicyService: https://create.roblox.com/docs/reference/engine/classes/PolicyService
- [ROBLOX] OrderedDataStore: https://create.roblox.com/docs/reference/engine/classes/OrderedDataStore
- [ROBLOX] Memory store sorted map: https://create.roblox.com/docs/cloud-services/memory-stores/sorted-map
- [ROBLOX] Community Standards: https://about.roblox.com/community-standards

**Q1 copies and rolls**
- CSFloat float/seed analysis: https://blog.csfloat.com/analysis-of-float-value-and-paint-seed-distribution-in-cs-go
- SteamAnalyst float list: https://www.steamanalyst.com/float/
- csdb pattern database: https://csdb.gg/pattern-database/
- StatTrak: https://bo3.gg/articles/overview-of-the-stattrak-feature-in-cs2 ; https://csmarketcap.com/blog/esports/stattrak-in-cs2-the-ultimate-guide-to-kill-counting-skins ; https://cs.money/blog/cs-go-skins/how-to-swap-stattrak-counters-in-counter-strike-2-complete-guide
- Diablo 4: https://www.icy-veins.com/d4/guides/tempering-guide ; https://icy-veins.com/d4/guides/masterworking-guide ; https://www.pcgamer.com/games/action/diablo-4-tempering-manuals-masterworking
- Hypixel rarity/recombobulator: https://wiki.hypixel.net/Rarity
- Mirror of Kalandra: https://poedb.tw/us/Mirror_of_Kalandra ; https://www.poe2wiki.net/wiki/Mirror_of_Kalandra
- Black Desert enhancement (official wiki): https://www.naeu.playblackdesert.com/en-US/Wiki?wikiNo=48 ; complaint thread: https://steamcommunity.com/app/582660/discussions/0/3807283698649209003
- Genshin elixir change: https://www.gamesradar.com/games/open-world/genshin-impact-announces-a-huge-change-for-update-5-5-your-custom-made-artifacts-cant-be-absolute-trash-anymore-so-hold-onto-your-sanctifying-elixirs ; https://gamerant.com/genshin-impact-players-want-less-rng-artifact-farming/
- Anime Vanguards serial: https://www.ofzenandcomputing.com/how-to-evolve-serialized-dio-over-heaven-in-anime-vanguards/ ; https://seemeta.com/en/anime-vanguards/summon-rates
- MM2 effects: https://rblxguide.com/games/murder-mystery-2/updates/effects-guide ; https://murder-mystery-2.fandom.com/wiki/Rainbow_(Effect)

**Q2 numbers and ranks**
- Float rank database: https://sih.app/floats
- Low float Steam group: https://steamcommunity.com/groups/LowFloat
- Roblox limited items and serials: https://roblox.fandom.com/wiki/Limited_item ; serial gaps: https://devforum.roblox.com/t/bff-key-and-bff-lock-have-incorrect-total-quantity-sold/3640941
- Rolimons per-copy page example: https://www.rolimons.com/uaid/283747254 ; UAID not in API: https://devforum.roblox.com/t/item-info-from-uaid/969275

**Q3 trading**
- Warframe: https://wiki.warframe.com/w/Trade_System ; https://support.warframe.com/hc/en-us/articles/37999066923533-Trading-FAQ-Safe-Trading-Tips
- Tarkov: https://escapefromtarkov.gamepedia.com/Flea_market ; https://www.nme.com/news/escape-from-tarkov-bans-more-items-from-the-flea-market-3123722 ; https://insider-gaming.com/tarkov-flea-market-locked-level-40/
- Path of Exile level 25 currency trade: https://steamcommunity.com/app/238960/discussions/0/133258092243877233
- Rocket League level 30: https://shacknews.com/article/125260/what-level-do-you-need-to-be-to-trade-in-rocket-league
- WoW loot trading: https://support.blizzard.com/article/000049504
- MapleStory trade restrictions: https://support-maplestory.nexon.com/hc/en-us/articles/360042632351
- Blox Fruits trading: https://progameguides.com/roblox/how-to-trade-in-blox-fruits-roblox/
- PS99 trading: https://twinfinite.net/roblox/how-to-go-to-trading-plaza-pet-simulator-99/ ; https://esports.gg/guides/roblox/how-to-trade-in-pet-sim-99
- Adopt Me trade license: https://adoptme.fandom.com/wiki/Trade_License ; https://support.playadopt.me/support/solutions/articles/153000189821
- Steam trade protection: https://www.pcgamer.com/games/fps/steam-will-let-you-reverse-your-last-7-days-of-cs2-and-soon-other-trades-if-you-accidentally-swap-your-usd10-000-ak-47-for-some-magic-beans ; https://www.strafe.com/news/read/what-is-trade-protection-counter-strikes-new-anti-scamming-measure/
- Roblox rollback abuse: https://devforum.roblox.com/t/traders-on-roblox-are-reportedly-abusing-rollbacks/4820634
- Dupes: https://murder-mystery-2.fandom.com/wiki/The_Duping_Glitch_(2022) ; https://gameranx.com/updates/id/281056/article/new-world-shuts-down-entire-economy-due-to-duping-glitch/ ; https://devforum.roblox.com/t/preventing-duping-methods-in-trading/2688896

**Q4 money**
- Diablo Immortal: https://www.pcgamer.com/diablo-immortal-microtransactions-have-sparked-a-brutal-backlash/ ; https://www.nme.com/news/diablo-immortal-criticised-as-maximum-stats-reportedly-cost-87000-3240560 ; https://gamerant.com/diablo-immortal-microtransaction-controversy-legendary-gems-pay-win-expensive/
- Blade Ball skins: https://www.gamesradar.com/games/action/blade-ball-codes ; https://progameguides.com/roblox/blade-ball-trading-value-list-roblox/
- Blox Fruits shop/skins: https://blox-fruits.fandom.com/wiki/Shop ; https://allthings.how/blox-fruits-update-30-how-to-get-every-chromatic-fruit-skin/ ; https://geekvibesnation.com/complete-guide-to-the-permanent-dragon-fruit-in-blox-fruits/

**Q5 visible equipment**
- Valorant skin levels and bundles: https://beebom.com/valorant-skins-bundles-tiers-prices ; https://games.gg/news/valorant-skin-tiers-bundles-prices-guide/
- Blox Fruits awakening: https://twinfinite.net/guides/how-you-awaken-fruits-blox-fruits/ ; skins: https://timesaver.gg/blog/blox-fruits-fruit-skins
