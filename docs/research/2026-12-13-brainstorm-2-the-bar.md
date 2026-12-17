> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Brainstorm 2 (2026-12-13, late evening): after the owner set the bar. What was told to him in chat; his picks are PENDING

Answering owner log entry 13. Round-2 research was still running when this was told to him; anything marked (to confirm) waits for
`2026-12-13-r2-roblox-ui-tech.md`, `...-r2-social-layer.md`, `...-r2-players-phones-loading.md`.

## Direct answers given
- "Phones or iPads?": I overstated. Roblox publishes no device split. A 2026 analytics report (17,000 games): 44% of players use both mobile and PC, 41% PC
  only, 12% mobile only. An older source: about 80% of SESSIONS on mobile. "Mobile" lumps phones and tablets; the split was not found. Desktop-first is
  defensible for an incremental that starts with 16+ players.
- Number 18: Roblox can test prices by itself on small groups and keep a price only if revenue rose, and it lets a player try a pass for one session. Both
  need the game to read prices live from Roblox, never typed into art or text. Free; do it when the shop is built.
- Number 13: the content rating is a questionnaire that decides which ages may see the game. Handled at launch; for now it only means fights stay mild.
- Number 7 (muted phones): nothing to do beyond what we do: every sound moment also has a visible beat.
- Question 10: I meant paying Roblox for ads to bring about 2,000 strangers in and see where they quit, not buying his own products. Parked until finished.
- Number 16: ad players get the game tested but, per Roblox, do not count for the ranking itself.
- Question 11: new game, agreed: a 40% like ratio stays with the old place and saves are wiped anyway. One check first: whether the old place already passed
  the under-16 gate.
- AFK: (1) Roblox disconnects idle players after 20 minutes (how AFK games handle it: to confirm); (2) ranking counts at most 60 minutes a day, so AFK hours
  add nothing there; what counts is the number of DAYS played; (3) AFK does raise the player count shown on the tile, which helps click rate. So AFK features
  are worth it for the count and for his grinder, not for the playtime signal.
- Reading files: nothing is re-read automatically after a compaction, and big files get skimmed. Fix: small sharp files (NORTH-STAR, NOW, DECISIONS, DOPAMINE)
  and a hook that prints NORTH-STAR and NOW into context at every start and compaction (tested by hand; real proof at the next compaction).

## A. The intro (movie-level, about ten seconds for a new player, three for a returning one)
Rule: the player acts within five seconds and CAUSES the spectacle; Roblox punishes leaving in the first 60 seconds.
1. THE WANTED POSTER: black. A knife slams the player's own wanted poster to the mast. The camera pulls back through the rigging in real 3D as storm light
   breaks, the ship crests a wave, the title slams in on a cannon flash. HOLD to set sail: sails drop, the camera whips forward over the sea into the game.
2. THE FRUIT: a glowing fruit floats in dark water. TAP: it cracks, time freezes, light pours out, and the world unfolds out of the light like a diorama (sea,
   ship, island). The intro IS the first roll (guaranteed Rare or better), so the first reward of the game arrives at second five.
3. THE CHART COMES ALIVE: a paper sea chart, ink lines draw themselves, the paper lifts into a pop-up book, the camera dives into the map onto the first
   island. Turns "it is a menu game" into a look nobody else has.
My pick: 2 inside 1 for new players (poster, then the fruit as the first tap); a three-second cut for returning players with their away earnings.
HIS VIDEO IDEA: yes. I write a shot list and three prompts (three shots of 3 to 4 seconds beat one of 10), he generates (or Higgsfield with his yes, cost
quoted first), I pull frames with ffmpeg (installed here), write a timing sheet (camera, light, colour, beats) and rebuild with Roblox's tools. Transfers:
composition, camera path, timing, colour, light. Does not transfer: fluid motion; that becomes pre-rendered effects.

## B. Upgrades to how we work
1. Reference image before every model (his idea): yes, plus front/side/back views. Most of the crew cost was guessing taste.
2. ONE test of image-to-3D (Higgsfield, his credits): a generated model as raw clay that my kit cleans, rigs and fits to Roblox. Could halve a figure; unknown.
3. An EFFECTS KIT made once in Blender, like the figure kit: fire, water splash, smoke, lightning, shockwave, sparks, light rays, speed lines, impact frames.
4. A MOTION LIBRARY: slam, pop, count-up, shake, flash, freeze, coin flight, one call each, so every page gets the ladder of celebration cheaply.
5. DEPTH LAYERS: a tool that cuts each painting into four to six layers that slide against each other when the camera moves.
6. A RECIPE BOOK of what Roblox can really do (research running), so no web-only effect is designed.
7. One small Roblox test of the hardest effects on his computer before pages are rebuilt to the bar.
8. One player story across the demo, so the game can be felt as one loop.

## C. The question that decides the technical ceiling
In October he rejected "a 3D world behind the UI". Did he reject WALKING AROUND a world, or ANY 3D behind the interface? Roblox's strongest effects (real
particles, bloom, light rays, depth of field) only exist in a 3D scene. A fixed STAGE behind a see-through interface, camera scripted, nobody walks, would give
all of them (to confirm). It stays a UI game to the player.

## D. The social layer (how it would look)
1. THE SEA IS FULL OF SHIPS: on Home, the other players of the server are ships on the horizon with their flag and avatar. Tap one: their poster, build and
   bounty. A rare roll sends a flare of that rarity's colour up from their ship. Presence without a world.
2. CREWMATE BOOST: more Beli for each friend in the server. Cheap, and it feeds Roblox's "played with friends" signal directly (rules: to confirm).
3. SEA KING RAID: every half hour one boss for the whole server, everyone's hits on one bar, rewards for all, the top hitter named. Active, social, and a timer.
4. THE FEED AS A LADDER: Legendary = a line; Mythical = a banner and sound for everyone; Secret = every screen in the server darkens for two seconds. A "GG"
   tap gives both players a small bonus.
5. Later: duels, crews of players, his free-to-play board.

## E. More active play
FISHING AS A SPECTACLE: cast, bite, FIGHT the fish (tension and reel timing), then the movie moment: the fish breaches in slow motion, water bursts, size and
weight slam in with the rarity cue. Rods, bait, boats, spots per island, sea monsters as fishing bosses, a record book, server calls for a mythic catch.
ONE MORE ACTIVE PAGE, candidates: (a) the Sea King raid (also the social answer), (b) bounty hunts (15-second encounters), (c) treasure dive (push your
luck: deeper pays more, surface before the air runs out), (d) cannon duel (timing game, ship against ship). My pick: (a).

## F. Order I proposed
1. Recipe book from the research. 2. Intro: storyboards of the concepts as stills, he picks, optional video references, top moment first, private polish,
shown once. 3. Effects kit and motion library built while doing it. 4. Pages redone to the bar: Rerolls, Fishing, Home (with the ships), then Upgrades, Gear,
Premium, Rankings. 5. Social: crewmate boost, ships, feed ladder; the raid later.

## G. Questions asked (ANSWERS PENDING)
1. Intro: concept 1, 2, 3 or the mix? Full for new players, three seconds for returning?
2. Video references: does he generate from my prompts, or do I use Higgsfield with his credits (cost quoted first)?
3. What exactly did he reject in October: walking around a world, or any 3D stage behind the interface?
4. One image-to-3D test on the next model (his credits)?
5. The extra active page: raid, bounty hunts, treasure dive or cannon duel?
6. After the intro: Rerolls first or Fishing first?
