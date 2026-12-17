> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Fight core brainstorm, lens 02: THE KILL IS THE CAST (drops, reveals, the rarity ladder inside the fight)
Written 2026-12-14 19:35 UTC (machine date) by brainstormer 02, under `docs/briefs/030-fight-core-brainstorm-charter.md`.
Read before writing: the charter, `docs/briefs/CONTEXT-FOR-RESEARCH.md`, brainstorm 21, `docs/DOPAMINE.md`, `docs/DECISIONS.md`, brainstorm 12 (serials),
coreloop 1 (reference game), coreloop 3 (sections 6, 7), coreloop 9 (half B), and the fishing page's reveal code `docs/redesign/v3/fxkit/sea/sea.js`
(`reveal()`, the `VAR` table, `rollZone()`, the giant "tease"). All odds below are placeholders.

## The problem this lens has to solve (one paragraph)
The fishing reveal works because ONE cast gets about three seconds: splash, the catch flies up against light of its colour, the name slams in, "does it
light up?" for the second luck, freeze, flash, bars for the top tiers (`reveal()` in sea.js). The fight produces 1.5 to 2 kills a second. Three seconds per
kill is impossible, and the same three seconds on every kill would be wallpaper (DOPAMINE law 7). So the recipe has to be SPLIT: the cue (colour) stays on
every kill, the ceremony moves off the fight line into a place where it can resolve without stopping anything, and only the top of the ladder is allowed to
stop the world. Everything below is built on that split.

## How the fishing recipe maps onto a kill
| Fishing beat (sea.js) | Kill beat (proposal) |
|---|---|
| The cast | The killing blow (auto or tapped) |
| `rollZone()`: the hook sinks zone by zone, each a coin flip (pass 0.5) | The SOUL ORB climbs colour by colour, each step a real gate (idea 2) |
| The dark shape on the line | The orb's silhouette before it opens on the rail |
| The catch flies up against rays of its colour | Loot beam on the spot + orb flies to the rail (ideas 3, 5) |
| Name slam, tag in colour | Card on the rail; name slam over the fight only from Legendary |
| "Does it light up?" (gold 1/16, diamond 1/5 of those, rainbow 1/5 of those) | Same ring, only on Rare+ drops (idea 33) |
| FROZEN: break the ice with three taps | FROZEN enemy: break it out with three taps (idea 15) |
| CHARGED: the bolt catches the fish nearby | CHARGED enemy: its death chains into the next enemies (idea 15) |
| GHOST: it shows the way down | GHOST enemy: its death reveals a hidden stage (idea 15) |
| The giant shadow passing behind the line | The far-background shadow of something you cannot fight yet (idea 17) |
| Chest: tap to crack, opens itself after 5 s | Chest drop: identical (idea 20) |
| The Log | The Bounty Book with a variant grid per enemy (idea 40) |
| Junk (the boot) | NOTHING. The fight has no junk drop (cut list) |

---

## 1. THE IDEAS (numbered; tag = where it sits in the loop · what it feeds)

### A. Staging: a reveal at 2 kills a second
1. **THE SOUL ORB CLIMB.** Every kill above Common pops a pea-sized orb from the body that climbs the colour ladder step by step (grey, green, blue, violet...) as it flies to the top edge, 0.2 s per step, and stops at its rarity. The fight never waits for it. `[SECOND · fight → every drop]`
2. **THE LADDER IS THE DICE.** Rarity is rolled the way fishing rolls depth: a chain of gates, each a real coin flip taken in order. The climb animation replays the gates exactly, so an orb that stops on violet truly passed four gates and failed the fifth. The near miss is the mechanism, never paint. `[SECOND · honesty of every reveal]`
3. **THE RAIL.** A strip along the top edge (about 36 units tall on a 733 x 313 phone) where orbs land in a row and open left to right, up to 3 a second. Coins never touch it; they fly straight into the counter. The fight lives below, the ceremony above. `[SECOND · readability of the fight]`
4. **THE SEVEN-STEP STAGE TABLE** (one rule for the whole game): Common = coin tick, silent. Uncommon = green puff on the body. Rare = one-frame blue flash on the body, 40 ms hit-stop, beam. Epic = 120 ms hit-stop, half speed for 0.3 s, violet beam, card on the rail. Legendary = 0.3 speed for 0.8 s, black bars, rays, name slams OVER the fight, first sound. Mythical = the world stops: freeze, dim to black, hero cut-in catching it. Secret = silence, full black for 2 s, one heartbeat, then the thing. `[SECOND to SESSION · the whole ladder]`
5. **LOOT BEAMS.** Each landed drop stands a thin pixel beam of its colour for 1.5 s where the enemy fell. A screen of ten kills reads as a skyline of colours at a glance, even from across the room while AFK. `[SECOND · the cue]`
6. **THE COLOUR ARRIVES ON THE BLOW.** The hit spark of the killing blow already wears the rarity colour, 0.1 s before the orb exists. After twenty kills the eye watches the sparks, which is exactly where DOPAMINE law 2 says the thrill moves. `[SECOND · the cue]`
7. **SEALED UNTIL YOU LOOK.** If the player has not touched the screen for 60 s, Epic and better orbs do not open: they park on the rail as sealed eggs glowing their colour. On return the player taps them open one by one (contents fixed at the kill; one small line says so). AFK becomes a box of presents and the reveal is caused by a tap (law 6). `[SESSION · AFK → the return]`
8. **WHILE YOU SLEPT.** On return after an AFK stretch, the five best drops replay as 2-second clips, worst to best, labelled REPLAY, then the sealed eggs wait to be tapped. `[SESSION · return driver]`
9. **NOVELTY SCALING.** Show size = rarity step + novelty: first of its kind ever +2 steps, new variant +1, personal best size +1, serial under 100 +1; every tenth repeat of the same thing −1 (never below its own colour's cue). Your first Rare gets a Legendary-size show; your 400th Legendary gets an Epic-size one. The cue never lies, only the ceremony around it shrinks. `[FOREVER · keeps the ladder alive at hour 50]`
10. **THE STOP DIAL** (free, in settings): "STOP THE FIGHT FOR: EPIC / LEGENDARY / MYTHICAL / NEVER". Default MYTHICAL. Skipping is never sold (the reference game sells it and players complain). `[FOREVER · veterans]`
11. **THE DEATH IS THE CUE.** Rare+ drops change HOW the enemy dies: blue shatters to pixels, violet dissolves upward, gold turns to a gold statue that cracks, red bursts into a pillar, Secret folds into a black dot. One death animation per rarity, shared by every enemy: seven drawings, not hundreds. `[SECOND · the cue]`
12. **THE CATCH.** From Legendary up the hero leaps and catches the item mid-air (one shared animation, item sprite swapped in). The player's own hero is in the moment, every time it matters. `[10 MIN · the hero]`

### B. What walks in: anticipation before the kill
13. **THE WALK-IN (two lucks per enemy).** Spawn luck is rolled separately from drop luck and SHOWN: a gold enemy walks in rim-lit, with a short sting, two seconds before it reaches the line. The player gets the wait that a 0.5 s kill otherwise cannot give. `[20 S · anticipation]`
14. **SIZES.** Tiny (1/300: runs across, tap to catch, pays a pouch), Big (1/25: three hits, three drop rolls), Giant (1/800: half the screen, its own small health bar, ten rolls), Colossal (1/60,000: fills the screen, 20 s fight, the music turns, guaranteed chest). The book keeps your biggest by height ("2.41 m"). `[20 S to 30 MIN · book, chests]`
15. **MUTATIONS, ported from fishing's `VAR` table.** Value ladder: GOLD x3, DIAMOND x10, top finish x30. Perk mutations that DO something: FROZEN (arrives in ice, three taps to break, auto breaks it slowly), CHARGED (its death chains lightning through the next 3 enemies), GHOST (its death points to a hidden stage), MOLTEN (+5 to the kill streak), CROWNED (its drop table starts one step higher), TWIN (splits on death, both halves roll). `[SECOND to MINUTES · drops, streak, stages]`
16. **THE ESCORT.** A rare enemy walks in with four minions; kill all five within 3 s (an ultimate does it) and the rare's drop rolls twice. Teaches when a skill is worth firing by hand. `[MINUTES · skills]`
17. **THE SHADOW BEHIND THE SEA.** Every few minutes a huge silhouette (next sea's boss, a Secret enemy) walks across the far background layer. Not fightable. Its book page gains "SEEN" and its odds. The fishing tease, moved to the fight. `[MINUTES · wall, books]`
18. **THE BOUNTY MARK.** Every couple of minutes one enemy has a wanted poster pinned above its head with a price. Killing it is how bounty enters the game: it pays, and your own bounty number rises. `[MINUTES · the bounty]`
19. **THE RUNNER.** A Tiny that is not tapped in time escapes but leaves footprints across the bottom of the screen; it comes back later in the same session, guaranteed. A miss becomes a return, nothing is lost. `[MINUTES · lean forward]`

### C. What falls out, and what each thing is FOR
20. **COINS.** About 95% of kills. The size of the coin burst = the amount. FOR: rolls and upgrades. The gate maths guarantee that at least one non-coin drop lands every 20 s, so coins are never all there is for long. `[SECOND · rolls]`
21. **CHESTS ARE ROLLS.** The chest's material shows its FLOOR (wood, iron, gold, crystal); its contents roll upward from that floor. Three taps to crack, it opens itself after 5 s, auto opens it fast (the fishing rule, owner entry 53). Inside: fruit, weapon, deckhand, skill scroll. `[MINUTES · rolls]`
22. **NUMBERED WEAPONS FROM THE KILL.** From Rare up, a weapon drop is base + finish + trait, stamped "#312" at the kill, and its kill counter starts at "1 FOE" (the one that dropped it). `[10 MIN · hero power, show-off]`
23. **FRUIT OF THE SEA.** Each sea's enemies can drop (very rarely) the fruit that belongs to that sea: fire fruit in the volcano sea. Every sea keeps a reason to be farmed long after it is beaten. `[SESSION · fruit slot]`
24. **SKILL SCROLLS.** A new skill clip, or, for one already owned, a page of its mastery. The seventh copy evolves the clip's animation (mastery already decided). No scroll is a dud. `[10 MIN · skills]`
25. **TROPHIES.** One part per enemy kind (horn, mask, fin, banner), pinned on the ship. Duplicates add trophy stars: +X% drops from that kind. The ship becomes a wall of everything you ever killed. `[FOREVER · ship, book]`
26. **DECKHANDS.** 1/5,000, a beaten enemy kneels: "JOIN?" One tap, and it fights in the background lane for the rest of the game, as its variant (a Gold Grunt deckhand glitters). The crew of eight stays the crew; these are the extras. `[SESSION · fight power]`
27. **BAIT FROM THE FIGHT.** Fishmen and crab enemies drop bait for the fishing page. **SPICES** drop from land enemies and make fish dishes (crew food) stronger. The two places need each other. `[SESSION · fishing ↔ fight]`
28. **MAP PIECES.** 1/2,000 per kill; four make a map to a TREASURE STAGE: 60 s where every enemy is a chest-goblin. `[30 MIN · burst]`
29. **THE SEA KING'S TOOTH.** 1 in 20,000,000 per kill, any enemy, any sea. The screen goes red. The holder chooses WHEN to use it: it summons a Sea King raid on their server, and every server gets the banner "SAM SUMMONED THE SEA KING" (cross-server message: to be tested). The fight's twin of the owner's fishing example. `[FOREVER · raid, server]`
30. **THE POTS (nothing is junk).** Duplicates and commons melt automatically, no menu, no "sell": a stream of tiny orbs flows into a pot of their colour. A full pot fires one free roll of the NEXT colour up (100 green → one blue roll). `[MINUTES · rolls]`
31. **DROPS ARE AMMO.** Each drop's colour charges the skill slot that matches it: blue drops charge the weapon skill, gold drops the ultimate. A Legendary drop fires your ultimate instantly, in gold. The kill literally casts. `[20 S · skills]`
32. **THE FAT PURSE.** 1/50,000: a coin sack bursts into a 2-second fountain worth about an hour of coins. Pure "better than expected" (law 1). `[MINUTES · rolls]`

### D. The second luck, on the drop
33. **"DOES IT LIGHT UP?"** After a Rare+ drop opens on the rail, a ring circles it for 0.3 s (0.6 s for Epic+): gold 1/16, of those diamond 1/5, of those the top finish 1/5. Commons and Uncommons skip it: the budget goes where it can be felt. `[SECOND · value, show-off]`
34. **THE THIRD LUCK (Legendary+ only).** Two trait words appear one at a time ("STORM" ... "VAMPIRIC"), each with its own odds on tap. Drawn first, only displayed; no spinning reel that brakes beside a jackpot. `[10 MIN · weapons]`
35. **THE SERIAL STAMP.** Last beat of every numbered reveal: a stamp slams "#312". #1 gets a gold plate and a server banner; #7, #77, #777, #1000, #1234 get a small mark of their own: extra rarity with no new art. `[FOREVER · show-off]`
36. **KILL SERIALS.** Rare enemy variants are numbered when KILLED: "THE 41ST DIAMOND GRUNT EVER FELLED". The book keeps your lowest number. `[FOREVER · book]`
37. **MINT MARKS.** Anything dropped during a sea state or a raid carries its stamp forever ("STORM-MINTED", "RAID-MINTED"). `[FOREVER · clocks]`
38. **ONE NUMBER OF QUALITY.** Weapons have a forge weight, fruits a ripeness 1 to 100. Ripeness 100 is 1 in 100 and anyone can read it. Cheap second axis, one number, no stats screen. `[FOREVER · show-off]`

### E. Ladders beyond reach
39. **NINE RUNGS.** Common, Uncommon, Rare, Epic, Legendary, Mythical, Secret (1/1M), Divine (1/100M), and "?" (its odds shown, nothing else known). `[FOREVER · the chase]`
40. **THE VARIANT GRID.** Each enemy's book page is a grid of size x finish x mutation. The corner cell "COLOSSAL · TOP FINISH · CROWNED" reads "1 IN 4,300,000,000,000 · NEVER SEEN". Grids fill hours 50 to 200 with recolours, not new drawings (coreloop 9: variants are 60% of what is left at 50 h). `[FOREVER · book]`
41. **ONE OF ONE.** Each sea holds one named item that can exist ONCE in the whole game (about 1/500M per kill there). When found, its book slot in every player's book shows the finder's name forever. `[FOREVER · server, status]`

### F. Pity and honest odds
42. **THE GRUDGE.** A skull at the end of the rail fills with every kill that gave no Epic+. Full: the next kill is guaranteed Epic+, and the skull cracking IS the cue. Small text: "EPIC IN 212". Visible pity doubles as a goal bar (law 9). `[10 MIN · rolls]`
43. **THE LUCK LEDGER.** Tap any silhouette: "1 IN 60,000 · YOU: 1 IN 41,000 · YOUR KILLS: 38,100 · 47% WOULD HAVE IT BY NOW". It teaches odds without one false word. `[FOREVER · understanding]`
44. **TRUE LUCK.** The session card says "LUCK TODAY: 1.8x AVERAGE" from real expected value. Unlucky days say so too, and point at the grudge. `[SESSION · trust]`
45. **PITY PAYS A CHOICE.** The Mythical pity (placeholder: one per 80,000 kills) gives a pick of three shown Mythicals from the current sea. A sure thing becomes a decision. `[DAY · rolls]`
46. **NO PATH TO A LIE.** Build rule: the animation reads only the gate results. There is no code path that shows a colour that was not rolled. A reviewer test plays 100,000 kills and compares colours shown to colours rolled. `[rule · trust]`

### G. Near miss, done honestly
47. **THE WOBBLE.** When the orb stops, it leans 0.15 s toward the next colour before settling. Always true (it always failed that gate), the same for every orb, so it is a rhythm, not a trick. `[SECOND · tension]`
48. **ALMOST IS A GOAL.** When the grudge is above 90%, or a book grid is one cell short, the rail shows it ("1 LEFT"). The legitimate near miss: real progress beside a visible goal (coreloop 3, section 6). `[MINUTES · goal gradient]`
49. **THE SHADOW WAS REAL.** Every background silhouette (idea 17) is a creature that truly exists in the next sea, with its true odds. The tease never shows something that cannot be had. `[MINUTES · trust]`

### H. Witnesses (a rare thing is worth more when others see it)
50. **HORIZON PILLAR.** When anyone in the server gets Legendary+, a pillar of that colour rises on the far horizon of everyone else's fight, with the finder's name, for 4 s. Your fight is a window onto the server. `[MINUTES · server presence]`
51. **THE SPLASH.** A Mythical drop splashes: every player in the server gets a small coin rain "FROM SAM'S MYTHICAL". Witnesses benefit, so rare finders are liked, not envied. `[SESSION · server]`
52. **KILL OF THE HOUR.** The server's rarest drop in the last hour stands on a tiny plinth in the corner of every screen, with the name, until someone beats it. `[30 MIN · server]`

### I. Stupid dumb absurd (odds or scale beyond reason)
53. **THE BILLIONTH KILL.** One counter of every kill by every player in the game, ticking on the main screen. Whoever lands kill #1,000,000,000 gets a 1-of-1 title and their name on the loading screen forever; every 10,000,000th kill pays a small crown. Not chance at all: pure scale (global counter: to be tested). `[FOREVER · everyone]`
54. **THE NESTING CHEST.** Any chest has 1/8 to hold another chest, which has 1/8 to hold another... Each layer is bigger and gaudier; depth 10 is 1 in a billion. The deepest chest ever opened is on the board with the opener's name. `[MINUTES to FOREVER · rolls]`
55. **COIN FLOOD.** 1/1,000,000 per kill: coins fill the screen physically from the bottom, pixel by pixel, until the fight is buried; the hero swims up through them. Six seconds. A day of income. `[SESSION · rolls]`
56. **THE GRUNT WHO HAD IT.** 1/1,000,000,000: the weakest enemy of Sea 1 drops a Divine. After it happens once, the grunt's book page wears a gold frame for EVERY player: "SOMEONE GOT IT FROM HIM". Sea 1 is never truly dead. `[FOREVER · old seas]`
57. **THE CHAIN OF A HUNDRED.** 1/1,000,000: a CHARGED enemy whose lightning jumps through the next 100 enemies of the stage. 100 kills in one second, 100 orbs climbing at once: a firework of colours across the rail. `[SESSION · spectacle]`
58. **THE MIRROR.** 1/5,000,000: an enemy walks in that is a pixel copy of ANOTHER player in the server (their look, their name). Beat it and you get their "Mirror Medal"; they get a ping "SAM BEAT YOUR MIRROR" and a free roll for being famous. Nobody loses anything. `[DAY · server]`
59. **THE TOOTH TWICE.** Two Sea King's Teeth (idea 29) in one hand fuse into a Crown: the Sea King raid on EVERY server at once, your name on all of them. Odds about 1 in 4 x 10^14 kills. Probably never. That is the point; the book shows it. `[FOREVER · the whole game]`
60. **THE KILL THAT OPENS A SEA.** 1/250,000,000: an "Island Deed" drop. A tiny sea appears on your chart, named after you; anyone in your server can sail there for 10 minutes a day, and its enemies drop your name on their trophies. `[FOREVER · server, status]`

---

## 2. MY TOP 8

### T1. The Soul Orb Climb + the ladder is the dice (ideas 1, 2, 47)
- **10-year-old:** a little ball goes grey, green, blue... and you yell "keep going!" every second. It is a slot machine that cannot lie.
- **Hour 50:** the bottom steps become invisible rhythm; the eye only lights at the step that is rare FOR THEM (with idea 9). The ladder still has three rungs they have never seen.
- **Against:** at 2 kills a second the climb could become noise on a small screen; sequential gates make high rarities follow one fixed shape of odds, which constrains the economy designer.
- **Needs:** one orb sprite x 9 colours, the rail, the gate roll in the server (the same code shape as fishing's `rollZone`), a test that shown = rolled.
- **Phone:** yes, if orbs are 6 to 8 units and the rail is a single strip; must be tested on 733 x 313.
- **Robux:** a luck potion offered as a calm "View" chip on the rail ONLY right after an orb stopped on Epic or higher, with the boosted gate odds shown as numbers (Roblox rule for probability modifiers).

### T2. Sealed until you look (ideas 7, 8)
- **10-year-old:** you come back from dinner and there are glowing eggs waiting for you to crack.
- **Hour 50:** the AFK night shift ends with a ceremony instead of a number; it is the best "return" moment the game has.
- **Against:** after 8 hours AFK the eggs could number in hundreds and become a chore; needs a cap (best 10 sealed, the rest opened in one sweep).
- **Needs:** idle detection, egg sprites per colour, the replay system (which can reuse the reveal with a REPLAY tag).
- **Phone:** yes; taps are large.
- **Robux:** none on the eggs. Never sell "open all" or the contents.

### T3. Novelty scaling (idea 9)
- **10-year-old:** it never notices it. It just feels like the game is excited when IT should be.
- **Hour 50:** this is the whole point: the 400th Legendary does not stop the fight, the first Prism Giant does. The ceremony follows surprise, which is literally what dopamine measures.
- **Against:** a player might feel cheated that a Legendary is "small" now; mitigation: the colour cue never shrinks, and any first or record still gets the full show.
- **Needs:** per-player counts per item and variant (the book already keeps them), one formula.
- **Phone:** yes (it reduces screen clutter).
- **Robux:** none.

### T4. The walk-in: two lucks per enemy (ideas 13, 14, 16)
- **10-year-old:** "THE GOLD ONE IS COMING!" They see it two seconds early and they get ready.
- **Hour 50:** Colossal and Crowned walk-ins are the only moments a speed-farming fight gives an advance wait. The escort makes the ultimate a decision.
- **Against:** more spawn types means more drawing per enemy (sizes and rim light are cheap; escorts are a rule, not art) and balance work on HP.
- **Needs:** rim-light shader per colour, scale per size, a sting per rarity, enemy HP by size.
- **Phone:** yes; the walk-in happens on the right edge where the eye already is.
- **Robux:** a "variant hunter" pass (spawn luck up, numbers shown), offered the first time the player sees SOMEONE ELSE's horizon pillar for a variant (coreloop 9 B2).

### T5. Mutations that DO something (idea 15)
- **10-year-old:** a frozen enemy you smash, a lightning one that kills its friends. Each one is a tiny game.
- **Hour 50:** the value ladder (gold, diamond, top) is the long chase; perk mutations keep breaking the rhythm (law 8: change the kind).
- **Against:** FROZEN asks for taps in a game people leave running; it must resolve itself (fishing already does: auto breaks it).
- **Needs:** palettes per finish (free), six small effects, all already designed and coded on the fishing page.
- **Phone:** yes.
- **Robux:** none directly; it lives under the variant hunter pass in T4.

### T6. Drops are ammo + the pots (ideas 30, 31)
- **10-year-old:** a gold thing falls out and your ultimate fires right away. Cool.
- **Hour 50:** nothing is ever junk: every duplicate is fuel for a roll or a skill. The rarest drops become the most frequent anime clips at endgame, which ties the two things the owner loves (reveals, skills) into one beat.
- **Against:** linking skill timing to drop luck makes damage output random; a lucky stretch fires three ultimates in a row (could be the best moment of a session, or could flatten the ultimate's specialness).
- **Needs:** charge bars per slot, the melt stream, pots on the rail.
- **Phone:** yes, the pots are four small jars.
- **Robux:** none.

### T7. The grudge + the luck ledger + true luck (ideas 42, 43, 44)
- **10-year-old:** the skull fills up, and when it cracks something good comes. They can count down to it.
- **Hour 50:** the ledger tells them exactly how unlucky they are; trust makes them stay. Coreloop 1: players of the reference game complain about LUCK, not grind.
- **Against:** visible pity makes some kills feel "worthless until the skull is full"; the ledger can show a 17-year-old that a Divine is 800 hours away.
- **Needs:** counters, one tap panel, the expected-value maths.
- **Phone:** yes, if the ledger is one card with four short lines.
- **Robux:** NONE. Selling pity is the line we do not cross. The honesty is what makes the luck potion credible.

### T8. The Sea King's Tooth (ideas 29, 59)
- **10-year-old:** the legend on the playground: "someone found a Tooth and the whole game saw his name".
- **Hour 50:** the one drop that can change the whole server's evening, possible on any kill, including the AFK ones.
- **Against:** at 20M odds it may happen a few times a day game-wide, or never, depending on player counts; cross-server banners are untested on Roblox; the raid clock already exists, so an extra raid must not break its economy.
- **Needs:** the raid (exists in the proposal), a red reveal (Secret-size), the banner, a holder's "USE" button.
- **Phone:** yes.
- **Robux:** never sell the Tooth. Server luck (named buyer) during a raid the Tooth started is honest: the raid is the moment of need.

---

## 3. THREE COMBOS
1. **THE HONEST LUCK ENGINE (2 + 42 + 43 + 47 + T1's potion).** The climb shows the real gates, the wobble shows the real failure, the grudge shows how far to a guarantee, the ledger shows the odds, and the potion is offered right after a real near miss with its new numbers on screen. Each makes the others believable: a game that never lies about luck can sell luck.
2. **THE NIGHT SHIFT THEATRE (7 + 8 + 9 + 50 + 52).** Hours of AFK produce sealed eggs; the return plays "while you slept", the player cracks the eggs; novelty scaling makes any first in the batch erupt; a Legendary among them throws a pillar onto everyone else's horizon and may take the Kill of the Hour plinth. AFK turns into a morning event in front of the server.
3. **THE GOLD WALK-IN (13 + 16 + 31 + 33).** A gold enemy walks in with an escort; the player fires the ultimate by hand to take all five inside 3 s; the double roll lands gold; the gold drop recharges the ultimate at once. Anticipation, a decision, the clip, the reveal and the next clip in five seconds: the fight's core beat in one chain.

## 4. WHAT I WOULD CUT (in my lens)
- **The full fishing reveal on every kill.** "Colour first, then the thing, then a second luck" on each kill (brainstorm 21 wording) cannot run at 2 kills a second. Keep the colour on every kill; the thing on the rail; the second luck only from Rare up.
- **Junk drops.** Fishing's boot does not come to the fight. A kill is never a disappointment below coins.
- **Any SELL / KEEP inventory step for fight drops.** Duplicates melt into pots by themselves (idea 30). The fishing inventory with the cat stays fishing's.
- **Drop names on common drops.** No words below Rare; colour and coin size only (eight-word rule).
- **A paid "skip animation".** Free stop dial instead (idea 10).
- **"Rainbow" as a drop finish name and colour.** Rainbow light = Robux by our own rule; the top finish needs another look (prism, starlit). Same check for the fishing page.
- **Separate treasure gull.** Fold it into the Tiny runner (idea 14/19): one rule, enemies from the sea's own cast.
- **Gear drops of +stats.** Gear shop is already cut; weapons drop as numbered, rolled things with one quality number, never a stat sheet.

## 5. OPEN QUESTIONS
1. **Colour collisions.** The fishing rarity colours (Epic purple, Legendary gold, Mythical red-pink) collide with the colour rules in force (violet = variant, gold = yours/next free step, red = boss, rainbow = Robux). Which wins: the rarity ladder or the meaning colours? The cue must be the same everywhere (law 3), so this has to be settled before any drop is drawn.
2. **How many Epic+ per minute at 2 kills a second?** If the gate odds give one Epic every ~30 s, the rail is lively; one every 3 minutes, the fight goes grey. Needs a simulation with placeholder odds, not a guess.
3. **Readability on 733 x 313.** Can a player tell a blue orb from a violet one at 6 units, at speed, on a phone in daylight? Test with the toy.
4. **Does a Mythical stop the world during the Sea King raid**, when every player shares one deck? One player's stop would freeze everyone's view (maybe a feature: a server-wide stop with the name).
5. **Global counters and cross-server banners** (ideas 29, 35, 36, 53, 59): MemoryStore/DataStore costs and limits, and whether messages reach every server: to be tested.
6. **Paid luck and policy.** Any Robux-bought luck turns the drop table into a probability modifier under Roblox's rule: boosted odds must be shown. Players whose region restricts paid random items (PolicyService) must not get paid luck; does that also lock them out of server luck someone else bought?
7. **Sealed eggs cap.** How many eggs before opening them is a chore: 5, 10, 20?
8. **Deckhands vs the crew of eight.** Do recruited enemies muddy "who is my crew", which the owner already found unclear?
9. **Does drops-as-ammo make the ultimate too common** at endgame, turning the benchmark clip into wallpaper (red team death 1)?
