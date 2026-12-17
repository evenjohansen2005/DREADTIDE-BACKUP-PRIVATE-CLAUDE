# Fightcore 05: FISHING FEEDS THE FIGHT, AND THE FIGHT FEEDS FISHING (lens 05, written 2026-12-14 19:33 UTC)
Charter: `docs/briefs/030-fight-core-brainstorm-charter.md`. Lens: every link between the fishing page and the fight, both directions, and how to stop fishing becoming a second separate game.

## What was read (and how to repeat)
- Whole: the charter, `docs/briefs/CONTEXT-FOR-RESEARCH.md`, `docs/research/2026-12-14-brainstorm-21-he-disagrees-the-fight-is-the-game.md`, `docs/research/2026-12-15-coreloop-4-audit-of-our-game.md`.
- Headers of every file in `docs/redesign/v3/fxkit/sea/out/*.js` (`awk '/\*\//{print; exit} {print}' file`), plus `sea.js` lines 8 to 60 (tiers, zones, variants, weather, knobs) and greps for `giant`, `king`, `perBoss`, `crate|chest|fruit`.
- Not read: the fight toys' code, the dojo strip image, the other fifteen lenses (the folder was empty when I wrote this).

## What already exists on the fishing page (so I build on it, not restate it)
Ten zones (Shallows to The Void), seven tiers, a second luck (gold > diamond > rainbow; molten, frozen, charged, ghost; bloodmoon and festive only in their weather; STARLIT x100), DIVE? offers (risk a rarity +1), the fish fights back (PULL LEFT/RIGHT), double hook (2.5%), giants with a crown, a giant shadow that passes as a tease (galleon, seaking, kraken...), a Sea King silhouette that sometimes swims by, crates (style/weapon roll), chests, devil fruits (fruit roll), pearls from bubbles and yanks, bait (incl. risky ones), bubble works, rod rack, charms, quest board with sealed orders, one secret per zone, the Log by zone with gold/diamond repeats, four paid server weathers (39 to 99 Robux), auto fish pass, the cat that eats sold fish.
ONE pipe from fight to fishing already exists in code: fish Beli is multiplied by `perBoss^S.B` (x2 per boss beaten). Nobody sees it. Everything else is the closed loop the audit found.

## The rule this whole file serves
Fishing makes things the fight CANNOT make (luck, food, relics, summons, maps). The fight decides WHERE you can fish and WHAT is in the water (depth, sea states, drowned enemies). Neither has a wall of its own that the other cannot help with. One wallet, one book, one hero.

---

## 1. THE IDEAS (numbered; tag = WHEN in the loop / what it FEEDS)
Absurd ones are marked ABSURD. All odds and numbers are placeholders.

### A. Fished things that change the fight
1. **CHUM BUCKET.** Junk and commons are not sold to the cat; they go in a bucket on the fight deck. Tap the full bucket: enemies swarm (x2 spawn rate, x2 drops) for 30 s. *MINUTES / FIGHT drops.* Turns the trash catch into a fight button.
2. **MEALS (the cook).** Any fish can be cooked. The meal is a fight buff drawn as a plate over the crew: "TUNA: CREW x1.5, 10 MIN". The tier sets the size, the variant sets the twist (molten meal = burn hits, frozen = slows the boss, charged = chain kills). *10 MIN / FIGHT power.*
3. **RAINBOW SASHIMI.** A rainbow fish cooked = a meal that makes every drop roll its colour twice and keep the better one for 5 min. *SESSION / FIGHT drop reveal.*
4. **BAIT IS LUCK, ON BOTH PAGES.** One bait slot on the hero. The bait you hang affects the fishing cast AND the fight's drop luck at a smaller rate ("GOLD WORM: +1 LUCK"). One item, two pages, no second inventory. *SESSION / FIGHT + FISHING.*
5. **SKILL FUEL FISH.** Charged fish refill the skill bar instantly when fed to the hero (a tap on the fish in the bag: the hero eats it, the bar flashes full, the ultimate fires). *MINUTES / FIGHT skills.*
6. **MASTERY FISH.** A molten fish gives fire-skill mastery, a frozen one ice, a ghost one shadow: the variant colour matches a skill element. Fishing becomes the second road to evolving a clip. *30 MIN / FIGHT skill mastery.*
7. **DEEP RELICS.** Each of the six deep set pieces drops one relic, once, at about 1 in 3,000 casts in its zone: LIGHTHOUSE LAMP (gull comes twice as often), CHAINED HAND (the boss wall is shown 10% weaker), ANGLER LURE (rare enemies glow and appear more), MAGMA HEART (crits burn), WHALE SOUL (a ghost crew-mate fights in the fourth slot), VOID SHARD (one drop per minute rolls at Void luck). Relics hang on the ship's mast in the fight. *FOREVER / FIGHT.*
8. **HOOKED MONSTER BECOMES A BOSS.** A Legendary+ beast (kraken, shark, hammerhead) that FIGHTS BACK and wins the tug gives a choice: REEL IT or SEND IT TO THE FIGHT. Sent: it lands on the fight stage wearing its crown as a bonus boss with x10 drops and its own death clip. *MINUTES / FIGHT boss + drops.*
9. **TAMED BEAST CREW.** Beat a sent monster three times: it joins as a sea-beast assist (a kraken arm slams in on every 20th kill). The crew answer to "what does the crew do": you can see it was a fish. *DAY / FIGHT crew.*
10. **MESSAGE IN A BOTTLE.** About 1 in 800 casts. The bottle opens on a torn map: a SECRET SEA appears on the fight chart (five stages, unique enemies, one unique boss, a unique drop table). The map fades after you clear it; the Log keeps a stamp. *SESSION / FIGHT new content.*
11. **THE MAP IS IN PIECES.** Big secret seas need four map scraps fished from four zones. The scraps assemble on the fight chart one by one, so you can see the island forming. *DAY / FIGHT.*
12. **FRUIT FROM THE SEA.** Devil fruits already come up. Make fishing the BEST free source of fruit rolls (the fight gives style and weapon rolls more often; the sea gives fruit). A clean split so the arrow at a fruit-shaped wall points at the water. *30 MIN / FIGHT fruit slot.*
13. **CURSED CHEST.** A chest that only opens when its key drops in the fight (a key at about 1 in 500 kills). The chest sits on the fight deck rattling until then. *SESSION / both.*
14. **HOOK A WEAPON.** Wreck-zone catches can be swords with barnacles: a weapon roll that comes out "SEA-WORN", a violet variant with a water trail on its clip. *SESSION / FIGHT weapon.*
15. **TROPHY ON THE MAST.** Your biggest fish hangs on the ship behind the fight forever, its size shown. Every kill happens under it. *FOREVER / pride.*
16. **BOUNTY FOR GIANTS.** A crowned giant adds bounty, not just Beli. The bounty poster gets a little fish stamp. *DAY / FIGHT status.*
17. **GHOST FISH SHOWS THE WAY.** The ghost variant already "shows the way down". In the fight it shows the way too: the next sea boss's weak point appears (a target ring for the next 5 min, +damage). *MINUTES / FIGHT wall.*
18. **FISH THAT SWIM IN THE FIGHT.** Every fish in the Log adds a tiny pixel fish to the water line under the fight stage. Complete a zone page: a school of them leaps between kills. Visible proof that fishing went somewhere. *FOREVER / FIGHT look.*
19. **LOG ROWS = FIGHT STATS.** A finished zone page in the Log gives one plain fight bonus (Shallows done: +5% Beli; Reef done: +5% damage...). The gold/diamond/rainbow repeats of each page give it again. The Log stops being a dead end. *DAY / FIGHT power.*
20. **SEA SALT = THE ONE FISHING CURRENCY, SPENT IN THE FIGHT TOO.** Fold pearls into one thing that both pages spend: re-roll a drop's second luck in the fight, or a bait in the water. If it cannot be folded, it must at least buy one fight thing. *MINUTES / both.*

### B. Fight results that change the fishing
21. **BOSS KILLS OPEN DEEPER WATER.** The rod's line no longer decides the cap alone: the deepest zone you can reach = the seas you have cleared. Beat sea 3's boss and the pier camera drops to show a new zone cracking open. *30 MIN / FISHING depth.*
22. **SHOW THE perBoss LINK.** The x2 Beli per boss already in code gets a face: a gold line on the pier sign "BOSSES BEATEN: 4 · FISH x16". *10 MIN / FISHING pay.*
23. **DROWNED ENEMIES.** Enemies you kill fall into the sea. For 10 minutes their variants (violet, gold) can be fished as "DROWNED" catches that fill the enemy rows of the shared book. *MINUTES / BOOK.*
24. **BLOODY WATER.** A 100-kill streak in the fight turns the sea red on the fishing page for 10 casts: sharks bite, luck x1.5. A ribbon on the fight says "THE SEA SMELLS BLOOD". *10 MIN / FISHING.*
25. **TIDE BREAKER SPLITS THE SEA.** When Tide Breaker (the ultimate he loves) fires in the fight, the fishing page's sea parts for 20 s: the next cast drops three zones free. The clip literally crosses pages. *20 S / FISHING.*
26. **ELEMENT SEAS.** Each fruit's ultimate leaves a sea state: fire fruit = boiling sea (molten fish likely), ice fruit = frozen surface (frozen fish), lightning = storm (charged). Your fruit choice changes your fishing. *MINUTES / FISHING variants.*
27. **BOSS CORPSE ZONE.** A sea boss you kill sinks and becomes a set piece in the deep for a day, with its own catches living in its ribs (like The Graveyard, but YOURS, named after him). *DAY / FISHING.*
28. **KING'S WAKE.** After the 30-min Sea King raid, his scales sink: 5 minutes of "KING'S WAKE" in every player's sea, with king-scale fish only then. Everyone runs from the raid to the pier. *30 MIN / FISHING + server.*
29. **CREW ON THE PIER.** Crew-mates not in the fight's three slots sit on the pier and fish slowly by themselves (each mate a fishing quirk: the cook catches food fish, the navigator catches bottles). *FOREVER / FISHING AFK.*
30. **STAGE NUMBER = BITE SIZE.** Every fight stage cleared makes fish a little heavier (kg, not rarity). Proof on the scale: "+4 KG FROM SEA 5". *10 MIN / FISHING.*
31. **ENEMY PARTS AS BAIT.** Fight drops include fangs, ink sacs, eyes: they are bait ("KRAKEN INK: BEASTS BITE"). The fight makes the bait that makes the fish that make the meal. *MINUTES / FISHING.*
32. **THE WALL SENDS YOU FISHING (with the exact fish).** At a wall, the gold arrow names one specific fish: "A MOLTEN FISH CRACKS HIM". Tap: the pier, with molten bait already on the hook. *10 MIN / FIGHT wall.*

### C. Why switch inside one session
33. **THE FIGHT RIBBON.** On the fishing page the fight keeps running as a thin silhouette strip on the horizon (the crew cutting enemies against the sunset). A rare drop flashes its colour there; tap = back to the fight. Fishing never pauses the core. *SECOND / FIGHT presence.*
34. **THE LINE TWITCHES.** On the fight page a small rod stands at the deck rail, auto-fishing slowly. When a Legendary+ bites, the line bends and glows; tap = the pier, mid-reel. *MINUTES / FISHING pull.*
35. **TWO RHYTHMS.** Fight = lean back (watch kills, tap ultimates). Fishing = lean forward (hook, dive, yank). Name it nowhere, design it everywhere: when the fight is grinding toward a wall, the pier is where your hands go. *SESSION.*
36. **HOT WATER BELL.** Every ~10 min a bell rings on the fight deck: "THE SEA BOILS" for 2 min (luck x2 in the water). It's a clock that pulls you over, and you return because the bucket/meal you got wants using. *10 MIN.*
37. **FIGHT SPEEDS UP WHILE YOU'RE AWAY.** While on the pier, the fight earns at the full AFK rate; return shows "WHILE YOU FISHED: 412 KILLS, 3 PURPLES" as a card that pops the drops. *MINUTES.*
38. **MEAL TIMER.** A meal lasting 10 minutes = a natural loop: fish 3 minutes, fight 10, fish again. *10 MIN.*

### D. Summons and names in the sky
39. **ABSURD. HOOK THE SEA KING.** Any cast in any zone: 1 in 5,000,000 (deeper zones x2 per zone, weather x2, never paid). The line snaps taut, the screen goes black, the king's eye opens. A raid starts for the whole server NOW, off the clock, and every page in the game shows "LUCIA HOOKED THE SEA KING" across the sky. Cross-server reach: to be tested. *FOREVER / SERVER RAID.*
40. **THE SUMMONER'S RAID.** In a summoned raid the boss bar reads "LUCIA'S SEA KING", the summoner's hero lands the first hit as a full cut-in, and every player who joins gets a chest stamped with her name. People thank her. *SESSION / RAID.*
41. **THE HOOK STAYS IN HIS MOUTH.** In every later clock raid, the king has a little fishing hook in his lip with the last summoner's name on a tag. *FOREVER / social.*
42. **HALL OF HOOKS.** One board on Home: every summoner ever, with date and zone. The first summoner of the game gets a gold frame for ever. *FOREVER.*
43. **ABSURD. STEAL THE MOON.** In Starry Night only: 1 in 10,000,000 a cast hooks the moon. It is reeled down into the water; every server's sky goes dark for 5 minutes, all luck x2 everywhere, "ARNE STOLE THE MOON". The moon sits on his pier for a day. *FOREVER / SERVER luck.*
44. **ABSURD. THE WORLD FISH.** At the bottom of The Void, 1 in 50,000,000: a fish so large the page scrolls for 30 seconds of body. Its weight is shown in sea kings ("4,200 SEA KINGS"). It cannot fit on the pier: it lies across the fishing page AND behind the fight stage for 24 hours, a tail on one, an eye on the other. *FOREVER / both pages.*
45. **ABSURD. CATCH AN ISLAND.** 1 in 2,000,000 in The Wreck: the line drags up a whole island with an enemy camp on it. The next fight stage is fought on that island; it drops at Wreck luck. *SESSION / FIGHT.*
46. **ABSURD. FISH UP ANOTHER PLAYER'S BOTTLE.** Players can throw a sealed bottle (one a day, a pre-written message from a list, no free text = no moderation) with a small gift. Another player in another server fishes it up, 1 in 1,000 casts: "FROM ERIK, SERVER 14". *DAY / social.* Cross-server: to be tested.
47. **ABSURD. THE KNOCKED-OUT ENEMY.** A fight crit of 1 in 10,000,000 sends an enemy flying off screen. It splashes into the sea of EVERY player's fishing page in the server and can be fished for 10 minutes as a mythical "VIKTOR'S VICTIM". *FOREVER / server.*
48. **ABSURD. THE COW IS A SUMMON.** The Void's secret cow, fished at 1 in 100,000,000: it joins the fight as a summon that moos and deletes the stage in one frame. Shown to everyone. *FOREVER / FIGHT.*
49. **ABSURD. THE ENDLESS LINE.** 1 in 100,000 casts: the line does not stop. It sinks for real hours while you play the fight (a depth number on the fight ribbon: 4,000 m, 9,000 m...). When you come back it has caught something from a depth no zone has. *SESSION / AFK.*
50. **ABSURD. YOUR OWN SWORD.** 1 in 20,000,000: you fish up your own captain's sword from the future, cracked and glowing. It is a second copy of your weapon slot with its clip in black and gold. *FOREVER / FIGHT.*
51. **GLOBAL FIRST CATCH.** The first player in the game to catch each Secret fish gets their name in its Log entry for every player for ever ("FIRST: NORA"). *FOREVER / social.*

### E. The deep-zone ABSURD LARGE rare fish he asked for
52. **SIZE IS A REVEAL OF ITS OWN.** After colour and second luck comes the SCALE: a ruler unrolls off the edge of the screen. Most fish: a span. A giant: the ruler runs out and a second ruler is taped on. *SECOND / pride.*
53. **THE VOID LEVIATHAN.** 1 in 2,000,000 in The Void. The reel takes 40 s; the camera follows the line up past every zone you've ever fished. It surfaces bigger than the pier. Hung on the ship's mast, the ship tilts in every fight for a week. *FOREVER.*
54. **GIANTS WEIGHED IN BOSSES.** A crowned giant's weight is shown in fight bosses ("WEIGHS 3 STAGE BOSSES"). The fight is the measuring unit for the sea. *DAY.*
55. **ABSURD WEIGHT LADDER.** Deep fish weights go 1 kg, 1 t, 1 kt, 1 Mt, 1 "moon". A crowned Void fish can, at 1 in 1,000,000, roll its weight a second time and multiply. *SESSION.*
56. **THE SHADOW IS REAL.** The tease giant that passes behind the line (already built) can, 1 in 500, be hooked if you tap it while it crosses. It is the same giant every child has seen swim past a hundred times. *MINUTES.*

### F. Stopping fishing from becoming a second game
57. **ONE WALLET.** Beli only; the cat pays into the same purse the fight fills and upgrades spend. No pearl shop that only buys fishing.
58. **ONE BOOK.** The Log becomes a tab of the one book: enemies, fish, fruits, weapons, relics. Prizes of every row are fight-facing.
59. **NO FISHING WALL.** Fishing never gates fishing. Depth comes from the fight (21); the rod and bait make you luckier, never let you past a wall.
60. **EVERY FISHING PRIZE HAS A FIGHT FACE.** Rule for every fishing reward: show where it goes in the fight in one icon (a plate = meal, a sword = weapon, a mast = trophy). A reward without a fight icon is cut.
61. **ONE PANEL, NOT FIVE SHOPS.** Rod rack, tackle box, bubble works stay as places, but behind one door on the pier. (The audit said the same; I add: the door is a hatch into the ship's hold, so the fishing shop is visibly part of the fight's ship.)
62. **THE HERO FISHES.** The figure on the pier is the fight's hero, in his gear, with his fruit aura. Change your fruit in the fight and his reflection in the water changes.
63. **THE SEA IS THE FIGHT'S SEA.** The fishing page's sky and water take the current fight sea's colour and enemies on the horizon. Sea 4 is a volcano sea: the pier is at the volcano. No separate fishing world.

### G. Robux, honestly
64. **SUMMON WEATHER SHOWS ITS NUMBERS.** The paid weathers already raise luck for the server. If any weather raises the Sea King summon odds, the card must say "SEA KING 1 IN 2,500,000" (Roblox: server-wide paid luck must show numbers). Better: paid weather never touches summon odds, so a summon is always earned.
65. **GIFT A MEAL.** A paid "FEAST" for the whole server: every player's crew gets a meal buff for 15 min, the buyer's name on the plate. Proof: the plate appears over everyone's crew. *DAY / server.*
66. **AUTO FISH SHOWS ITS PROOF IN THE FIGHT.** The auto-fish pass is sold from the fight ribbon: after a session, "AUTO WOULD HAVE CAUGHT 3 MEALS" with the plates drawn greyed. Proof on his own screen.

---

## 2. MY TOP 8

### T1. HOOK THE SEA KING (39 + 40 + 41 + 42)
- **10-year-old:** "My name in the sky for everyone." Every cast is a ticket. The king's eye opening is the most screenshot-worthy second in the game.
- **Hour 50:** it still has not happened to him. That is the point: a lottery that lives inside a verb he does anyway; the Hall of Hooks shows it is real.
- **Against:** at 1 in 5,000,000 almost nobody ever sees it, and in a small player base it may never fire at all. Fix: the odds must be set by total casts per day of the whole game (if the game makes 2M casts a day, one summon every 2 to 3 days game-wide). Also cross-server banners are untested.
- **Needs:** the king's eye opening clip, the sky banner, a raid that can start off the clock, a hook-in-lip prop, one board. Server: a cross-server message (to be tested).
- **Phone:** yes, it is a full-screen event.
- **Robux:** none on the odds. At most a cosmetic "summoner's frame" that only summoners receive (not sold).

### T2. MEALS (2, 3, 38)
- **10-year-old:** the fish he caught is now a plate over his crew and the numbers go up. He sees it work.
- **Hour 50:** variant meals (molten, frozen, charged, rainbow) change how the fight plays, not just a number; he wants a specific variant for a specific boss.
- **Against:** a buff timer is a chore-shaped thing ("refresh your meal") and another number on the screen. Keep it to one meal slot, one picture, no stacking.
- **Needs:** a cook figure, about 30 plate drawings (tier x variant), one buff slot in the fight HUD.
- **Phone:** yes (one plate icon).
- **Robux:** the server FEAST (65), name on the plate.

### T3. BOSS KILLS OPEN DEEPER WATER (21 + 22)
- **10-year-old:** "I beat him, and now the sea opened." A camera drop into a new zone is the reward for the wall.
- **Hour 50:** the deepest zones and their absurd fish are gated by the fight; every wall he breaks is also a new sea.
- **Against:** a child who only wants to fish is blocked by the fight. Good: that is the design. But the first three zones must be free.
- **Needs:** almost nothing new: a cap rule, the crack-open clip, a sign on the pier. The perBoss pipe already exists.
- **Phone:** yes.
- **Robux:** none.

### T4. HOOKED MONSTER BECOMES A BOSS (8 + 9)
- **10-year-old:** "I caught a kraken and then my crew fought it." Two pages, one creature, one story.
- **Hour 50:** taming three of each beast for crew assists is a collection with fight use.
- **Against:** a choice ("reel or send") is a word on screen and a decision a child may not get. Make SEND the big button and REEL the small one; the reel still pays.
- **Needs:** fight versions of the 9 big fish already drawn (BIG list), a death clip each, a crowned-boss slot in the fight.
- **Phone:** yes.
- **Robux:** none.

### T5. MESSAGE IN A BOTTLE -> SECRET SEA (10 + 11)
- **10-year-old:** a treasure map from the sea, a secret place on the chart only he can sail.
- **Hour 50:** the secret seas are the rarest content in the game, with unique bosses and drops; scraps make it a hunt.
- **Against:** content cost: each secret sea needs enemies, a boss, a backdrop. AI art makes that cheap; 6 secret seas is enough.
- **Needs:** bottle catch, map scrap art, chart overlay, 6 small seas.
- **Phone:** yes.
- **Robux:** none.

### T6. THE FIGHT RIBBON + THE LINE TWITCHES (33 + 34)
- **10-year-old:** the fight never stops while he fishes; a bite pulls him back. No page feels like leaving.
- **Hour 50:** it is the glue; he plays both at once in the background.
- **Against:** screen space on a phone (733 x 313). The ribbon must be the sky line, not a box; the rod a 40-unit sprite.
- **Needs:** a silhouette render of the fight (small), a rod sprite on the deck.
- **Phone:** tight, to be tested on a real phone.
- **Robux:** the auto-fish pass proof (66).

### T7. THE WORLD FISH ACROSS BOTH PAGES (44 + 53 + 52)
- **10-year-old:** a fish too big for the screen, lying behind his fight for a day. The most absurd thing in the game.
- **Hour 50:** it is the top of the size ladder, and everyone in the server sees its tail behind his fight.
- **Against:** a 30-second scroll is a film, and films are banned at the start. Allowed here because it is the rarest event in the game and he caused it; skippable after 3 s.
- **Needs:** one huge segmented fish, a scroll, a tail sprite for the fight backdrop.
- **Phone:** yes.
- **Robux:** none.

### T8. TIDE BREAKER SPLITS THE SEA (25 + 26)
- **10-year-old:** his favourite move does something on the other page. Skills are not wallpaper; they change the world.
- **Hour 50:** fruit choice reshapes fishing (element seas); he picks a fruit partly for the sea it makes.
- **Against:** coupling every skill to fishing is a lot of rules; keep it to ultimates only.
- **Needs:** a parted-sea overlay, three element sea states (the weather tech already repaints the page).
- **Phone:** yes.
- **Robux:** none.

---

## 3. THREE COMBOS
1. **THE FOOD CHAIN (31 + 1 + 2 + 32).** The fight drops a kraken ink sac -> it is bait -> it hooks a beast -> its junk fills the chum bucket and the beast becomes a meal -> the meal cracks the wall the gold arrow pointed at. One sentence a child can follow: "the fight makes my bait, the sea makes my food". Every switch has a reason in his hands.
2. **THE KING CYCLE (28 + 39 + 40 + 41).** Every 30 min the clock raid; after it, King's Wake sends the whole server to the pier; in the wake, king-scale fish are likelier and so (x2) is a SUMMON. The summoner's raid pulls everyone back to the fight with her name on the bar. Fight -> fish -> fight, driven by the server, with a name in the sky as the jackpot.
3. **THE SEA REMEMBERS (23 + 27 + 47 + 15).** Enemies you kill drown and can be fished; bosses you kill become a zone; a one-in-ten-million crit throws an enemy into everyone's water; your biggest catch hangs over your fights. Neither page has its own history: each carries the other's past.

## 4. WHAT I WOULD CUT (in my lens)
- **Pearls as a currency that only buys fishing.** Fold into Beli, or make it spend in the fight too (20). The bubble mini-game can stay as a Beli/luck source.
- **Rod line as the depth cap.** Depth comes from fight progress (21). Rods keep luck and pay.
- **Five fishing sub-shops as separate doors.** One hatch (61).
- **The fish Log as its own book with its own prizes.** One book, fight-facing rows (19, 58).
- **Selling fish only to the cat for Beli** as the default fate of every catch. The cat stays (he liked it) but the default for good fish is the cook (2).
- **The fishing quest board's own stamp-card economy**, unless its orders ask for fight-linked things ("COOK 3 MEALS", "SEND A BEAST"). Otherwise it is the second game's quest log.
- **A Sea King raid that ONLY runs on the clock.** Keep the clock, add the summon.
- **Paid weathers raising anything about summons.** A summon must be earned.

## 5. OPEN QUESTIONS
1. Cross-server sky banners and cross-server bottles: Roblox messaging across servers is to be tested; if it fails, "everyone in the game" shrinks to "everyone in your server" plus the Hall of Hooks board.
2. What are the real odds for absurd summons? They need total casts per day across the game, which we cannot know before launch. Should odds float (fixed expected summons per week game-wide) with the number shown? A floating number may confuse "show the odds".
3. Can the fight run in full while the fishing page is open (one client, both simulated)? The ribbon idea needs it.
4. Pearls: fold into Beli, or keep as a second currency that also spends in the fight? He liked "bubble currency"; folding throws that away.
5. Does "fishing gated by fight progress" annoy the child who came for fishing? First three zones free: is that enough?
6. Do meals as timers break "the game never takes anything back"? A buff running out is not taking, but it may feel like it.
7. A free-text summoner name in the sky is a Roblox display name, already filtered by Roblox; is anything else needed for moderation? (To be tested; not researched.)
8. If a summon fires in a server of 3 players, the raid is wasted. Should a summoned raid open to the whole game (players join from any server) or wait until the next clock raid and be "her" raid?
