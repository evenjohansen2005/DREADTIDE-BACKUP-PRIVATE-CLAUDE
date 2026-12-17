> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Fight core 12: what is built AROUND the fight (the places and pages)
Lens 12 of brief 030. Written 2026-12-14 19:35 UTC (`date -u`). Read before writing: `docs/briefs/030-*`, `docs/briefs/CONTEXT-FOR-RESEARCH.md`, brainstorm 15, brainstorm 21, coreloop-4 (audit), parts of coreloop-5 (presence) and coreloop-8 (UI-only games). No web search was made. Everything below is MY GUESS unless it cites one of those files. Nothing was played or measured.

## 0. The thesis in one paragraph
The fight never leaves the screen. There is no Home page, no tab bar and no menu: the fight happens ON YOUR OWN SHIP'S DECK, and the places around it are objects on that deck (a fruit barrel, a hatch, the stern rail, the mast, the shipwright's bench). Tapping one slides a DRAWER over the right part of the screen while the fight keeps killing and dropping on the left. Only fishing gets a full page, and even there the fight stays alive in a round PORTHOLE in the corner. Every place must answer "what does this do to the next kill?" or it is cut. The audit's six pages become: one screen (the deck), one full page (the stern), four drawers, two pop-ups.

### Navigation on a phone (733 x 313 units, landscape, thumbs on the left and right edges)
```
+---------------------------------------------------------------+
| [mast/crow's nest: lookout icons]          [compass=settings] |
|                                                               |
| [STERN   ]        THE DECK = THE FIGHT              [BARREL ] |
| [rod     ]   hero + 3 crew  vs  boarders             [rolls  ] |
|                                                               |
| [HATCH   ]   drops pop here, tap to grab         [SHIPWRIGHT] |
| [below   ]                                       [upgrades  ] |
|   anchor (push/farm)        skill icons x4       wall gauge   |
+---------------------------------------------------------------+
Drawer open:  [ fight keeps running 40% ][ drawer 60% from the side you tapped ]
Fishing:      [ full stern page ............................ (porthole: live fight) ]
```
Laws: (1) everything is two taps from the fight at most; (2) tapping the visible fight closes any drawer (no X buttons); (3) deck objects never move, so they work as a rail; (4) the left thumb owns stern + hatch, the right thumb owns barrel + shipwright; (5) one drawer at a time, one row of picture tabs inside it at most; (6) a gold rope (the wall arrow) can open any drawer already on the right item.

---

## 1. Every place the brief names: what it gives the fight, what it takes, how often, its form, verdict
| Place | Gives the fight | Takes from the fight | Visits | Form | Verdict |
|---|---|---|---|---|---|
| FISHING | Crew food (via galley), roll tokens, sea-monster bonus enemies, the Sea King cast | Your eyes (it is a full page) | Every few minutes when active; bench crew do it AFK | FULL PAGE (the stern) with the fight in a porthole | KEEP, the only full page. Pearls fold into Beli; its five shops fold into one rod panel. |
| REROLLS / LOTTERY | New skill clips, the identity, the thing we sell | Nothing; the ceremony dims the fight for ~4 s | Bursts, when tokens pile up | DRAWER (the barrel); the reveal takes the whole screen, then the hero jumps back and fires the new skill on the next enemy | KEEP |
| THE SHIP / UPGRADES | Permanent power, and now VISIBLE power (parts appear on the deck you fight on) | Beli | Several times a session | DRAWER (shipwright's bench) | KEEP, and make the ship the arena |
| HARBOUR | A pit stop between seas: one free roll, one free upgrade, a cheer | 6 seconds | Once per sea (~20 to 30 min) | PART OF THE FIGHT (a docking scene) | KEEP as a moment, CUT as navigation (agrees with audit) |
| HERO / SKILLS | Shows the four slots; tapping a slot fires it on the live enemy | Nothing | After each roll | DRAWER (the cabin, below decks) | MERGE hero + skills + gear + crew into one cabin drawer |
| CREW QUARTERS | Who rides with you; benched mates fish | Nothing | Once per new mate | Tab inside the cabin (hammocks) | MERGE into cabin |
| DUNGEON | A run with boons, a gamble deeper down | Your sea progress pauses during the dive | A few times a day | PART OF THE FIGHT (the whirlpool: same screen, darker, floors) | KEEP but never as a page; can wait if scope bites |
| HALL | Social proof, presence | A whole build (avatars walking) | Every 30 min if it IS the raid | PART OF THE FIGHT: other players' ships on the horizon + the raid deck | CUT as a walkable page |
| BOOKS | Long goals, row prizes | Nothing | Once a session | Become PLACES: brig (bosses), wanted wall (enemies), fish log (stern), recipe book (galley) | CUT as one book page |
| DAILY BOARD | The day's return reason | One tap | Once a day | PART OF THE FIGHT: a bottle rolls onto the deck; three wanted posters on the mast | CUT as a page |
| SHOP (Robux) | Money | Trust, if it is a page you are sent to | Rarely | POP-UP (rainbow chest in the cabin corner); offers otherwise appear where the want is | KEEP as pop-up only |
| SETTINGS | Volume, effects level, codes | Nothing | Once, then when annoyed | POP-UP (compass, top-right) | KEEP, tiny |
| TRAINING | Nothing the fight does not already do | A page | Once, then never | Hero stretches between waves (idle pose) | CUT |
| JOBS | Beli the fight already pays | A page, a second idle income | Once, then forgotten | Replaced by bench crew fishing | CUT |
| GEAR SHOP | A Beli sink, a 5-min clock | A second lottery, a page nothing points to | Rarely | At most a MERCHANT SHIP that pulls alongside in the fight for 30 s with ONE offer | CUT as a page; merchant ship optional |
| UPGRADES | (same row as THE SHIP) | | | | |

New places I add (details in section 2): GALLEY (fish into timed fight buffs), BRIG (every beaten boss locked up, rematchable), CROW'S NEST (lookout that shows what is coming and the server feed), WAR ROOM (sea chart, wall gauge, raid clock, wanted wall), FIGUREHEAD and FLAG (identity seen by others), THE HOLD (loot piles up while AFK), THE ANCHOR (push/farm toggle), THE POWDER KEG (ultimate gauge), THE LIGHTHOUSE (server clock), THE WHIRLPOOL (dungeon), THE SPYGLASS (next boss preview).

---

## 2. Ideas (68). Tag: [when in the loop · what it feeds or is fed by]

### A. The frame and moving between places
1. **THE DECK IS THE ARENA.** The fight happens on your ship's deck; enemies swing aboard on ropes from their ships, bosses climb over the rail. Every upgrade, figurehead, flag and crew mate is visible where the kills happen. [FOREVER · upgrades/identity feed the fight's look]
2. **THE SCENE IS THE MENU.** Six deck objects at fixed edge spots are the navigation: stern rod, hatch, barrel, shipwright's bench, mast, compass. No tab bar, no words on them. [SECOND · access]
3. **DRAWERS NEVER COVER THE FIGHT.** A drawer takes 60% of the width from the side you tapped; the fight keeps running in the other 40%, drops still pop and can still be grabbed. [SECOND · keeps kills going during every menu]
4. **TAP THE FIGHT = BACK.** No close buttons anywhere. [SECOND]
5. **TWO-TAP RULE.** Fight -> drawer -> picture tab, never deeper. A designer who needs a third level must cut something. [— · protects the fight]
6. **PLACES ARRIVE.** Unlocks are physical events in the fight: the barrel rolls aboard after the first boss; smoke rises from the galley chimney after the first fish; the brig door clangs after the first sea boss; a rope ladder to the crow's nest drops at the first wall. Each arrival is a 2-second moment, never a tutorial page. [MINUTES, first hour · onboarding into the fight]
7. **THE GOLD ROPE.** At a wall, a gold rope runs from the boss's portrait to ONE deck object; tap the rope and that drawer opens already on the right item (the exact upgrade, the barrel with a token ready). [10 MIN · wall -> stronger -> fight]
8. **THE PORTHOLE.** On the fishing page the fight shrinks into a round porthole top-left: it flashes the rarity colour of each drop, shakes red when a boss boards, glows rainbow when the raid starts. Tap it to go back. [SECOND · fishing never orphans the fight]
9. **TWO GESTURES ONLY.** Swipe down on the deck = below decks (cabin drawer); swipe up = crow's nest. Buttons do the same; gestures are a shortcut, never required. [SECOND]
10. **NO HOME PAGE.** The deck is home. The return recap plays over the live fight (idea 26), the daily is a bottle on the deck (51). Disagrees with the audit's HOME page. [SESSION]
11. **DECK OBJECTS GLOW WHEN THEY HAVE SOMETHING.** The barrel glows gold with tokens in it; the galley chimney puffs when a dish is ready; the brig rattles when a rematch is off cooldown. The deck is its own notification system, no red badges with numbers. [MINUTES · pulls you to the place that feeds the next fight]
12. **THE SAME OBJECT, THREE SIZES.** On PC the deck objects are larger illustrations; on phones they collapse to 44-unit edge medallions in the same spots. One layout, one muscle memory. [— · phone fit]

### B. The stern (fishing)
13. **BENCH CREW FISH.** Mates not in your three fighting slots sit on the stern rail and fish by themselves while you fight; their catches walk to the galley. Benched crew get a job you can SEE; JOBS is gone. [MINUTES · fishing -> galley -> fight]
14. **SEA-MONSTER BITE.** A deep catch can be "too big": it tears free and climbs onto the deck as a bonus enemy with fishing loot. The fishing page hands you a fight moment. [MINUTES · fishing spawns fight enemies]
15. **ABSURD: THE SEA KING CAST** (the owner's example, placed). 1 in 2,000,000 deepest-zone casts hooks the Sea King himself: the raid starts NOW in your server; "HOOKED BY <name>" sits on the raid's health bar, in every crow's nest of the server, and (to be tested) in every server of the game. The raid book keeps the name forever. [FOREVER · fishing summons the biggest fight]
16. **THE STERN SHOWS THE FIGHT'S WAKE.** While fishing, behind your line, the sea is littered with what the fight just dropped (glints drifting past). A drifting rare can be hooked by the line: one free pick-up. [MINUTES]
17. **FISHING AND FIGHT SHARE ONE CLOCK.** A Sea King raid in 30 s makes the stern page's sky darken and the water rise; you leave fishing because the WORLD told you, not a pop-up. [30 MIN]

### C. The barrel (rolls)
18. **THE BARREL DRAWER.** A fruit barrel full of your tokens; ROLL; the reveal takes the whole screen; then the hero jumps back into the fight and fires the new skill on the very next enemy within 2 seconds: proof of what you got, on your own screen. [MINUTES · rolls -> skill -> fight]
19. **CHESTS OPEN WHERE THEY FALL.** Boss chests are rolls that open on the deck in the fight, never in the barrel. The barrel only spends tokens. [MINUTES]
20. **THE BARREL REMEMBERS.** Every rare you ever rolled is a carved notch on the barrel's side; the barrel gets visibly more scarred over months. [FOREVER]
21. **ABSURD: THE BARREL ASCENDS.** A 1 in 10,000,000 roll turns the barrel itself gold for good: it sits on your deck forever and every other player sees it on your ship in the horizon and on the raid deck. [FOREVER · identity]

### D. Below decks (cabin, crew, galley, brig, hold)
22. **THE CABIN.** One drawer: the hero in a mirror, four skill slots, gear, three crew hammocks. Tapping a slot fires that skill on the live enemy in the 40% of fight still showing (no dummy, no dojo). [once per new item · identity -> fight]
23. **THE GALLEY.** Drop fish into the pot; each dish is a 30-minute fight buff (crit stew, "first colour one step higher" soup, crew-assist chowder). Two pots. The crew are seen eating on deck between waves. This is the pipe from fishing into the fight the audit said was missing. [30 MIN · fishing feeds fight]
24. **THE RECIPE SLATE.** Dishes are discovered by combining fish; unknown dishes show as steaming silhouettes. A book that lives in the galley wall. [DAY · fishing depth -> fight buffs]
25. **THE BRIG.** Every sea boss you beat is locked in a cell (pixel prisoner, rattling bars, grumbling). Each prisoner gives a small permanent bonus against its own sea. Tap a cell = REMATCH: the boss is let onto your deck as a farmable boss with its drop table, then goes back in. Nothing is taken. The boss book IS the brig. [10 MIN to FOREVER · boss drops, long collection]
26. **THE HOLD.** Drops pile up visibly in the hold; across hours of AFK it overflows and coins spill up through the hatch onto the deck. On return the recap is one tap: OPEN THE HATCH, and the flood plays over the fight. [SESSION · AFK -> fight resources]
27. **BRIG VARIANT CELLS.** A boss beaten as a variant (gilded, storm, ghost) gets its own cell colour. Filling a boss's whole row of cells unlocks its prisoner as a crew assist for one strike per wave. [DAY · collection -> fight]
28. **THE SHIP'S CAT.** Lives in the hold; about once an hour it "borrows" a common drop and comes back with something one rarity higher (it never takes). ABSURD tier: 1 in 1,000,000 it drags back a mythical fruit, and the server's crow's nests show the cat. [MINUTES/FOREVER]
29. **ABSURD: JAILBREAK.** Each prisoner has a 1 in 5,000,000 chance per minute to break out. It rampages through EVERY fight in the server as a server boss: "ESCAPED FROM <name>'s BRIG". The owner of the brig gets the first drop; everyone gets a chest. [FOREVER · your collection becomes the server's event]
30. **THE STOWAWAY.** Now and then a stowaway peeks out of the hold in the fight; tap him within 5 s and he joins as a joke mate with one tiny skill. 1 in 100,000 stowaways is a legendary mate in disguise. [MINUTES · tap verb in the fight]

### E. The mast, crow's nest and war room
31. **THE LOOKOUT.** A tiny lookout at the top of the mast holds up picture cards: boss in 2 stages, raid 4:12, merchant sighted, a player's mythic. This is the server feed and the clock board with almost no words. [20 S · anticipation]
32. **THE WAR ROOM** (swipe up). Sea chart (where you are, what is next), the wall gauge "73%", the gold ropes, the raid clock, the lighthouse count. Replaces Home's "what next". [10 MIN · plans the next fight]
33. **THE WANTED WALL.** The enemy book as a wall of wanted posters in the war room; each enemy and variant gets KILLED stamped across it the first time; a full row gets a gold wax seal = a small permanent bonus. [DAY · collection -> fight]
34. **DAILY BOUNTIES ON THE MAST.** Three posters nailed to the mast each day: three specific variants pay double today. Those enemies wear a red tag in the fight. Replaces "daily challenges" with zero pages. [DAY]
35. **YOUR OWN WANTED POSTER.** Your bounty is a poster of your hero; the number climbs with kills; it hangs on your mast for others to see. Settles the "show-off number" contradiction: the bounty. [FOREVER]
36. **ABSURD: WANTED EVERYWHERE.** 1 in 1,000,000 boss kills "prints" your poster: for 10 minutes your face is pinned in every crow's nest of every server (to be tested); anyone who taps it gets a small gift and you get a counter of how many did. [FOREVER]
37. **THE SPYGLASS.** Tap the spyglass on the rail to see the next sea's boss as a silhouette on the horizon. It grows as you approach. Anticipation with no words. [10 MIN]

### F. The ship (shipwright, cannons, sails, anchor, figurehead, flag)
38. **THE SHIPWRIGHT'S BENCH.** Upgrades drawer; what you build appears at once in the arena (a cannon bolted to the rail, a new sail). Proof of every purchase in the fight. [MINUTES · Beli -> fight power, visibly]
39. **RAIL CANNONS.** Upgrades add cannons that fire on their own at enemy ships; when one glows, a tap fires a big shot. A second small verb beside skills. [20 S]
40. **THE ANCHOR.** Down = farm this stage; up = push on. The push/farm toggle with no word, and it reads as pirate. [10 MIN]
41. **THE POWDER KEG.** The ultimate's charge is a powder keg on deck filling with glowing powder; full = it sparks; tap = Tide Breaker. The gauge is a place. [20 S]
42. **THE FIGUREHEAD.** Grows and evolves as seas are cleared; rare figureheads drop from Sea King raids. It is what others see of you on the horizon and on the raid deck. Robux cosmetics live here, rainbow-framed. [FOREVER · identity]
43. **ABSURD: THE FIGUREHEAD OPENS ITS EYES.** 1 in 10,000,000 per kill; it AWAKENS and joins the fight as a permanent fourth mate with its own clip. Server announcement. [FOREVER]
44. **THE FLAG.** A Jolly Roger built from parts you earned (skull from sea 1 boss, bones from the brig, colours from raids). Flies on the mast; others see it. [FOREVER]
45. **HULL TROPHIES.** Every sea boss leaves something nailed to the hull (a horn, a tooth, a broken blade). Progress without a number. [30 MIN]
46. **SAILS = SPEED BETWEEN STAGES.** The sail upgrade makes the sea scroll faster between waves; you feel it. [MINUTES]

### G. Harbour and the sea between
47. **HARBOUR AS A 6-SECOND DOCKING.** Between seas the ship docks: townsfolk cheer, the shipwright waves (one free upgrade), the barrel gets one free token, then you sail. A pit stop, not a page. [30 MIN · free power into the next sea]
48. **THE MERCHANT SHIP** (the gear shop, folded). Every ~15 minutes a merchant ship pulls alongside for 30 s; tap = drawer with ONE offer for Beli (a rare fish for the galley, a dye, a token). Never needed. Default: CUT unless the economy wants a second Beli sink. [10 MIN]
49. **ABSURD: THE GHOST MERCHANT.** 1 in 500,000 merchant ships is a ghost ship selling a mythical for 1 Beli. It sails through every fight in the server, but only the one it came for can buy; everyone else gets a lantern trophy "I SAW IT". [FOREVER]
50. **THE WHIRLPOOL** (the dungeon, no page). A whirlpool opens in the fight sea now and then (or on a key); tap = your ship is sucked down: the same fight screen, darker, floor counter, pick one of three boons that wash onto the deck as items. You surface with everything. [30 MIN · a lean-forward mode of the fight itself]
51. **ABSURD: THE BOTTOMLESS WHIRLPOOL.** 1 in 1,000,000 whirlpools show the floor counter as ∞; the run never ends until you stop; the deepest floor of the day is shown in every crow's nest of the server. [DAY]
52. **ABSURD: A SEA THAT EXISTS ONCE.** 1 in 20,000,000 kills drops a map to a sea that exists only for your server for 20 minutes: every ship sails it, new enemies drawn only for it, your name on its island in the war room of everyone who was there. [FOREVER]
53. **TREASURE MAP SHARDS.** Four shards from kills = an X on a past stage of the chart; next time you anchor there, a chest digs itself up out of the deck. Pulls you back to old stages with a reason. [30 MIN]

### H. The server around your ship
54. **SHIPS ON THE HORIZON.** Every other player in the server is a small ship sailing in your fight's background with their figurehead and flag. Tap one = their inspect card (best fish, top skill, numbered weapon). The hall, without a hall. [SECOND · presence]
55. **THE RAID DECK IS THE HALL.** Every 30 minutes all ships lash together into one deck vs the Sea King. This is where every avatar meets, under one health bar. [30 MIN]
56. **THE TAVERN BOARD.** After each raid: top hits with names, a free-to-play ladder beside it, preset cheers only (no free text, near zero moderation). [30 MIN]
57. **MESSAGE IN A BOTTLE.** A kill can drop a bottle carrying another real player's rare-catch card ("<name> found X in sea 9"); tap a preset cheer and both of you get a small token. No free text. Cross-server delivery to be tested; same-server works for sure. [DAY]
58. **THE LIGHTHOUSE.** A server-wide kill counter; every million server kills lights the lighthouse = 10 minutes of one-colour-higher first reveals for everyone. Free communal clock. If server luck is ever sold, a rainbow lantern with its numbers printed (Roblox rule). [30 MIN]
59. **ABSURD: THE BILLIONTH KILL.** When the whole game reaches 1,000,000,000 kills, every server's sea turns gold for an hour and the player who landed it has their name carved into every lighthouse forever (needs a cross-server counter: to be tested). [FOREVER]
60. **FOLLOW A SHIP.** Tap a horizon ship, then FOLLOW: your ship sails beside theirs; when both kill the same wave, both get +10% drops (co-play signal coreloop-5 says Roblox rewards). [MINUTES]

### I. Daily, settings, treasury, comfort
61. **THE DAILY BOTTLE.** On login a bottle rolls across the deck and bumps the hero's boot; tap = today's chest. The streak is notches carved in the mast. No calendar page. [DAY]
62. **SETTINGS = THE COMPASS.** Top-right compass, pop-up with five sliders (music, effects, rare-alert volume, effects level, codes). [rare]
63. **THE RAINBOW CHEST.** The treasury is a rainbow chest in the cabin corner, never on the deck. Offers otherwise appear only at the moment of need: on the gold rope at a wall, in the barrel after a near miss, in the galley when both pots are busy. [rare · money]
64. **HIRED HANDS.** The comfort passes live in the places they serve: a cook in the galley (auto-cook), a lookout who never sleeps (auto-tap the gull), a deckhand at the barrel (auto-roll). You see the hired hand working in the fight. [— · Robux by proof]
65. **THE CAPTAIN'S LOG.** The return recap as one log page: today's three best drops stamped, the boss that escaped, the dish eaten; one tap to save a screenshot. [SESSION]

### J. Small touches
66. **THE PARROT.** A parrot on the hero's shoulder squawks the name of your last rare drop (two words). It learns words over months; cosmetic parrots as Robux looks. [MINUTES]
67. **THE HERO STRETCHES.** Between waves the hero does training poses: TRAIN as a page is not needed to see him train. [20 S]
68. **WEATHER ON THE DECK.** The sea's rule (storm sea, fog sea) shows on the deck itself: rain on planks, fog hiding the horizon ships. Places change with the sea, so the same deck never looks the same twice. [30 MIN]

---

## 3. My top 8

### T1. Drawers over a live fight + the porthole (ideas 3, 4, 5, 8)
- Age 10: he never "leaves" the fight; the coins keep popping while he picks an upgrade.
- Hour 50: menus are where boredom lives; at hour 50 he opens drawers hundreds of times a day and never loses a kill or a rare to them.
- Against: 40% of 733 units is about 290 units of fight; drops and skill clips may be unreadable that small, and running the full fight plus a drawer in Roblox UI may cost frames on phones (to be tested).
- Needs: a drawer component, a scalable fight viewport, the porthole mask. No new drawings.
- Phone: built for it. Fallback if 40% is too small: the fight letterboxes into a 120-unit strip above the drawer.
- Robux: none.

### T2. The deck is the arena (1, 38, 39, 42)
- Age 10: the cannon he just bought is THERE, firing, on the screen he watches.
- Hour 50: his ship is his avatar; it shows 50 hours of choices, scars and trophies.
- Against: the SEA 1 toy is staged at sea level, not on a deck; this throws away its staging and asks every enemy for a "boarding" entrance. The deck also crowds the screen with objects.
- Needs: a deck backdrop in layers (base, rail, cannons, mast, sails, figurehead, trophies), ~30 part drawings per ship tier, boarding animations.
- Phone: yes if deck objects stay at the edges and the middle stays free for the fight.
- Robux: figureheads, flags, sail colours (looks only, rainbow-framed).

### T3. The brig (25, 27, 29)
- Age 10: the bosses he beat are in HIS jail, angry, and he can let one out to beat it again.
- Hour 50: a wall of 17+ seas x variants of prisoners is a collection with bonuses; jailbreaks make his collection someone else's event.
- Against: rematches may make sea bosses farmable and collapse the economy; the "boss as a wall" and "boss as a farm" must not fight each other. Jailbreaks need cross-fight sync in a server.
- Needs: one prisoner pose per boss (we already draw bosses), cell variants, a rematch cooldown knob.
- Phone: a drawer of cells, 4 x 2 visible, scroll sideways.
- Robux: none (bosses are never sold).

### T4. The galley (23, 24)
- Age 10: he catches a fish, puts it in a pot, his crew eat, and they hit harder. A story he can say.
- Hour 50: recipes are a second collection with real fight effects; rare fish suddenly matter for the fight.
- Against: a 30-minute buff is a timer to manage; it may become a chore ("my soup ran out"). Mitigation: buffs refill from the bench crew's catches if pots are empty.
- Needs: pot, dish drawings (20 to 40), crew eating animation, a buff list in the economy knobs.
- Phone: a drawer with two pots and the fish row.
- Robux: a third pot or the hired cook (comfort, shown working).

### T5. Bench crew fish (13)
- Age 10: his extra mates are not wasted; he sees them fishing.
- Hour 50: every mate he owns does something every minute.
- Against: it is auto-fish, which competes with the owner's favourite verb; if bench fishing is too good, nobody casts by hand. Keep it shallow-zone only.
- Needs: crew sitting/fishing loops at the stern, a catch trickle.
- Phone: yes; it is background.
- Robux: none, or a bench seat (one more fishing mate).

### T6. The lookout in the crow's nest (31, 34)
- Age 10: a little guy holding up "BOSS!" "RAID 4:12!" is better than any notification.
- Hour 50: it is the server feed and every clock at once, with names of the lucky.
- Against: it is one more thing moving at the edge of a busy screen; cards must be few and only for things he can act on.
- Needs: a lookout figure, ~20 picture cards, a feed system.
- Phone: yes, top edge.
- Robux: none directly; it shows when someone's paid server luck is on (with numbers).

### T7. Ships on the horizon + the raid deck as the hall (54, 55, 60)
- Age 10: he is not alone; other kids' ships with silly flags sail past, and every 30 minutes they all fight one monster together.
- Hour 50: his figurehead and flag are seen; he follows a friend's ship.
- Against: replaces the owner's wish for a walkable hall with something smaller; the owner may want the hall itself.
- Needs: small ship sprites built from the same parts as idea 2, an inspect card, the raid deck staging.
- Phone: yes; the horizon is decoration.
- Robux: figurehead and flag cosmetics, seen by others (that is why they sell).

### T8. Places arrive (6, 11)
- Age 10: the game grows in front of him; a barrel thuds onto the deck and it is his.
- Hour 50: the deck tells him where something waits (glow, smoke, rattle) without a red number.
- Against: a new player sees a bare deck; if the arrivals are too slow he never finds fishing.
- Needs: one arrival animation per object, an unlock order in knobs.
- Phone: yes.
- Robux: none.

---

## 4. Three combos
1. **FISH TWICE, FIGHT HARDER** (13 + 23 + 8 + 17): bench crew fish while you fight, their catch cooks into buffs in the galley, and when YOU fish by hand the porthole keeps the fight alive and the sky warns you of the raid. Fishing now feeds the fight whether you fish or not, and fishing never makes you miss the fight. This fixes the audit's weakest link #2.
2. **YOUR JAIL, THE SERVER'S PROBLEM** (25 + 29 + 31 + 54): beaten bosses fill your brig; once in millions one breaks out, crosses every horizon in the server, the lookouts all shout your name, and everyone fights your prisoner. A private collection turns into a public event with your name on it: the owner's "name shown to everyone", from a place instead of a page.
3. **THE SHIP IS YOU** (1 + 38 + 42 + 44 + 54 + 55): everything you buy, earn and roll is bolted to the deck you fight on; that same ship is what others see on their horizon and on the raid deck. Upgrades, cosmetics and social become one object, so Robux looks are SEEN (the reason to want them) and free progress is seen too.

## 5. What I would cut (in my lens)
- HOME as a page (audit keeps it): the deck is home; the recap, daily and feed live on it.
- A tab bar or bottom navigation of any kind: deck objects are the rail.
- Harbour map navigation: cut (audit agrees). Harbour survives as a 6-second docking.
- TRAINING, JOBS, GEAR SHOP pages: cut (audit agrees). Jobs become bench fishing; gear shop at most a merchant ship.
- SKILLS, GEAR, CREW pages: one cabin drawer (audit agrees).
- ONE BOOK page: split into places (brig, wanted wall, fish log, recipe slate).
- DAILY page with a 7-station beach and 30-day bar: a bottle and notches.
- The DOJO dummy for watching skills: skills are shown on live enemies.
- DUNGEON as its own page: it becomes the whirlpool on the fight screen, or waits.
- HALL as a walkable page: ships on the horizon and the raid deck instead.
- TREASURY page: a rainbow chest pop-up; offers live at the need.
- Fishing's five sub-shops (bait, pearl, sky, tackle, rod rack): one rod panel on the stern page.

## 6. Open questions
1. Is the fight staged on a deck (boarders) or on open sea (the SEA 1 toy)? T2 needs the owner's yes; it changes every enemy entrance.
2. Can Roblox UI run the fight plus a drawer at a good frame rate on a phone, and is 290 units of fight readable? To be tested with a port test.
3. Crew size (3 vs 8 vs one per sea, audit contradiction 1) decides how many sit on the bench and fish.
4. Do brig rematches break the boss-as-wall rule? Needs a cooldown or "rematch drops only, no progress" decision in the economy pass.
5. Cross-server names (Sea King cast, wanted poster, jailbreak, billionth kill): to be tested; same-server versions work without it.
6. Does the owner still want a walkable hall, or do horizon ships and the raid deck satisfy his entry 59?
7. Unlock order: which deck object must arrive inside the first 20 minutes so fishing is found before the first boredom point (audit: minute 2 to 4)?
8. Does a merchant ship add a needed Beli sink or only a clock? Depends on the economy pass.
