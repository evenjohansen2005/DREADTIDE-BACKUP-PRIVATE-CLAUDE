# Earn the loot, show it off, keep the crew

*Research report, 15 December 2026. Built from five research notes in `docs/research_notes/Roblox loot leveling and crew loops/`. "(1 source)" means only one source gives that number. Almost all game numbers come from fan guides and wikis, not from the developers.*

**Short answer.** Loot should come from playing, not from Robux. Give it a ladder of about 6 to 8 rarity names topped by one named "beyond" tier that becomes the game's brand, and add a quality grade and a few rare variants on top. Show the real odds as "1 in X", and put a visible bad-luck counter on every chase. Make the reveal grow with rarity, from a quick pop up to a server-wide announcement. Anime Pixel Legends, the reference game, follows almost exactly this recipe: six hero rarities, a separate D-to-S gear grade, pity at 5,000 points, and an auction house for rare units. Its two biggest player complaints are the paid skip for the summon animation and odds it never published. The brain science supports building anticipation and a reward you can't fully predict, but it also warns that "wanting more" is not the same as "enjoying it". Roblox's rules make selling random items for Robux a legal and moderation risk, because it requires published odds, no empty outcomes and an age check by region. For leveling, use a cheap and fast level track that is capped by a slower rank track. Rebirth should never wipe the crew or anything the player bought. The crew should be recruited by place (an island, a boss), and duplicates should become a visible track. A shared "ship level" should make sure no crewmate is ever wasted.

---

## 1. Rarity ladders: 5 to 8 names plus one "beyond" tier

Every top Roblox loot game uses a short ladder of familiar names, then one or two tiers of its own at the top. That top tier becomes what players talk about.

| Game | Ladder (low to high) | Source |
|---|---|---|
| Anime Pixel Legends (heroes) | Rare, Epic, Legendary, Mythic, Secret, Divine | [allthings.how](https://allthings.how/anime-pixel-legends-units-and-upgrades-guide-roblox/), [game.guide](https://www.game.guide/anime-pixel-legends/summon-rates) |
| Anime Pixel Legends (gear) | Common, Epic, Legendary, Mythic, Limited, Secret (no "Rare") | [AxeeTech](https://axeetech.com/anime-pixel-legends-gear-crests/) |
| Sol's RNG | Basic, Epic, Unique, Legendary, Mythic, Exalted, Glorious, Transcendent (8), plus Event and Challenged | [AllThings.How](https://allthings.how/sols-rng-aura-tier-list-every-rarity-and-drop-rate-ranked/) |
| Anime Vanguards | Rare, Epic, Legendary, Mythic/Exclusive, Vanguard | [SeeMeta](https://seemeta.com/en/anime-vanguards/summon-rates) |
| Blox Fruits | Common, Uncommon, Rare, Legendary, Mythical (5) | [Esports.net](https://www.esports.net/news/gaming/all-fruits-in-blox-fruits) |
| Pet Simulator 99 | 11 rarities, Basic to Exclusive, then size tiers Huge, Titanic, Gargantuan | [Eldorado](https://www.eldorado.gg/blog/roblox-en/pet-simulator-99-values/) (1 source) |

**What this means for us:** use five well-known names (Common to Mythic) and one or two pirate-branded tiers above them.

## 2. Real odds from the reference game and the top games

### Anime Pixel Legends hero summons

Two independent guides agree on this table ([game.guide](https://www.game.guide/anime-pixel-legends/summon-rates), [grindnstrat](https://grindnstrat.com/anime-pixel-legends-summoning-guide/)):

| | Normal (100 gems) | Gold (1,500) | Diamond (7,500) |
|---|---|---|---|
| Rare | 79.98% | 59.98% | 44.95% |
| Epic | 15% | 30% | 35% |
| Legendary | 5% | 9.85% | 19.5% |
| Mythic | 0.02% | 0.15% | 0.5% |
| Secret | 0.002% | 0.015% | 0.05% |
| Divine | 0.0001% | 0.0002% | 0.0005% |
| Pity points per pull | +1 | +15 | +75 |

A Mythic is guaranteed at 5,000 pity points, which comes to about 500,000 gems whichever tier you pull ([game.guide](https://www.game.guide/anime-pixel-legends/summon-rates)). New accounts get 3,000 gems and 10 free pulls a day ([game.guide](https://www.game.guide/anime-pixel-legends/summon-rates)). Codes are very generous: seven codes add up to 1.6M gems ([AxeeTech](https://axeetech.com/anime-pixel-legends-review/), 1 source). A featured Mythic rotates every 20 minutes, and themed banners run for 3 to 5 days ([game.guide](https://www.game.guide/anime-pixel-legends/summon-rates)). Nobody agrees on the Secret rate, and the developer has never published an official table ([rosenberryrooms](https://www.rosenberryrooms.com/secret-divine-summoning-rate-anime-pixel-legends-explained/)).

### Anime Pixel Legends raid gear: harder mode, better floor

These figures come from one guide ([game.guide](https://www.game.guide/anime-pixel-legends/bosses), 1 source):

| | Normal | Nightmare | Abyss |
|---|---|---|---|
| Recommended team power | 20,000 | 69,000 | 135,000 |
| Epic | 75% | 25% | 0% |
| Legendary | 24.9% | 74.8% | 99.7% |
| Mythic | 0.1% | 0.2% | 0.3% |
| Secret | 0.01% | 0.02% | 0.03% |

Harder content guarantees better *average* gear but barely changes the jackpot chance. The bag holds 250 items, and auto-sell works on a grid of rarity by grade ([AxeeTech](https://axeetech.com/anime-pixel-legends-gear-crests/), [allthings.how](https://allthings.how/anime-pixel-legends-gear-and-upgrades-guide-gem-and-ore-costs/)).

### The other top games

| Game | Key numbers | Source |
|---|---|---|
| Anime Vanguards summon | Rare 75.5%, Epic 20%, Legendary 4%, Mythic 0.5%, Vanguard 0.005% | [SeeMeta](https://seemeta.com/en/anime-vanguards/summon-rates) |
| Anime Vanguards top trait | Monarch 0.1% (1 in 1,000), pity at 1,500 | [SeeMeta](https://seemeta.com/en/anime-vanguards/traits), [Earnaldo](https://earnaldo.com/blog/anime-vanguards-how-to-get-monarch) |
| Sol's RNG | odds run from 1 in 2 to 1 in 3,000,000,000 | [AllThings.How](https://allthings.how/sols-rng-aura-tier-list-every-rarity-and-drop-rate-ranked/) |
| Grow a Garden | Gold x20 at 1%, Rainbow x50 at 0.1% | [Pocket Tactics](https://www.pockettactics.com/grow-a-garden-mutations) |
| Blox Fruits | Kitsune 0.25% per hourly spawn (1 source); gacha odds never published | [Playgama](https://playgama.com/blog/2025/08/27/what-are-the-chances-of-rolling-kitsune-in-blox-fruits/), [Timesaver.gg](https://timesaver.gg/blog/blox-fruits-gacha) |

## 3. Grades and variants: cheap depth on top of rarity

**Grades.** In Anime Pixel Legends, each gear copy rolls a grade based on where its stats land in their range: S is 90% or higher, A 70%, B 45%, C 20%, D below 20%, and X is a perfect 100% ([allthings.how](https://allthings.how/anime-pixel-legends-gear-and-upgrades-guide-gem-and-ore-costs/), [ofzenandcomputing](https://www.ofzenandcomputing.com/how-to-upgrade-gear/)). Rerolling a grade costs Ore: 15 per roll on Epic gear, 50 on Legendary and 450 on Secret. The 500th reroll guarantees an S ([ofzenandcomputing](https://www.ofzenandcomputing.com/how-to-upgrade-gear/), 1 source). Gear can be enhanced with gems up to +5, and duplicates take it to +10 ([ofzenandcomputing](https://www.ofzenandcomputing.com/how-to-upgrade-gear/), 1 source). The result is a second chase on items the player already owns.

**Variants.** These multiply content without new art:

| Variant | Chance / effect | Source |
|---|---|---|
| Anime Vanguards Shiny | 1.5% on Mythic or higher, 3% with a gamepass | [SeeMeta](https://seemeta.com/en/anime-vanguards/summon-rates) |
| PS99 Golden / Rainbow | crafted: 10 copies make 1 Golden, 10 Golden make 1 Rainbow | [Twinfinite](https://twinfinite.net/guides/rainbow-pets-pet-simulator-99/) |
| Grow a Garden weather | Wet x2, Frozen x10, Shocked x100, Celestial x120, Cosmic x240 | [Pocket Tactics](https://www.pockettactics.com/grow-a-garden-mutations) |
| Grow a Garden 2 (2026) | cut back to one mutation per fruit, no stacking | [Beebom](https://beebom.com/grow-a-garden-2-mutations/) |

Grow a Garden 2 dropped stacking, which suggests endless combinations got hard to read. That is our inference, not a sourced fact. **For us:** one grade (D to S) and two or three variants with fixed, readable multipliers.

## 4. Pity and luck: a visible floor stops rage-quits

Hard pity usually sits at about **1.5 times the expected number of tries**. Anime Vanguards' Monarch trait is expected once in 1,000 rolls and guaranteed by roll 1,500 ([SeeMeta](https://seemeta.com/en/anime-vanguards/traits)). Anime Last Stand banners use 200- and 500-pull pity ([ALS Wiki](https://alsroblox.fandom.com/wiki/Summoning_Banners)). Anime Pixel Legends has two separate pity loops: 5,000 points for summons and 500 rerolls for gear.

Players can also tilt their luck in other ways. Sol's RNG has biomes, where an aura native to the biome rolls about 3 times more often (Blizzard: 1 in 9.1M in Snowy against 1 in 27.3M outside it) ([AllThings.How](https://allthings.how/sols-rng-aura-tier-list-every-rarity-and-drop-rate-ranked/)). There are also potions (Anime Vanguards: up to +62.5% for an hour, with no effect on the top tiers or on pity) ([Earnaldo](https://earnaldo.com/blog/anime-vanguards-how-to-get-monarch), 1 source). Events add more: PS99's Huge Party gives "up to 12x" Huge odds ([Pro Game Guides](https://progameguides.com/roblox/what-is-a-huge-party-in-pet-simulator-99-roblox/)). Shared server events like these create "be online now" moments.

There is no solid study on how pity affects how fair players feel the game is, so the evidence comes from industry practice ([MDPI 2025](https://www.mdpi.com/2078-2489/16/10/890)). Pity also has a downside: close to the threshold, it pushes players to keep pulling ([Substack](https://kausthub.substack.com/p/how-to-design-gacha-systems)). On free, earned chests the risk is low. Show the counter in plain view ("Legendary guaranteed within 3 more").

## 5. Reveals and showing off: scale the moment to the rarity

**What the science says.** Dopamine neurons fire for *unexpected* rewards. After learning, the firing moves to the cue that predicts the reward, and it dips when an expected reward doesn't come. This is solid and well replicated ([Schultz 1997](https://doi.org/10.1126/science.275.5306.1593)). Uncertainty around 50/50 may build anticipation further, but that reading is disputed ([Fiorillo 2003](https://pubmed.ncbi.nlm.nih.gov/12649484/), [Niv 2005](https://dx.doi.org/10.1186/1744-9081-1-7)). "Wanting" is not "liking": dopamine drives the urge more than the pleasure ([Berridge & Robinson](https://www.d.umn.edu/~rlloyd/MySite/Mind-Body/Dopamine%20&%20Drug%20Abuse/Incentive%20Motivation%20TINs.pdf)). In short, the chest glow or colour build-up is the thrill, so it must honestly predict the rarity. A reward that is fully predictable stops thrilling.

**Effects ("juice").** Moderate effects work best. Both no effects and extreme effects lowered player experience ([Kao, CHI 2024](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d)), and amplified feedback cut motivation in another study ([KIT](https://publikationen.bibliothek.kit.edu/1000171104/152952099)). Players pause longer after rarer items ([Larche et al.](https://link.springer.com/article/10.1007/s10899-019-09913-5)), so a rare drop earns a longer moment by itself. No study gives an ideal reveal length in seconds.

**Near misses.** A near miss (the spinner slows on the Legendary, then ticks past it) raises the urge to keep going even though players dislike it, and only when they feel in control ([Clark 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2658737)). Don't fake them.

**Escalating announcements** are what players love:

| Rarity | Treatment | Source |
|---|---|---|
| Rarer than about 1 in 100M | message to the whole server (Sol's RNG) | [AllThings.How](https://allthings.how/sols-rng-aura-tier-list-every-rarity-and-drop-rate-ranked/) |
| Rarer than 1 in 1B | unique cutscene with its own music (Sol's RNG) | [AllThings.How](https://allthings.how/sols-rng-aura-tier-list-every-rarity-and-drop-rate-ranked/) (1 source) |
| Hourly | "Biggest Hatch" shown in every server (PS99) | [BIG Games Update 60](https://www.biggames.io/post/pet-simulator-99-update-60) |
| Always | "Exists: N" count and price leaderboard (PS99) | [BIG Games Update 55](https://www.biggames.io/post/pet-simulator-99-update-55), [Pro Game Guides](https://progameguides.com/roblox/what-is-rap-in-pet-simulator-99-roblox/) |

**Lesson from the reference game.** Anime Pixel Legends makes every summon play its animation and charges 99 Robux for a pass to skip it ([AxeeTech](https://axeetech.com/anime-pixel-legends-review/), 1 source for the price). Players list this as a con, and no source mentions server announcements for rare pulls. **For us:** let players skip or fast-open a tier after they have seen it once, for free, and announce the rare drops.

## 6. Trading: the economy, and the biggest risk

Trading creates value and community. Anime Pixel Legends opens an Auction House at player level 50, where Secret units sold for 2.75M to 5.5M gems ([games.gg](https://games.gg/roblox/guides/anime-pixel-legends-how-to-get-secrets-soul-king-and-final-moon-fang/), 1 source). Trading also brings scams and duplication bugs. Grow a Garden had to switch off pet gifting around 2 July 2025 after a duplication exploit, and only added a proper trade window later ([Sportskeeda](https://www.sportskeeda.com/roblox-news/why-pet-gifting-disabled-grow-garden)). PS99 has a whole market of "dupe script" scams ([U7Buy](https://www.u7buy.com/blog/ps99-trust-trade-scams-guide)). If we trade at all, build a secure two-sided trade window from day one, or start with an auction house that has a level gate.

## 7. Roblox rules: paid random items are the danger zone

| Rule | Source |
|---|---|
| Since Aug 2019, Robux-bought random items must show real numeric odds (summing to 100%), including when bought through a currency like keys or gems | [DevForum 2019](https://devforum.roblox.com/t/guidelines-around-users-paying-for-random-virtual-items/307189), [Creator Hub](https://create.roblox.com/docs/production/monetization/paid-random-items) |
| Since 26 May 2026, every outcome must give some benefit; pity and luck boosts must be shown as numbers; a bundle containing a random item counts as a random item | [DevForum 26 May 2026](https://devforum.roblox.com/t/clarifying-requirements-for-paid-random-items/4654622) |
| An age/region check (PolicyService) is required; restricted in the UK (under 18), Australia, Brazil, Belgium and the Netherlands | [Creator Hub](https://create.roblox.com/docs/production/monetization/paid-random-items), [DevForum 2026](https://devforum.roblox.com/t/clarifying-requirements-for-paid-random-items/4654622) |
| Being allowed to trade is a separate check from being allowed to buy | same |
| Penalty: the game is removed and the account suspended | same |
| Random rewards from free play need **no** disclosure | [Creator Hub](https://create.roblox.com/docs/production/monetization/paid-random-items) |

The wider climate matters too. Loot box spending is linked to problem gambling, but the effect is small and nobody knows which causes which (η² about 0.05, n = 7,422) ([Zendle & Cairns 2018](https://eprints.whiterose.ac.uk/139116/1/journal.pone.0206767.pdf)). Researchers have quoted children calling Roblox reward systems "literally just child gambling" ([Univ. of Sydney 2025](https://sydney.edu.au/news-opinion/news/2025/03/24/literally-just-child-gambling-study-urges-swift-regulation-of-roblox.html)). In May 2026, advocacy groups asked the US FTC to investigate ([Reuters/The Star](https://www.thestar.com.my/tech/tech-news/2026/05/21/us-advocacy-groups-seek-ftc-probe-into-roblox-for-kid-spending)). Players hate Robux-only odds and fake "2x luck" stickers ([DevForum](https://devforum.roblox.com/t/guidelines-around-users-paying-for-random-virtual-items/307189?page=7)). **The simplest safe route:** chests are earned only, and Robux buys known items, convenience or cosmetics.

## 8. Leveling: a fast level capped by a slow rank

Hero-collection games stack tracks. Hero level is cheap and quick, and a slower rank track sets its cap. In AFK Arena, ranks cap the level at 100, 120, 140, 160, 180, 200 and 240 ([afk.guide](https://afk.guide/level-caps/)). Anime Pixel Legends has player level (which gates codes and the auction house), hero level (cap 50, or 60 to awaken) and gear level (+0 to +10) ([allthings.how](https://allthings.how/anime-pixel-legends-gear-and-upgrades-guide-gem-and-ore-costs/)). Heroes only gain XP while in the 4-hero team ([allthings.how](https://allthings.how/anime-pixel-legends-guide-how-infinite-mode-and-story-mode-work/)).

| Curve | Shape | Source |
|---|---|---|
| RuneScape/Melvor | XP doubles every ~7 levels; level 2 = 83 XP, level 99 = 13M | [OSRS Wiki](https://oldschool.runescape.wiki/w/Experience_table) |
| Blox Fruits | next level = 2 × level^2.3 + 84 (gentler; levels per session stay steady) | [RBLXGUIDE](https://rblxguide.com/games/blox-fruits/updates/blox-fruits-leveling-guide) (1 source) |
| Idle shop items | each purchase costs ×1.07 to ×1.15 more; ×2 bonus at 25 and 50 owned | [Pecorella 2016](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i) |

**Walls.** A wall appears when costs outgrow income ([Pecorella](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i)). Anime Pixel Legends' first real wall is the Wave 20 boss. On a wipe the game says "BACK TO WAVE 1 – AWAKEN, SUMMON OR EQUIP GEAR TO GET STRONGER" ([allthings.how](https://allthings.how/anime-pixel-legends-guide-how-infinite-mode-and-story-mode-work/)), so the defeat screen names the fix. **Offline pay** is capped at 12 hours in AFK Arena ([AppGamer](https://www.appgamer.com/afk-arena/strategy-guide/afk-rewards)) and 2 hours in Egg, Inc. as of 2017 ([Pecorella](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii)). Level-ups that change something you can see (a new skill, a new slot) feel bigger than "+x%"; that is an inference from the notes.

## 9. Rebirth: reset the run, never the collection

| Formula style | To double your rebirth reward you need | Source |
|---|---|---|
| Square root (AdVenture Capitalist, Realm Grinder) | about 3–4× the earnings | [Pecorella 2017](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii) |
| Cube root (Cookie Clicker) | about 8× | same |
| 1/7 power (Egg, Inc.) | about 128× | same |

Square root gives frequent, satisfying resets. Steeper formulas give rare, big ones. Layered rebirths add a slower outer loop. Clicker Heroes players do 3–4 ascensions per transcendence, which is a community rule of thumb ([GameSkinny](https://www.gameskinny.com/tips/clicker-heroes-transcendence-guide/)). Roblox advice is that rebirths "don't have to reset everything, if anything at all," and each should cost more than the last ([DevForum 2019](https://devforum.roblox.com/t/how-do-clicker-simulator-games-work/286665)). PS99 always kept pets through rebirth, and newer rebirths reportedly wipe nothing and act as milestones ([Bloxodes](https://bloxodes.com/wiki/pet-simulator-99/rebirths), 1 source, which conflicts with older guides). Players complain when a reset wipes things they feel they earned, when the bonus is too small to notice, and when a reset is forced on a timer ([itch.io](https://itch.io/post/4801243), [itch.io](https://itch.io/post/4809204)). One developer's advice: make the first reset come sooner than feels right, because "your prestige loop IS your retention loop" ([itch.io](https://itch.io/post/16261154), 1 source). No source gives real data on how often players rebirth.

## 10. Crew: recruit by place, upgrade without "food", never waste anyone

**Recruiting.** In Suikoden, each of 108 recruits is found in a particular place and adds a function to the castle (an inn, a shop). Recruiting more of them levels the castle and unlocks a special ending ([RPG Site](https://www.rpgsite.net/guide/16941-suikoden-1-recruitment-guide)). Gacha summons give "new arrival" excitement but bring duplicate and power-creep problems. **For us:** islands and bosses unlock named crew, and every crewmate gets a ship job.

**Upgrading with duplicates.** Most games turn duplicates into a visible, capped track:

| Game | Duplicate use | Source |
|---|---|---|
| Anime Pixel Legends | +8% HP/ATK per copy, up to +5 | [grindnstrat](https://grindnstrat.com/anime-pixel-legends-summoning-guide/) (1 source) |
| Honkai: Star Rail / Genshin | 6 fixed steps; extra copies become shop currency | [Twinfinite](https://twinfinite.net/guides/honkai-star-rail-eidolons-explained-how-to-get-them-what-they-do/) |
| One Piece Treasure Cruise | Limit Break tree; a rainbow frame when maxed (status) | [r/OnePieceTC](https://r.datuan.dev/r/OnePieceTC/comments/7vlhh5/guide_limit_break/) |
| Heroes of History | overflow copies become Essence, so a copy is never worthless | [InnoGames](https://support.innogames.com/kb/HeroesofHistory/en_DK/4100) |
| Raid: Shadow Legends | 5★ to 6★ means sacrificing about 25 other champions as "food" | [HellHades](https://hellhades.com/what-is-a-chicken/) |

The Raid model fits a crew of named characters badly, because nobody wants to feed one crewmate to another. Anime Pixel Legends layers its upgrades: level, then grade from duplicates, then bond (up to 10), then awakening at level 60 with raid medals, then random "crest" modifiers ([PocketGamer](https://www.pocketgamer.com/roblox/anime-pixel-legends-beginners-guide/), [game.guide](https://www.game.guide/anime-pixel-legends/bosses)).

**Replacing without regret.** AFK Arena's Resonating Crystal sets every hero in it to the level of your 5th-best hero, so swapping heroes never wastes leveling ([afk.guide](https://afk.guide/resonating-crystal)). The opposite approach is PS99's "equip best", which swaps out old pets automatically with no attachment at all ([GamerTweak](https://gamertweak.com/equip-best-pets-pet-simulator-99)). Players hate it when new content effectively requires the newest unit, and they hate the "support tax" of pulling a unit they don't want just so a favourite works ([Destructoid](https://www.destructoid.com/does-honkai-star-rail-have-a-genuine-powercreep-problem/), [Kursiv](https://uz.kursiv.media/en/2026-09-11/why-honkai-star-rail-players-are-talking-about-quitting-the-game/)). In Anime Pixel Legends' Update 3, Epic healers reportedly became worth awakening, which kept low-rarity units useful ([AxeeTech](https://axeetech.com/anime-pixel-legends-updates/), reported but unconfirmed).

**Attachment.** Players bond with characters whose personality shows through the game mechanics (Darkest Dungeon's quirks) and with relationships that grow when the same characters fight side by side (Fire Emblem's supports) ([Dread Central](https://www.dreadcentral.com/editorials/483362/darkest-dungeon-builds-exciting-characters-from-game-mechanics/), [Game Developer](https://gamedeveloper.com/design/love-on-the-battlefield-fire-emblem-s-quot-support-quot-system)).

## What we still don't know

No developer publishes full odds, and Anime Pixel Legends' gear drop rates are "not published" ([AxeeTech](https://axeetech.com/anime-pixel-legends-review/)). No study gives the ideal reveal length, how pity affects satisfaction, or how often real players rebirth. Almost no Reddit or Discord threads were read directly, so what players like and dislike comes second-hand from review sites. Whether Roblox restricts paid random items for all under-18s worldwide is unconfirmed, so design as if it does.

## Design takeaways for our core loop

1. Chests and rolls come from play; Robux buys known items, speed or cosmetics, never random loot.
2. Use five familiar rarity names plus one or two pirate-branded tiers at the top as the brand.
3. Add one quality grade (D to S, with a perfect X) and 2–3 variants with fixed, readable multipliers.
4. Show every chance as "1 in X" and keep a visible pity counter at about 1.5× the expected tries.
5. Scale the reveal to rarity (quick pop, then an extra beat, then the full show, then a server announcement), with a free skip after the first view.
6. Never fake a near miss; the build-up must honestly predict the outcome.
7. Make a harder fight mainly raise the *floor* of drops, and keep the jackpot rare.
8. Use a fast level track capped by a slow rank track; the defeat screen names the cheapest fix.
9. Rebirth resets the run only, never crew, collection or purchases, and shows its payout on the button.
10. Recruit named crew from islands and bosses, give each a ship job, and turn duplicates into a capped track with overflow currency, never "food".
11. A shared ship level (set by the 5th-best crewmate) means swapping crew never wastes leveling.
12. If trading comes, ship a secure trade window or a level-gated auction house from day one.
