# Fight core brainstorm, lens 06: THE SERVER AND THE WORLD (raids, presence, fame)
Written 2026-12-14 (machine date 19:32 UTC). Brainstormer 06 of 16, per `docs/briefs/030-fight-core-brainstorm-charter.md`.
Read before writing: the charter, `briefs/CONTEXT-FOR-RESEARCH.md`, `research/2026-12-14-brainstorm-21-...`, `research/2026-12-15-coreloop-5-presence-and-social.md`, `research/2026-12-15-coreloop-2-long-session-roblox-games.md`, the risk and cost sections of `research/2026-12-13-r2-social-layer.md`, the Sea King lines in brainstorm 20, red team (coreloop-10) and fishing rivals (coreloop-11). No web searches were made; everything below is my own design unless a file is named.

Already decided in earlier docs, built on here and not restated: Sea King at :00 and :30 in every server plus one global a day (coreloop-11); one shared bar, never a race; everyone present paid; AFK heroes hit small, taps make the chain (coreloop-11 #3); last hit gets the final cut-in and the name in the sky; the friend boost, invite reward, inspect card, feed (r2-social-layer).

**Roblox behaviour marked "TO BE TESTED" in this file:** anything that reaches every server (MessagingService delivery is officially "best effort", 1 kB messages, rate-limited); a health bar summed across servers; teleporting a player into a specific stranger's server; whether a template line containing another player's name counts as developer-set text; gifting a paid product to another player; how many players a server holds and how many hero sprites a phone draws smoothly.

Colour rules used: red = boss / the King, gold = yours, violet = variant, rainbow = Robux.

---

## 1. Ideas (73). Tag = [loop beat | what it feeds]

### A. The Sea King in every form
1. **THE TIDE BELL (clock raid).** A chip top-right of the fight page, "KING 04:12", same time in every server (:00 and :30). At 0:30 the water behind your stage rises and darkens; you keep killing. At 0:00 the camera pulls back and the King is behind your stage. No page change, no loading, no menu. [30 MIN | fight: the raid is the fight zoomed out]
2. **The King grows out of YOUR stage.** The raid starts where you already are: your current sea's mobs flee, your hero stays mid-swing, the deck slides in under him. A player on Sea 1 and a player on Sea 9 both stand on the deck; the King's HP is set by the server's total power, not by either. [30 MIN | fight]
3. **THE SUMMONED KING (the owner's example, made precise).** Every fishing cast has 1 in 2,000,000 to hook a crown-eye. The line turns red, the reel snaps, and every screen in the server shows the summoner's hero portrait and "MIRA HOOKED THE KING". Raid in 60 s, in that server, outside the clock. The summoner stands at the bow and fires the first cut-in. Name to every server in the game: TO BE TESTED. [FOREVER | fishing feeds the fight's biggest moment]
4. **The Herald kill.** The core act can summon too: 1 in 50,000,000 kills is a Herald, a normal mob that dies coughing up a red conch. Tap it (or auto after 5 s) and the King comes. Fishing odds stay 25x better, so fishing is the "summoning place" and the fight is the summoning lottery you are always in. [SECOND, at absurd odds | fight]
5. **THE GLOBAL KING.** Once a day, same King in every server. The bar shows two numbers: your server's chunk, and a thin red line for the whole game ("GAME: 63%"). Summed HP across servers: TO BE TESTED; fallback is each server kills its own copy and the "game %" is the share of servers that have already won, which only needs a slow count. Rotate the hour by 8 h each day so every time zone gets evenings. [DAY | fight]
6. **King variants (violet).** Every King rolls a variant before it rises: Storm, Ghost, Gilded, Coral, Abyss; Twin Kings at 1 in 400; the Eldest at 1 in 50,000 clock raids. The variant decides the chest's table and goes into a Book of Kings with a "seen / defeated / summoned" stamp per variant. [30 MIN, FOREVER for the book | fight drops]
7. **The roar names the variant.** Before the variant is shown, the King's silhouette rises black and one coloured eye opens: the rarity colour first (the fishing recipe) on the King himself. Thirty heroes on the deck see the eye colour at the same instant. [30 MIN | fight]
8. **Late is never punished.** Arrive with 4 seconds left and you still get the full chest. Your ship sprite arrives at full sail onto the deck with a splash; the others see "+1". [30 MIN | fight]
9. **The King's horn (Robux, server-wide).** Bring the next King forward by up to 10 minutes for the whole server, buyer's name on the King's banner ("CALLED BY MIRA'S HORN"), one per server per hour. Sells time, not loot; free players gain from it. Must show: it changes no odds. [10 MIN | fight]
10. **The Deep Stirs meter.** Every Herald-class rare drop in the server (anyone's) adds a notch to a red meter under the clock; full meter = a bonus King between clocks. Other people's luck becomes your raid. [MINUTES | fight drops feed the raid]
11. **STUPID: THE FIRST.** One King in the code that can be summoned exactly ONCE in the life of the game (1 in 10,000,000,000 per cast, or whatever it takes). Whoever does it: their name on the title card that every player sees at load, forever. A single empty frame in the Book of Kings that every player in the world can see is still empty. [FOREVER | fishing and fight]
12. **STUPID: The Devourer.** 1 in 100,000 clock raids, the King swallows the deck. The raid continues inside its stomach (new background, ribs, acid light), drops x10, and everyone present gets the "SWALLOWED" title nobody else can ever get after. [30 MIN, at absurd odds | fight]
13. **STUPID: The King's egg.** A defeated King has 1 in 5,000,000 to drop an egg for ONE random participant. It hatches into a baby Sea King that rides in your fight as a crew-mate and eats one mob in ten. Every hatcher listed in the Hall, numbered. [FOREVER | fight power]
14. **STUPID: King Rush.** 1 in 1,000,000 per minute per server: the Eclipse. For 60 s every mob on every player's stage is a small Sea King with the Sea King table. Game-wide ticker: "ECLIPSE IN A SERVER OF 5" (TO BE TESTED). [SECOND to MINUTES | fight drops]

### B. Inside the raid: what you do, what you see of the others
15. **One deck, every hero.** A long deck in landscape. Up to 8 heroes drawn full size (about 60 x 80 units each on 733 x 313); beyond 8, a crowd of smaller silhouettes behind with "+23". Your own hero front-centre with a gold outline. Each hero is the player's real build: their weapon, fruit glow, title. Sprite count on phones: TO BE TESTED. [30 MIN | fight]
16. **A tentacle per player.** The King grows one tentacle per hero on the deck, each one aimed at a named hero. You always know which tentacle is yours (gold tip). In a server of 2, two huge tentacles; in a server of 30, a forest. Presence is visible as the King's shape. [30 MIN | fight]
17. **Phases you can read without words.** Tentacles (everyone has a target) -> shell (fruit skills crack it, cracks glow your colour) -> the eye (ultimates only, a ring around the eye fills). Auto picks your best skill per phase; taps fire at the right moment. [30 MIN | fight skills]
18. **Taps chain, AFK hits small (decided), and the chain counter shows faces.** "x7" with seven tiny portraits stacked under the number; each new tap adds a face. You see who is awake. [SECOND | fight]
19. **CREW STRIKE cut-in with every portrait.** At x10 the screen splits into diagonal manga panels, one per tapping hero, each doing their own signature pose; 2 players = two big panels, 20 players = a mosaic with yours enlarged. The last panel is the King taking it. 2 s, two words. [30 MIN | fight]
20. **Your mythical on everybody's screen.** When your rare skill fires in a raid it plays as an inset on every other player's screen, sized by rarity (rarity = screen share, applied across players), your name on its corner. The only place a stranger sees YOUR clip. [30 MIN | fight skills, fame]
21. **The Rope.** Final phase: the King dives, every hero grabs one rope. Hold to pull; the rope shows one knot per player in their colour, tightening as they hold. AFK heroes hold loosely (knot grey). Ends with the King dragged onto the deck for the last hit. [30 MIN | fight]
22. **Last hit = your ultimate, full screen, for everyone** (decided: final cut-in). Add: the King's death frame freezes on YOUR hero's pose and becomes the server's "King picture" until the next raid, pinned at the top of the harbour. [30 MIN | fame]
23. **Everybody gets a title, nobody is last.** After the kill, each hero gets one stamp over their head: BEST HIT, MOST CHAINS, FIRST TAP, HELD THE ROPE, LAST IN, BROUGHT A FRIEND, SUMMONER, HORN. No damage table. [30 MIN | fame]
24. **Chests opened together.** Every participant's chest opens in the same second; colour flashes pop above every hero on the deck at once, like a row of fireworks. You see the gold flash two heroes down before you see yours. [30 MIN | fight rolls]
25. **Splash luck.** If anyone on the deck rolls Mythic+ from the King chest, everyone else gets a small "splash": one free reroll, labelled with that player's name. Others' luck pays you. [30 MIN | fight rolls]
26. **The King remembers.** The hero with the most last hits this week appears as a scar-portrait the King roars at in every raid, in every server ("HE REMEMBERS MIRA"). Cross-server name: TO BE TESTED; fallback per server. [DAY | fame]

### C. Names shown to the server and to the whole game
27. **Name in the clouds.** The summoner's and last-hitter's names written in cloud letters over the fight page's sky for that server until the next King. [30 MIN | fame]
28. **The game-wide ticker, three heights.** Server ribbon for Epic+ (colour first, then name and item, "1 in 40,000"); game-wide ribbon for 1 in 1,000,000+; full-screen hold for 1 in 100,000,000+ in your own server. Never more than 8 words. Game-wide: TO BE TESTED. [MINUTES | fight drops]
29. **"SAIL TO THEM".** On a game-wide "KING SUMMONED" line, a button: join that server's raid within 60 s. Teleport into a specific stranger's server and its capacity: TO BE TESTED. If it works, a summoned King pulls a crowd from across the game toward one name. [SESSION | fight]
30. **Bounty that only fame raises.** Your bounty poster rises with raid stamps, summons and witnessed events, not with power. Top 10 bounties hang on the harbour wall of every server. [DAY to FOREVER | fame from the fight]
31. **The Hall of Summoners.** A book page listing every summoner in the game's history: serial number (#1, #2...), King variant, date, server size. "#38" is a forever possession nobody can buy. [FOREVER | fishing and fight]
32. **Name on the King.** The first player to summon each variant names nothing (no free text), but the variant's book entry reads "FIRST SUMMONED BY MIRA" for every player forever. [FOREVER | fame]
33. **STUPID: The Admiral's Kill.** 1 in 1,000,000,000 kills: every online player in the game receives a gift chest "FROM MIRA'S BILLION KILL". One player's luck rains on the whole game. Cross-server: TO BE TESTED; fallback: everyone who logs in that day gets it. [SECOND at absurd odds | fight rolls]

### D. Rare-drop feeds
34. **Tap a feed line for the replay.** The line is data (hero look, item, rarity, odds), so the client replays their reveal as a 3 s mini clip on your screen: their hero, their colour burst, their item. Cheap: no video. [MINUTES | fight drops]
35. **Salute.** One fixed reaction: a cannon salute. The finder sees cannonballs arc over their stage and a count "14 SALUTES". Rate-limited, not text. [MINUTES | fame]
36. **The feed is in the sea, not in a box.** Rare drops in the server appear as coloured flares going up from that player's ship on the horizon behind your stage; the ribbon only names it. You see luck happen before you read it. [MINUTES | fight drops]

### E. Friends side by side within the first minute
37. **Boarding.** A friend in your server shows as a ship next to yours. Tap it: your hero jumps onto their stage (or they onto yours). Two heroes, one stage, same mobs; each kill rolls for both. Works in second 10 of a session. [SECOND | fight]
38. **The empty seat.** On your deck there is always one empty silhouette with a gold "+" and "+15%". Invite fills it; the friend arrives by rowing boat, climbs on, both get a one-time chest. [MINUTES | fight speed]
39. **Duo cut-in.** Two boarded heroes firing ultimates within 2 s merge into a split-screen duo clip (both portraits, both skills). Each skill pair found goes into a Book of Duos (12 skills = 66 pairs + mythical pairs). A reason to bring THIS friend with THAT fruit. [20 S | fight skills]
40. **Join-in-progress from the friends list.** A friends strip on the fight page: "LEO is fighting Sea 4: BOARD". Joining a friend in another server: TO BE TESTED that it counts as intentional co-play. [SESSION | fight]
41. **Friend kills feed your book.** An enemy your boarded friend kills with a variant also stamps "seen" in your enemy book. Playing together fills collections faster. [MINUTES | fight collections]

### F. Crews (guilds without the cost)
42. **Names from word lists.** Crew names from two fixed lists (adjective + noun: "CRIMSON GULLS"), flag from drawn parts. No filtering, no moderation. [FOREVER | fame]
43. **Crew bar, async.** Every member's kills in any server add to one crew bar per day; at full, every member's next King chest is crew-gilded. No crew needs to be online together. [DAY | fight]
44. **Crew banner in the cut-in.** If 3+ members are in the same raid, the CREW STRIKE panels get the crew's flag and a unique colour frame. [30 MIN | fame]
45. **The crew ship.** A ship drawn in the harbour of every server where a member is present, growing with the crew's total Kings (more masts, cannons, figurehead tiers). [FOREVER | fame]

### G. Records and boards
46. **The mast record.** "SERVER RECORD x41" painted on the deck's mast with the faces of the chain. Beat it and the mast is repainted with your faces. Resets with the server, which is fine: it is a reason to beat it today. [30 MIN | fight]
47. **Brackets by server size.** Fastest King kill boards split into 2 to 4, 5 to 9, 10+ players, so a small server has its own record to hold. [DAY | fight]
48. **Personal plaques.** Your biggest single hit, longest chain you were in, Kings defeated count, on your inspect card. [FOREVER | fame]
49. **Weekly raider league** in brackets of about 30 (r2-social-layer), scored only by stamps (#23), not damage, so a weak new hero can climb. [DAY | fight]

### H. "I was there"
50. **Witness stamps.** In the server when someone summoned a King, rolled a 1 in 1,000,000+, or an Eclipse began? A stamp in your book: "WITNESS: MIRA'S KING, 14 DEC, 1 OF 6". A collection of other people's luck. The rarest stamps are rarer than most items. [FOREVER | fight and fishing]
51. **Witness spark.** Each witnessed event drops a spark into a meter on your chest icon; full = a free chest roll. Being present pays something real. [MINUTES | fight rolls]
52. **First light.** When a rare sea state starts, everyone present gets a small present, opened with the reveal (coreloop-2 pattern). [10 MIN | fight]
53. **STUPID: The Thousand Witnesses.** If 1,000 players across the game witness the same summoned King via "SAIL TO THEM" (#29), each gets a numbered "1 of 1,000" medal. TO BE TESTED (needs #29). [SESSION | fame]

### I. Sea states for the whole server
54. **Sea states on a clock, changing the FIGHT.** Calm, Storm (lightning variant mobs, violet), Fog (ghost variants, enemies appear closer and faster), Blood Tide (bosses drop twice), Starlit (skill clips cost no cooldown on taps). 10 to 15 min each, countdown shown, whole screen recoloured. [10 MIN | fight drops]
55. **Per-second rare sea rolls** (Sol's RNG biome pattern, coreloop-2): the Glass Sea at about 1 in 60,000 per second: every drop is a glass variant for 3 minutes. [MINUTES | fight drops]
56. **Weather born from a player.** A Mythic drop has a 1 in 20 chance to also start a sea state named for its finder: "MIRA'S STORM", for the whole server. [MINUTES | fight drops, fame]
57. **STUPID: The Still Sea.** 1 in 50,000,000 per second: the sea goes mirror-flat and silent; for 30 s every kill shows its drop at the rarity one tier higher. Game-wide ticker. [SECOND at absurd odds | fight]

### J. A shared deck or harbour picture
58. **The horizon behind your stage.** Every other player in the server is a ship on the horizon behind your fight: sail colour from their best fruit, flag from their crew. Their ship fires a small flash on each of their kills; a big skill = a big flash. You can see the server working. [SECOND | fight]
59. **Quiet servers get echoes.** Under 4 players, pale "ECHO" ships from recorded voyages of players elsewhere, clearly marked, their flashes replayed from logs. [SECOND | presence only]
60. **The King picture at the top of the harbour** (#22) and the mast record (#46): the harbour has memory of what happened here today.
61. **Your crew NPCs on the deck.** Your own crew cast stands behind your hero in the raid, so a server of 2 still shows about 10 figures. [30 MIN | fight]

### K. Spectating another player's fight
62. **Spyglass.** Tap a ship on the horizon: a 10 s inset of their fight (their hero, their mobs, their drops), then it closes itself. Data, not video. Never full screen (coreloop-5: watching full-screen on a phone was "monotonous"). [MINUTES | fight]
63. **Auto-spyglass on a wall attempt.** When a player in the server is at 95%+ against their sea's wall, a small inset opens on everyone's screen: "MIRA vs THE WALL". Tap to salute; their win plays to an audience. [10 MIN | fight]
64. **Watch the summon.** A game-wide summon line carries a 4 s replay of the hook moment (the red line, the crown-eye) built from data. [SESSION | fishing to fight]

### L. Gifts between players
65. **Gift a chest roll (Robux).** Pick a player on the deck; their chest opens on both screens with "FROM LEO" on the lid. Odds shown before purchase (paid random item rules). Gifting a product to another player: TO BE TESTED. [MINUTES | fight rolls]
66. **Free salute bottles.** Three free bottles a day; send one to any player in the server: a 5-minute luck charm for them, your flag on it. Not an item, cannot be traded, so no trading rules touched. [DAY | fight drops]
67. **Gift the horn.** The King's horn (#9) is already a gift to the whole server; the banner names the giver. [10 MIN | fight]
68. **Thank-you back.** A receiver can return one free salute; the giver sees "LEO SAID THANKS" with a cannon flash. Closes the loop without text. [MINUTES | fame]

### M. A server of 2 still feels alive
69. **Small crew, big share.** King HP and tentacles scale per player, and loot per head rises slightly as the server shrinks. Two players feel like the King's chosen. [30 MIN | fight]
70. **Two-portrait cut-in is the intimate version** (#19): two huge panels, both poses, a different frame ("DUO STRIKE"). Small servers get their own spectacle, not a thin version of the big one.
71. **Always show the game's crowd.** Every raid shows "41,200 HEROES ON THE KING NOW" from a slow aggregated count, even with 2 in your server. Aggregated count: TO BE TESTED. [30 MIN | presence]
72. **Server size chosen for the King.** Fewer, fuller servers beat many empty ones; server size and filling rules: TO BE TESTED, decide after measuring how many heroes a phone draws.
73. **STUPID: The Endless Leviathan.** One health bar for the whole game, 1,000,000,000,000 HP, every kill by every player chips 1. It is in the launch game and takes as long as it takes (months, years). Everyone who ever hit it gets a medal with their hit count when it dies; the killing blow's owner is the game's only "LEVIATHAN SLAYER". Global count: TO BE TESTED. [FOREVER | every kill]

---

## 2. TOP 8

### T1. The raid IS the fight page zoomed out (#1, #2, #8, #15, #16)
- **Age 10:** the giant monster rises behind MY stage, and my hero, in my gear, jumps on a deck next to everyone's.
- **Hour 50:** the King's variant roll, the Book of Kings, and the deck being full of heroes whose builds you can read.
- **Against:** a separate raid screen would be easier to build and balance; mixing Sea 1 and Sea 9 heroes on one deck may look unfair.
- **Needs:** deck background, 6 King variants x 3 phases, tentacle set, hero sprite at deck scale per weapon/fruit glow, raid state machine on the server.
- **Phone:** yes; 8 full heroes plus crowd fits 733 x 313; sprite budget TO BE TESTED.
- **Robux:** the horn (#9) next to the clock. Nothing inside the raid.

### T2. THE SUMMONED KING with the name to the whole game (#3, #4, #29, #31)
- **Age 10:** "my cast could make EVERYONE in the game see my name". The dream is free and possible on any cast.
- **Hour 50:** the Hall of Summoners serial number; the Herald kill means every kill is still a ticket.
- **Against:** at 1 in 2,000,000 most players never see one in their own server; if cross-server messages fail, the "whole game" promise breaks. Rate must be tuned to population, not fixed.
- **Needs:** the crown-eye reveal on the fishing page, the Herald mob, the ticker, the Hall page, MessagingService (TO BE TESTED), optional teleport (TO BE TESTED).
- **Phone:** yes, it is a ribbon and a cut-in.
- **Robux:** none on the summon itself. Never sell summon odds; the honest dream must stay free.

### T3. CREW STRIKE with every portrait, and your mythical on everyone's screen (#18, #19, #20, #22)
- **Age 10:** his face is in the panel next to his friend's, and his rare clip played on strangers' phones.
- **Hour 50:** a rarer skill means a bigger share of everyone's screen; that is the fame ladder for skills.
- **Against:** 20 panels in 2 s become a blur; strangers' clips on my screen could become noise (rarity gate must stay strict: only Mythic+ crosses screens).
- **Needs:** a portrait per hero look (generated from parts: face, weapon, fruit glow), 3 panel layouts (2, 3 to 8, mosaic), inset player for remote clips.
- **Phone:** yes if the mosaic enlarges your own panel.
- **Robux:** none. (Cosmetic portrait frames could sit here later; I would not.)

### T4. The horizon of ships behind your stage (#36, #58, #59, #62)
- **Age 10:** "I can see everyone fighting, and that flare is someone's legendary."
- **Hour 50:** it is the glance that makes AFK feel like company (coreloop-5: audience, presence, spectacle); the spyglass shows other builds.
- **Against:** it competes with the stage for the eye; it must stay small and dim until a flare.
- **Needs:** one ship sprite with sail/flag variants, per-player kill/skill events replicated sparsely, echo recordings.
- **Phone:** yes, a thin band; tap targets for the spyglass must be big enough (TO BE TESTED).
- **Robux:** none.

### T5. Boarding: two friends on one stage in the first minute (#37, #38, #39)
- **Age 10:** he came with his friend; they are now literally fighting the same crabs together.
- **Hour 50:** the Book of Duos (66+ pairs) makes "which friend, which fruit" a collection.
- **Against:** two heroes on one stage halve each one's screen share; balance (do both get full drops?) must be generous or it feels like sharing.
- **Needs:** two-hero stage layout, duo clip frame, the empty-seat UI, invite flow.
- **Phone:** yes.
- **Robux:** none; it feeds the co-play signal, which is worth more than a button.

### T6. Witness stamps and sparks (#50, #51, #52)
- **Age 10:** "I was there when it happened" in his book, with the date.
- **Hour 50:** the rarest stamps are a collection nobody can grind; it makes staying in a busy server worth it.
- **Against:** it rewards luck of server choice; may push players to hop servers chasing summons (needs a rule: stamp only after 5 min in the server).
- **Needs:** a stamp page per event type, a spark meter.
- **Phone:** yes.
- **Robux:** none.

### T7. Sea states that change the fight for the whole server (#54, #55, #56)
- **Age 10:** the whole screen turns to storm and everything drops lightning versions.
- **Hour 50:** violet variants exist only in their weather, so the book needs you present at the right time.
- **Against:** too many overlapping states become wallpaper; keep one at a time.
- **Needs:** 5 recolours, variant overlays per mob (violet), the countdown chip.
- **Phone:** yes, recolour is free on screen space.
- **Robux:** a server "fair wind" that extends a state, buyer's name on the banner, odds shown before and live during (official paid-random-items rule).

### T8. A server of 2 has its own spectacle (#61, #69, #70, #71)
- **Age 10:** he never sees an empty game.
- **Hour 50:** small servers have their own records (#47) and bigger loot shares.
- **Against:** the "41,200 heroes" number depends on a cross-server count; loot per head rising in small servers could invite players to hide in empty servers.
- **Needs:** crew NPC deck poses, the DUO frame, a slow global counter (TO BE TESTED).
- **Phone:** yes.
- **Robux:** none.

---

## 3. Three combos
1. **The summon chain: #3 + #29 + #50 + #53.** A cast hooks the King; every server sees "MIRA HOOKED THE KING", a button pulls strangers into her server; everyone who arrives gets a witness stamp numbered by arrival. One player's luck becomes a crowd moving across the game toward her name. Depends on two TO BE TESTED parts; without them it shrinks to one server and still works.
2. **The deck tells the story: #16 + #18 + #21 + #23 + #24.** Tentacle per hero shows who is there, faces on the chain show who is awake, knots on the rope show who held on, stamps show what each did, chests pop in a row. Five readings of presence with no text and no damage table.
3. **Others' luck pays you: #10 + #25 + #36 + #56.** A flare on the horizon (someone's Mythic) may start "MIRA'S STORM" for everyone, adds a notch to the King meter, and in the raid a Mythic chest splashes a reroll to the deck. Being near lucky people is lucky. This is the red team's "shared stakes", not a ticker.

## 4. What I would cut (my lens)
- **Any separate raid page or raid lobby.** The raid must grow out of the fight screen.
- **"Top hitter named" (brainstorm 2) and any damage table.** Replace with stamps for everyone (#23). A damage board shames the new and the AFK.
- **The 10 to 15 minute Sea King** of brainstorm 20 (already moved to 30; keep it there).
- **Bottle messages and any preset-phrase chat** (coreloop-5 #10): drags in Quick Words rules for little gain; salutes and gifts carry the gesture.
- **Free-text crew names, trading, guilds with membership management.** Word-list names and async crew bars instead.
- **Full-screen spectating.** Insets only.
- **The old game's global leaderboard as the only board.** Size brackets and stamp leagues instead.
- **Ghost crews unlabelled.** Echoes only if marked; never fake players.

## 5. Open questions
1. Does a cross-server message reach every server fast enough for "SAIL TO THEM" (60 s window)? TO BE TESTED.
2. Can a player be teleported into a specific stranger's public server, and what if it is full? TO BE TESTED.
3. Is "MIRA HOOKED THE KING" (a template with another player's display name) developer-set text that needs no filter? TO BE TESTED.
4. How many hero sprites with idle animation can a low phone draw on one deck? TO BE TESTED; decides #15 and server size.
5. Summon odds: fixed (1 in 2,000,000) or tuned so the game sees about N summons a day at its real population? I lean to tuned, shown as fixed odds that change only with updates; unsettled.
6. Does a Sea 1 hero on a Sea 9 deck feel thrilling or useless? Scaling every player's hit to the King's HP per head would solve it but hides power.
7. Should a summoned King cancel or stack with a clock King due within 5 minutes?
8. Gifting a paid roll to another player under Roblox rules: TO BE TESTED, and restricted players (`ArePaidRandomItemsRestricted`) must be excluded from receiving it.
9. Server hopping to farm witness stamps: is a 5-minute presence rule enough?
