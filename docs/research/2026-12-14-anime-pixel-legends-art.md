# Anime Pixel Legends: the art and the screens (looked at on 2026-12-14)

Companion to `2026-12-13-anime-pixel-legends.md` (player numbers, the bot question, the first-screen list). That file is not repeated here. This one
answers: what does the game LOOK like, how is it made, where is it weak, what do we take for our avatar/enemy builder and our fight screen.
Purpose: learn and beat. We never copy a character, a sprite or a layout of theirs. Nothing in `apl-art/` may go into our game; it is reference only.

Certainty labels used below: SEEN (I looked at the picture named), MEASURED (a script counted it), INFERRED (my conclusion, could be wrong).

## 0. The short version
- The whole game is three kinds of picture: about 60-pixel-tall chibi fighters with a thick black outline, one flat painted backdrop per map, and one
  purple-and-gold panel style reused for every menu. That is all. It is clear, cheap and fast to extend.
- Every fighter is ONE still pose. I found no second frame of any unit anywhere (see section 6). Motion on screen is effects drawn over still sprites.
- Rarity is told three times on every card: frame colour, star row, and (for the top tiers) a rainbow. Awakening is a second sprite: same character,
  bigger silhouette plus an aura.
- Its weakest points: everything stands still, the four heroes are stacked on top of each other, the fight has no staging (no cut-in, no camera, small
  damage numbers), the detail screens are walls of tiny text, and almost every hero is a renamed copy of a famous anime character.

## 1. Characters

**Size and proportions (MEASURED + SEEN).** In the wiki's exported sprites (`gg-heroes/*.webp`, 420 px on the long side) one art pixel is about 7 file
pixels (edge-gap peaks at 7, 14, 21 in `bald.webp` and `archer.webp`), so a base-form fighter is about 60 art pixels tall, most likely drawn on a 64x64
canvas. Chibi: the head with hair is 40 to 45% of the height, about 2.2 to 2.5 heads tall. Big head, big hair, tiny feet, oversized weapon.
Evidence: `gg-other/sprites-heroes-bb65fc3abe.webp` (all 173 hero sprites on one sheet), zoom of `gg-heroes/bald.webp`.
Awakened, Secret and Divine sprites have finer pixels in the same export (gaps of 3 to 4), so they sit on a larger canvas, roughly 100 to 130 art pixels
including wings and aura. Bosses are larger again (`gg-bosses/`, 20 pictures), up to about three hero heights.

**Pose (SEEN).** Every hero faces right in the same three-quarter fighting stance: feet apart, weapon or casting hand forward. Enemies use the same
stance (they are mirrored in the fight). One template stance for about 260 humanoids.

**Outline and shading (SEEN, zoom of `bald.webp`, `pg-cursed-king.jpg`).** Solid black outline one art pixel thick around the whole silhouette and
around big inner shapes (ear, eye, collar). Per material three tones: base, one shadow, one highlight; skin gets a hard white glint. No dithering, no
anti-aliasing inside the art, no rim light. Eyes are a 2x3 block with one white pixel.

**Palette (SEEN).** Saturated, one dominant hue per character (orange ninja, pink brawler, green archer, white knight). Base forms are flat costume
colours on a dark page; awakened forms add one glowing accent hue (cyan, magenta, gold, red) as aura and particles. Menus are a single dark purple with
gold trim, so any sprite colour pops against it.

**Animation (NOT VERIFIED, INFERRED).** Every source shows each unit as exactly one image: the wiki has one picture per form, the 50-pull grid shows the
same pose, all five fight screenshots show the same pose as the card. Effects (slash arcs, feathers, floating swords, rings) are separate pictures
drawn over the still sprite. My inference: no frame animation for units at all; movement is the engine sliding, bobbing and flashing still images.

**How rarity and evolution show (SEEN).**
- Frame colour on every card: blue = Rare, purple = Epic, gold = Legendary, red/pink = Mythic, white = Secret, rainbow = Divine
  (`pg-summons.jpg`, `pg-guide.jpg`, `bb-best-units.jpg`, `rd-teams-divine-team.png`).
- A star row under every card (3, 4, 5, then rainbow stars; Divine is "9-star"), repeated in the odds line (`bb-best-units.jpg`).
- BASE FORM / AWAKENED tabs on the hero page (`pg-cursed-king.jpg`): the awakened sprite keeps the face and stance and adds wings, armour, a bigger
  weapon and an aura, so the silhouette is 1.5 to 2 times larger. Side-by-side pairs in the hero sheet show it for all 84 two-form heroes.
- Duplicates give "+1 grade" up to +5, shown as an orange "+4" badge on the portrait.
- The Divine unit is shown as a black silhouette with a padlock and "SUMMON TO REVEAL" (`pg-soul-king.jpg`): the collection sells the unknown.

**How many (MEASURED from the wiki export, 2026-12-14).** 89 fighters (84 with two forms + 5 "born awakened" = 173 hero sprites); about 170 enemy
sprites in `sprites-enemies-*.webp`; 20 bosses; 13 map backdrops; 18 pets; 155 gear pieces; 14 crests. Rarity split per the guides: 1 Divine, 4 Secret,
15 Mythic, 26 Legendary, 26 Epic, 18 Rare. All of it within about five weeks of the place being created.

**How they make new ones fast (INFERRED from the pictures).**
1. One stance, one canvas size, one outline rule: a new hero is a re-dress of a template, not a new drawing problem.
2. No animation frames to draw. A new unit is two still pictures (base, awakened) and a handful of effect overlays.
3. Enemies are palette and prop swaps of each other: rows of the enemy sheet are the same body with a different weapon, mask or skin colour
   (eight goblins/orcs, eight white-robed soldiers, eight hooded cultists, eight armoured aliens).
4. Characters are not designed, they are lifted: nearly every hero is a recognisable famous anime character under a descriptive new name. The design
   work (silhouette, colours, signature move) was done by the original authors.
5. The key art (icon, the two Roblox thumbnails, the "SUMMON LEGENDS" and "BUILD YOUR GUILD" banners) has the look of AI-generated "pixel style"
   illustration: pixel sizes vary inside one picture, lines are soft, details melt (`roblox-icon-512.png`, `roblox-thumb-1.png`, `pg-tier-header.jpg`).
   The sheer volume of consistent sprites in five weeks suggests image generation plus clean-up for the sprites too. NOT proven; nobody says so in any
   source I read.

## 2. Fight screen

Best evidence: `rd-teams-clover-goddess.png` (a whole first screen, 790x591), `rd-teams-clover-action.png` (mid-fight with enemies),
`rd-teams-divine-action.png`, `rd-teams-tank-spank-action.png`, `rd-team-example.png`.

**Layout (SEEN).** Side view, fixed camera, no scrolling. One static backdrop, darkened, with a flat ground band across the lower third. The team of
four stands left in a tight clump (two "back", two "front" slots plus the pet), enemies come in from the right. Heroes are about 60 to 75 screen pixels
tall on a 591-pixel-high window: about 12% of the screen height. The backdrop is drawn with much bigger pixels than the fighters.

**What the player does (SEEN + text of the Roblox page).** Almost nothing during the fight: PAUSE, speed (3x) and AUTO buttons at the top. With AUTO
off the player fires ultimates. Everything else is around the fight: summon, level, gear, crests, pets.

**How hits and skills show (SEEN).**
- Floating HP bar above each fighter: green for the team, red for enemies, HP number inside, a thin blue energy bar beneath, an element icon left,
  status arrows on top.
- Damage numbers: small yellow or white digits above the target, "!" on crits, stacked on top of each other when several land.
- Small word callouts over a unit: "COUNTER!", "DEATH BEAM!", "(CD)".
- Ultimate: the hero's name and the move name in yellow pixel text at top centre ("SPIRIT SAINT / PROMISE OF THE WIZARD KING"). No cut-in portrait, no
  dimming, no zoom in any picture.
- Effects are coloured overlays: crescent slashes, rings, feathers, flames, sparkle crosses, a dissolving red ghost when an enemy dies.
- Wave change: a dark full-width band, "WAVE 119" in yellow, then "WAVE 127 CLEARED!" in green with "+258 GEMS +1 ORE" under it; loot lines
  ("+1 MEDIUM XP SCROLL!") float up from the ground and overlap each other.
- Screen shake, hit-stop, flashes: NOT visible in still pictures. Not verified.

**HUD and text size (SEEN in `rd-teams-clover-goddess.png`).** Top: level and XP bar, a framed WAVE box with best wave, "BOSS IN 3" and team power,
gems with a green plus. Left edge: seven square coloured buttons with an icon and a word (PLAY, HEROES, BAG, PETS, GUILD, MORE, SHOP), red dots for
"something new". Right: PLAYERS count, STATS drop-down. Bottom: four hero cards (portrait, name, stars, HP numbers, energy bar), a FRIENDS boost chip,
and the gold SUMMON button with a "LIMITED!" tag. The wave banner text is the biggest thing on screen (about 6% of screen height); hero-card names and
HP-bar numbers are about 1.5% of screen height, near the limit of readable on a phone.

## 3. UI

Evidence: `pg-cursed-king.jpg`, `pg-stone-world-scientist.jpg`, `pg-soul-king.jpg`, `bb-best-units.jpg`, `bb-best-gears.jpg`, `pg-pets.jpg`,
`pg-cooking.jpg`, `pg-quest-board.jpg`, `bb2-Soul-King-in-Auction-House.jpg`, `bb2-redeem-Anime-Pixel-Legends-Codes.jpg`, `bb2-Rerolling-Crests.png`,
`pg-summons.jpg`, `pg-guide.jpg`, `bb-best-pets.jpg`.

- **One window for everything.** Dark purple panel, thin gold double frame, a gold title plate hanging over the top edge, a red square X top right, a
  blue back arrow on the left edge. Tabs: gold = selected, grey = not. The fight stays visible, dimmed, behind it.
- **Button colours carry meaning.** Green = do it (ADD TO TEAM, LEVEL UP, REDEEM, EQUIP). Gold = the big spend (SUMMON, COOK, BID, REROLL). Blue = info
  or sort. Red = close or sell. Purple = secondary. Brown with a gem = costs premium currency. Buttons are thick slabs with a darker bottom lip.
- **Font.** One wide all-caps pixel font for labels, with a dark drop shadow, and a second mono pixel font in mixed case for sentences. Headings are
  readable; the small labels are not (stat names, "TAP FOR INFO", gear stats, auction seller lines are 6 to 8 pixels high in a 675-pixel screenshot).
- **How busy.** The first screen is calm (section 2). The hero page is not: 10 stat boxes, 3 text panels with scroll bars, 2 gear slots, 2 big buttons,
  8 badges. A child reads the sprite, the stars and the green button and nothing else.
- **Keyword colour in text.** Status words are coloured and underlined inside sentences (WEAKEN, ARMOR BREAK, MIGHT, SLOW, BURN). Good idea, small type.
- **Summon show.** What I can see is the RESULT: a 10x5 grid of 50 cards, sorted best first, each framed in its rarity colour, tagged "NEW!", "DUPE +1"
  or "+20 GEMS", and a header that counts the haul ("2 MYTHIC 11 LEGENDARY 15 EPIC 22 RARE"). Pets hatch from zigzag eggs in a row of five on a
  blacked-out screen with name and roll grade under each. There IS a summon animation (a "SKIP ANIMATION: GET THE PASS" button sells skipping it, and
  the wiki mentions an "eclipse" for top rarities) but I have no picture of it.
- **Odds are printed.** "3-star 79.98%, 4-star 15%, 5-star 5%, rainbow 0.02%", the pity rule, duplicate rules, all on the summon page; crest odds and
  a pity counter ("SECRET PITY 1,921 / 10,000") on the crest page.
- **Collection.** "ALL FIGHTERS" tab: a grid of full-body cards with name and star row, grouped by rarity. Pets: grid of framed tiles with a letter
  grade (S, A, B, C, D) in the corner and star pips. Blacksmith: map list left, 3x3 gear grid middle, details right; locked things show a gold padlock.
- **What a kid sees first.** A fight already running, a huge "WAVE CLEARED!" banner with gems, seven fat coloured buttons, four cards of their own
  heroes, one gold SUMMON button.

## 4. Why it works for Roblox kids, and where it is weak

**Why it works**
1. Silhouette first. Thick outline, big head, one hue per character: a unit is recognisable at 60 pixels on a phone.
2. Instant recognition. A child knows most of the cast from anime before reading a word. Zero learning cost, high wanting.
3. Rarity is redundant and loud: frame colour, stars, rainbow, counted haul. Nobody has to read to know a pull was good.
4. The awakened form is visibly a bigger, glowing version of the thing you already own: a promise on every hero page.
5. Locked silhouettes and padlocks turn the collection into a list of things not yet had.
6. One UI kit everywhere: learn one window, know them all.
7. Numbers go up in plain sight: wave number, team power, gems after every wave.

**Where it is weak or cheap (specific)**
1. NOTHING MOVES. One pose per unit; no idle, no wind-up, no hit reaction. A fight is still pictures with stickers on top.
2. THE TEAM IS A PILE. Four heroes, a pet and their auras overlap in one clump; with awakened auras you cannot tell who is who or who is acting
   (`rd-teams-clover-action.png`, `rd-team-example.png`).
3. NO STAGING. Ultimates are a line of small yellow text. No cut-in, no zoom, no darkening, no slow motion visible anywhere.
4. DAMAGE NUMBERS ARE SMALL AND COLLIDE. Yellow digits stacked on each other and on HP bars; loot text overlaps loot text.
5. MIXED PIXEL SIZES. Backdrops have pixels about four times larger than the fighters, the key art has no pixel grid at all, UI icons are a third
   size. It reads as assembled, not as one world.
6. BACKDROPS ARE DEAD. One static picture, dimmed; no parallax, no weather, no moving light, same flat ground band on all 13.
7. EVERY BODY IS THE SAME. One stance, one body shape, one height. Enemies are recolours. Only hair, costume and aura differ.
8. THE PLAYER IS NOT IN IT. No avatar; you own cards. Nothing on screen is "me".
9. TINY TEXT IN THE MENUS. Stat labels, gear lines and seller names are unreadable on a phone; the hero page is a spreadsheet.
10. ONE COLOUR OF MENU. Purple and gold for the kitchen, the blacksmith, the auction, the guild. No place feels different.
11. BORROWED CHARACTERS. Renamed copies of famous anime characters, "isOfficiallyLicensed: false" in Roblox's own data. That is a takedown risk for
    them and a ceiling on identity: nobody will remember THEIR character, because they have none.
12. THE PAID SKIP. Selling "skip animation" says the summon show is a wait, not a pleasure.
13. FAKE-LOOKING KEY ART. The thumbnails promise a much richer look than the game has.

## 5. Twenty lessons (each: what to take, how to do it better)

**Avatar and enemy builder**
1. Take the readable chibi silhouette (thick dark outline, large head, about 2.5 heads tall); beat it by building the avatar from layered parts so it
   wears real gear instead of being a fixed picture.
2. Take one canvas and one anchor point for every body; beat it with three or four body types (small, normal, big, huge) so enemies differ in shape, not
   only colour.
3. Take the three-tone shading rule (base, shadow, highlight) because it is fast and clean; add one rim-light tone tied to the scene so figures sit in
   the backdrop.
4. Take one dominant hue per figure; give every enemy family its own hue and silhouette prop so a kid names the family at a glance.
5. Take "rarity told three times" (frame, stars, glow); put the rarity on the gear the avatar is wearing as well, so the fight itself shows it.
6. Take the awakened-form idea (same character, bigger silhouette plus aura); make ours grow in visible steps per gear tier, not one jump.
7. Take their speed trick of part swaps for enemies; do it openly as a builder (body, head, weapon, palette, aura) and add at least one unique part per
   enemy so recolours never show.
8. Do not take the single still pose: give every figure a 2 to 4 frame idle, a wind-up, a strike and a hit flinch, driven by code on parts (squash,
   lean, bob) so it costs no extra drawing per figure.
9. Do not take borrowed characters: use original pirate archetypes with the same instant readability (hat, hook, coat, beard, beast), so the identity is
   ours and safe.
10. Take the locked black silhouette with a padlock for things not yet owned; show ours animated and teasing its real outline and aura colour.

**Fight screen**
11. Take "the fight is already running on the first screen"; make our avatar the largest thing on it, at least 25% of screen height against their 12%.
12. Take the fixed side view with team left and enemy right; space the figures so none overlap and the acting one steps forward.
13. Take the floating HP bar with the number inside; make it twice as thick and keep small enemies to a bar without a number.
14. Take coloured damage numbers; scale them by damage, arc them away from the target, and never let two overlap.
15. Take the move name appearing on an ultimate; add what they lack: a half-second cut-in of the avatar, a darkened backdrop, a hit-stop and a shake.
16. Take the full-width "WAVE CLEARED!" band with the reward under it; fly the coins from the dead enemy into the counter so the number visibly fills.
17. Take boss arrival on a counter ("BOSS IN 3"); give the boss an entrance (shadow, name plate, backdrop change) instead of just appearing.
18. Take the painted backdrop per area; give ours two or three parallax layers, moving water and weather, at the same pixel size as the figures.
19. Take seven big icon buttons, the always-visible gold reroll button and the red "new" dots; keep every label at or above the size of their button
    words and move the spreadsheet stats behind a tap.
20. Take PAUSE, speed and AUTO at the top; add one thing to press in the fight that matters (a timed strike or a charged ultimate) so watching is a
    choice, not the only option.

## 6. What I could not see or verify
- No video. I could not watch one second of motion. Everything about animation, screen shake, hit-stop, effect timing, summon animation, the "eclipse"
  on rare pulls and transitions is unseen. YouTube watch pages returned no frame previews (storyboards) to this machine.
- The native sprite size is estimated from an upscaled, lossy wiki export, not read from the game's files. "About 60 pixels tall, probably a 64x64
  canvas" is an estimate.
- Whether sprites are AI-generated: an inference from style and volume. No source confirms it.
- The first minute (tutorial, first summon), sound, phone layout, the shop, the guild screen, PvP duels, the world boss fight: no pictures found.
- Blocked: progameguides.com, allthings.how and rosenberryrooms.com returned 403; one beebom URL was 404. No official Discord, Trello or fandom wiki
  page was found or opened. The developer's own channels were not read.
- The counts (89 fighters and so on) come from the third-party wiki game.guide as it stood on 2026-12-14, not from the developer.
- I did not play the game.

## 7. Sources
- Roblox public APIs: `https://apis.roblox.com/universes/v1/places/127888232241302/universe` (universe id 10774764208),
  `https://games.roblox.com/v1/games?universeIds=10774764208`, `https://games.roblox.com/v2/games/10774764208/media`,
  `https://thumbnails.roblox.com/v1/games/icons?universeIds=10774764208&size=512x512&format=Png`,
  `https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=10774764208&countPerUniverse=20&size=768x432&format=Png`
- [game.guide wiki](https://www.game.guide/anime-pixel-legends) and its pages [fighters](https://www.game.guide/anime-pixel-legends/fighters),
  [bosses](https://www.game.guide/anime-pixel-legends/bosses), [story](https://www.game.guide/anime-pixel-legends/story) (all sprites, bosses, maps)
- [Roblox Den tier list](https://robloxden.com/game-codes/anime-pixel-legends/guides/the-best-units-in-anime-pixel-legends-tier-list) and
  [best teams](https://robloxden.com/game-codes/anime-pixel-legends/guides/the-best-teams-in-anime-pixel-legends-early-and-late-game) (the fight
  screenshots)
- [PocketGamer tier list](https://www.pocketgamer.com/roblox/anime-pixel-legends-tier-list/),
  [PocketGamer beginner's guide](https://www.pocketgamer.com/roblox/anime-pixel-legends-beginners-guide/),
  [PocketGamer codes](https://www.pocketgamer.com/roblox/anime-pixel-legends-codes/) (hero page, summon grid, kitchen, pets, quest board)
- [Beebom tier list](https://beebom.com/anime-pixel-legends-tier-list/), [best team](https://beebom.com/anime-pixel-legends-best-team/),
  [Soul King](https://beebom.com/anime-pixel-legends-soul-king/), [crests](https://beebom.com/all-anime-pixel-legends-crests/),
  [gems](https://beebom.com/how-to-get-gems-in-anime-pixel-legends/), [codes](https://beebom.com/anime-pixel-legends-codes/)
  (summon page, blacksmith, pet hatch, auction house, codes window, crest reroll)
- [AxeeTech beginner guide](https://axeetech.com/anime-pixel-legends-beginner-guide/), [Stealthy Gaming tier list](https://stealthygaming.com/anime-pixel-legends-tier-list/) (text only)
- YouTube search results for the game's name: twelve video thumbnails from `https://i.ytimg.com/vi/<id>/maxresdefault.jpg` (ids are the file names in
  `apl-art/yt/`). These are creators' own collages, useful only for which sprites they choose to show.

## 8. Saved pictures (`docs/research/apl-art/`, 325 files, 21 MB, reference only, untrusted downloads: view, never run)
- `roblox-icon-512.png`, `roblox-thumb-1.png`, `roblox-thumb-2.png`: the game's icon and its two page thumbnails.
- `rd-teams-clover-goddess.png`: THE WHOLE FIRST SCREEN with HUD. `rd-teams-clover-action.png`: mid-fight with enemies, damage numbers, callouts.
  `rd-teams-divine-action.png`, `rd-teams-tank-spank-action.png`, `rd-team-example.png`: more fight shots. `rd-teams-*-team.png`: team bar.
- `pg-cursed-king.jpg`, `pg-stone-world-scientist.jpg`, `pg-soul-king.jpg`, `bb2-Summoning-Soul-King.jpg`,
  `bb2-Soul-King-stats-in-Anime-Pixel-Legends.jpg`: hero page (base/awakened tabs, locked silhouette).
- `pg-summons.jpg`, `pg-guide.jpg`: 50-pull result grids. `bb-best-units.jpg`: summon page with all-fighters grid and odds.
  `bb-best-pets.jpg`: egg hatch. `pg-pets.jpg`: pet collection.
- `bb-best-gears.jpg` (blacksmith), `pg-cooking.jpg` (kitchen), `pg-quest-board.jpg`, `pg-crests.jpg`, `bb2-Rerolling-Crests.png`,
  `bb2-Soul-King-in-Auction-House.jpg`, `bb2-redeem-Anime-Pixel-Legends-Codes.jpg`, `bb2-Redeeming-Anime-Pixel-Legends-Codes.jpg`: other menus.
- `pg-tier-header.jpg`, `pg-guide-header.jpg`, `pg-codes-header.jpg`, `gg-hero-banner.webp`, `bb-*.jpg` headers, `ax-featured.jpg`: key art and
  article headers (some with site text over them).
- `gg-heroes/` (173): every fighter, base and `-evo` form. `gg-bosses/` (20). `gg-other/` (26): 13 `maps-*` backdrops, three sprite sheets
  (`sprites-heroes-*`, `sprites-enemies-*`, `sprites-wall-*`), a crest, an egg, UI icons.
- `units/` (52): head-crop portraits from the Roblox Den tier list. `yt/` (12): video thumbnails.

## 9. How to repeat
1. `curl https://apis.roblox.com/universes/v1/places/127888232241302/universe` gives the universe id; put it in the games and thumbnails URLs above;
   download each `imageUrl`.
2. Fetch each article page with a normal browser user-agent, list image URLs with a regex on `src=`/`content=`, download those whose names mention
   the game. On game.guide the pictures live under `/images/anime-pixel-legends/game/{heroes,bosses,maps,sprites,ui,crests}/`.
3. YouTube: fetch `https://www.youtube.com/results?search_query=anime+pixel+legends+roblox`, pull the `videoId` values, download
   `https://i.ytimg.com/vi/<id>/maxresdefault.jpg`.
4. Measuring the art pixel: for each sprite, list the gaps between strong colour edges along every row and look for the repeating step (7, 14, 21 in
   a 420-pixel export means 7 file pixels per art pixel, so about 60 art pixels). Colour counts are useless on these files (lossy WebP).
5. Look at every picture enlarged with nearest-neighbour scaling. Searches used only the game's own name.
6. Best next step, which I cannot do: a screen recording of ten minutes of play (first summon, one ultimate, one boss), read frame by frame.
