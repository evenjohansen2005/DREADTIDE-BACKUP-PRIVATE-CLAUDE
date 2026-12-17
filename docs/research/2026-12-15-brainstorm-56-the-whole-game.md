# Brainstorm 56: THE WHOLE GAME: endless, story, every mode, what each one pays, and how they feed each other (Opus 5.5, 2026-12-15; entries 148 and 151)
His ask: think of the entire game: the endless loop, how STORY works, the modes already on the fight page but not built, and whether they give drops, equipment and chests; dig deeper on each (fits? looks good? makes sense? players like it?) and ask the questions he has not asked.
What exists today: the fight page's MODES panel (slice2/hud-extra.js) lists ENDLESS (live), STORY ("OPENS AT WAVE 10"), HORDE ("SOON"), BOSS RUSH ("SOON"). The shelf holds 13 bosses (Harbour Warden, Brasswick, the 10 m2 bosses: Old Beacon, the Bowsprit Owl, Grandfather Atoll, Lady Tattersail, Major Mortar, Mister Murk, Mother Nacre, Stewpot Granny, Baron Hourglass, The Hoard), the 3 sea kings (the Horned Deep, the Lantern Maw, the Drowned Fort), 28 enemies in 4 crews (m1), named crew (Wren, Sorrel, Hale, Brakka, Oro), 36 m4 weapons, the approved fishing page.
Companion: brainstorm 55 (the core loop, loot, levels, crew).

## 1. The rule that holds it together (MINE)
ONE fight engine, ONE captain + crew, ONE bag. A mode only changes WHAT COMES AT YOU and WHAT IT PAYS, and every mode pays something the others do NOT, so every mode has a reason to be played and none is a dead end.

## 2. The map of what feeds what
| resource | comes from (mainly) | is spent on | the moment |
|---|---|---|---|
| WEAPONS + GEAR | Endless boss chests, enemies dropping what they hold, the ghost ship, Story first clears, Boss Rush sets, the raid | equipping (the fight changes), salvage into scrap | the chest reveal |
| SCRAP | Horde (in bulk), salvaging duplicates | the FORGE: make the type you want (the guaranteed path) | the forge's hammer strikes |
| PEARLS | fishing (approved page) | INSERTS in weapons (tint the clip) | the pearl set into the blade |
| GEMS | Story stars, codes, daily, the hall | ROLLS for STYLE / FRUIT / ULTIMATE skills (the ROLL page) | the rope haul of the roll |
| CREW | Story (one named mate per sea) | ship jobs, bonds | the join scene |
| GOLD | everything, offline pay from the best wave | upgrades, forge cost, ship parts | the number |
| MAP PIECES (new, see 4.5) | one piece can drop in ANY mode | a DIG: the week's big gamble | the X on the map |

## 3. The four modes on the fight page, in depth

### 3.1 ENDLESS (live today)
- WHAT: waves forever, a boss every 5 waves, harder each sea; the wave record.
- PAYS (only here): the steady CHEST stream, the GHOST SHIP (0.5% per wave), offline pay from your best wave (12 h cap).
- DOPAMINE: the boss chest every ~1.7 min (brief 089 builds the reveal); the ghost ship's sail on the horizon.
- FIT CHECK: fits (it is the spine). Looks good: the fight already does. Makes sense: yes. Players like it IF the top tiers stay rare and the chest moment is great (loot simulator: at today's pace any careless table floods).
- QUESTION HE HAS NOT ASKED: should Endless take place in the seas you have opened in Story (the backdrop and the enemy crews change as you go further), so Story gives Endless its variety?

### 3.2 STORY (shown, "OPENS AT WAVE 10")
- THE FICTION (MINE): the captain chases THE HORIZON, the edge of the map where the sea ends (THE HORIZON is already one of the six CALAMITY weapons: the story's goal and the rarest item share a name). Each sea is a place with its own boss from the shelf; a named mate joins in each sea.
- ARC 1 (4 seas, about 10-15 h of first play; brainstorm 46):
  | sea | place (art we have or can make) | boss | mate who joins | the sea's signature drop |
  |---|---|---|---|---|
  | 1 THE HARBOUR | golden-hour deck (live) | the Harbour Warden | Wren (lookout) | the Rusted Cutlass family |
  | 2 THE LANTERN COAST | night coast, lighthouse | Old Beacon | Sorrel (cook) | lantern weapons |
  | 3 THE STORM BELT | storm sea | Lady Tattersail | Hale | storm finishes |
  | 4 THE PEARL TRENCH | deep blue, pearl beds | Mother Nacre, then the Lantern Maw rises | Brakka | pearl inserts; the Maw's first drop |
- HOW IT PLAYS: 5 stages per sea, 3-5 waves each, stage 5 the boss. A 5-10 s scene at a sea's start and at its boss (the CINEMA camera), one line of speech at most, never a text box.
- PAYS (only here): a GUARANTEED first-clear chest per stage (you know the TYPE, not the item: the surprise stays), the NEW CREW MATE, the next place; 3 stars per stage (no crew down / under a time / all elites) -> star chests at 15, 30, 45 stars per sea. Later a HARD tier that raises the drop floor (the reference game's raids: legendary 24.9% -> 99.7%).
- FIT CHECK: fits (his "storymode", 108; "100% freedom" on story, 59). Looks good only if every scene is pictured and short. Makes sense: it gives the game a direction and the crew a reason. Players like story when it is short and pays; long text kills it (his own 70).
- QUESTION HE HAS NOT ASKED: "OPENS AT WAVE 10" means a new player starts in Endless with no reason or crew. Should a NEW player start in STORY sea 1 instead (it teaches the fight, gives Wren, ends on the Warden), with Endless opening after it? My lean: yes.

### 3.3 HORDE (shown, "SOON")
- His words: "I can see HORDE being its own gamemode, with TONS of tiny ones, and perhaps long range flintlock users shooting at you, like a boss sometime" (102).
- THREE WAYS IT COULD WORK (variations; he picks):
  - A SURVIVE: 3 minutes against an endless pour of tiny enemies; flintlock shooters on the far rail; a kill ladder (100 / 250 / 500 / 1,000).
  - B BOARDING: two enemy ships hook on, planks drop on both sides, they pour across; you hold the deck until their captain (the "boss sometime") swings over.
  - C FOG NIGHT: lanterns only; tiny enemies are shadows until the light finds them; the flintlocks are muzzle flashes in the fog.
- PAYS (only here): SCRAP in bulk for the FORGE (the guaranteed path), a horde-only finish (e.g. TRAMPLED: a boot print on the blade), the kill record.
- DOPAMINE: the kill counter crossing a rung fires a chest that grows with the rung; multi-kills with area cards (a single SKYFIRE wiping 30 tiny ones).
- FIT CHECK: fits (his idea). Looks good if tiny enemies read (silhouettes 40-60 px) and do not melt into effects. Makes sense: it pays the slow, sure path the chest stream does not. Players like mass kills. RISK: performance (dozens of sprites: run gpucost), and readability.

### 3.4 BOSS RUSH (shown, "SOON")
- WHAT: the shelf's bosses back to back.
- THREE WAYS: A GAUNTLET (3 bosses, no healing between); B DAILY THREE (a rotation with one twist each day: "rage from the start", "no crew"); C RACE (the fastest kill time on the server board).
- PAYS (only here): boss SETS (2-3 items per boss that belong together; a set bonus: e.g. the Beacon set's lantern flail + lamp hat light the deck), the BOSS INDEX (each boss's portrait filled in).
- FIT CHECK: fits. Looks good ONLY when each boss reaches the Warden's quality; today the 10 m2 bosses are 9-second lab loops, not full fighting rigs: the cost is real. Makes sense: reuses bosses after Story. Players like sets (collection with a goal).
- QUESTION HE HAS NOT ASKED: which 3 bosses come up to the Warden's quality first? My lean: Old Beacon, Lady Tattersail, Mother Nacre (they are Story's next three seas: one piece of art, two uses).

## 4. Modes and events NOT on the page yet (creative, regular to crazy; each with a fit check)
4.1 SEA KING RAID (planned, brainstorm 47): the whole server vs the Lantern Maw (lure / eye / maw stages); loot rains from the burst monster. Pays raid-only weapons and auras. Fit: his favourite art becomes the week's event; risk: the biggest build; must not need the newest gear to enter.
4.2 THE GHOST SHIP (an event inside Endless): FIGHT or SAIL ON; its own set up to CALAMITY. Fit: perfect; cheap (a ship we already draw + a palette).
4.3 STORM EVENTS (server weather, like the garden game's weather that made mutations): for 10 minutes a storm raises the chance of the STORM finish in every mode. Fit: makes the server feel alive; cheap (the storm sea exists as a look).
4.4 CURSED VOYAGE (endgame, risk for reward): before a run, take curses (enemies faster, no healing, fog) for better chest floors, like a heat system. Fit: gives top players a reason to replay; risk: a menu of numbers (his "a bunch of text"): show curses as cursed objects you hang on the mast.
4.5 THE TREASURE MAP (the glue, my favourite new idea): one MAP PIECE can drop in ANY mode; 4 pieces make a map; the map opens a DIG on an island: a short scene, the crew digs, the chest is buried: a guaranteed LEGENDARY+ with a real CALAMITY chance. Fit: gives every mode a shared goal and a "want next" you can see (the map filling up). Players love maps. Risk: none big; numbers via the simulator.
4.6 MUTINY NIGHT (funny): once a week a curse turns your own crew into ghosts that fight you; beat them to free them (they thank you; their bond levels up). Fit: funny and crew-building; risk: confusing for new players: only after Story arc 1.
4.7 THE DEEP (with fishing): dive below the ship: the fight continues underwater among the sea kings' bones; pays pearls in bulk and the summon for the raid. Fit: ties fishing in; risk: a whole new backdrop.

## 5. A player's day and week (MINE: does the loop hold?)
- A 20-minute session: claim offline pay -> one Story stage (a guaranteed chest; maybe a new mate) -> push Endless (chests every ~1.7 min; the ghost ship once in a while) -> equip the best drop and see the next wave change.
- A long AFK day (his player): Endless runs all night (offline pay capped at 12 h; the chest stream while online); in the morning: forge with the night's scrap, check the map pieces.
- A week: Boss Rush for a set piece, a Horde run for scrap, the raid with the server, a DIG with a completed map, the hall to show the best serial.
- Does it hold? Every mode pays differently (chests / guaranteed types + crew / scrap / sets / raid weapons / pearls / skills), and every big reward changes what you SEE in the fight. The weak spot: if the chest reveal is not great, the whole spine is weak: brief 089 is the most important build in the game right now.

## 6. QUESTIONS HE HAS NOT ASKED (new in this pass; brainstorm 55 section 8 has ten more)
1. Which mode does a NEW player start in? (lean: Story sea 1; Endless opens after the Warden)
2. Should Endless follow Story's seas (backdrops and enemy crews change as you go)? (lean: yes)
3. How many modes at launch? (lean: Endless + Story + Horde; Boss Rush after three bosses reach the Warden's quality; the raid with the hall)
4. One bag for every mode, or a per-mode stash? (lean: one bag; the dock keeps overflow, nothing is deleted)
5. Energy/stamina limits on modes? (lean: NONE: an idle game that limits play fights its own players)
6. Separate leaderboards per mode? (lean: wave record, horde kills, boss-rush time, raid damage: each mode its own board in the hall)
7. Does the map/dig become the main WEEKLY moment, or the raid? (lean: the dig is personal, the raid is social: both)
8. Do story bosses come back as raid bosses later (stronger, with the server)? (lean: yes for the sea kings)
