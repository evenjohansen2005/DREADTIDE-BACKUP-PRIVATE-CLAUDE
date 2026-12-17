> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# A2: THE LIVING WORLD. One fight, one screen, and a sea where anything can happen to anyone
Assembler A2 under `docs/briefs/031-assemblers.md`, written 2026-12-14 ~19:45 UTC (machine date). Philosophy given to me: the richest game, the one a player gets lost in forever ("WE WANT TO GET LOST IN THE GAME FOREVER"). Everything connects to everything; abundance wherever abundance is cheap for us (drawings, variants, secrets, recolours, rules in code); honesty where it is expensive (live policing, balance, cross-server).
Read for this: brief 031, charter 030, `00-REPORTS-IN.md`, all sixteen lens files `01..16` in full (every TOP 8, COMBOS, CUT, OPEN QUESTIONS, and the idea lists), brainstorm 21. I did not read A1 or A3. Every number below is a placeholder unless it is marked FACT with its source; "to be tested" marks Roblox behaviour that no official page states.

---

## 0. The one architectural idea that makes abundance cheap: THE TALE
A living world is expensive if every connection is its own system. It is cheap if every remarkable thing travels down ONE pipe. So the game has one data shape, the **Tale**: `who · what · odds · where · when · replay seed`. Anything rare that happens to anyone (a hooked Sea King, a stacked variant, a first fusion, a Larry drop, a jailbreak, a trillionth kill) writes a Tale. Every "presence" surface in the game is only a different way of READING Tales:

| Reader of Tales | What it shows | Scope |
|---|---|---|
| The sky (names in cloud letters, stars, the constellation) | the biggest Tales | server now; game-wide to be tested |
| Horizon flares from other players' ships | Epic+ Tales as a coloured flare over their ship | server |
| The witness window (2 s corner inset) | the actual reveal, re-played from the seed | server |
| Witness stamps in your book | "I WAS THERE: MIRA'S KING #4,112" | server |
| The lookout in the crow's nest | picture cards: "RAID SOON", "LARRY!", a player's face | server |
| The book (first-in-game names, serial plaques, Hall of Hooks) | permanent Tales | game-wide (DataStore, to be tested at scale) |
| Crew whispers + the tavern liar | rumours: some are real Tales from other servers, some are seeded riddles about secrets | game-wide via a list read at server start (to be tested) |
| Names scratched on bosses, the hook in the Sea King's lip | Tales written onto the world's drawings | per server, game-wide if tested |
| Your return haul and the Captain's Log | your own Tales while you were away | you |

This is how "legends that spread by word of mouth" becomes a built thing and not a hope: the game itself retells true Tales from elsewhere ("THEY SAY A GIRL HOOKED THE KING IN A STORM"), mixed with the tavern liar's false ones, so children have something to argue about. Build the pipe once; every absurd idea in this file is then one row of content, not one system.

Two rules on the pipe, always: **gold names are luck, rainbow names are money** (a purchase can put a name in the sky, never in the gold line and never in the Hall), and **no free text, ever**: Roblox display names in fixed templates, crew names from word lists, a removal switch for any name in a permanent place (the one piece of live policing I accept, and it is a switch, not a team).

---

## 1. THE GAME IN ONE SENTENCE, AND THE THUMBNAIL
**"Pirates board your ship and you cut them down with moves you rolled, and anything can happen, even a fish can summon the Sea King, and then everyone sees your name."**
What a child will actually repeat: *"anything can happen and if it happens to you everyone sees your name."*

**Thumbnail (one line):** a real frame of the deck at night, the captain's Tide Breaker cut-in slashing out of the frame, behind him the Sea King's eye rising out of the sea, and across the sky in cloud letters "HOOKED BY MIRA".

---

## 2. THE LOOP AT EVERY SCALE
**The lean-back mode is THE NIGHT WATCH**: after 60 s without a touch the camera turns director (punch-ins on rare pops, wide shot on a boss kill), after 5 minutes the HUD fades and the fight grows (sofa mode), rare things ring the ship's bell (one stroke Epic ... four strokes Secret), a lamp in the corner glows the colour of the best drop of the last ten minutes, Epic+ hauls park as glowing chests that wait for a tap, and anything that "pays if tapped" pays the away player 30% through a crew-mate. The AFK hour is a full game, only quieter.
**The lean-forward acts** (each pays mostly in LUCK and SEEING, at most ~1.3x in power, lens 08's exchange rate): tap an enemy (the hero dashes, kills it now; tap an elite = TARGETED, better haul grade), the GOLD WINDOW on a ready skill (perfect = full clip + one extra second-luck die on that elite's bundle), breaking a boss's sign with the matching slot, catching carriers and crossers, casting the rod, boarding a rival ship, the raid's chain window, hunting a silhouette, and secrets.

| Scale | What the player SEES | What he DOES | What he GETS |
|---|---|---|---|
| **Every second** | Boarders swing onto HIS deck, die on the drum of the shanty (~1.6 kills/s, 96 BPM, lens 01 #7). The killing spark wears the colour of what the enemy carried (lens 02 #6); commons spark white, silent. Overkill decides where the body flies: on the spot, overboard, or up to a star in the sky (01 #3). Coins spill on the deck and the cabin-boy sweeps them into the hatch every ~8 s (01 #10). The bounty on the mast ticks. | Nothing required. Tap any enemy: the hero dashes to it (16 #8). | Coins (as a breathing pile, not a pop per kill), bounty (score only, never spent), book counts. |
| **20 to 45 s** | An enemy ship pulls alongside: a composed "crew" boards (singles, a pack, an elite, the captain), the 20-second verse: calm, build, burst, breath (01 #15, #28). An ELITE walks in rim-lit in its rarity colour two seconds before it reaches the deck (02 #13, 16 #1). A ready skill glows gold when the elite is in range. The ship sinks, its flag flies to the sea's flag line (01 #12). The wrapped bundles from elites pile at the captain's feet; every ~45 s he kicks the pile: THE HAUL, cheapest first, best last, each bundle climbing its colour gates in true order (02 #1-2, 16 #2). | Tap inside the gold window (perfect), or let auto fire at its edge. Tap the elite to target it. Tap the haul pile to kick it early. | ~40 to 80 anticipated reveals an hour instead of 360 unanticipated ones. Every haul can hold a fruit, weapon, scroll, Hand, relic, map scrap, bait. Duplicates melt into pots and into the Wanted Board. |
| **Every few minutes** | Shellbank the purse crab scuttles across the back of the deck (15 #20); a rival ship crosses the horizon with grappling hooks ready (08 #30); a gull, a bottle, a merchant sloop; Lucky Larry in his "1 IN 50,000,000" hat (13 #36); a stage-captain dies in slow-mo; a sea mood's colour on everything; a flare over another player's ship and his reveal in the witness window. Crew-mates do their verbs: the Navigator's glint marks the enemy that will drop, the Sniper shoots a falling bundle (the second luck, visibly), the Knight's wave piles a row so one slash pops five (04 T1). | Catch the carrier, board the ship (15 s side brawl, bounty token), tap the lookout's card, salute a flare. | Chests (rolls), bounty tokens, crew found in cages (04 #22), map scraps, witness sparks. |
| **About 10 minutes** | The island boss, then the sea's WALL: a boss with a face, a trick and a grudge (15 named list), standing behind a stone shield whose cracks show how close you are (16 #36). His trick is a red sign over his head (fist, blade, fruit, star) that the matching slot breaks (15 #25). If not yet: he leaves, keeps your damage as SCARS on his drawing (07 #24, 15 #26), and boards your deck every 3 minutes for 10 s, paying a chunk each time (16 #37, 15 #29); the drop luck rises like a water line while you farm (07 #26); the crew retries by themselves when the cracks say yes (07 #25). | Choose which slot to level (the sign teaches it), follow the gold rope from his portrait to the one drawer that helps (12 #7), or go fishing for the one fish the arrow names (05 #32). | Never a defeat screen. A wall that pays while it blocks, then a crew-mate's joining scene, a new island, and the brig: the beaten boss sits in a cell on your ship (12 #25). |
| **About 30 minutes** | THE SEA KING. Every kill and every cast in the server fills ONE chum bar shown as an hourglass in the corner (16 #20); a full server fills it in ~20 to 30 min, an empty server has a floor of 40 min. It can also be filled at once by a summon: a fishing cast that hooks the King, a Herald kill, a Larry who drops the tooth, the paid Horn. The water behind YOUR stage rises; the deck slides under you; one of eight rotating Sea Kings, each with its own trick on the interface (Gorgemaw's teeth close from the screen's edges, Tidecoil coils around your buttons, Lumenmother is lit pixel by pixel by everyone's hits: 15 #46-53) grows one tentacle per player (06 #16). | Hit on auto, tap in the red-sign window; the chain counts DISTINCT heroes inside 1 s: 3 = crew cut-in, 8 = every portrait, 20 = "all captains" (16 #22, 06 #19). | A chest for everyone present (AFK included, 16 #23), a better grade per perfect window, a stamp for every hero (BEST HIT, FIRST TAP, HELD THE ROPE, SUMMONER: 06 #23), splash rerolls when someone rolls Mythic (06 #25), the raid's number and summoner in your book. After it: KING'S WAKE, five minutes of king-scale fish (05 #28): everybody runs to the pier. |
| **The session** | The Watch Ladder: lanterns light on the stern at 10 min, 30 min, 1 h, 2 h, 3 h, 6 h, 12 h of today's watch (14 #28; rungs pause on disconnect, never reset). At 3 h the DEEP WATCH: new violet variant enemies that only long watchers ever see, and the night shanty (14 #29). Meals from the galley run out and the bench crew cook more. | Leave it on. Come back: the RETURN HAUL plays small in a corner over the running fight (the three best moments, replayed from seeds), then the parked chests open best-last (16 #26-27, 14 #39). | A night that ends in a ceremony. Book pages only long watchers fill. |
| **The day** | TODAY'S SEA: one rule from a pool of ~30, seeded by the date, same in every server (16 #39). The HOUR BELL rolls the next hour's sea mood on a wheel everyone sees stop (14 #5). The fool of the day wears a jester hat (13 #21). The daily bottle bumps the hero's boot (12 #61). Somewhere in the day, at a minute nobody knows, the THIRTEENTH BELL: 13 minutes of 13x top-drop chance (14 #54). Once a day the DREAMING KING: the moon in every background opens its eye (15 #53). | Plan around the tide chart (which hours carry which mood, 14 #7); pin a silhouette as today's goal (07 #49). | Book frames that exist only under one mood, one night creature, one stranger. |
| **Days 8 to 28** | Seas 5 to 8 (each changes ONE rule of the fight: ghosts die twice, frozen chains, sealed slots, duels), awakening as a named one-time event per fruit (03 #35), the first fusion (two mastered skills chained inside 0.6 s merge their name bands into a master skill nobody listed: 03 #30), the nemesis grown huge with your scar on him (15 #37), the weekly stranger (16 #40), the one-week chest that nothing can speed up (16 #50), the Endless Current opens under the chart after Sea 6 (07 #32). | Build for walls (which slot, which mates at the rail, which meal), hunt variants, fuse. | The anime arc played by an auto fight: watched a boss, learnt his move, mastered it, fused it, shown to the server. |
| **Forever** | The book with decimals ("BOOK 63.4%", 07 #34) and its variant grids whose corner cells read "1 IN 4,300,000,000,000 · NEVER SEEN" (02 #40); serial plaques and first-in-the-game names on pages (11 #33-34); the Hall of Hooks; the constellation of summoners (13 #83); names scratched into the wall bosses (13 #84); the extinct species counting down (11 #55); the Horizon, one bar the whole game chips with every kill, whose fall opens a sea built at launch (07 #60); the trillionth kill becoming a stone statue enemy in everyone's seas (13 #25); the chair at depth 10,000 (07 #61). | Get lost. | A world with a history that other players wrote, and a place in it nobody can buy. |

---

## 3. THE MAIN SCREEN on a landscape phone (733 x 313 free units)
The deck is home. There is no Home page, no tab bar, no menu screen (12 #10, 16 #42). Built from lens 10's thumb layout, lens 12's deck objects and lens 16's three zones.

```
 x 0                                    366                                    733
y 0 +--------------------------------------------------------------------------+
    | [coin 12.4K][gem 30]      [ boss crack bar, only on a boss ]  SEA 3 · ISLE 2 |
 34 | [poster]  ~ sky: other players' ships, flares, stars, names in clouds ~  (hourglass)(lamp)|
    |                                 [witness window 120x68, 2 s, when it fires]          |
 95 |------------------------------- THE DECK ---------------------------------|
    |[parked]  mates(3)  CAPTAIN 80u   haul pile   <- boarders over the right rail |
    |[chests]  at the rail  x150-230   x240-300        enemy ship alongside, x560+ |
240 |--------------------------------------------------------------------------|
    | (BARREL 64) (ROD 52)            (WHEEL 56)                   (S)(W)        |
313 +--LEFT THUMB-----------------------centre--------------------(F)--[ULT 76]--+
```

| Place | Size (units) | What it is |
|---|---|---|
| Wallet, top-left | text 18, icons 24 | coins; the gem counter is born with the first gem |
| Living poster, under the wallet | 40 x 52 | your wanted poster; its photo is your best clip frame (11 #24); tap = your card |
| Sky band | y 34 to 95 | other players' ships (sail = their best fruit, flag = their crew), flares, stars from overkills, names in cloud letters, the Sea King's silhouette passing as the bar fills (01 #38) |
| Sea label, top-right | 140 wide | "SEA 3 · ISLE 2" (07's four-word answer to "where am I") |
| Hourglass + lamp, top-right | 40 + 24 | the chum bar as an hourglass that fills with everyone's kills; the lamp glows the last-10-minutes best colour (14 #24); tap the lamp = the last three rare moments replay |
| Witness window | 120 x 68, top-centre-right | another player's Epic+ reveal, 2 s, his hero and his colour (16 #21); never more than one a minute |
| The deck lane | y 95 to 240 | captain 80 tall, never covered, centre-left (16 #11); three rail mates 56 tall behind him; enemies board from the right |
| Haul pile | at the captain's feet | wrapped bundles in their colours; tap = kick it now |
| Parked chests | 3 slots of 36, left edge | Epic+ hauls that arrived while nobody touched |
| Barrel, left thumb | 64 (hit box 80) | rolls; glows gold when tokens wait |
| Rod at the rail, left thumb | 52 | auto-casts once per haul cycle; the line bends and glows when something big bites; tap = the stern page mid-reel (05 #34) |
| Ship's wheel, centre-bottom | 56 | the ONE door: drawers (cabin, book, ship, chart, treasury) |
| Skills, right thumb | ULT 76 (hit box 96) at (655,262), three 52s on an arc, radius ~72 | the ultimate is a powder keg that fills from kills (12 #41, 03 #14); cooldowns are sweeps, no numbers |

**Word budget**: counters + "SEA 3 · ISLE 2" + one transient name = never above eight words. Skill names show only for Rare+ skills.
**Hidden until needed**: boss bar (only on a boss), witness window, gem counter, each skill slot until unlocked, the hourglass until minute 10, the rod until minute 18, parked chests until they exist, any offer (a 6-second bubble at its moment, never more than one).
**Reaching everything else**: (1) THE WHEEL opens a drawer over 60% of the width while the fight keeps killing in the other 40% (12 #3); tapping the fight closes it (no X buttons); never deeper than drawer -> picture tab (two-tap rule). Drawers: CABIN (hero, four slots, the rail mates as faces to drag, bond, meals), BOOK (one drawer, four picture tabs that are places: the wanted wall of enemies, the brig of bosses, the fish log, the hall of names), SHIP (shipwright: what you build appears on the deck at once), CHART (seas, islands, the Endless Current, the spyglass silhouette of the next wall, the Wanted Board), TREASURY (a rainbow chest, the only shelf). (2) THE ROD opens the one full page, the stern (fishing), with the fight alive in a porthole that flashes each drop's colour and shakes red when a boss boards (12 #8). (3) Swipe up = the crow's nest: server posters, the lookout's cards, the Hall of Hooks, tales and rumours. (4) Tap any ship on the horizon = that player's poster card (09 #41). (5) Deck objects glow when they have something (12 #11): no red number badges.
**Tablet and PC**: the phone layout scaled by height; extra width goes to more sea and more horizon, never more buttons (10 #46).

---

## 4. THE IDEAS I CHOSE
(lens-idea number · five-word name · why it is in). Grouped by what they do in the living world.

### The fight itself
| Ref | Name | Why |
|---|---|---|
| 16-31, 01-12, 12-1 | Boarders on YOUR own deck | first frame is not an APL copy; ships sinking are the stages; the deck is the trophy room |
| 16-32, 12-38 | Ship grows past each wall | progress you see where the kills happen |
| 15-1..8 | Every family has one verb | ten seconds of watching always holds three pictures; 24 families |
| 01-2, 01-3 | Deaths read; overkill sets distance | power shown in the fight's grammar, no number |
| 01-17, 01-23 | Outclassed enemies kneel, iai walk | "too strong for here" told as comedy and style |
| 01-7, 01-28 | Kills on the shanty beat | an hour of watching is a song, sounds saved for rare |
| 01-35, 01-49 | Stars in sky, names stay | the sky fills with your session; 1 in 250,000 stays in the server sky with your name |
| 15-13, 15-14 | Variants change behaviour, stack | abundance in code: shiny, giant, cursed, golden; three-pip legends |
| 02-15 | Mutations from fishing's variant table | frozen, charged, ghost, crowned, twin: already designed and coded on the fishing page |
| 15-20..22 | Shellbank carrier ladder grows | the thing you want to kill; escapes swell the next chest |
| 15-35, 15-37..40 | Rook rival, nemesis with your scar | a personal story with zero text that walks into other players' fights with your name |
| 08-30 | Board the crossing rival ship | the one moment the hero leaves the deck: pirate fantasy in one tap |

### Drops and reveals
| Ref | Name | Why |
|---|---|---|
| 16-1, 16-2 | Elites carry loot, the haul | the reveal budget: anticipated, caused, ~40-80/h |
| 02-6 | Colour arrives on the blow | every kill still carries a cue, free, never stalls the lane |
| 02-2, 02-46 | Gates are the dice, honestly | a near miss that is true by construction; shown = rolled, tested |
| 02-13 | Walk-in: spawn luck shown early | the wait a 0.5 s kill cannot give |
| 02-9, 02-10 | Novelty scaling, free stop dial | the 400th Legendary does not stop the world; the first Prism Giant does |
| 02-30, 16-29 | Pots melt duplicates, no bag | nothing is junk, nothing fills overnight |
| 02-42, 02-43 | Visible grudge and luck ledger | pity shown, odds taught, never sold |
| 02-35, 11-34 | Serial stamps on rare finds | rarity for free: "#37 ever found" |
| 16-13, 16-14 | Wanted Board: hours become thing | APL's auction job without a market; core items have a floor, variants have the sky |
| 16-26, 02-7 | Parked chests wait for you | AFK never misses its best moment |
| 04-1, 04-2, 04-7 | Mates own reveal steps | the Sniper's shot IS the second luck: crew read without a word |

### Skills
| Ref | Name | Why |
|---|---|---|
| 03-1 | One roll, many results, adds | one barrel; rolls add to a collection, never replace |
| 16-33, 12-18 | New move fires within seconds | proof of the pull on your own hero |
| 03-59, 03-60 | Tap full show, auto short | the clip budget that protects Tide Breaker |
| 16-9, 08-1 | Gold window: perfect = luck | a good tap pays in reveals, the AFK player loses nothing |
| 03-3, 03-4 | Learn moves from what beat you | the enemy book becomes a move book |
| 03-25, 03-26 | Mastery adds a beat, name grows | if it passes "a child tells I from III in one frame"; else one awakening only |
| 03-30..32 | Live fusion, first-finder grid | the master skill is something you DO; names on 144 cells |
| 03-35 | Awakening, a named one-time event | the hero changes for good, everyone sees it |
| 03-41 | Calamity skills break the UI | our game IS the interface; nobody else can do this |
| 03-48..53 | Skills that change lane rules | the modifier layer: flood, eclipse, gravity; one at a time |
| 15-25 | Boss signs broken by slots | every boss a small loadout puzzle that auto still wins |

### Crew
| Ref | Name | Why |
|---|---|---|
| 04-thesis | The Eight plus the Hands | a lovable cast that is never rolled or sold, plus an endless long tail |
| 04-10 | Three at the rail, drag faces | the choice a child gets; the rest live on deck |
| 04-14, 04-15 | Duo moves, silhouette book | two heroes, one final frame; start with 8, add only at the bar |
| 04-22, 04-23, 04-26 | Crew from cages, castaways, defectors | every enemy and every cast might be a friend |
| 04-41, 04-44 | Bond is distance and trinkets | no bars, no numbers |
| 12-13, 12-23 | Bench crew fish, galley cooks | benched mates feed the fight visibly |
| 04-60 | The crab in every chest | the community's god; the game says nothing |

### Fishing feeds the fight (section 6 gives the whole system)
| Ref | Name | Why |
|---|---|---|
| 05-39..42, 13-1, 15-56 | Hook the Sea King: legend | the owner's own example, finished |
| 05-2, 12-23 | Meals: fish become fight buffs | the variant decides the effect |
| 05-4 | Bait is luck on both | one item, two pages, no second inventory |
| 05-8, 05-9 | Send the beast to the deck | a hooked kraken becomes your crowned bonus boss, then a crew assist |
| 05-10, 05-11 | Bottles open secret seas | the rarest content in the game comes from the water |
| 05-21, 05-22 | Boss kills open deeper water | the fight decides where you can fish; show the x2 per boss |
| 05-23, 05-28 | Drowned enemies, King's Wake | the sea remembers the fight |
| 05-44 | World Fish behind the fight | the most absurd thing in the game lies across both pages for a day |
| 16-44, 16-45 | Rod at the rail, hooked elites | fishing as a way to summon fight, without leaving it |

### Server, fame and the Tale
| Ref | Name | Why |
|---|---|---|
| 06-1, 06-2, 06-16 | Raid grows from your stage | no lobby; a tentacle per player shows who is there |
| 16-20 | Chum bar fills the raid | presence sets the pace; never 48 identical raids a day |
| 15-46..53 | Eight Sea Kings, UI tricks | the raid never repeats inside four hours |
| 16-22, 16-23, 06-23 | Distinct heroes chain; everyone stamped | people, not taps, make the big cut-in; no damage table |
| 06-25, 06-50, 06-51 | Splash luck, witness stamps, sparks | other people's luck pays you |
| 06-58, 06-59 | Horizon ships, labelled echoes | presence without chat; a server of two still looks alive |
| 16-19 | Friends fight on your deck | joining a friend gives something in second one (max one guest on a phone) |
| 16-21 | Witness window | your Mythic seen live by strangers |
| 11-33, 11-55, 11-51 | First names, extinct species, last page | a shared history without one live event |
| 11-50, 15-43 | Your phantom in others' fights | fame travels, nobody loses anything, tribute coins come back |
| 12-25, 12-29 | Brig of bosses, jailbreak | your collection becomes the server's event once in millions |
| 13-84 | Names scratched on wall bosses | the wall becomes a guestbook |
| 13-20, 13-42 | Crew whispers, tavern liar | the game seeds its own rumours; true Tales from other servers mixed in |
| 13-36, 13-37, 13-41 | Lucky Larry, Honest Harry | odds printed on the enemy; the best tutorial of rarity |
| 13-85, 13-25 | Gary's counter, trillionth statue | everyone's kills move one shared, absurd joke |
| 07-60, 15-60 | The Horizon: everyone's boss | the launch game's own built-in "update" |
| 13-71 | Crab World for ten minutes | the game cannot predict its own afternoon |
| 01-48 | Launched swab lands elsewhere | your kill crosses to a friend's deck with a shared chest |

### Time, AFK, forever
| Ref | Name | Why |
|---|---|---|
| 14-20, 14-24, 14-25 | Bells, lamp, "you missed it" | every scale of not-looking gets its call-back |
| 14-28, 14-29 | Watch Ladder, Deep Watch at 3h | hour three is a different sea |
| 08-59, 14-35, 14-48 | The director, sofa, lantern mode | the lean-back mode is a film, cool and quiet enough for a night |
| 14-44, 14-46 | Sealed crates; wonders need watchers | offline quieter, online the best place to leave it |
| 14-5, 14-7 | Hour bell moods, tide chart | one modifier per hour, planned by children |
| 14-54, 14-52 | Thirteenth Bell, Whale Fall | an absurd jackpot could land in THIS minute |
| 16-39, 16-40, 16-41 | Today's sea, weekly stranger, calendar | days 8-28 without an update |
| 16-50 | One-week chest, unspeedable | days 2-7 in one object |
| 07-spine, 07-1, 07-22 | One four-word spine label | answers the owner's "floors, arcs or stages?" |
| 07-24..26, 16-36, 16-37 | Crack, scars, rising tide, boarding back | walls that reward being stuck |
| 07-32, 07-61 | Endless Current, fixed seeds, chair | depth compared between players; a real bottom almost nobody reaches |
| 07-49 | Pin any silhouette | the player writes his own quest without words |
| 11-1..3, 11-5 | The book is a weapon | Known, Studied, Mastered, Sea Chart: every page works in the fight |
| 11-18 | Hunt mode on silhouettes | one tap sails to the thing, odds and counter shown |
| 07-53, 11-24..28 | Bounty titles, living poster | the pirate number that only goes up, DEAD OR ALIVE grows |
| 13-12, 13-13, 13-4 | Sea 0, Dream Sea, sea floor | secret seas a wiki has to find |
| 08-44, 08-46, 13-11, 03-11 | Moon taps, patient sea, hatless, codes | 40+ secrets at launch, no hints except the game's own whispers |

### Famous ideas I LEFT OUT, and why
| Ref | Idea | Why out |
|---|---|---|
| B21 | Every kill reveals, coins pop on every kill | 360 reveals an hour is wallpaper (lens 16's arithmetic); colour cue stays, ceremony moves to elites and the haul |
| B21, 06-1 | The fixed 30-minute clock, same in all servers | replaced by the chum bar with a 40-min floor; needs no cross-server sync to work |
| 10-3 | The borrowed mythical at minute 10 | lent power that leaves contradicts "the game never takes anything back"; replaced by Vesper firing her mythical in front of you (section 8) |
| 09-44 | "Keep Mira?" deckhand starter | the same taking-back, as a purchase |
| 09-8 | "The roll that would have" | a deliberate near miss shown to children to sell luck; honest numbers do not make it kind; the gate wobble already shows true near misses for free |
| 07-37..41, 08-16..21 | New Voyage reset, voyage boons, echo | a reset needs the owner's ruling on "taken"; my world is forever-forward: the Endless Current, secret seas and the calendar carry the long game instead |
| 12-50, 16 deletion 6 | Dungeon / whirlpool mode | a second fight engine; the fight's own lean-forward acts carry it |
| 16 deletion 7 | Walkable hall | the horizon, the deck, the raid and the crow's nest show presence sooner; owner's call (his entry 59) |
| 02-31 | Drops are ammo for the ultimate | makes Tide Breaker common at endgame (lens 02's own doubt) |
| 09-19, 09-20 | Paid fifth socket, paid fourth crew slot | power on the heart of the cast for money |
| 01-21 | Hero moves through four ship locations | a fixed deck reads better on a phone; the rival-ship boarding is the one trip away |
| 10-34 | Lantern tap every 15 min to dodge the idle kick | the owner states players AFK for hours; I do not design around a kick |
| 11-59, 13-70 | One-of-one fruit / one-in-the-game skill | one inactive holder freezes it for everyone; I keep the finite-copy legend in a softer form: "Last Light, 7 copies, then its Shadow" (13-64) |
| 16-53, 15-50 | Captured other player; kraken grabbing portraits | "the game took my player" is the wrong picture for a child, however harmless |
| 13-32, 13-30 | "Type arr in chat", 100 ultimates in one second game-wide | chat dependence and cross-server sync on a timing, too fragile |
| 02-59, 06-11 | The Tooth Twice / the one-ever King at 1 in 10^10 | I keep ONE once-ever object (the Last Page); stacking unreachables dilutes them |

---

## 5. CONTRADICTIONS between the lenses, each resolved
1. **How often a drop reveals (lens 02 rail and orb climb vs lens 16 elites and the haul).** Resolved as a split, not a winner. EVERY kill shows a colour cue on the killing spark (02 #6: free, ~6,000 an hour, never stops anything, the eye learns to watch sparks). Only ELITES (about 1 in 15 enemies, rim-lit on the walk-in) carry wrapped bundles; the bundles pile on the deck and open as one HAUL about every 45 s, and inside the haul each bundle climbs its true gates the way fishing's hook sinks zone by zone (02 #1-2). The rail strip along the top is cut: the pile on the deck is the rail. Commons: silent, white, coins swept by the cabin-boy. Result: ~40-80 anticipated reveals an hour plus the haul's own climb, and the second luck only from Epic up (16 #4). Why: lens 16's arithmetic is a fact about our own numbers; lens 02's honesty and gate climb survive inside the haul. To be tested side by side in toy 1.
2. **What a good tap pays (damage vs luck).** Luck. A perfect in the gold window plays the full clip and adds one extra second-luck die to that elite's bundle (keep the better); damage at most x1.3. Auto lands ~20% of perfects (paler gold, 08 #58). Why: the owner's player AFKs for hours; the dungeon toy's 3.3-3.9x damage turned auto into the poor version (lens 08's measured toy numbers).
3. **A HOME page or none.** None. The deck is home; recap, daily and feed live on it; drawers slide over a live fight. Why: lens 10, 12 and 16 agree, and the brief asks for one main screen; the audit's Home answered "what next", which the spyglass and the gold rope answer on the deck.
4. **How many crew fight at once (3 / 8 / 17).** THREE at the rail, chosen by dragging faces. THE EIGHT are the named cast (earned from sea bosses with a joining scene; never rolled, never sold); one joins per sea in the 8-sea voyage. HANDS are the unlimited long tail in the rigging (rolled, rescued, fished, defectors), small sprites with one tiny verb, shown only as background on phones. "17" I read as a number from an older plan; I do not use it (owner's call). The red team's "crew as faces" fear is answered by making every rail-mate verb a big shape in that mate's own colour (no gold, violet, red or rainbow) and using portrait cut-ins only for duos; toy 3 tests whether a child can say who did what.
5. **Rarity colours vs the colour-meaning code.** The meaning code wins for UI (rainbow = Robux, gold = yours / next free step, violet = variant, red = boss), so the rarity ladder takes hues the code does not use: Common grey · Uncommon green · Rare blue · Epic magenta · Legendary amber (sun-orange, never the gold of "yours") · Mythical pearl (white-cyan) · Secret ink (black with a white edge) · Divine starlit (navy with moving stars). Violet is never a rarity, only the variant rim; red is never a rarity, only bosses and the Sea King. Cost said plainly: the fishing page's ladder (purple Epic, gold Legendary, red-pink Mythical, "rainbow" finish) has to be repainted to the same ladder (law 3 of DOPAMINE: one cue everywhere). The golden enemy variant becomes "gilded" amber-white so "gold" stays the player's colour.
6. **The 30-minute clock raid vs summoned raids vs a server bar.** All three, in one object. The CHUM BAR is the clock: every kill and cast in the server fills it, with a floor of 40 minutes so an empty server still meets the King. SUMMONS finish it at once and write their name on it: a cast that hooks the King, a Herald kill, Larry's tooth, the paid Horn (rainbow name, never in the Hall). The daily DREAMING KING is the one fixed-time King (global if tested; per server at the same UTC minute otherwise, which needs no messaging at all). Why: the clock's value (an appointment, a shared rhythm) survives as the hourglass; its cost (48 identical raids, cross-server sync) goes; summons make the bar a stage for names.
7. **Borrowed power taken back vs "the game never takes anything back".** No borrowed power. Desire is made by WATCHING, not by loan: Vesper the masked girl (15's S8 mid boss, "in the background since sea 1") fires the Abyss Leviathan on a boss in front of you, and its silhouette lands in your book with "1 IN 50,000". Tries exist only for LOOKS (a 60-second finish on your own hero, labelled TRY from the first frame), never for power. The ghost lane shows a translucent twin, not you.
8. **Prestige that resets vs nothing taken.** No reset in my game. The forever axis is depth and breadth: the Endless Current with seeded rule mixes and abyss forms past depth 500 (07 #32-33), secret seas, the book's grids, the calendar. Old seas stay useful through hunt mode, sea-row luck and the brig. Honest cost: no prestige means no "x10 victory lap" dopamine minute; I accept it to keep the rule absolute.
9. **"73%" vs a picture.** The picture: a stone shield with cracks in proportion to power (16 #36), scars painted on the boss (07 #24). The number exists only in the CHART drawer for the 13-year-old who wants it.
10. **Every-second second luck (B21) vs Sniper second luck (04) vs perfect second luck (08).** One mechanic, three faces: the second luck rolls on Epic+ bundles only; the Sniper visibly shoots the bundle when it happens (the roll is his shot); a perfect tap adds one extra die. Three lenses become one readable act.
11. **Mastery redraws (03) vs "delete the mastery ladder" (16).** Mastery marks are generated by composer rules (+1 hit, next death kind, next final frame), and each mark must pass lens 03's gate "a child tells I from III in one frame". If the composer fails that gate, the ladder is cut to ONE unmistakable evolution (awakening) as lens 16 asks. The decision is made by a judge, not by me.
12. **12 seas (07) vs 8 seas (11, 15).** Eight seas drawn deep, each with three verb-families and one rule: Driftwood Shallows (plain), Coral Carnival (enemies split), Fog Graveyard (enemies die twice, ghosts drop variants), Thunderreef (lightning lifts a struck drop one step), Frostjaw (frozen chains), Brass Abyss (depth in metres, bait used as power), Ember Archipelago (your strongest slot is sealed each island), Starfall Deep (duels: one huge enemy at a time, a tap when the blades cross). Plus six secret seas (Sea 0 of rubber ducks, the Dream Sea after 6 h AFK, the sea floor opened by Tide Breaker at 1 in 10,000,000, three bottle seas) and the Endless Current. Eight deep beats twelve thin, and the Current mixes the eight rules forever.
13. **Hourly sea moods (14) vs today's sea (16) vs weather every 20 min (07).** Layered by scale, one each: TODAY'S SEA is one rule per day; the HOUR BELL rolls one mood per hour; nothing every 20 minutes (the chum bar is the 20-40 minute beat). At most one rule and one mood at once, plus at most one skill lane rule (03 T7's cap).
14. **Sound only for rare things vs a shanty on the kills.** Music is exempt; the kills fall on the drum; SFX only from Rare up; the bells are the one alert family (14 #20).
15. **Fixed printed odds vs odds tuned to player count (05, 06, 13).** Printed odds are fixed, chosen at launch for a target frequency ("about once a day game-wide" for the Sea King hook) from the toy's measured casts and kills per hour. If the real player count makes it never happen, the fix is a numbers change, which I count as tuning, not an update; the owner should know that this is the one patch I expect.
16. **Names to everyone (06, 13, 14) vs a one-person studio.** Roblox display names only, in fixed templates; no free text; word-list crew names; a kill switch on every permanent name surface. Whether a template with another player's display name counts as developer text is to be tested (06 open question 3). Every name surface works in ONE server first; "every server" is a bonus once toy 2 measures it.
17. **The 20-minute idle kick (10, 07) vs the owner's fact.** The owner's fact stands. Nothing in this game is designed as a "tap every 15 minutes" chore.
18. **Book as one page (11) vs books as places (12).** One BOOK drawer whose four picture tabs are the places (wanted wall, brig, fish log, hall of names). Two taps, never three.
19. **Meals as timers vs nothing taken.** One meal slot, one plate over the crew, no stacking; the bench crew cook a fresh plate when the old one ends, so the AFK player is never "out of soup". A buff ending is not a taking; the auto-refill makes it not feel like one.
20. **Watch Ladder rewards alts (14) vs nothing pays per account (16).** Rungs pay modestly (one chest each) and the Deep Watch pays book pages, not power; raid chains count distinct heroes inside a 1-second window, which an idle alt cannot supply.

---

## 6. HOW FISHING FEEDS THE FIGHT
The rule (lens 05): **fishing makes what the fight cannot (luck, food, beasts, maps, summons); the fight decides where you can fish and what is in the water.** One wallet, one book, one hero (the figure on the pier is your captain with your fruit's glow in his reflection). Fishing is the lean-forward place; the fight never stops while you are there (porthole).

**The owner's example, made exact: HOOK THE SEA KING.**
- Any cast in any zone has a printed chance, placeholder **1 in 5,000,000**, better in deeper zones (x2 per zone below the Reef) and in storm moods (x2). **Never raised by Robux**, never by a paid weather, never by a purchased bait. Fame is not for sale.
- The cast: the line snaps taut, the fishing page cracks open like a window, the screen goes black, one red eye opens: the colour-first reveal on the King himself (06 #7). The summoner's hero lands the first hit as a full cut-in.
- In that server: the chum bar fills at once, the raid begins in 60 s, the bar reads **"MIRA'S GORGEMAW"**, the sky writes **"HOOKED BY MIRA"** in cloud letters until the next King, every participant's chest is stamped with her name (05 #40), she gets the "SUMMONER" stamp and the snapped rod hangs on her poster forever (13 #1).
- In the Tale pipe: her name goes into the **Hall of Hooks** with a serial ("SUMMONER #38", date, zone, King variant), she becomes a **star in the constellation** of every fight's night sky (13 #83), the next clock raids of that King carry a fishing hook in his lip with her name on its tag (05 #41), and the tavern liar starts telling her Tale in other servers. Banner in every server: to be tested; if MessagingService fails it, the Hall, the star and the rumour still carry it game-wide through stored data.
- Two hooks in one game-day bring THE SEA QUEEN to the next raid everywhere (13 #90); a stacked absurd Tale.

**Everything else fishing feeds:**
| Fishing gives | Into the fight as | Ref |
|---|---|---|
| Any fish | a MEAL: the galley cooks it into one plate over the crew; tier sets size, variant sets the twist (molten = burn hits, frozen = slows the boss, charged = chain kills, the top finish = every drop rolls its colour twice for 5 min) | 05-2, 05-3 |
| Bait | ONE bait slot that raises luck on both pages (smaller in the fight) | 05-4 |
| A beast that fights back and wins the tug | SEND IT TO THE DECK (big button): it climbs aboard crowned as a bonus boss with x10 drops; beaten three times it is tamed as a crew assist (a kraken arm on every 20th kill) | 05-8, 05-9 |
| A castaway in a barrel | a Hand for the rigging | 04-23 |
| A crab with a key | a Shellbank on the deck with a chest one colour higher | 15-23 |
| A message in a bottle (~1 in 800) and map scraps | a SECRET SEA on the chart: five stages, unique enemies and boss | 05-10, 05-11 |
| Skill fish (a swordfish thrust, an eel chain) | a learned move for the weapon or style slot | 03-7 |
| The record fish | a trophy on the mast, behind every fight | 05-15 |
| Chum (junk) | fills the server's chum bar: every cast feeds the next King | 16-44 |
| King's Wake catches after a raid | king-scale fish; a summon during the Wake is x2 | 05-28 |
| The World Fish (1 in 50,000,000 in The Void) | lies across the stern AND behind the fight stage for 24 hours, tail on one page, eye on the other, seen by the server | 05-44 |

| The fight gives | Into fishing as | Ref |
|---|---|---|
| Each wall boss beaten | a deeper zone cracks open (first three zones free); the pier sign finally shows "BOSSES BEATEN: 4 · FISH x16" (the perBoss link already in sea.js) | 05-21, 05-22 |
| Kills | drowned enemies fishable for 10 min as DROWNED variants, filling the enemy book | 05-23 |
| Enemy parts (ink sacs, fangs) | bait ("KRAKEN INK: BEASTS BITE") | 05-31 |
| Tide Breaker | parts the stern's sea for 20 s: the next cast drops three zones free | 05-25 |
| Benched crew | sit on the stern rail and fish shallow water by themselves | 12-13 |
| A wall that holds you | the gold arrow names ONE fish that cracks him; tap = the pier with that bait on the hook | 05-32 |

**What is cut so fishing never becomes a second game**: pearls as a fishing-only currency (fold into the one wallet), the rod line as the depth cap (depth comes from the fight), five fishing sub-shops (one rod panel), the separate fish log with its own prizes (a tab of the one book, every prize fight-facing), selling good fish to the cat by default (the cat stays, the cook gets first claim), and a fishing quest board with its own stamp economy.

---

## 7. ROBUX: seven products, each at its moment, each proven on the player's own screen
Laws (09's five, kept): proof before price on the player's own fight; the moment makes the product; the buyer wins most and the server is glad; luck sits above money in the sky; Robux buys rate, time, early, looks and generosity, never the verb, the top of a ladder, or protection from a loss. Prices are placeholders.

| # | Product | Moment | Proof on his own screen | Free path |
|---|---|---|---|---|
| 1 | **TIDE LANTERN** (99 R / 30 min; gift version). Buyer x2 luck, everyone in the server x1.25; a lantern with the buyer's name hangs in the night sky of every fight in the server; everyone can send a free thank-you gull (09 #29-31, 13 #91) | Lucky Larry walks in with his "1 IN 50,000,000" hat; a storm mood starts; the grudge skull is near full | every book silhouette's odds redraw in rainbow beside the base number while it burns ("1 IN 60,000 -> 1 IN 30,000"), as Roblox requires for paid luck; the lamp and the haul show the colours | other players' lanterns (x1.25), the hour moods, the grudge |
| 2 | **SEA KING HORN** (199 R; one per server per 15 min). Fills the chum bar now; the raid carries "HORN BY KAI" in rainbow; everyone joins free (09 #23, 16 #17) | the hourglass is past 70% and the server is full | he was in the last raid and opened its chest; chest odds printed on the button (a paid-triggered raid may count as a paid random item: odds shown either way) | the bar fills itself |
| 3 | **FAIR WIND** x2 speed pass (149 R) and 15-min bottles (29 R) | the wall's cracks stop growing | the GHOST LANE: a translucent twin of HIS hero with HIS stats fights at x2 under the real fight for 20 s, two counters "You 41 / x2 82" (09 #1); once per wall attempt; plus a free daily tailwind (09 #2) | the tailwind, normal speed |
| 4 | **VARIANT HUNTER** pass (249 R): shiny / giant / stacked odds x2 | hunt mode is on and the counter is long | "you hunted 2,400 kills; with the pass: 1 IN 250" on the hunt counter he is already watching (11 T4) | base odds + the visible shiny pity on each page |
| 5 | **LOOKS**: skill finishes, kill-pops, sails, figureheads, poster frames, the crab look after Crab World (99-499 R; rainbow edge; earned finishes gold edge, always ranked above paid) | he sees a stranger's black-gold Tide Breaker lead the raid's CREW STRIKE or in the witness window | tap that name -> poster card -> TRY: 60 s of that finish on HIS hero in HIS fight (09 #35); looks only | mastery finishes, earned titles |
| 6 | **NIGHT WATCH** (249 R): each Watch Ladder rung chest gets one more roll; the hold for offline sealed crates is two barrels bigger | the return haul, at session end | the rung chest shows the extra roll greyed with the pass mark; the hold drawing shows the extra barrels, empty (14 T2, T4) | the ladder and the hold themselves |
| 7 | **STARTER** (99-199 R, once): 1 h of Fair Wind, a sail look, a cabin-boy Hand | right after his FIRST return haul (16 #27: the end of a first goal) | the haul he just opened, with what the hour of wind would have added drawn greyed from his own rate | all of it reachable free by Sea 3 |

Gift twins of 1, 2 and 5: pick a hero on your deck or in the raid; a parrot carries a bottle across their fight; their first kill after it pops in the giver's colour on the giver's screen (09 #51-52). Gifting a paid product to another player: to be tested under Roblox rules; restricted players (`ArePaidRandomItemsRestricted`) never see random products or receive them.

**Never sold**: the summon of the Sea King and its odds; any name in the gold line, the Hall of Hooks, a first-finder plaque, the constellation or a boss's armour; pity, the grudge, the luck ledger and the Wanted Board's outcome ("fill it now"); a wall skip; a skip of any ceremony (commons are instant by design: 16 #15); the Eight, crew slots, skill slots, bond; finite-copy and once-ever things; the trillionth kill, the Horizon, the extinct counter (no paid acceleration of shared counters); auto-fight, auto-skills, AFK earning (the verb); protection from a loss (there is none); a paid currency with better odds; trading, auctions, anything bet on chance; spend leaderboards; custom text; countdowns, sales, offers at login or mid-fight, two pop-ups at once. And "the roll that would have" is not built.

---

## 8. THE FIRST 60 SECONDS, second by second
Lens 10's Opening A, moved onto the deck, with the living world visible from frame one. No logo, no menu, nothing above eight words, the fight visible by 0:01.

- **0.0-0.4** Black, the sound of a blade leaving its sheath.
- **0.4-2.0** Hard cut: the deck at dusk, the captain mid-slash, a rowboat of five Bilge Rats boarding over the right rail; music already at bar 9. Behind, on the horizon, two to six small ships: the real players in this server (or pale ECHO ships, labelled, if the server is nearly empty: 06 #59). Kills on the drum; white sparks; coins spill on the planks.
- **2.0-3.5** Kill 4: a rat walks in rim-lit BLUE, a soft sting a beat before it arrives. It dies, the spark is blue, a wrapped blue bundle lands at the captain's feet. Anything the child taps answers: a tapped rat makes the captain dash to it and cut it now.
- **3.5-5.0** The powder keg (bottom-right, 76 units) is already full, gold, breathing.
- **5.0-5.5** The music drops out. A pink bathtub-boat rams the rail, pushed by ten rats: BILGE QUEEN MARROW (15's S1 mid boss; her grudge is that you sank her bathtub, and you are about to). Her rats form a living wall. Boss crack bar slams in at the top.
- **5.5-6.0** One gold finger-tap icon appears ON the keg. No words.
- **First tap (6-9 s; it fires by itself at 9.0 so nobody is stuck):** letterbox bars slide in from outside the safe area, the captain's cut-in slams across with "TIDE BREAKER!", five hits, the wave leaves the lane and cracks the boss bar into flying pieces, "99,999" in 60-unit digits. She has 1 HP.
- **+2 s** Silence. The Navigator (whom the child has not met) drops from the rigging and taps her with a tiny "1". The bathtub sinks with a splash. Laugh beat. The navigator stays at the rail: the first mate.
- **+1 s** One rat runs off the far side clutching his ear, the cut from the captain's sword on him. Two seconds, the only scripted beat in the game: this is the NEMESIS (15 #37). Nobody explains him.
- **~0:16-0:22** A CRYSTAL chest drops (the material shows its floor: Epic and up, honestly, 02 #21). It shakes; opens itself after 3 s unless tapped. The colour climbs its true gates: blue, magenta... it wobbles toward amber and settles: magenta. A weapon, the ANCHOR. The weapon slot cracks open on the arc and the anchor skill fires on the very next rat within two seconds (16 #33).
- **0:22-0:40** The fight runs at full speed. Two skills fire by themselves; the child may tap them. The blue bundle and two more wait in a pile at the captain's feet.
- **~0:35** On the horizon a flare goes up over another ship (a real player's Epic+, or nothing if none happened: never faked). The flare's colour hangs in the sky a second.
- **0:40-0:50** The pile is kicked: THE HAUL. Three bundles open cheapest first: coins, a blue map scrap... and a magenta fruit fragment, last.
- **0:50-0:55** The enemy ship lists, its mast cracks, it sinks behind the deck; its FLAG flies to the flag line along the top. A second ship pulls alongside.
- **0:55-1:00** One slow two-second pull-back over the ship and crew, the sky turning to night, the first star from a launched rat pinging in it. The bounty on the mast rolls up. The fight never stopped.

**What unlocks, one new thing at a time** (triggered by kill counts; the minute is a target; if two would land within 20 s the second waits; exactly one greyed silhouette always shows where the next thing will appear: 10 #35-36):
- **Minute 2: SHELLBANK.** The purse crab scuttles across the back of the deck with a chest for a shell. Tap = the chest bursts; untapped, the Navigator shoots it for the small share (16 #28). The gem counter is born from its first gems.
- **Minute 3-4: the BARREL rolls aboard** at the left thumb (12 #6 "places arrive"). First roll; odds on a long-press.
- **Minute 5: the second mate, the SNIPER**, freed from a cage on an enemy ship (04 #22). From now on the second luck is his shot on a falling Epic+ bundle: the child sees who caused the luck.
- **Minute 7-8: the island boss, and the SPYGLASS** shows the wall's silhouette on the horizon: Captain Gristle Halfhook.
- **Minute 10: the HOURGLASS** appears top-right, already part-filled by everyone in the server, and the Sea King's fin passes far behind the horizon ships. The lookout holds up his first card.
- **Minute 12-15: THE WALL.** Halfhook's flask-drinking trick, his red sign, the crack shield. Most new players break him here (scripted to be passable, never scripted to lose); a slow one sees him leave, keep the scars, and board every 3 minutes paying chunks.
- **Minute 15: THE BOOK** arrives on the wheel with 20+ pages already written (11 #1: Known Foe stamps since the first kill) and the brig door clangs with Halfhook in cell 1.
- **Minute 18-20: THE ROD AT THE RAIL** twitches. One tap: the stern page, the porthole, the first cast. The first fish is cooked: the first plate over the crew.
- **Minute 20: LUCKY LARRY** walks in with "1 IN 50,000,000" on his hat, the server's tally under it. He drops normal good loot. The odds ladder is now a joke the child understands. (No offer to a new player yet.)
- **Minute 20-40: the first SEA KING**, whenever the server's bar fills (a new player is always counted present; late is never punished: 06 #8).
- **Minute 30: the first WATCH LANTERN** lights on the stern (the 30-minute rung): leaving it on is now visibly a thing.

---

## 9. THE DRAWING LIST
Abundance where drawings are cheap for us (AI helpers, hundreds of models are fine: charter). Everything a colour, a size, an outline or a motion can do is CODE.

| Group | Drawn | Notes | Made in code (0 new drawings) |
|---|---|---|---|
| Enemy families | 24 | 8 seas x 3 families, one verb each (15 #1-8) | shiny, giant, cursed, gilded, crowned, frozen/charged/ghost/twin mutations, sea-mood marks, stacked pips, deaths as motions (01 #2), walk-in rim light |
| Elite props | 12 | shield, twin swords, bomb, wings, crown... (15 #17) | the prop is the rule |
| Carriers | 4 | Shellbank, Silverback, Gilded Hoarder, Vault Turtle | the swelling chest |
| Specials | 12 | Lucky Larry, Honest Harry, Gary, the tax crab, the dice crab, the stowaway, Herald, the cloaked captain who cannot die, the gull and its golden twin, the crab-in-the-chest, the ghost cook | counters on hats |
| Night / Deep Watch enemies | 10 | the rest are recolours + outlines | violet variants |
| Secret-sea enemies | 18 | 6 secret seas x 3 | |
| Weekly stranger parts | 30 | ~10 bodies, ~10 weapons, ~10 heads: SILHOUETTE-changing parts only | 52 strangers a year from the date seed |
| Stage + wall bosses | 16 | 15's named list, 8 mid + 8 wall | scars 1-10, names-on-armour layer, awakened recolour, star ranks |
| Rivals, hunter, nemesis | 13 | Rook, Commodore Brass, 2 rival crews (Velvet Gallows, Rustbucket Brothers), the nemesis in 8 stages, Vesper | the nemesis name from a safe word list |
| Sea Kings | 10 | 8 rotating (each in pieces), the Dreaming King, the Mother of Kings | shinies, phases, the hook-in-lip tag |
| The Eight | 8 | + 3 bond outfits each = 24 states | bond by distance; trinkets drawn on the captain (8 small) |
| Hands | 24 | + defectors made from enemy art recoloured friendly | stripes, shiny Hands |
| Hero | 1 | + 8 basic moves, iai, tics, awakened overlays per fruit | finishes are palettes; the hero ages with lifetime hours (coat wear rings) |
| Fruits | 30 | each tied to a clip | awakened, mastered, shiny looks |
| Weapons | 24 | swords lead | finishes, epithet tiers by kill count |
| Styles | 8 | | mastered stance |
| Skill clips | composer | body from parts; hand work only on signatures, mythical creatures, 12 fusion final frames, awakening films (03 cut list) | short forms, three clip tails, mastery beats, finishes |
| Fish | 60 | 6 zones x 10 incl. 3 giants + the World Fish | variants, weights |
| Meals | 30 plates | tier x variant | |
| Relics + trophies | 30 | 6 relic sets of 3, 12 trophies | carved / gold versions |
| Your ship | 1 deck in 10 build stages | + ~30 parts (cannons, masts, sails, figureheads) | |
| Enemy ships | 12 | one per sea + rival ships | 3 damage states as overlays, sinking as motion |
| Places on the deck | 12 | barrel, rod, wheel, keg, hatch, galley chimney, brig cells, lookout, hourglass, lamp, lanterns, parked chest | glows |
| Poster parts | 12 | 6 paper ages, 6 frames | stamps are text |
| Looks for sale | 15 | sails, figureheads, kill-pops, poster frames | most are palette families |
| Secret-sea backdrops | 6 | | |
| **Total** | **~430 drawings** (plus ~30 clip parts) | | **~2,000 book entries** |

That is about 110 more drawings than the 320 plan (11's re-cut). I take them because drawings are the cheap kind of cost for us; the expensive part of this list is not the drawings but the **eight Sea King trick scripts** and the **~30 Today's-Sea rule scripts**, which are code and balance.

---

## 10. WHAT IS CUT
**From the old game**: every crew % passive and EffectText (04 cut list), crew missions as a Beli menu, the old rebirth that resets bounty and doubles costs, bounty as a spendable or capped currency, stage stat lines and RecommendedDamage, arc intro paragraphs and boss intro texts, the 18 borrowed bosses as written (keep only their mechanics as ideas), scripted story losses, the text log and results screens, any "DEFEAT", training, jobs, gear shop, the 18-place harbour map, the walkable hall (owner's call), rankings as a page, the old Auto Fish pass (sold the verb), Extra Stash Slot, VIP "priority support", the battle pass skip tier, Beli packs with no moment, the four separate roll types.
**From our current plans**: "every kill can reveal" and coin pops on every kill; the second luck on every drop; the fixed 30-minute same-clock raid as the only raid; "pays only if tapped" crossers; "73%" as the wall's face; the dungeon page and the whirlpool; the book corner and crew figures crowding the fight screen (book to a drawer); the loot rail strip; the centre-bottom row of four skill icons (to the right-thumb arc); the screen flash on every variant kill (rim only, flash from Legendary); digits on light hits; skill cooldown numbers; the borrowed mythical; "Keep Mira?"; the paid fifth socket and fourth crew slot; mastery that only adds glow; the master skill's full 2.8 s on every cast; any skip setting or skip pass; the fishing ladder's own colours (repainted to the one ladder); pearls as a fishing-only currency; fishing's five sub-shops; the rod line as depth cap; the toy's serpent as a sea wall (it becomes Tidecoil's child); fish 96 -> 60; a separate AFK world; any recap that opens as a full-screen film; any streak or multiplier that resets.

---

## 11. THE THREE TOYS (each 60 to 90 seconds, each testing one risky belief, in this order)
**Toy 1: THE HAUL DECK.** *Belief: anticipated reveals (elites that walk in rim-lit, a haul every ~45 s, the gate climb inside it) hold a child better than a colour on every kill.* One deck, one sea's three families, the captain, one rail mate (the Sniper, so the second luck has a face), tappable enemies, the gold window. Built in two stagings that differ in ONE thing: A = brainstorm 21 (every kill can reveal), B = colour cue on every kill + elites + the haul. 90 s each, on a 733 x 313 phone frame. Measure with children and a stopwatch: where the eyes go, how many taps land on elites, which they ask to play again, and what they say they got. If A wins, my section 5.1 is wrong and the reveal budget comes back to lens 02.

**Toy 2: THE NAME IN THE SKY.** *Belief: a name can cross the game fast and reliably enough to carry a legend, and a child cares that it is HIS name.* Two live servers of the place (studio test plus a published private test), a fishing cast with the Sea King odds forced to 1 in 1, the crack, the eye, the bar "MIRA'S GORGEMAW", the cloud letters, and the Tale written to the Hall. Measure: MessagingService delivery rate and latency to the second server over 100 sends, the DataStore write and read for the Hall, and whether a template line with another player's display name passes as developer text. Show the clip to two children and ask what they would tell a friend. This toy decides whether section 0's pipe is "game-wide" or "per server plus stored", and the whole philosophy survives either way, at two very different sizes.

**Toy 3: THE CROWDED DECK ON A PHONE.** *Belief: a living screen (three rail mates with their verbs, a friend's hero on your deck, five horizon ships with flares, the witness window, a crossing carrier) fits on a mid phone without hiding the captain or dropping frames.* 60 s of the busiest honest minute: a friend boards, a Sea King fin passes, someone's flare goes up, the Sniper shoots a bundle, the Knight piles a row. Measure: frame rate on a mid Android and an older iPhone (to be tested: Roblox UI sprite budget), and one question to a 9-year-old after it: "which one is you, and who made that one turn pink?". If the answer is wrong, the rail mates become portraits (16 #12) and the horizon thins: abundance moves off the main screen into the crow's nest.

---

## 12. THE STRONGEST CASE AGAINST MY OWN GAME (ten lines, honest)
1. A world where anything can happen is a world where a child cannot say what the game IS; my sentence is already longer than a child's, and "anything can happen" is what every RNG game says.
2. Abundance multiplies balance: book %, meals, bait, relics, trophies, bond, moods, lanterns, sea rows and the rising tide all touch luck or damage; without one hard cap knob on total luck the economy breaks in week two, and I have not designed that cap.
3. The legend layer depends on cross-server behaviour that nobody has tested; if toy 2 fails, "everyone sees your name" shrinks to "the twelve people in your server", which is a much smaller promise.
4. Absurd odds tuned to a guessed player count either never fire (a dead legend) or fire hourly (a cheap one); fixing it is a numbers change after launch, against the no-updates rule.
5. Names in permanent places are a moderation risk I answer with a switch, not a person; one bad display name in the Hall on a busy day is a reputational cost for a one-person studio.
6. 40+ secrets, ~30 sea rules, 8 King scripts and a composer that must pass a judge are a long launch; "complete at launch" and "richest world" pull against each other, and the richest world may never ship.
7. A busy screen is exactly what lens 16's Lea quit on; toy 3 may prove that the living world must live mostly off the main screen, which weakens the spectacle that is my whole pitch.
8. Without prestige there is no big dopamine minute of the day; the Endless Current is "deeper numbers", which veterans of idle games know.
9. The format (side-on pixel anime auto-fight) still reads as copy number 56 to a 13-year-old in ten seconds; the deck and the names help only once he stays.
10. Fishing is the owner's favourite page and I made it a side room; if children love the stern more than the deck, my spine is upside down again.

**What would have to be true for it to be the top game on Roblox**: the haul must beat the every-kill sparkle with real children (toy 1); a Tale must reach every server within a minute so that one child's cast is the whole game's news (toy 2); the busy deck must hold 60 fps on a mid phone with the captain still obvious (toy 3); APL's players must be leaving a format they still like (lens 16's corpse bet) right when we launch; the launch must hold enough calendar content (daily seas, hourly moods, weekly strangers, seasons) to stand in for the update cadence that the measured research calls the strongest survival predictor; and the first legends (the first summoner, the first Larry drop, the first jailbreak) must happen in public within the first week, early enough to be filmed and retold, because a living world is only believed once somebody else's name is already in the sky.
