# Climbing reveals and quality grades: research notes

Compiled 2026-12-15. Every number has a source and a date. Tags used below:
- **[official]**: the developer's own page.
- **[2+ src]**: two or more independent third-party sources agree.
- **[1 src]**: one source only, so treat with care.
- **[unsourced]**: general knowledge or common observation, with no source found this session. Check it before building on it.

Fetch limits this session: the Genshin and Brawl Stars fandom wikis returned 402, Sportskeeda and RoyaleAPI returned 403, and the PC Gamer and Bungie article bodies did not load. Exact animation timings in seconds were NOT found for any game. Where these notes describe frame-by-frame steps without a source, they are marked [unsourced] and should be checked against a video before anyone treats them as fact.

---

## PART 1: Climbing reveals

### 1. Clash Royale: Lucky Drops (Mar 2024) and Lucky Chests (Sep 2025 onward)
These are the cleanest documented "tap to climb" systems, with published odds.

**Lucky Drops (18 Mar 2024)** [official]
- 3 taps to open, and each tap has a chance to bump the drop up one rarity.
- Upgrade chance per tap: Common 20%, Rare 25%, Epic 30%. Legendary is the top tier and cannot upgrade further.
- Sources: https://supercell.com/en/games/clashroyale/blog/release-notes/game-update-lucky-drops (2024-03-18); mobilematters guide (published 2025-09-29).
- Reward pool per rarity [1 src, mobilematters]:
  - Common: Gold, Common or Rare Wild Cards, a 10% chance of Epic WC.
  - Rare: adds a 10% Legendary WC and a 5% Champion WC.
  - Epic: Legendary, Champion and Elite WC, plus Books.
  - Legendary: Elite WC, Legendary Book or Book of Books, at 33.33% each.
- What this shows: each rarity step changes WHAT you can get, not just how much. Because the climb moves into a new reward pool, each tap means something.

**Lucky Chests (replaced Lucky Drops on 2025-09-29)** [official]
- Two kinds:
  - Common Lucky Chest: 3 spins, always starts at 1-Star, can climb to 4-Star.
  - Magic Lucky Chest: 4 spins, can start at any star, can climb to 5-Star.
- Final distribution [1 src, mobilematters 2025-12-16, which reproduces Supercell's table]:

  | Chest and starting star | 1★ | 2★ | 3★ | 4★ | 5★ |
  |---|---|---|---|---|---|
  | Common, starts 1★ | 31.44% | 45.71% | 18.53% | 4.32% | n/a |
  | Magic, starts 1★ | 31.64% | 43.91% | 20.10% | 4.05% | 0.30% |
  | Magic, starts 2★ | n/a | 33.36% | 45.59% | 20.04% | 1.01% |
  | Magic, starts 3★ | n/a | n/a | 40.96% | 56.97% | 2.07% |
  | Magic, starts 4★ | n/a | n/a | n/a | 96.00% | 4.00% |

- December 2025 update: the 5-Star Magic Lucky Chest chance went from 0.3% to 1% [official, https://supercell.com/en/games/clashroyale/blog/release-notes/december-update-2025]. They raised it because 0.3% was too rare to feel attainable.
- In the same update, Gold was removed from 4★ and 5★ chests. The top tiers should never pay out the boring currency.
- Daily allowance: 4 Magic Lucky Chests per player per day [official, Oct 2025 notes].
- **Design pattern:** stars are a simple 1 to 5 count, so a child can read them. The most likely end state is 2★ (about 45%), so the typical outcome is "it climbed once." That small win feels earned, not like a fail.

### 2. Brawl Stars: Starr Drops (June 2023 onward; replaced Brawl Boxes)
- Starts at Rare. You tap to open, and each tap can upgrade the rarity. Sources say "up to 4 upgrade chances" [2+ src]. One source says one tap can skip tiers [1 src].
- Final rarity odds: Rare 50%, Super Rare 28%, Epic 15%, Mythic 5%, Legendary 2% [2+ src: theriagames updated 2025-07-02, west-games, sportskeeda]. The official Supercell page was not reached.
- No pity [2+ src].
- Contents of a Legendary Starr Drop [1 src, sportsdunia]: Star Power 42.68%, Epic Brawler 18.29%, Hypercharge 18.29%, Skin 12.20%, Mythic Brawler 6.10%, Legendary Brawler 2.44%. Players complained that "Legendary" so often meant a Star Power. **Lesson: the top tier's name must keep its promise.**
- Why Supercell made it [official, Polish blog]: Starr Drops came in after a player-count decline that followed the removal of Brawl Boxes in early 2023. The climbing loot box was brought back to fix retention. This is a strong real-world signal that a climbing reveal works.
- Visuals [unsourced, check against a video]: a star-shaped drop is shown, and each tap shakes it. On an upgrade it bursts and changes colour, and the rarity name is shown in big text. The order roughly follows the rarity colours: Rare green, Super Rare blue, Epic purple, Mythic red, Legendary gold. I could not confirm the colour list.

### 3. Hearthstone pack opening
- Five face-down cards. On hover, a card glows in its rarity colour before you flip it:
  - Common: no glow
  - Rare: blue
  - Epic: purple
  - Legendary: orange
- Source [2+ src, hearthstone.wiki.gg Card packs, Legendary and Rare pages].
- **Pattern: "peek before reveal."** The player knows the TIER first and the ITEM second. The legendary card glowing orange BEFORE the flip is the dopamine moment, and the flip pays it off. The player also chooses the order, so they can save the orange card for last.
- Legendary flip [unsourced]: a bigger card burst and a dedicated sound. The sound is not usable for us.

### 4. Genshin Impact, Honkai Star Rail, Wuthering Waves (HoYoverse-style wish/warp)
- **Colour as the early cue.** The colour of the falling star or door shows the BEST rarity in the pull before you see any item: blue for 3★, purple for 4★, gold for 5★.
  - HSR [1 src, ginx 2024-07-19]: the door behind the mascot is blue, purple or gold for the best item in the pull. A 5★ also gets a blurry rainbow ticket and different music.
  - Wuthering Waves [1 src, samurai-gamers]: the colour is fixed for the whole pull.
  - Genshin meteor colours: [unsourced] blue, purple, gold, the same scheme. The wiki fetch failed.
- Genshin rates [1 src, Genshin wiki via search snippet]: 5★ base 0.6%, 4★ base 5.1%, 3★ 94.3%. Average including pity: 5★ 1.6%, 4★ 13%. Hard pity is 90 [2+ src]. The 4★ guarantee comes every 10 [1 src]. Soft pity starts around pull 74 [unsourced, community figure].
- **Capturing Radiance (Genshin 5.0, Aug 2024)** [2+ src]: a special, different 5★ animation plays when a hidden "you win the 50/50" mechanic fires. **Pattern: a reveal variant above the top tier.** Even at the top tier, the animation can still show a "better than the best" signal.
- HSR's animations were widely praised [PC Gamer headline: "Honkai: Star Rail's gacha animations have no right to go this hard"]. The article body did not load.

### 5. CS:GO and CS2 case spin
- A horizontal reel of item tiles scrolls fast, slows down, and stops on one tile in the centre [2+ src]. The result is decided at the click, and the spin is only theatre [2+ src].
- Weapon case odds: Mil-Spec 79.92%, Restricted 15.98%, Classified 3.20%, Covert 0.64%, knife or gloves ("Exceedingly Rare", gold) 0.26% [2+ src, attributed to Valve's China disclosure of 2017 or 2018]. SIEGE.gg disputes that Valve published them, so treat the source as contested.
- Tier colours: blue, purple, pink, red, gold [2+ src].
- Spin duration: NOT found. About 5 to 7 seconds is commonly observed [unsourced].
- **Patterns:**
  1. The reel shows the rare tiles going past, so the player sees what they nearly got. This is a near-miss engine.
  2. The slow-down is where the tension lives.
  3. Ethical note: deliberate near-miss staging is criticised in gambling research (Reid 1986; a 2024 replication in Psychology of Addictive Behaviors; a Game Developer opinion piece calls staged near-misses "morally dubious"). For a kid-heavy Roblox audience, a CLIMB (you rise, you never "almost had it") is safer and still exciting.

### 6. Sol's RNG (Roblox): tiered roll cutscenes
- Each rarity band gets its own escalating visual layer [1 src, propelrc, updated 2026-10]:

  | Tier | Odds band (1 in N) | Visual layer |
  |---|---|---|
  | Basic | up to 999 | no special effect |
  | Epic | example 1 in 4,776 | purple server chat message and a cutscene |
  | Unique | not reliable in source | four-pointed star (plus a bass hit) |
  | Legendary | not reliable in source | white-screen "crack" |
  | Mythic | not reliable in source | eight-pointed star (plus a bell) |
  | Exalted | not published | coloured background |
  | Glorious | not published | extra effects stacked on Exalted |
  | Transcendent | 1.01B to 3.8B | unique global message and its own music |

- Auras rarer than about 1 in 10k get a "star pull" animation, and the star's colour hints at the result [1 src, itemlevel.net].
- Global announcement threshold: about 1 in 99,999,998 [2+ src].
- There is a player setting, "Cutscene Skip Rarity," that skips cutscenes below a chosen rarity [1 src]. **Pattern: when players roll a LOT, low tiers must be skippable or instant, and only the rare ones earn screen time.**
- **Main pattern: effects STACK per tier.** Each higher tier keeps the lower tier's effect and adds one new readable element: a 4-point star, then a screen crack, then an 8-point star, then a coloured background. That is readable because each step adds exactly one new thing.

### 7. Snipe for Animals (Roblox, Marde Studios): luck climb, then a multi-axis result
This is the game the owner referenced. Pages updated 2026-12-02 and 2026-12-08 [allthings.how, 1 src each].
- Hitting an animal starts the luck roll right away. Three dice spin. A counter starts at "Luck x1" and CLIMBS as each die lands, up to multipliers like x80, x200, x324, x1,620, or x108,000 in one example. There is a "CLICK TO SKIP" button.
- The egg then cracks, and a banner shows:
  - the animal
  - its SIZE (Standard, Large, Huge, Massive; another page lists Big to Colossal)
  - its MUTATION (Silver, Gold, Ruby, Rainbow; Frost is listed elsewhere)
  - the exact odds as "[1 in N]"
  - a luck tag: "NICE LUCK!", "AMAZING LUCK!" or "INSANE LUCK!"
- Rarity ladder: Common, Uncommon, Rare, Epic, Legendary, Mythic, Secret, Ancient, Divine, with Eternal and Cosmic for the farthest animals.
- **Patterns:**
  1. **The climb is a NUMBER (multiplier), not a tier.** The counter goes up in big jumps, which is very easy to read.
  2. **The result is three axes at once (rarity, size, mutation),** shown as one stacked name, for example "Silver Massive Werewolf." That is how they show multi-axis loot without confusion: adjectives in front of the name.
  3. **"1 in N" is printed on the result.** Kids love bragging about big numbers.
  4. A higher multiplier does not always mean a better result (x108,000 gave a 1-in-7,827, while x19,200 gave a 1-in-26,250). So the climb is suspense, not a promise.

### 8. Pokemon TCG Pocket (Oct 2024)
- Rare packs get a guaranteed tell: a "crack" sound, light shining from the pack, and the background colour changing [1 src, GameWith]. A God Pack is about 0.05% [2+ src].
- Rare cards most often land in the last of the 5 slots [1 src, Dexerto]. **This is a deliberate save-the-best-for-last order.**
- Usable for us: the pack glow and background colour change. The sound is not usable.

### 9. Diablo III, Diablo IV, Path of Exile, Destiny (loot beams and quality-on-rarity)
- Diablo III: 10% of legendaries are Ancient, and about 0.25% are Primal Ancient [1 src, Blizzard Watch; forum estimates 1/400 to 1/450]. Beam colours: orange for legendary, green for set. A red-tinted beam or "Primal" marking for primal is [unsourced].
- Diablo IV: Ancestral items carry 1 to 3 Greater Affixes, each 1.5x a normal affix [2+ src]. Greater Affixes are marked on the item. This is a quality layer on top of the Legendary rarity.
- Path of Exile loot filters: the top tier gets a beam, a minimap icon, a bigger font AND a unique sound. In filter culture, only Exalted, Mirror and Eternal get distinct sounds [1 src, GitHub gist]. **Pattern: reserve the strongest cue for the tiny top slice, so it stays meaningful.**
- Destiny (Jamie Madigan, Game Developer, 2014-10-08) [1 src]:
  - At launch, purple engrams often decrypted into worse green or blue items. Players hated it, and Bungie patched it so a purple engram always gives at least purple.
  - **Rule: the climb's displayed tier is a floor, never a lie. Never show a colour and then pay out less.**
  - He also cites Kurtz, Wilson and Gilbert (2007): an unknown prize keeps people happier for longer than a known one. Delayed reveal stretches the pleasure.
- Destiny 2, Edge of Fate (July 2025): Legendary gear gained Tiers 1 to 5. Tier 5 has its own cosmetic treatment, and Exotics have no tiers [2+ src, GamesRadar, PC Gamer, Bungie dev insights]. This is a major AAA example of a quality grade layered on rarity in 2025.

---

## PART 2: Quality-grade systems (letter grades on top of rarity)

| Game | Ladder | Odds | Pity | Source and date |
|---|---|---|---|---|
| Sailor Piece (Roblox) | F, E, D, C, B, A, S, SS, SSS, Z | F 40, E 25, D 15, C 10, B 5, A 3, S 1.45, SS 0.5, SSS 0.05, Z 0.0125 (%) | SS at 200, SSS at 500, no pity for Z | Beebom 2026-04-15 [1 src] |
| Anime Expeditions (Roblox) | F, C-, C, C+, B-, B, B+, A-, A, A+, S, SS, SSS, Z | F 4.3, C- 7.55, C 23.5, C+ 15.5, B- 13, B 10, B+ 8.75, A- 5.25, A 4, A+ 3.25, S 2.2, SS 1.75, SSS 0.8, Z 0.15 (%) | n/a | bloxodes 2026-08-27 [1 src] |
| Anime Pixel Legends (Roblox) | D, C, B, A, S, X | Not published | S guaranteed on the 500th reforge; 50 Ore per roll for Legendary, 450 for Secret | ofzenandcomputing 2026-12-11 [1 src] |
| Anime Rangers X (Roblox) | C- up to O++ | O++ 0.25%, O+ 0.35%, O- 0.5%, SS and SSS 4.5% each | n/a | destructoid [1 src] |
| Anime Vanguards (Roblox) | Traits, not letters | Monarch 0.1%, Ethereal 0.175%, Solar 0.5%, Deadeye 0.375%, commons around 26% | Monarch guaranteed at 1,500 rerolls; average about 777 | VGC and seemeta [2+ src] |
| Diablo III | Legendary, then Ancient, then Primal | 10%, 0.25% | n/a | see Part 1 |
| Diablo IV | Ancestral plus 0 to 3 Greater Affixes | Not published | n/a | see Part 1 |
| Destiny 2 (2025) | Legendary Tier 1 to 5 | Tier 5 from top activities | n/a | see Part 1 |

Notes on the table:
- **Sailor Piece:** each grade is roughly 40 to 60% as likely as the one below it, down to S. Above that the curve gets steep: SS is 1 in 200, SSS 1 in 2,000, Z 1 in 8,000.
- **Anime Expeditions:** each stat rolls its own grade. The curve is bell-shaped: C is the most common grade (23.5%), and F is rare (4.3%), so the worst result is uncommon. Players rarely feel "cursed."
- **Anime Pixel Legends:** the grade means how high in the stat range the roll landed. The estimates are X = 100%, S 90%+, A 70%+, B 45%+, C 20%+, D below 20%, and the cutoffs are not shown in-game. Their guide advice is "aim for A on your carry; chasing S on gear you'll replace wastes Ore."

### Takeaways for a grade climb

1. **The Roblox anime genre has normalised letter grades running past S** (SS, SSS, then Z, X or O++). Players already read "SSS" as better than "S" without being taught. F to S and beyond is native language for this audience.
2. **Grades are almost always a REROLLABLE second axis.** You get the item (rarity), then the grade, and a currency lets you reroll the grade, with pity on the top grades. That turns one drop into a long-term sink. Whether the first grade roll happens INSIDE the chest reveal: Snipe for Animals does it (size and mutation shown at once). I found no source measuring whether a second in-reveal roll increases engagement. **There is no data on this, so treat it as a hypothesis to test.**
3. **Odds shape.** A pyramid with F as the most common (Sailor Piece) makes most results feel bad. A bell with C as the most common and F rare (Expeditions) makes most results feel "fine," so the climb past the middle feels like the win. For a reveal that CLIMBS, a bell or "starts at F and climbs" model (like Clash Royale, where the most likely end is one step up) makes almost every reveal end with at least one upgrade.
4. **Showing two axes without confusion:**
   - Clash Royale uses stars (a count).
   - Hearthstone, HoYo and Destiny use colour for rarity.
   - Roblox anime games use a letter badge for grade.
   - Snipe for Animals stacks adjectives before the name.
   - The common rule: **rarity = colour (frame, glow, background), grade = a big letter glyph or badge.** Two different visual channels, never two colours fighting each other.
   - Destiny 2 keeps tiers off Exotics entirely. The top rarity can skip the grade or have it forced high, so the apex moment stays clean.

---

## PART 3: Readable versus noisy top-tier reveals

**What was praised or works:**
- HSR warp ("no right to go this hard," PC Gamer). The tier cue (gold door) comes EARLY and is a single dominant colour.
- Hearthstone's orange glow. It is one colour on one card, plus a player-chosen flip.
- Sol's RNG stacked tiers. Each tier adds exactly one new element (a star shape, a crack, a background).
- Clash Royale stars. A count of 1 to 5 is readable at a glance on a phone.
- Snipe for Animals. A climbing number, then a stacked-adjective name, then "1 in N" in big text, then a luck tag in words ("INSANE LUCK!").

**What was mocked or caused complaints:**
- Destiny purple engram giving a blue item. The cue lied.
- Brawl Stars "Legendary" Starr Drop usually giving a Star Power. The top name under-delivered.
- Roblox DevForum (2025-06-16), on making rare drops feel satisfying. Advice: distinct rarity colours (white, green, blue, gold), a solid BLACK icon background rather than grey, a rarity-coloured border or starburst behind the item, and white text with a coloured outline so it stays readable. Fewer categories and clearer labels. Jokes about flashing lights were dismissed, and flashing is a seizure risk.

**Readability rules drawn from the above.** Applied to our rejected white-on-black line-art top tier: the problem was a low-contrast, thin, single-colour style with no dominant shape.
1. The top tier needs a **dominant, saturated, unique colour or a rainbow**, not white lines. Every reference game uses gold, orange or rainbow for the apex.
2. **One big new shape per tier** (Sol's RNG: 4-point star, then 8-point star). Do not use many small particles.
3. **Name or number in BIG text**: the tier word, the "1 in N", or the luck tag ("INSANE"). Kids read words faster than effects.
4. **Cue early, pay off late.** The colour tells the tier first (Hearthstone, HoYo), and the item or grade lands last. The best result goes last in multi-reveals (Pokemon TCG Pocket).
5. **The shown tier is a floor** (the Destiny lesson). Never fake a climb that then drops.
6. **High volume means a skip.** Sol's RNG and Snipe for Animals both have skip or "skip below rarity" options. If players open about 36 or more per hour, only the top tiers should get long screen time. Low tiers resolve in about a second [design inference, not sourced].
7. **No new sounds (owner rule).** Every audio tell above (Sol's bass hit and bell, the HSR music change, the Pokemon crack, the PoE sounds) must be replaced by a visual one: screen shake, a light burst, a background colour flood, a big glyph slam.

---

## Suggested two-stage climb, based on the patterns above (design proposal, not research)
- **Stage A, rarity climb (Clash Royale and Starr Drop model).** Start at Common. There are 3 or 4 "pulses," and each has a chance to bump the tier up. The colour floods the background on each bump. Most likely end: one step up.
- **Stage B, grade climb (Snipe for Animals dice and Sol's RNG stacking).** A letter glyph climbs F, E, D, C, B, A, S, SS, SSS, with each step slamming in bigger. It stops on the rolled grade.
  - Use bell-shaped odds (most outcomes C or B), so most reveals climb 2 or 3 letters.
  - Gate the top grades with pity, which is the genre norm (Sailor Piece SS 200 and SSS 500).
  - Top rarity plus top grade gets the stacked apex treatment.
- **Final banner (Snipe for Animals style):** "[Grade] [Rarity] [Weapon]", plus "1 in N", plus a word tag.
- **Reroll later** with a currency (the genre norm), but do not offer an in-reveal reroll.

## Main sources
- https://supercell.com/en/games/clashroyale/blog/release-notes/game-update-lucky-drops (2024-03-18)
- https://supercell.com/en/games/clashroyale/blog/release-notes/october-update-2025
- https://supercell.com/en/games/clashroyale/blog/release-notes/december-update-2025
- https://mobilematters.gg/guides/clash-royale/lucky-chests-overview (2025-12-16)
- https://mobilematters.gg/guides/clash-royale/clash-royale-lucky-drops (2025-09-29)
- https://theriagames.com/brawl-stars/guides/starr-drops (updated 2025-07-02)
- https://hearthstone.wiki.gg/wiki/Card_packs
- https://www.ginx.tv/en/?p=52602 (HSR warp cues, 2024-07-19)
- https://www.pcgamer.com/uk/honkai-star-rails-gacha-animations-have-no-right-to-go-this-hard/
- https://escapistmagazine.com/genshin-impact-capturing-radiance-explained
- https://www.esports.net/wiki/guides/counter-strike-case-odds ; https://siege.gg/news/behind-the-drop-rates-how-cs2-case-odds-really-work
- https://www.propelrc.com/?p=134441 (Sol's RNG tiers, 2026-10) ; https://itemlevel.net/sols-rng-all-star-pull-animation/
- https://allthings.how/snipe-for-animals-guide-rarities-sizes-and-mutations/ (2026-12-08)
- https://allthings.how/snipe-for-animals-guide-how-luck-rolls-and-range-training-work/ (2026-12-02)
- https://gamewith.net/pokemon-tcg-pocket/49002 ; https://dexerto.com/pokemon/pokemon-tcg-pocket-player-pulls-god-pack-of-all-illustration-rares-2971956
- https://blizzardwatch.com/?p=165619 (D3 ancient and primal)
- https://www.gamedeveloper.com/design/psychology-and-destiny-s-loot-system (2014-10-08)
- https://www.gamesradar.com/games/destiny/destiny-2-gear-tiers (2025)
- https://beebom.com/sailor-piece-stat-reroll-guide/ (2026-04-15)
- https://bloxodes.com/wiki/anime-expeditions/stat-potentials (2026-08-27)
- https://www.ofzenandcomputing.com/how-to-upgrade-gear/ (Anime Pixel Legends, 2026-12-11)
- https://www.videogameschronicle.com/guide/anime-vanguards-tier-list/ ; https://seemeta.com/en/anime-vanguards/reroll-calculator
- https://devforum.roblox.com/t/how-can-i-make-rare-drops-feel-more-satisfying-to-get/3743045 (2025-06-16)
- https://link.springer.com/article/10.1007/s10899-019-09913-5 (2019, loot-box anticipatory arousal)
