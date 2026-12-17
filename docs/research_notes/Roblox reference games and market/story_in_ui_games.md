> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Story in UI-only / auto-battle / idle / Roblox games: structure, presentation, introductions, visual storytelling

Scope: how games where the player mostly watches fights and taps menus tell a story, aimed at a 2D pixel pirate auto-battler (captain + crew on a deck, waves and bosses, sea after sea), audience about 9-17, no sound. Research done Dec 2026 with about 20 search/fetch calls. Several named games (Idle Heroes, Arknights, Anime Defenders) produced no usable primary source on story presentation. Those are listed as gaps and not filled from memory.

Format per finding: **Claim**, then Source (link, date), Kind, Establishes / Does not establish, Confidence, and Implication for our game.

---

## 1. Structure: chapters, arcs, stages, gating, beat frequency

### Takeaway
Every reference game uses the same skeleton: a numbered chain of places (episode, chapter, sea, world, arena), each with many short stages. You must clear them in order, and reaching a new place is itself the reward. The story in these games hangs on that place-chain, and the text added to each step is thin (AFK Arena keeps it on a separate World Map, and its players describe "many stages, little narrative"). A "sea after sea" ship structure already is this skeleton. The design work is deciding what small beat goes at each sea boundary, at each boss, and when a crew member joins.

### Cited Findings
- **Cookie Run: Kingdom splits its story mode ("World Exploration") into arcs (Crispia, Beast-Yeast, Timeline of Fate). In Beast-Yeast each Episode has 30 stages cleared strictly in order. A harder "Master Mode" opens after Stage 4-12.**
  - Source: [Cookie Run: Kingdom Wiki, World Exploration/Beast-Yeast](https://cookierunkingdom.fandom.com/wiki/World_Exploration/Beast-Yeast), seen via search summary Dec 2026. The page itself returned HTTP 402 and could not be fetched.
  - Kind: observed in a shipped game, community wiki.
  - Establishes: the shape is arc → episode → about 30 linear stages, plus a replay-harder mode.
  - Does not establish: how many of those stages carry dialogue, or how long it is.
  - Confidence: medium (fan wiki, read through a search summary only).
  - Implication: a "Sea" works as our episode, with roughly 10-30 short wave stages and a boss at the end. A "Hard seas" replay can be added later without writing any new story.
- **In Beast-Yeast, after an even-numbered Episode the player may choose which odd-numbered Episode to unlock next.**
  - Source: [same wiki page](https://cookierunkingdom.fandom.com/wiki/World_Exploration/Beast-Yeast).
  - Kind: observed in a shipped game.
  - Establishes: a linear story can still offer small choices of route.
  - Does not establish: whether players value the choice.
  - Confidence: medium-low.
  - Implication: an optional later feature is "choose which island to sail to next" on a sea chart. It is cheap branching with no branching script.
- **AFK Arena's campaign is numbered chapters of many stages (for example "The Ancient Ruins" is chapter 12 with 40 stages). The World Map "is currently the only option which allows the player to view the history of the areas".**
  - Source: [AFK Arena Wiki, The Ancient Ruins](https://afk-arena.fandom.com/wiki/The_Ancient_Ruins_(Campaign)); [AFK Arena Wiki, The World Map](https://afk-arena.fandom.com/wiki/The_World_Map?oldid=8588), via search summary.
  - Kind: observed in a shipped game.
  - Establishes: story and lore sit outside the fight loop, on a map screen the player can open if they want. The campaign is a long chain of stages.
  - Does not establish: exact beat frequency.
  - Confidence: medium.
  - Implication: we can keep the fight screen free of text and put lore in an optional place, a sea chart or captain's log.
- **Player reviews of AFK Arena are mixed on story. Some like the hero backstories; others say the campaign has "many stages but little narrative attached".**
  - Source: [Gamebrain AFK Arena review aggregate](https://gamebrain.co/game/afk-arena-1), via search summary, undated.
  - Kind: opinion (aggregated user reviews).
  - Establishes: in idle games, story tends to attach to characters more than to the plot.
  - Does not establish: any proportion of players.
  - Confidence: low-medium.
  - Implication: spend story budget on the crew members' identities (who they are, why they joined), not on a long plot.
- **AFK Arena's more story-driven content is a separate mode, Peaks of Time, which unlocks after Campaign stage 6-4.**
  - Source: [Theria Games, AFK Arena Peaks of Time guide](https://theriagames.com/afk-arena/guides/peaks-of-time), via search summary.
  - Kind: observed in a shipped game.
  - Establishes: story-heavy content can be a side mode that main progress unlocks, so the main loop stays fast.
  - Does not establish: how many players use it.
  - Confidence: medium.
  - Implication: "STORY mode" could be a separate mode that main sea progress unlocks, instead of text in every wave.
- **Epic Seven's Episode 1.5 ("Unrecorded History") is a side story players can skip without affecting progress. Adventure maps hold optional hidden subplots about side characters. Special Side Stories can be replayed via "Story Replay" after clearing. Early on the game could not rewatch dialogue, which players criticised. A 2023 roadmap tied side-story unlocks to main-story progress.**
  - Sources: [TV Tropes, Epic Seven](https://www.tvtropes.org/pmwiki/pmwiki.php/VideoGame/EpicSeven); [TV Tropes YMMV, Epic Seven](https://www.tvtropes.org/pmwiki/pmwiki.php/YMMV/EpicSeven); [Game8, Epic Seven](https://game8.co/games/Epic-Seven/archives/329250); [BlueStacks, E7 2023 roadmap](https://www.bluestacks.com/blog/updates/epic-seven/es-2023-roadmap-en.html). All via search summaries; dates vary (2023 roadmap).
  - Kind: observed in a shipped game, fan sources.
  - Establishes: the gacha pattern is a mandatory main line, optional side stories, and a replay/archive.
  - Does not establish: usage numbers.
  - Confidence: medium.
  - Implication: build a "Story log / Captain's log" replay screen from day one. Skippers can catch up later, and it costs little.
- **In Blox Fruits the world is three Seas. The Second Sea opens at level 700 after a quest (Military Detective), with an NPC (Experienced Captain) who sails you there. The Third Sea opens at level 1,500 after defeating named bosses (Don Swan, rip_indra), then talking to "Mr. Captain". Each sea is a chain of islands with level bands (for example Kingdom of Rose 700-875, Port Town 1,500-1,575).**
  - Sources: [Dot Esports Blox Fruits map](https://dotesports.com/roblox/news/blox-fruits-map-all-locations-and-npcs-for-the-first-second-third-seas); [Sportskeeda Third Sea map](https://www.sportskeeda.com/roblox-news/third-sea-map-blox-fruits-islands-order-bosses); [GameSkinny island levels](https://www.gameskinny.com/tips/blox-fruits-how-to-find-all-islands-and-level-requirements/); [Pocket Tactics maps](https://www.pockettactics.com/blox-fruits/maps). All 2024-2026 guides; the sources disagree slightly on caps.
  - Kind: observed in a shipped game.
  - Establishes: on Roblox's biggest pirate game, the "story" is mostly a gate. A level threshold plus a named boss plus an NPC captain carries you to the next sea, and the new sea is the payoff.
  - Does not establish: whether players read the NPC lines.
  - Confidence: high on structure, medium on exact numbers.
  - Implication: this is the closest template for us. A sea boundary needs three things: a named boss, a one-line NPC or crew moment ("We've got a map to the next sea!"), and a visible sail-away transition.
- **Pet Simulator 99 is a chain of worlds (Spawn World with 99 areas, then Tech World via a rocket at Area 99, then a Void hub leading to themed worlds). Each new world has about 5 zones and new eggs and is gated by rebirth level, quests or currency.**
  - Sources: [Pro Game Guides, all areas in PS99](https://progameguides.com/roblox/all-areas-in-pet-simulator-99-roblox/); [Ginx, Elemental World](https://www.ginx.tv/en/pet-sim-99-elemental-world), 2024-2025.
  - Kind: observed in a shipped game.
  - Establishes: a very successful kids' Roblox game uses almost no story text. Progression is told entirely through new themed places plus a vehicle moment (a rocket, a cannon).
  - Does not establish: that story would not have added value.
  - Confidence: medium-high.
  - Implication: even with zero dialogue, a new themed sea and a ship-sailing transition are the minimum story every player experiences.
- **Anime Vanguards (Roblox) story mode is a list of maps, each with six "acts" and Normal/Nightmare difficulty. Clearing everything on Nightmare unlocks harder "Paragon" or "Legend" stages. A later update reportedly condenses story to one act per stage.**
  - Sources: [Bloxodes, Anime Vanguards maps](https://bloxodes.com/wiki/anime-vanguards/maps-stages); [Twinfinite, Paragon stages](https://twinfinite.net/guides/how-to-unlock-paragon-stages-in-anime-vanguards/); [AllThings.how, anniversary update](https://allthings.how/?p=202215), 2025-2026.
  - Kind: observed in a shipped game (third-party guides).
  - Establishes: in Roblox tower-defence and auto-battlers, "Story mode" usually means a set of themed maps × acts × difficulty, not a written narrative. The trend is toward fewer acts per map.
  - Does not establish: whether there is dialogue between acts.
  - Confidence: medium (the condensing change is unverified).
  - Implication: "Story mode" on Roblox sets player expectations of "themed levels in order". Kids may not expect much reading. Keep acts few per sea.
- **Clash Royale's "Trophy Road" is a numbered chain of themed arenas (about 32 on the current road). Each arena brings new cards and chests, and from Arena 19 no new cards are added. Supercell reworked the road in June 2025 and simplified progression in a December 2025 update.**
  - Sources: [Supercell, Enter the Trophy Road](https://supercell.com/en/games/clashroyale/blog/release-notes/new-update-feature-enter-the-trophy-road); [Supercell, June update 2025](https://supercell.com/en/games/clashroyale/blog/release-notes/june-update-2025/); [Supercell, December update 2025](https://supercell.com/en/games/clashroyale/blog/release-notes/december-update-2025); [Pocket Tactics arenas](https://www.pockettactics.com/clash-royale/arenas).
  - Kind: developer statement (patch notes) plus observed in a shipped game.
  - Establishes: a road of themed places is a working "journey" with no narrative text at all. New content (cards) unlocks per place.
  - Does not establish: that the road makes players feel they are on a story.
  - Confidence: high on structure.
  - Implication: a visible sea chart or "voyage road" with our current position, the next sea's silhouette, and the crew member waiting there gives a sense of journey before any dialogue is written.

### Inferences
- Across all references, story is attached to (a) entering a new place, (b) a named boss, and (c) a new character. Short scripted beats at those three moments are standard. Text between ordinary waves is not.
- Gating: in the main loop, the story is effectively "mandatory but skippable". You cannot skip the progression, but you can skip the words. The optional, deeper story goes in side modes or a log.
- A reasonable beat cadence for us (an inference, not sourced): a 2-4 line beat when entering a sea, a 1-2 line boss intro, a short recruit scene when a crew member joins, and 1-2 lines after the sea boss. Nothing on regular waves.

### Gaps
- No primary source on Idle Heroes' or Arknights' story structure or dialogue frequency was retrieved. Anime Defenders' story mode was not covered.
- No source gave beat frequency (lines of dialogue per stage) for any game. Fetching CRK wiki pages failed (HTTP 402).
- AFK Arena dialogue-skip behaviour was not confirmed. The only skip complaint found was for AFK Journey (dialogue advancing too fast), via an [App Store listing](https://apps.apple.com/gb/app/afk-journey/id1628970855?uo=2) summarised by search, which is weak evidence.

---

## 2. Presentation without voice: portraits, bubbles, text speed, skip, how much young players read

### Takeaway
Plan for most players skipping most text. Roblox's own design docs say younger users are reading-averse, and developers report that people skip text and are then confused. What works: very short lines (about 8-10 words, at most 2 lines), the game paused while text shows, tap-to-advance with tap-to-complete, key words in colour, and a visual carrying the meaning. Reading-norm data says a weaker 9-year-old reads about 1.5 words per second aloud. Any auto-advancing text must be slow or player-paced.

### Cited Findings
- **Roblox: "Many younger users struggle to read text-heavy interfaces" and "regardless of ability many younger users are more reading-averse". Advice: "keep everything as visual as you can". "The majority of Roblox users play on a mobile device."**
  - Source: [Roblox Creator Docs, Design for Roblox](https://create.roblox.com/docs/production/game-design/design-for-roblox), fetched Dec 2026 (living doc, no date shown).
  - Kind: developer statement (platform owner guidance).
  - Establishes: the platform holder's position that our audience avoids reading, and that UI is seen on small mobile screens.
  - Does not establish: numbers on how many skip.
  - Confidence: high that this is Roblox's guidance; medium as a measured fact.
  - Implication: every story beat must make sense with the text skipped. A portrait plus an emotion plus an action (the crew member jumps on deck) carries the meaning, and the text adds flavour.
- **Roblox onboarding docs: players "generally don't like to read instructions and skip through text prompts". "Highlighting something that players should look at is more effective than describing it in text". Teaching without words helps "those that are still learning to read".**
  - Source: [Roblox Creator Docs, Onboarding techniques](https://create.roblox.com/docs/production/game-design/onboarding-techniques).
  - Kind: developer statement.
  - Establishes: the same as above, for instructions.
  - Does not establish: anything about narrative text specifically.
  - Confidence: medium-high.
  - Implication: same as above. Use arrows, highlights and pictures for anything the player must know.
- **Roblox DevForum developers: "players don't want to read. They usually skim the important parts". For a young audience, make the language "as basic as possible". With lots of text, most players "get bored and leave or just not pay attention".**
  - Source: [DevForum, A growing problem with tutorials](https://devforum.roblox.com/t/a-growing-problem-with-tutorials/2582978) (2023); [DevForum, how do I make it so kids can understand my tutorial](https://devforum.roblox.com/t/how-do-i-make-it-so-kids-can-understand-my-tutorial/2497479) (2023).
  - Kind: opinion / practitioner anecdote.
  - Establishes: Roblox developers widely share this experience.
  - Does not establish: any measurement.
  - Confidence: medium.
  - Implication: simple words, short sentences, no lore jargon in required lines.
- **Cannon Brawl developers' rules: show visuals before text; pause the game while text is up ("People can only focus on one thing at a time"); keep lines to about 8-10 words and at most two lines on screen ("Players quickly ignore walls of text"); reveal text word by word over about 1 second, with a button to show it all at once; colour important words inline. Before these rules no playtesters used a taught mechanic; afterwards "the majority did". Also: "People would often get confused by something that was explained in text they had skipped".**
  - Source: [Peter Angstadt, "How to Get People to Read Text in Your Game", Game Developer, 1 May 2014](https://www.gamedeveloper.com/design/how-to-get-people-to-read-text-in-your-game).
  - Kind: developer statement backed by informal playtests. No counts are given.
  - Establishes: concrete, tested-in-practice presentation rules.
  - Does not establish: effect sizes, or results for children.
  - Confidence: medium.
  - Implication: this is a ready-made rule set for our dialogue box. Use at most 2 lines of 8-10 words, pause the auto-battle (or only show beats between waves), a fast typewriter reveal where a tap completes and a second tap advances, and highlight names and keywords in colour.
- **Inkle and Failbetter: "if you give people at least half an excuse not to read something then they won't". Inkle keeps 80 Days snippets to 100 words or fewer. Failbetter "meters out" text "in very small portions, which means players focus on it intently and savor it". Players skip lore they do not already care about.**
  - Source: [Jack Yarwood, "How to remove the frustration of reading in games", Game Developer, 7 Jan 2022](https://www.gamedeveloper.com/design/how-to-remove-the-frustration-of-reading-in-games).
  - Kind: developer statement (interviews).
  - Establishes: even text-first studios ration text and expect lore to be skipped until the player cares.
  - Does not establish: anything specific to kids or mobile.
  - Confidence: medium.
  - Implication: earn care first (a character the player likes from battles), then offer more text in the optional log.
- **Accessibility guidance: reading speeds vary so much that no single auto speed suits everyone. Let players advance text at their own pace.**
  - Source: [Game Accessibility Guidelines, allow players to progress through text prompts at their own pace](https://gameaccessibilityguidelines.com/allow-players-to-progress-through-text-prompts-at-their-own-pace).
  - Kind: expert guideline.
  - Establishes: tap-to-advance should be the default, with no timed auto-advance.
  - Does not establish: a specific speed.
  - Confidence: high as a guideline.
  - Implication: tap-to-advance by default. An "auto" toggle is optional and should be slow.
- **Oral reading fluency norms (Hasbrouck & Tindal 2017), median words correct per minute in spring: grade 3 = 112, grade 4 = 133, grade 5 = 146, grade 6 = 146. At the 25th percentile in spring: grade 3 = 91, grade 4 = 105, grade 5 = 119, grade 6 = 122. In fall of grade 3 the 25th percentile is 59.**
  - Source: [Reading Rockets, Fluency norms chart (2017 update)](https://www.readingrockets.org/topics/fluency/articles/fluency-norms-chart-2017-update), Hasbrouck & Tindal Technical Report 1702, 2017.
  - Kind: measured study (large normative sample, US).
  - Establishes: real reading rates for about 8-12-year-olds on grade-level text, read aloud.
  - Does not establish: silent reading of game text, non-English readers, readers above grade 6, or reading while a game animates.
  - Confidence: high for what it measures.
  - Implication: a 9-year-old (about grade 3-4) at the 25th percentile reads roughly 1.0-1.75 words/second, so a 10-word line takes about 6-10 s. Never auto-advance a line in under about 6 s. Tap-to-advance avoids the problem entirely. Our audience is partly non-native English readers (Roblox is global), which pushes speeds lower still. Use short, common words.
- **Gacha communities split into "skip" and "read" camps whenever a skip button is added or demanded. Wuthering Waves added limited skipping, then its developers committed to making every type of story content skippable after complaints of "not enough skippable scenes". The compromise often suggested is a skip button plus an always-available story archive or recap.**
  - Source: [HostedGG, gacha story skip debate](https://hostedgg.com/blog/gacha-story-skip-debate) (2026; on fetching, the URL showed a category landing page, so this is seen only via search summary).
  - Kind: opinion / journalism.
  - Establishes: skip demand is strong and loud in modern gacha games.
  - Does not establish: what share of players skip.
  - Confidence: low-medium (source not fully verified).
  - Implication: always have a Skip button on every story beat, plus a "Story log" to replay. A skip should not lose rewards.
- **Epic Seven puts pause, Autobattle and a story log in one menu during play.**
  - Source: [GamePress, Epic Seven](https://gamepress.gg/epicseven/node/6651), via search summary.
  - Kind: observed in a shipped game.
  - Establishes: a "log" button for re-reading missed lines is a known pattern.
  - Does not establish: usage.
  - Confidence: low-medium.
  - Implication: a small "log" icon next to Skip.

### Inferences
- Without sound, the visual cut-in carries all the emotion. Typical tools: portrait with an expression, screen shake, colour flash, a big word ("BOOM!"), and the speaker's sprite reacting on deck. This is not drawn from a specific source here.
- Two presentation layers fit our case. (1) In-battle speech bubbles over sprites: 2-5 words, never blocking, and safe to ignore (for example "Fire!", "Arr, a kraken!"). (2) Between-wave dialogue: bottom box with a portrait, at most 2 lines, tap to advance, Skip in the corner.
- Expect ages 9-12 to skim and ages 13-17 to read more but still skip repeats. Content should survive both.

### Gaps
- No measured study was found on how many children skip game dialogue, or on silent reading speed of game text in ages 9-17.
- No source covered manga-style cut-in conventions in mobile gacha specifically (Arknights and Idle Heroes presentation were not retrieved).
- No primary data on "typewriter" text speed preferences. The roughly 1-second reveal is a single developer's rule.

---

## 3. Introducing a new crew member or boss in a few seconds

### Takeaway
The established shorthand is a name card: big name, a short title or epithet, and a distinctive entrance pose or animation. Examples are Cuphead's title cards, Hollow Knight's name-in-corner and Enter the Gungeon's splash card. It is short, and players want it skippable on repeats. In the Roblox pirate reference (Blox Fruits), named bosses also act as gates to the next sea, which makes them memorable as milestones.

### Cited Findings
- **The "boss subtitle" convention: the boss is introduced with a big on-screen name and a title or descriptive line. Examples: Cuphead (title card naming the boss and the level, e.g. "Beppi the Clown" in "Carnival Kerfuffle"); Enter the Gungeon (an intro splash card with name and title); Hollow Knight (name shown bottom-right during the intro animation, with the final boss centred top as an exception); Zelda Phantom Hourglass ("Blaaz, Master of Fire").**
  - Source: [TV Tropes, Boss Banner](https://tvtropes.org/pmwiki/pmwiki.php/Main/BossBanner); [TV Tropes, Boss Subtitles (Playing With)](https://tvtropes.org/pmwiki/pmwiki.php/PlayingWith/BossSubtitles).
  - Kind: observed in shipped games (crowd-sourced catalogue).
  - Establishes: a widely shipped, readable-in-one-glance introduction format.
  - Does not establish: any memorability measurement.
  - Confidence: high that the convention is common.
  - Implication: each boss gets a 1.5-2.5 s splash with a pixel portrait or pose, NAME in large letters, and an epithet of 2-4 words ("Grimtooth, Terror of the Reef"). Make it skippable after the first time. Breaking the convention once (an absurd title on a weak enemy) can be a joke beat.
- **Advice against long, unskippable intro screens ("you have certainly stared at boring splash screens for never-ending seconds").**
  - Source: [GameAnalytics, how to create immersive game intros](https://www.gameanalytics.com/blog/create-immersive-game-intros).
  - Kind: opinion / industry blog.
  - Establishes: keep intros short.
  - Does not establish: any optimal length.
  - Confidence: low-medium.
  - Implication: cap a boss intro at about 2-3 s. On replays show just the name bar.
- **Blox Fruits uses named bosses (Don Swan, rip_indra) as part of the Third Sea gate, and named NPC captains ferry the player between seas.**
  - Source: [Sportskeeda Third Sea](https://www.sportskeeda.com/roblox-news/third-sea-map-blox-fruits-islands-order-bosses); [Dot Esports](https://dotesports.com/roblox/news/blox-fruits-map-all-locations-and-npcs-for-the-first-second-third-seas).
  - Kind: observed in a shipped game.
  - Establishes: in a pirate Roblox game kids play, bosses function as named milestones.
  - Does not establish: whether players remember them for story reasons or for difficulty and loot.
  - Confidence: medium.
  - Implication: one named sea boss per sea, shown on the sea chart before you reach it (a silhouette plus a name), so the player anticipates it.
- **Players of idle and gacha games attach to character backstories more than to the main plot (AFK Arena reviews).**
  - Source: [Gamebrain AFK Arena](https://gamebrain.co/game/afk-arena-1).
  - Kind: opinion.
  - Establishes: weak evidence that characters are the main story value.
  - Does not establish: anything measured.
  - Confidence: low-medium.
  - Implication: invest in crew "join" moments and in each crew member's visible personality in battle (idle animation, catchphrase bubble, unique attack) more than in plot.

### Inferences
- A crew member's recruit moment in a few seconds, for us: (1) the silhouette appears in the defeated enemy ship or on an island, (2) a pop-in with name plate, role icon (gunner, cook, swordsman) and one line of 8 words or fewer, (3) they jump onto the deck and take their slot, with their signature attack shown immediately in the next wave. Show the newcomer doing something before saying something.
- One visual hook per character (hat, peg-leg, parrot, colour) matters more than text in pixel art at mobile size.

### Gaps
- No developer talk was found on hero-introduction design in AFK Arena, CRK or Epic Seven ("new hero" splash conventions). No source on what makes a recruit memorable for kids specifically.

---

## 4. Environmental and visual storytelling in place of text

### Takeaway
Among the reference games, the most consistent way of telling the story without words is a new, visibly different place per chapter, reached by a vehicle moment, with progress shown on a map or road. Pet Simulator 99 (rocket and cannon to new themed worlds), Clash Royale (themed arenas on the Trophy Road), Blox Fruits (sailing to new seas) and AFK Arena (World Map holding the region history) all do this.

### Cited Findings
- **Pet Simulator 99 moves the player between themed worlds through vehicle moments: a rocket at Area 99 to Tech World, a cannon from the Void to Millionaire World. Each world has its own zones and eggs.**
  - Source: [Pro Game Guides](https://progameguides.com/roblox/all-areas-in-pet-simulator-99-roblox/); [Ginx, Millionaire World](https://www.ginx.tv/en/?p=65791).
  - Kind: observed in a shipped game.
  - Establishes: a transition plus a themed place is the story beat in a top kids' Roblox game.
  - Does not establish: player sentiment.
  - Confidence: medium-high.
  - Implication: a sail-away transition between seas (the ship leaves the frame, the sky and water colours change, the sea name appears) is the core story beat, and it requires no reading.
- **Clash Royale's road of themed arenas, with new cards per arena, functions as a journey with no narrative text.**
  - Source: [Supercell, Trophy Road](https://supercell.com/en/games/clashroyale/blog/release-notes/new-update-feature-enter-the-trophy-road).
  - Kind: developer statement / observed.
  - Establishes: a "road" UI shows progress and anticipation.
  - Does not establish: that players perceive it as a story.
  - Confidence: high on structure.
  - Implication: a scrollable sea chart, with the ship icon at the current sea, upcoming seas as silhouettes, and crew to be recruited shown as "?" portraits.
- **AFK Arena keeps regional history on its World Map, not in battles.**
  - Source: [AFK Arena Wiki, World Map](https://afk-arena.fandom.com/wiki/The_World_Map?oldid=8588).
  - Kind: observed.
  - Establishes: the map as an optional lore container.
  - Does not establish: how many read it.
  - Confidence: medium.
  - Implication: tapping a cleared sea on the chart opens 2-3 lines of lore plus the boss trophy, for readers only.
- **Roblox: keep UI visual; visual UI also translates more easily for international audiences.**
  - Source: [Roblox Creator Docs, Design for Roblox](https://create.roblox.com/docs/production/game-design/design-for-roblox).
  - Kind: developer statement.
  - Establishes: visual storytelling also cuts localisation cost.
  - Does not establish: anything measured.
  - Confidence: medium-high.
  - Implication: changes in sky, water colour, enemy faction flags and deck damage tell the story across languages.

### Inferences
- Cheap visual story devices for a deck-view pixel game: a background palette per sea (dawn, storm, fog, ice, volcanic, night), an enemy flag and ship style per faction, persistent trophies on the deck (boss skull, captured flag), the crew growing visibly on deck, and weather intensifying before the boss wave.
- A "wanted poster" for each boss (picture, name, bounty) fits pirates, needs almost no text, and works as both the boss teaser and a collectible.

### Gaps
- No developer postmortem was found that measures the effect of map or world transitions on retention or story recall.

---

## 5. What players say about story in these games

### Takeaway
The evidence is thin and anecdotal. Players of idle and gacha games split into skippers and readers. Skippers loudly demand skip buttons, and readers want archives. In AFK Arena, players praise character backstories more than the campaign plot. For Roblox kids, the platform holder and developers agree they mostly do not read. No good source on what players remember was found.

### Cited Findings
- **Gacha subreddits split into two camps whenever skip buttons are debated. Wuthering Waves' developers committed to making all story content skippable after feedback.**
  - Source: [HostedGG (search summary)](https://hostedgg.com/blog/gacha-story-skip-debate).
  - Kind: opinion / journalism.
  - Establishes: a skip demand exists.
  - Does not establish: proportions.
  - Confidence: low-medium.
  - Implication: provide both a skip and a log.
- **AFK Arena player reviews: backstories liked; campaign "many stages, little narrative".**
  - Source: [Gamebrain](https://gamebrain.co/game/afk-arena-1).
  - Kind: opinion.
  - Confidence: low-medium.
  - Implication: characters first.
- **Quantic Foundry's 12-motivation model includes "Story" as one motivation among 12 (data from over 1.25M gamers). Nick Yee describes story-inclined RPG players caring about "grandeur, that grand setting".**
  - Source: [Quantic Foundry Gamer Motivation Model reference](https://quanticfoundry.com/wp-content/uploads/2019/04/Gamer-Motivation-Model-Reference.pdf), 2019; [Player Driven interview with Nick Yee](https://playerdriven.substack.com/p/quantic-foundrys-nick-yee-on-gamer).
  - Kind: measured survey (self-selected, mostly adults).
  - Establishes: story is a distinct motivation that some players have and others do not.
  - Does not establish: anything about ages 9-17 or idle games. No skip data was found.
  - Confidence: medium.
  - Implication: design for both groups. Required beats stay short and visual, and the optional log is deeper.
- **PC Gamer argues developers "can't keep making videogame stories for players who aren't paying attention to them".**
  - Source: [PC Gamer](https://www.pcgamer.com/games/we-cant-keep-making-videogame-stories-for-players-who-arent-paying-attention-to-them).
  - Kind: opinion.
  - Confidence: low (not fetched).
  - Implication: none beyond the above.

### Inferences
- What kids are likely to remember is visual and named: the boss that walled them, the crew member they liked, the sea where the sky turned red. Story effort should go into those three things.

### Gaps
- No survey or study of what 9-17-year-old Roblox or mobile players remember of game stories was found.
- No community thread data (Reddit) for AFK Arena, Idle Heroes, Arknights or Anime Defenders on story skipping was retrieved.
- The research was not able to access full CRK and HostedGG pages (paywall or landing page).
