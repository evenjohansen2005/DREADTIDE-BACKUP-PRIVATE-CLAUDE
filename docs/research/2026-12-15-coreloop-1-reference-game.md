# Core loop research 1: the reference game (Anime Pixel Legends), looked at on 2026-12-14

Part of the CORE LOOP research round the owner asked for ("what keeps players playing for hours on end and sinks them deeper").
This part: the loop of the Roblox game Anime Pixel Legends (APL, place 127888232241302, group FairsGames), reconstructed from the web.
Read first: `2026-12-13-anime-pixel-legends.md` (player numbers, bot question), `2026-12-14-anime-pixel-legends-art.md` (look, screens),
`2026-12-14-how-the-real-game-fights.md` (OUR game's fight, for comparison). None of that is repeated here.

## 0. Labels and how much to trust this

- **SEVERAL** = seen in two or more independent sources. **ONE** = one source only. **GUESS** = my own inference or arithmetic.
- **DEV** = the developer's own words, read from Roblox's public APIs (game description, pass and product texts). This is the strongest
  evidence in this file. It is still one source, and only says what the developer wrote, not how it plays.
- The game is findable in good detail. I did NOT need stand-in games for the core of it. I used sibling games only for one question
  (dedicated AFK areas, section 5), and say so there.
- Source quality warning. Searching the game's name returns dozens of near-identical fan "wiki" sites (animepixellegends*.wiki,
  *.online, *.quest and so on), mostly SEO pages that copy each other and contradict each other. I treated those as weak and leaned on:
  the Roblox API texts (DEV), game.guide (a data-heavy wiki whose sprites and tables look extracted from the game), PocketGamer, Beebom,
  games.gg, AxeeTech, and YouTube video titles, view counts and lengths. Agreement between two SEO pages that copied each other is NOT
  counted as SEVERAL.
- I did not play the game. No video was watched; transcripts could not be fetched (section 9). Anything about how Roblox itself
  behaves (idle kick, server rules) is UNTESTED.
- The owner's rule, taken as fact: players stay AFK for hours in games like this.

## 1. The short version (ten findings)

1. **The loop is: AFK farm gems -> spend gems on lottery pulls and auction bids -> a stronger team farms faster or a harder tier.**
   Everything else (gear, crests, pets, food, bond, team-ups) is a multiplier on that one fight. SEVERAL.
2. **The fight plays itself.** Auto battle, Auto Next stage, Auto Sell drops, 2x/3x speed. The player's hands are needed only for
   ultimates in hard content. SEVERAL (DEV: "Auto or manual battles: fire your ultimates yourself").
3. **Long AFK is the endgame, and players film it.** "8 Hours AFK on Abyss Raid Made Me a Millionaire" (56k views in 2 days), "Nightmare
   raid AFK 8 hours", a Thai video "AFK 24 hours to summon my first Mythic", "10 MILLION / 15M+ / 30 MILLION GEMS A DAY". SEVERAL.
4. **One raid clear every 20 to 30 seconds is the heartbeat of the endgame:** about 1,500 to 2,000 gems per clear, which is roughly
   280,000 gems an hour on one account (my arithmetic from one guide's 2,020 gems per 26 seconds). SEVERAL for the 20-30 s and 1,500
   gems; GUESS for the hourly figure.
5. **The odds are astronomically low on purpose,** so the pull never ends: Mythic 0.02%, Secret 0.002%, Divine 0.0001% per normal pull;
   the only guarantee is one Mythic per 5,000 pulls (about 500,000 gems). One player reports 10 million gems with no Secret. SEVERAL.
6. **The Auction House is the real endgame (from account level 50).** Secrets sell for about 2.75 to 5.5 million gems, the Divine for
   about 25 to 35 million. AFK hours convert into the thing you want through other players. At 280k gems an hour that is about 10 to 20
   hours of AFK per Secret. SEVERAL for the auction and prices; GUESS for the hours.
7. **Robux enter the gem economy sideways:** every pass can be bought as a gift, turned into a tradeable voucher and sold on the
   auction "for millions of gems". So spenders feed free players' top units, and free players' AFK hours feed the spenders' wants.
   SEVERAL (DEV confirms gift versions of every pass; vouchers and their sale: games.gg plus one other guide).
8. **The clock is on the first screen and on every scale:** a featured Mythic rotating every 20 minutes, a Tailed Beast Rush every hour,
   a server-wide World Boss every 6 hours for 60 minutes, daily tries (guild boss 3, Elemental Rush 3), weekly guild quests, limited
   banners of 3, 5 and 15 days, an update about every 1 to 2 weeks. SEVERAL for the world boss and banners; ONE for most of the rest.
9. **Codes are a level ladder:** about 1.4 to 1.6 million gems in codes, each locked behind account level 30, 40, 50 or 55, released at
   player-count milestones ("50KCCU" to "310KCCU"). Every level up in the first hours is a gift you can see coming. SEVERAL.
10. **What players complain about is luck, not grind:** low odds, a paid "skip summon animation" pass, guides that push alt accounts,
    and the accusation that the player count is botted and the game is "AI slop". Praise: huge codes, runs well in the background,
    offline rewards, the auction, fast updates. Rating about 93% likes (132,380 up, 9,323 down on 2026-12-14). SEVERAL for luck and
    the pass; ONE for most single quotes.

## 2. What was looked at (links)

Developer's own texts (Roblox public APIs, read 2026-12-14 18:59 UTC):
- Game record, description, player count: `https://games.roblox.com/v1/games?universeIds=10774764208` (870,486 playing, 137.2M visits,
  105,047 favorites, max 24 players per server, genre "Turn-based RPG", updated 2026-12-13).
- Votes: `https://games.roblox.com/v1/games/votes?universeIds=10774764208` (132,380 up, 9,323 down).
- Game passes: `https://apis.roblox.com/game-passes/v1/universes/10774764208/game-passes?passView=Full&pageSize=100` (8 passes).
- Developer products: `https://apis.roblox.com/developer-products/v2/universes/10774764208/developerproducts?limit=100` (40 products).
- Badges: `https://badges.roblox.com/v1/universes/10774764208/badges?limit=100` (returned none).

Wikis and guides:
- game.guide: [hub](https://www.game.guide/anime-pixel-legends), [summon rates](https://www.game.guide/anime-pixel-legends/summon-rates),
  [story](https://www.game.guide/anime-pixel-legends/story), [bosses and raids](https://www.game.guide/anime-pixel-legends/bosses),
  [gear](https://www.game.guide/anime-pixel-legends/gear), [pets](https://www.game.guide/anime-pixel-legends/pets),
  [crests](https://www.game.guide/anime-pixel-legends/crests), [team-ups](https://www.game.guide/anime-pixel-legends/team-ups)
- PocketGamer: [beginner's guide](https://www.pocketgamer.com/roblox/anime-pixel-legends-beginners-guide/),
  [codes](https://www.pocketgamer.com/roblox/anime-pixel-legends-codes/),
  [more gems](https://www.pocketgamer.com/roblox/how-to-get-more-gems-anime-pixel-legends/)
- [Beebom: how to get gems](https://beebom.com/how-to-get-gems-in-anime-pixel-legends/)
- [games.gg: secrets, Soul King, Final Moon Fang](https://games.gg/roblox/guides/anime-pixel-legends-how-to-get-secrets-soul-king-and-final-moon-fang/)
- [AxeeTech review](https://axeetech.com/anime-pixel-legends-review/) (author says they did not play; built on stats and YouTube comments)
- [RobloxTools beginner guide](https://www.robloxtools.net/guides/anime-pixel-legends-beginner-guide)
- [animepixellegendstierlist.com beginner guide](https://animepixellegendstierlist.com/guides/anime-pixel-legends-beginner-guide/)
- [Aprasi: best methods for divines, gems, gear](https://www.aprasi.com/blogs/trending-topics/best-methods-for-divines-gems-gear-in-anime-pixel-legends)
  (built on one YouTube video)
- Weak (SEO fan sites, used only where nothing better existed and labelled): [animepixellegendswiki.wiki how to play](https://www.animepixellegendswiki.wiki/guide/Anime-Pixel-Legends-how-to-play),
  [animepixellegend.wiki gem farming](https://animepixellegend.wiki/guides/gem-farming/), [anime-pixel-legends.com update log](https://anime-pixel-legends.com/update-log),
  [rblxstat codes](https://rblxstat.com/games/10774764208/codes); search-result summaries of animepixellegends.com, ofzenandcomputing.com,
  rosenberryrooms.com (403 when opened in an earlier round).
- Community: X posts by IDK Stats, RoUtility, KreekCraft (titles only, via search); the [kakao.gg bot article](https://www.kakao.gg/en/games/roblox/anime-pixel-legends-hit-696686-concurrent-players-what-sparked-the-roblox-bot);
  YouTube titles "Anime Pixel Legends is ALT/BOTTED AI SLOP" (36,947 views), "Anime Pixel Legends is Slop but it's my Slop + beginner
  guide", "ANIME PIXEL LEGENDS HAS 250K BOTS ON IT ..." (quotes from these came only through search-result summaries).
- YouTube search result pages (titles, view counts, lengths, age) for: "anime pixel legends roblox", "... afk", "... gem farm",
  "... noob to pro", "... update", "... quit", "... overnight". About 60 distinct videos listed.
- Sibling games, for the AFK-area question only (search summaries): Anime Defenders AFK Zone (progameguides), Anime Expeditions AFK
  World (allthings.how, progameguides), Anime Rangers X AFK World and Ink Game AFK World (sportskeeda), Jujutsu Zero AFK rolls.

## 3. How to repeat

1. The four API URLs above with `curl -s`; for products, a 6-line Python loop prints price | name | description. Universe id comes
   from `https://apis.roblox.com/universes/v1/places/127888232241302/universe`.
2. game.guide pages with any fetch tool; ask for numbers quoted exactly.
3. YouTube: `curl -s -A "Mozilla/5.0" -H "Accept-Language: en" "https://www.youtube.com/results?search_query=anime+pixel+legends+afk"`,
   then a regex over `"videoRenderer":{"videoId":...` for title, `viewCountText`, `lengthText`, `publishedTimeText`. View counts move
   daily; mine are from 2026-12-14.
4. Searches used only the game's name plus a topic word (guide, wiki, gamepasses, update log, reddit, review, AFK, auction, codes,
   alts). No project name, person name or e-mail was searched.
5. Not reachable: YouTube transcripts (the transcript route was refused in this environment), YouTube comments, reddit threads (no real
   reddit result came back), the developer's Discord, any Trello. The best next step is unchanged: a screen recording of the owner's
   own first ten minutes, read frame by frame.

## 4. The systems and how each feeds the fight

The fight (for orientation; details in the art file): a team of four heroes (two front, two back) plus one pet, side view, waves of
enemies from the right, AUTO / speed / PAUSE buttons. Real-time with energy bars and ultimates (team-ups give "attack speed", raid bosses
enrage "after 75 seconds"), even though Roblox lists the genre as turn-based. SEVERAL.

| System | What it is | How it feeds the fight | Evidence |
|---|---|---|---|
| Heroes and rarity | 89 fighters, Rare to Divine; Divine and Secret shown as padlocked silhouettes | The team IS the fight | SEVERAL |
| Summons | 100 gems a pull (Normal), 1,500 (Gold), 7,500 (Diamond); x10 = 1,000, x50 = 5,000. PAID x10 with "paid gems" at 100x luck | Main source of heroes | SEVERAL; paid gems DEV |
| Summon odds | Normal: Rare 79.98 / Epic 15 / Legendary 5 / Mythic 0.02 / Secret 0.002 / Divine 0.0001 %. Gold and Diamond raise the top odds; PAID x10: Mythic 1%, Secret 0.1%, Divine 0.001% | | SEVERAL (game.guide, games.gg, AxeeTech) |
| Pity | Mythic guaranteed at 5,000 pity, counter shared by every banner; +1 per Normal, +15 Gold, +75 Diamond. Nothing guarantees Secret or Divine | Floor under the lottery | SEVERAL |
| Banners | Standard banner's featured Mythic rotates every 20 minutes across 11 fighters; limited banners run 3, 5 or 15 days; "LIMITED!" tag on the summon button | A reason to look again soon | ONE (game.guide) for timers; banners themselves SEVERAL |
| Free pulls | "10 free pulls every 24 hours" (game.guide) vs "one free summon every 24 hours" (games.gg); a new account starts with 3,000 gems | Daily return | conflicting, ONE each |
| Duplicates | First 5 dupes give +1 to +5 grade, +8% HP and ATK each; later dupes turn into 20 to 40 gems | Every pull has some use | ONE (game.guide); +grade badge SEEN in art file |
| Mythic tokens | 10 Mythic Tokens craft any Mythic | Bad-luck protection | SEVERAL |
| Hero level and awakening | Level heroes (XP scrolls, Infinite Mode XP); Legendary+ awaken at level 60; awakened = bigger sprite, better skills | Big power step, visible | SEVERAL |
| Bond | Per hero, up to level 10; pays gems, crest tokens, pet eggs, titles, borders | Small rewards for using a hero | ONE (PocketGamer) |
| Team-ups | 24 named pairs and trios; e.g. "+70% ATK, +50% max HP, +15% lifesteal"; Mythic ones put a status on every enemy at wave start | Makes WHICH heroes you own matter, not only rarity | ONE (game.guide) + tier-list videos |
| Gear | 2 slots per hero; Common stats only, Epic/Legendary add a passive, Mythic+ add an ability "you fire by hand"; upgrade to +5 (+20% per level); stats roll a grade D to S, "X" perfect at about 0.001%; reforge with ore | Stats, plus a second lottery on every drop | SEVERAL (game.guide, PocketGamer) |
| Gear drops | Normal enemy: Common 30%, Epic 5%; story boss Mythic 0.1%; raid Mythic 0.1 to 0.3%, raid Secret 0.01 to 0.03%; 2x DROPS pass doubles | Reason to repeat content | ONE (game.guide); 2x DEV |
| Blacksmith | Craft a map's lower gear from fragments (15 / 50 / 150); ore for crafting and reforging | Ore sink | SEVERAL |
| Crests | 1 per hero; 1 token a roll; Common 88.9 / Epic 10 / Legendary 1 / Mythic 0.1 / Secret 0.001 %; Secret pity 10,000 rolls; "auto skip" Common and Epic keeps your crest; tokens drop at 20% per defeated enemy | A third lottery, fed by every kill | SEVERAL |
| Pets | One pet for the whole team (attack, shield or heal); eggs incubate 10 minutes in 5 slots; hatch odds Rare 66.49% to Divine 0.001%; each boost rolls 75-125% with a grade; 1% shiny (+10%); fuse for stars | A fourth lottery with a 10-minute timer | ONE (game.guide), shinies DEV |
| Kitchen | Food buffs (ATK to energy), ingredients from stages, stack up to x5 for 5 hours | A 5-hour return timer | ONE (PocketGamer) |
| Story | 13 maps, 65 stages, 3 waves each, x-5 is a boss; difficulties Normal, Hard, Nightmare, Abyss pay x1 to x4; 3-starring a map pays a Pet Egg; World 2 needs about 5x the power of the end of World 1 | First-clear gems; sets the offline payout | SEVERAL for structure, ONE for numbers |
| Infinite Mode | Endless waves; gems, ore, hero XP; 0.2% Pet Egg and 0.1% Elemental Key per wave; an hourly "idle" gem tile was added on 12 December | The default AFK place for most players | SEVERAL |
| Raids | Co-op up to 4 players, Normal / Nightmare / Abyss (boss level 60 / 93 / 107); 200 / 600 / 1,500 gems; Legendary gear 24.9 / 74.8 / 99.7%; three raid bosses each with a Secret weapon; raid medals buy specific Mythics | The endgame AFK place | SEVERAL |
| Tailed Beast Rush | Ten bosses back to back, once an hour; full clear pays gems, 10 crest tokens, 200 ore and a Beast Egg | An hourly appointment | ONE |
| Elemental Rush | Level 121, 3 wins a day; only heroes of the right element may enter; needs Elemental Keys | Daily appointment; reason to own every element | ONE |
| Secret boss | 0.5% chance at the start of any wave; 500 gems and its own gear set | A surprise inside the AFK loop | SEVERAL |
| World Boss | All servers at once, 00:00 / 06:00 / 12:00 / 18:00 UTC, up for 60 minutes; loot bags at 500K to 250M damage (Legendary gear, gems, 20 crest tokens) | The 6-hour appointment; "NEXT IN 1:38:17" on the first screen | SEVERAL |
| Guild | Guild boss (3 tries a day; a paid reset), weekly guild quests from a quest board that "keeps running offline" and pays 25,000 to 120,000 gems a quest, guild shop (keys, tokens), loot bag with 0.001% Secret | Daily and weekly return; a group to answer to | SEVERAL |
| Trading and Auction House | Trade heroes, pets, eggs, Legendary+ gear, vouchers with players in your server; auction from level 50, bids rise 10/20/30%, buy-now, items arrive by mail | Converts AFK gems into exactly the unit you want | SEVERAL |
| Duels | Live PvP duels | Show-off; I found no rewards described | DEV mentions; no detail found |
| Daily and achievements | Login streak (500 gems day 1, 2,000 day 3, a missed day resets); daily quests (bags of 50 to 1,000 gems, 800 bonus after five); achievements; index | Small daily return | SEVERAL (Beebom, Aprasi, PocketGamer) |
| Friends boost | +5% gems per friend in the server, up to +20% | Bring people, keep them in the server | SEVERAL (first screen "FRIENDS +0%" SEEN) |
| Codes | Level-gated, named after player-count milestones (50KCCU Lv30, 100KCCU Lv40, 150KCCU and 200KCCU Lv50, 310KCCU Lv55): about 1.4M gems, 300k ore, 3,500 crest tokens in total; apology codes after bugs and a reset | The hour-scale ladder; a reason to come back after milestones | SEVERAL |
| Offline rewards | DEV: "Earn rewards even while you're offline". Payout scales with your highest Story stage and stops at a storage cap | The close-the-game hook | DEV; scaling SEVERAL (weak sites); cap size unknown |
| Account level | Gates codes (30 to 55), auction (50), direct hero swaps (25 per one guide) | The early-hours ladder | SEVERAL for codes/auction, ONE for 25 |

## 5. The loop by time scale

Built from the systems table. Where a cadence comes from one source it says so.

**Every second (watching).** Auto fight runs. Damage numbers, energy bars filling, an ultimate name flashing. Each enemy killed is a
20% roll for a crest token and a roll for a gear drop (Common 30% on normal enemies). Gems tick in per wave. The screen never stops
moving even when the player does nothing. SEVERAL (mechanics), GUESS (the feel).

**Every 20 to 60 seconds (one unit of play).** A wave clears with a full-width "WAVE CLEARED! +gems" band; a stage of 3 waves clears
and Auto Next starts the next one; in the endgame one raid clears every 20 to 30 seconds for 1,500 to 2,000 gems. Each wave start is
a 0.5% chance of the secret boss. SEVERAL.

**Every few minutes (spend).** 1,000 gems is one x10 pull, so a farming player can pull every few minutes (GUESS from the rates above).
Crest rolls (auto-skipping Commons and Epics). Auto Sell clears the bag into gems and ore. Level-ups of heroes. SEVERAL.

**Every 10 to 20 minutes.** An egg finishes incubating (10 minutes, 5 slots, paid skip 28 Robux). The standard banner's featured
Mythic rotates (every 20 minutes). ONE (game.guide) + DEV (Skip Incubation product).

**Every hour.** Tailed Beast Rush opens (ten bosses, Beast Egg, crest tokens). The Infinite "idle" tile pays its hourly gems (added
12 December, one weak source). Auction listings need relisting every 15 to 30 minutes or they disappear (one weak guide). In the first
hours: account levels arrive and unlock codes worth 200,000 to 450,000 gems each. ONE each, codes SEVERAL.

**Every 5 to 6 hours.** The World Boss, on every server at once, for 60 minutes, with loot bags by damage. Food buffs last 5 hours.
SEVERAL (world boss), ONE (food).

**Every day.** Login streak (missing a day resets it), daily quests, free pull(s), 3 guild boss tries, 3 Elemental Rush wins, the VIP
daily gift (DEV says 500 gems; PocketGamer says 1,000), one Secret-weapon boss limited to three tries a day (one weak source). SEVERAL.

**Every week.** Guild quests (weekly), guild shop. SEVERAL.

**Every 3 to 15 days.** A limited banner ends ("left November 27", "until December 12"); a new skin bundle; a new update or patch with
codes. Update 3 arrived within five weeks of launch, patches 3.1 and 3.2 followed within days; codes appeared on 2, 3 and 8 December.
SEVERAL.

**Never ends.** Pulling for Secret and Divine heroes; +5 grades on every hero; crest Secret rolls; X-grade gear; shiny and S-grade pets;
Infinite wave number; World Boss damage; auction prices. See section 7.

## 6. The first 60 seconds, first 10 minutes, first hour

Weakest part of this file: nobody describes the first minute in detail and I have no video. Marked accordingly.

**First 60 seconds.** The first screen is a fight already running at level 1, with the server count, the friends boost, the World Boss
countdown and a gold SUMMON button visible (SEEN, owner's screenshot, earlier file). A free pull at the start (ONE, PocketGamer). A new
account holds 3,000 gems, enough for 30 normal pulls (ONE, game.guide). A short tutorial on deploying, targeting, finishing a stage and
claiming rewards (ONE, weak site). My guess at the order: fight running -> tutorial points at SUMMON -> first pulls with a rarity reveal
-> team of four on screen -> Auto on. GUESS.

**First 10 minutes.** Story map 1 (Wisteria Shrine), stages 1-1 to 1-5, 3 waves each, Auto Next on; first clears pay 200 gems at 1-1
and about 1,250 gems for the map; 1-5 is the first boss. Crest tokens drop and the first crest is equipped. Guides say: redeem every
code your level allows, then summon, then push story (SEVERAL). By then a player has had roughly 40 pulls (3,000 start + ~1,250 map
gems), so several Epics and probably a Legendary (5% each pull) (GUESS from the odds).

**First hour.** Story maps 2 onward (enemy level +10 a map), more pulls, hero levels, first gear sets. When the story stalls
(recommended power rises from 3,800 at map 1 to 59,000 at map 9), the guides say switch to Infinite Mode on 2x speed and let it farm
(SEVERAL). Account level 30 unlocks the first big code (200,000 gems = 200 pulls) (SEVERAL). Daily quests and login streak pay out.
The player joins or is shown a guild (GUESS on timing). The pattern: the first hour is a staircase of locks that open on their own if
you keep the game running: stage, level, code, pull. GUESS (structure), SEVERAL (each step).

**After the first hour (for scale).** Level 50 opens the auction and two more codes; raids replace Infinite as the AFK place; World 2
is a wall at about 5x power. Videos titled "I Spent 100 Hours from NOOB to PRO" (248k views, 26 minutes) and "NOOB to PRO in Under 24
Hours" show the expected arc is days, not hours. SEVERAL.

## 7. While waiting: why they stay in the server

1. **The farm only runs while the game runs.** Raids and Infinite pay per clear; offline rewards exist but pay less and stop at a
   cap (the fan sites agree on the cap, none give its size). So the best rate is "leave it on". This is what the "8 hours AFK" videos
   sell. SEVERAL (videos, guides), GUESS (that offline pays clearly less; no number found).
2. **A surprise can happen while you are away.** 0.5% secret boss per wave, 0.2% egg per Infinite wave, 0.03% Secret weapon per Abyss
   raid, 1% shiny per hatch. Long sessions are many rolls; the video titles promise the jackpot ("Made Me a Millionaire"). SEVERAL.
3. **Appointments in the near future.** The World Boss countdown is on the first screen; the beast rush is hourly; eggs are 10 minutes;
   the featured Mythic rotates in 20. There is almost always something less than an hour away. SEVERAL.
4. **Other people pay you to stay.** +5% gems per friend in the server (up to +20%); co-op raids of up to four ("one revive brings
   everyone back", DEV); trading is "with players on your server". Leaving the server breaks the boost and the party. SEVERAL.
5. **The auction is a waiting game.** You list, relist every 15 to 30 minutes, wait for bids, bid back (10/20/30% steps); items arrive by
   mail. ONE for the relist rule, SEVERAL for the auction.
6. **Alt accounts.** A video comment claims the game "legit encourages using alts, its THE progression meta" and AxeeTech says many
   guides push second accounts to move items. My guess at why: alts fill your own server's friend slots, co-op raid seats and trade
   partners. ONE + GUESS. (This also inflates player counts, which matters for the bot question.)
7. **No dedicated AFK area was found in APL.** Sibling games solve the same problem with a separate AFK world: Anime Defenders' AFK Zone
   pays gems every 90 seconds (passes double it), Anime Expeditions has an AFK World behind a portal (VIP pays 25% faster), Anime
   Rangers X's AFK world pays crystals with a 0.5% Secret chance, Jujutsu Zero gives an AFK roll about every 100 seconds. APL instead
   makes its normal fight the AFK activity. SEVERAL (sibling guides), GUESS (that APL has none).
8. **Roblox's own idle kick (UNTESTED).** One sibling guide says Roblox disconnects after 20 minutes without input, another says 5
   minutes in that game; script sites sell "anti-AFK" scripts for APL. Whether auto-battle counts as input I could not test.

## 8. The sinks: what they spend on and what never ends

- **Gems** -> summons (100 to 7,500 a pull), awakening (one guide: 10,000 gems), auction bids (millions). SEVERAL.
- **Ore** -> blacksmith crafts, reforges, upgrades to +5. SEVERAL.
- **Crest tokens** -> crest rolls; 10,000-roll Secret pity. SEVERAL.
- **Paid gems** -> PAID x10 only (DEV).
- **Never ends (the deep sinks):** Divine at 0.0001% (any pull) with no pity; Secret heroes at 0.002%; +5 grade needs five duplicates of
  a hero you already struggled to get once; gear grade X at 0.001%; crest Secret at 0.001%; pets rolling 75-125% per stat with S grade,
  shiny and 5 stars; Infinite's wave number; World Boss damage tiers. SEVERAL.
- **My arithmetic (GUESS, depends on game.guide's numbers being right):** per gem, Normal pulls give about 3x the Mythic and Secret chance
  of Diamond pulls (0.02% per 100 gems vs 0.5% per 7,500), while pity per gem is the same. So Diamond buys fewer taps and fewer
  animations, not better odds. Time is the thing being sold even inside the free currency.
- **Inflation:** codes alone hand out about 1.4 to 1.6 million gems, and AFK raids about 280,000 an hour; a Secret costs 3 to 5 million
  on the auction. I found no complaint about inflation, but nothing found holds prices up except the low odds. GUESS.

## 9. What players complain about and praise

Complaints (from search summaries of reviews, video titles and comments; no forum threads were reachable):
- **Luck.** Spending 10 million gems without a Secret; "wished they had bought a Secret hero directly". SEVERAL.
- **The paid skip.** "Skip Summon Animation is a 99 Robux pass, and several players named it as their main complaint." ONE (AxeeTech).
  DEV text: "A Mythic still plays its cutscene" even with the pass.
- **Alts.** Guides push second accounts; "THE progression meta". ONE + ONE.
- **Botted and "AI slop".** Video "Anime Pixel Legends is ALT/BOTTED AI SLOP" (36,947 views); "Slop but it's my Slop" ("yes it's
  repetitive and botted"); X posts on botting. SEVERAL. Not proven either way (earlier file).
- **Missing information.** "Drop rates, crest effects and mode unlock levels are not published anywhere we could find." ONE (AxeeTech),
  contradicted by game.guide's published tables (probably extracted, not official).
- **Instability.** Codes named "MAINT", "Sorryreset!", "SORRY4BUGS" show at least one maintenance and one reset incident in early
  December. ONE per code site; what was reset is unknown.
- **Scams.** Free-Secret offers by DM or outside links. ONE (games.gg).

Praise:
- **Huge codes** ("pulled two Secret heroes from code Gems alone"). SEVERAL.
- **Runs well in the background; offline rewards.** ONE (AxeeTech) + DEV.
- **Auction House** (buy the hero you want). SEVERAL.
- **Fast updates** (Update 3 in five weeks). SEVERAL.
- **Rating** 93.4% likes on 141,703 votes (DEV API). One defender: "I dont mind the use of AI as long as it different and enjoyable."

## 10. How the money hooks into the loop

All prices and texts are DEV (Roblox API, 2026-12-14).

Passes (8):
| Pass | Robux | What it speeds up |
|---|---|---|
| 2x DROPS | 399 | "Double the chance of every equipment drop: story, raids and the secret boss" -> doubles the AFK jackpot rate |
| VIP | 199 | "+25% gems from playing, a daily gift of 500 gems", gold tag in chat and raids -> faster AFK gems, daily return, status |
| 2x SPEED | 149 | "Unlocks 2x and 3x battle speed ... except raids" -> more clears per AFK hour outside raids (guides disagree whether 2x is free) |
| SKIP SUMMON ANIMATION | 99 | Skip pulls; "A Mythic still plays its cutscene" -> sells time back from the lottery, keeps the jackpot moment |
| INSTANT CREST ROLL | 99 | "ROLL CRESTS HUNDREDS AT A TIME, INSTANTLY: THE BEST ONE IS KEPT" -> sells taps back from the crest lottery |
| BIGGER BAG | 149 | "+250 gear bag slots (500 in all)" -> longer AFK before the bag fills |
| MORE PET STORAGE | 149 | 200 pets instead of 100 |
| HATCH ALL | off sale | One tap for every ready egg |

Developer products (40, all for sale): paid gems 300 / 900 / 2,000 / 5,500 for 79 / 199 / 399 / 999 Robux ("PAID x10 summons (100x
luck)"; 800 paid gems per x10); Starter Bundle 99 (one per account), Hero 499, Legend 1,499, Tempest 1,599, Abyssal Frost 1,999 (paid
gems + gems + ore + crest tokens + skins + pet capsule tokens); Revive 49 (Boss Rush or raid, up to 3 a run; in co-op one revive brings
everyone back); Guild Boss Reset 100 (3 more daily tries); Skip Incubation 28; Pet Capsule Tokens 49 / 399 for 10; hero skins 399 to
599; and a GIFT version of every pass and bundle.

How it fits the loop (GUESS unless marked):
- Almost every pass multiplies the AFK farm (gems, drops, speed, bag) or removes a wait inside a lottery (summon animation, crest
  rolls, egg incubation). None adds a new place to go. The money buys rate and time, which only matters because the loop is AFK.
- The paid lottery has its own currency with 50x better Mythic odds (1% vs 0.02%). My arithmetic: about 177 Robux per PAID x10, so
  about 1,770 Robux per expected Mythic and about 17,700 per expected Secret. The auction prices a Secret at 3 to 5 million free gems,
  about 10 to 20 AFK hours. The two prices sit side by side: pay, or wait, or both.
- Gifts become vouchers that sell for millions of gems on the auction (SEVERAL). Robux spent by one player turn into a free player's
  gems and back into a Secret for the spender: a market maker, not a paywall.
- Revive in co-op is a social spend: one player pays, four players continue (DEV).
- Odds are printed on the summon page and the crest page (SEEN, art file); limited banners and skins add a calendar to spending.

## 11. What this means for a pirate UI-only idle game (MY VIEW, labelled)

This section is my own opinion, built on the findings above. Our fight as it stands is in `2026-12-14-how-the-real-game-fights.md`.

1. **The fight must be able to run itself, everywhere.** APL's whole loop rests on Auto battle + Auto Next + Auto Sell + speed. Ours has
   no AUTO in story fights and a click every round. That is the single biggest gap between our game and the reference. Keep manual play
   as the better option for hard content (APL: fire your ultimates yourself), but the default must be "it plays while I watch".
2. **Give the long session its own heartbeat of 20 to 60 seconds.** APL's endgame is a 20 to 30 second raid clear that pays a fixed sum
   plus a tiny jackpot roll. We need one farm activity with a fixed short cycle, a visible payout every cycle, and a rare drop inside it.
3. **Put a surprise inside the AFK.** A 0.5% "secret boss" per wave is cheap and makes eight-hour sessions feel like they could pay off
   at any moment. A pirate version: a rare ship on the horizon during an auto voyage.
4. **Stack clocks at every scale, and show the next one on the main screen.** 10 minutes (eggs), 20 minutes (featured rotation), 1 hour
   (rush), 6 hours (world boss), daily, weekly, banner days. We already have crew missions of 1, 3 and 8 hours; a server-wide event on a
   fixed clock is what is missing.
5. **Make the server matter: friends boost, co-op, trading in the server.** These are what keep a player in THIS server rather than
   merely in the game. +5% per friend is crude but it is on the first screen.
6. **A player market is the strongest endgame sink they have.** It turns hours into the exact item wanted and lets spenders and AFK
   players feed each other. It also brings alts, scams and inflation. If we build trading, decide the anti-alt and anti-scam rules first.
7. **Level-gated codes are a cheap first-hours ladder.** Rewards you can see but not take yet, opened by playing. We can do the same with
   anything (unlocks, free rerolls) without copying their milestone-code style.
8. **Sell time and rate, protect the jackpot.** Their skip pass still shows the Mythic cutscene. Their most-hated item is selling the
   skip of a wait they made. Better: make our roll ceremony short and pleasant for commons and long only for the rare ones, and do not
   sell the skip.
9. **Do not copy the odds.** 0.0001% Divines and "10 million gems with no Secret" are the main complaint. Our pity (50/200/500) and luck
   meter are kinder; keep a guaranteed path to the top, so the long tail is grades and polish, not a coin toss for the core unit.
10. **Offline pay should be clearly worse than online AFK, and the cap should be visible.** APL's numbers here were not findable; ours
    (25% for up to 4 hours, 8-12 with VIP) already follow the same shape. The reference says: online AFK must be the best rate.

## 12. What I could not see or verify

- No video watched; no transcripts; no comments; no reddit threads; no Discord or Trello. All community quotes came through search
  summaries.
- The first minute and the tutorial: one weak source plus the owner's screenshot.
- Offline reward rate and cap: not found anywhere.
- Free daily pulls: 10 (game.guide) vs 1 (games.gg).
- VIP daily gems: 500 (DEV) vs 1,000 (PocketGamer). DEV wins.
- Gear bag: 100/350 (game.guide) vs 250/500 (DEV pass text). DEV wins.
- 2x speed: DEV pass says it unlocks 2x and 3x; PocketGamer says 2x is free and the pass gives 3x.
- Gems per hour figures are one guide's measurement and my arithmetic.
- Whether alts are really "the meta", and what the early-December reset was.
- Duels: no rewards or rules found.
- The player count stays disputed (earlier file).
