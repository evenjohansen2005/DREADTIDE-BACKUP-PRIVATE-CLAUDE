# Fight core brainstorm 01: THE FIGHT ITSELF, SECOND BY SECOND (2026-12-14 19:34 UTC)
Lens: what one kill looks, sounds and feels like at 1.5 to 2 kills a second; how enemies arrive, differ and die; rhythm, streaks, multi-kills, overkill, speed-ups; what the hero and the screen do between skills; progress every moment; phone readability; why an hour of watching stays pleasant.
Read: charter 030, CONTEXT-FOR-RESEARCH, brainstorm 21, seatoy NOTES + `strips/fix-023.png`, dojo `library_all.png`, coreloop-1 (reference game) head, coreloop-10 (red team) on watching, DOPAMINE.md.

## What the current toy shows, frame by frame (fix-023.png), and the problem it exposes
- One hero, standing still at x~1/3, one enemy at a time sliding in from the right, dying by flying up-right. Same deck, same rail, same moon for a whole sea. Every kill has the same shape: arrive, hit, fly up-right.
- Progress lives in 10 tiny dots and a coin counter. Nothing IN the scene changes because you got stronger.
- Light-hit digits (25, 35) are noise; the 9999 is the only number that means something.
- The good: the mate's drop-in beat (frame 2), the boss 9999 (frame 5), the gold blade (frame 8), the variant ring (frame 1). These are EVENTS. Between them the picture is a loop.
- The red team's death 1 is right for this exact picture: if the only variety is the skill clips, the clips become wallpaper. So the second-by-second fight needs its OWN variety vocabulary that costs no clip: how enemies board, how they die, where the hero stands, what the sky and sea do. Skills then stay rare and big.

Phone frame used below: the toy world is 256 x 144 px. At 2x integer scale it is 512 x 288, which fits the ~733 x 313 phone area with ~110 units free on each side. Those two side columns are where the thumbs are: skills and mate go there, never in a centre row over the action.

Tags: WHEN = SECOND / 20 S / MINUTES / 10 MIN / 30 MIN / SESSION / DAY / FOREVER. FEEDS = what it feeds into or is fed by (the fight is the hub).

## 1. IDEAS (62)

### A. The kill itself
1. **Colour-first death flash.** On the killing frame the enemy's whole sprite flashes the rarity colour of what it drops (white = coins, nothing extra), THEN the drop pops out of it 120 ms later. White kills never pause anything; blue = 60 ms hit-stop; gold = 0.3x slow-mo for 400 ms while the lane keeps moving; rainbow = the world stops. This is "the kill is the cast" without ever stalling a 1.6/s lane. [SECOND | feeds: drops, book, rolls]
2. **Death vocabulary of 14 deaths, picked by HOW he died, not at random:** launched to a twinkle star (big overkill), splash overboard (knockback), flattened (downward hit), spun like a top (style rush), split in two pixel halves (sword crit), smacked into the mast and slides down, into barrels (crates burst, coins spill), sails over the rail into the sea with a shark fin following, stuck upside down in the rigging, iai (falls a beat after the hero walked past), frozen and shattered (frost), charred to a silhouette that crumbles (flame), knocked into a cabin door that slams, KO'd sitting dizzy against the rail with birds circling. The player learns "that's a crit death" without a word. [SECOND | feeds: readability of power]
3. **Overkill = distance.** The surplus damage decides how far the body flies: 0 to 50% overkill drops on the spot, 50 to 300% flies off screen, 300%+ becomes a star that pings in the sky. Late in a sea everything becomes stars: your power is visible as altitude. [SECOND | feeds: progress you see]
4. **Cleave count.** Overkill carries into the next enemy in line (a pierce). Early: 1 swing = 1 kill. When you outclass a sea, 1 swing = 3 kills, and a pack of 5 dies to a single horizontal cut with a white slash line across the lane. Growth shown in the fight's own grammar, not in a stat page. [SECOND | feeds: upgrades, rolls -> visible payoff]
5. **Multi-kill stamp.** 2+ kills in one hit stamp a pixel numeral with sword tallies over the pile ("x3" with three tick marks; "x5" with a crossed bundle). No words. Above x7 the numeral cracks the HUD frame for 200 ms. [SECOND | feeds: streak, drops (each multi-kill rolls one bonus drop at +1 luck step)]
6. **Number economy.** Light hits show no digits at all. Only killing blows above 3x a normal hit, skill hits and boss hits get numbers, max 3 numbers on screen, newest pushes oldest. The 9999 then means something. [SECOND | feeds: readability]
7. **The kill sound is the music.** Per the rule "sounds only for rare things": ordinary kills have no SFX, but the shanty's drum lands ON the kills (kills are quantized to the beat: 96 BPM = 1.6 kills/s). The player hears the fight as a song, never as 6,000 identical "shing" sounds an hour. Rare drops get the real sounds. [SECOND | feeds: hour-long watching]
8. **The second luck rides the corpse.** For blue+ drops the second luck is a tiny spinning coin over the drop while the lane continues; it lands 0.6 s later either as nothing or as a colour bump (blue -> purple) with a ring. You watch the next kill AND the spin. [SECOND | feeds: drops, book]
9. **Loot rail.** A thin strip along the top: every drop above white slides in as a coloured gem from the right, last 12 kept, like a ticker. Glance after 10 minutes of AFK and you read your luck in colours. The best one since your last touch sits pinned at the right end, bigger. [MINUTES | feeds: AFK return, drops]
10. **Coins are physical.** Coins spill on the deck, roll toward the hero, a cabin-boy crew sprite sweeps them into the hatch every ~8 s with a small "chk" of the counter. The deck visibly fills and empties: a breathing rhythm. [20 S | feeds: currency]
11. **Kill-cam on the last kill of a ship.** The last enemy of every ship always dies in slow-mo with a camera punch and a special death from the vocabulary (iai or star). Punctuation every ~20 s. [20 S | feeds: ship progress]

### B. How enemies arrive and differ
12. **Ships are the stages.** Each stage is an enemy ship that pulls alongside on the right. Its crew boards your deck. When the last one dies the ship lists, its mast cracks, it sinks in the background with a big splash, and its FLAG flies to the sea's flag line (replacing the 10 dots). Sea 1 = 10 ships + the boss's flagship. [20 S | feeds: progress, book of flags]
13. **Boarding entrances per enemy kind:** rope swing from their yard-arm, running the plank, climbing over the rail with a knife in the teeth, fired out of a cannon (lands, rolls, gets up), rising out of the sea (fish-men), dropped by a gull, popping out of a barrel already on your deck, sliding down your own rigging. The kind is readable from how he arrives before you see his face. [SECOND | feeds: variety, book]
14. **Six roles, silhouette-first:** swab (one hit, comes in packs of 3 to 6), brute (2x size, takes 3 hits, shield flashes), gunner (stays on his ship, fires; the hero deflects the bullet back = a free kill shot), runner (sprints across with a chest on his back: dies before off-screen = a chest ROLL, else he escapes, nothing lost), flag-bearer (dies -> everyone left on screen panics and jumps overboard = free kills), captain (last of the ship, small mini-boss with a hat). [SECOND | feeds: rolls (runner), rhythm]
15. **Formations as notation.** A ship's crew is a little score: `1 1 1 [5] 1 B 1 R [3] C` (singles, a pack, a brute, a runner, the captain). 40 hand-written scores per sea, shuffled, so the rhythm varies but is composed, not random noise. [20 S | feeds: rhythm]
16. **Ship variants (the variant rule for whole ships).** 1 ship in 12 has a quirk shown on its sail: the hat ship (everyone wears huge hats, hats fly off on death), the tiny ship (half-size crew, double count), the ghost ship (violet, see #1 colours), the gold ship (every kill is at least blue), the chicken ship (crew panics), the mirror ship (enemies are recoloured copies of YOUR hero). Each quirk ship once killed = one book entry. [MINUTES | feeds: book, drops]
17. **Enemies react to your power.** When you outclass a sea by 2x: enemies sweat when they land. 5x: some kneel and toss coins at your feet (surrender = a free kill's loot, no fight). 10x: they see you and jump overboard before reaching you. This is the clearest "you're too strong for here, push on" signal possible, and it's funny. [MINUTES | feeds: push decision, progress]
18. **Captains who remember you.** Each sea's captains are named characters (drawn faces). A captain you beat 50 times starts arriving with bandages, then with a white flag, then he joins your rail as a "regular" who cheers. [SESSION | feeds: book, crew comedy]
19. **The rival ship that keeps coming back.** One recurring rival (a kid captain, your age) appears every ~10 min with his own ship, fights you for 20 s, loses, escapes, shouts a pixel emote. Over the session he gets new gear. He's the face of "the sea gets harder". [10 MIN | feeds: boss pacing, story without words]
20. **Ambient enemies that aren't enemies.** A gull lands on the rail; a crab walks across the deck; the hero accidentally hits it with a backswing and it flies away indignant. 1 in 200 kills. Nothing gained except a giggle; 1 in 50 of those crabs drops a pearl. [MINUTES | feeds: surprise]

### C. The hero and crew between skills
21. **The hero moves through the ship.** Every ~10 s the fight changes place: own deck -> boarding plank (fighting on a narrow beam, enemies fall into the water) -> enemy deck -> enemy rigging (fighting on a yard-arm against the sky) -> back on own deck as the enemy ship sinks. Same rules, four backgrounds per ship. This alone ends "the same picture for ten seconds". [20 S | feeds: ship progress]
22. **An 8-move basic string with context picks:** slash, rising slash (tall enemy), spin (pack), heel kick (small), pommel bonk (comic), dash-through (runner), jump slash (gunner on rigging), iai (overkill > 300%: the hero walks past, sheathes, the enemy falls apart a beat later). No two consecutive kills use the same move. [SECOND | feeds: variety without clips]
23. **The iai walk.** At high outclass the hero stops attacking visibly: he walks forward through the whole pack, clicks his sword into the sheath, and all five fall at once. The most anime moment that costs no skill clip. The pause before the click is the dopamine wait. [SECOND | feeds: progress shown as style]
24. **Tics between waves:** catches a coin and bites it; wipes the blade; yawns when nothing arrives; ducks a stray cannonball without looking; eats a meat-bone when the stage ends (heals nothing, nothing to heal, pure character). [20 S | feeds: liking the hero]
25. **Crew fight on their own layer.** Mates don't only assist from a portrait: each owned mate stands somewhere on the deck (one on the bow, one at the cannon, one in the crow's nest) and kills the enemies that land near them with their own idiom (Brakka throws them overboard two at a time; a sniper mate shoots runners). More mates = more lanes = more kills/s, visible. [SECOND | feeds: crew rolls -> kills/s]
26. **Crew combo assists.** When a mate's ring fills while the hero's skill is ready, they fire together: the mate launches the enemy up, the hero's skill hits him in the air. A 2-actor variant of every skill clip, so the clip ends differently. [20 S | feeds: crew, skill clips stay fresh]
27. **Pixel emote bubbles, never words:** "!", sweat drop, note, angry vein, heart for the cook, skull for the gunner. Crew react to rare drops (all turn and point at a gold drop). [SECOND | feeds: reading the rare]

### D. Rhythm, streaks and speed
28. **The 20-second verse.** Every ship is composed as: 5 s calm (singles, 1 kill/s, coins sweep), 8 s build (packs, crew joins, 2.5 kills/s), 2 s burst (a skill or a multi-kill or the captain's slow-mo death), 5 s breath (ship sinks, flag flies, loot rail settles, hero tic). The eye gets a wave, not a flat line. [20 S | feeds: watching for hours]
29. **Flow gauge, no word.** A thin bar under the hero fills with kills and drains with idle time. Full = "flow": the hero's outline turns gold, kills come 1.5x faster for 6 s, every kill this window rolls drops at +1 step. Auto keeps reaching it every ~40 s; a tap on a ready skill at the right moment extends it. Lean back works; lean forward is better. [20 S | feeds: drops, skills]
30. **Streak per ship, not per life.** The combo counter at the hero's feet counts kills inside the current ship and resets on sinking (it can't break by failing, so it never feels like a loss). A clean ship (all crew killed before any reaches the hero) = the flag flies gold and the book marks it. [20 S | feeds: book]
31. **Smart auto-timing of skills.** Auto holds the area skill until a pack lands, the single-target until a brute, the ultimate until a captain or boss. Skills look clever, and the moment matters: the player learns WHEN by watching, then taps to do better. [20 S | feeds: skills feel like choices]
32. **Skill clip endings by situation:** every clip has 3 tails: multi-kill tail (camera pulls back over bodies), overkill tail (target becomes a star), ship-finisher tail (the camera turns to the sinking ship). Same clip, three endings: the 300th Flame Fist is still a little different. [SECOND | feeds: anti-wallpaper]
33. **Speed-up as wind.** When you outclass a sea, the sails fill and the background scrolls faster; at 5x outclass the ship is in a gale with spray. The game auto-pushes to the next sea when you'd be bored; the wind is the warning before it happens. [MINUTES | feeds: progress]
34. **Shake budget.** Max one big shake per 8 s and max one full-screen flash per 20 s, except boss/raid. Rare things own the shake. Watching for an hour doesn't hurt the eyes. [SECOND | feeds: comfort]

### E. The screen, the sea and the sky
35. **The sky keeps your stars.** Every enemy launched to a star (idea 3) leaves a faint pixel star where it pinged. The sky of your sea fills up through the session. At 100 stars a constellation lines up into a shape (a sword, an anchor, your mate's face) and drops a chest roll. [10 MIN | feeds: rolls]
36. **Day cycle on the server clock.** Dusk -> night -> storm -> dawn every 24 minutes, the same in every server. Storm: lightning-variant enemies more often, the deck is wet (bodies slide further). Night: lanterns, gold drops glow brighter. [10 MIN | feeds: variants, presence]
37. **Other players' ships on the horizon.** Everyone in your server is a small ship far behind your fight, fighting their own pixel battle (silhouettes, flashes). When someone gets a gold+ drop a coloured flare goes up over their ship; tap the flare to see their name and the thing. Presence in a UI-only game, without chat. [SECOND/MINUTES | feeds: social proof, raid gathering]
38. **Foreshadow the raid.** Through the 30-minute clock the Sea King's silhouette passes further and further in the background: at -10 min a fin, at -3 min a shadow under all the horizon ships, at -30 s the sea goes dark. No countdown text needed. [30 MIN | feeds: the raid]
39. **Deck scars.** Flame Fist leaves scorch marks, arrows stick in the mast, the rail gets dented by the brute. At the end of a sea the ship enters a harbour wipe and is repaired. The deck is a diary of the last 4 minutes. [MINUTES | feeds: sense of time passing]
40. **The captive net.** KO'd captains (not the swabs) are tied up and hung in a net from your mast. The net bulges. At 10 they're dropped into the hold with a "bounty" payout and your bounty poster updates. [MINUTES | feeds: bounty]
41. **Bounty poster in the corner.** Every kill adds to your bounty; the poster's number rolls. At thresholds the poster's photo is redrawn: smiling kid -> serious -> scarred -> shadowed with glowing eyes. The pirate fantasy's number that only goes up. [FOREVER | feeds: identity, flex]
42. **Background sea life.** Whales breach, a turtle surfaces with a chest on its shell (tap = small roll), a waterspout spins past. One background event every ~45 s, none needed, all nice. [MINUTES | feeds: hour watching]

### F. Phone and readability
43. **Side-column thumbs.** World at 2x = 512 x 288 in the centre. Left column: mate portrait (top) and two skills (bottom). Right column: two skills (bottom) and coin counter (top). Each button ~56 units, under the thumbs in landscape grip. Nothing over the lane. [SECOND | feeds: lean forward on phones]
44. **Silhouette law.** Each role has a unique outline shape at 32 px (brute = square, swab = small triangle-hat, gunner = long barrel, runner = round chest). Tested by blacking out the sprites: if you can't name the role, redraw. [SECOND | feeds: readability]
45. **Drop always above heads.** Drops pop up to a fixed band above the enemies' heads, never on top of the hero or a number; the rarity ring is 2 px thick minimum at 2x. [SECOND | feeds: the reveal on a phone]
46. **The calm AFK camera.** After 3 minutes with no touch the camera widens a step (more horizon, more players' ships), the music softens, white kills get even quieter; rare events get relatively LOUDER. First touch snaps back to the tight camera with a whoosh. The fight is better watched from the couch and better played when held. [SESSION | feeds: AFK hours]
47. **The return replay.** When the window regains focus (or the first tap after AFK), the rarest kill since you left replays in a corner picture-in-picture for 3 s, then flies into the loot rail. You never "missed" the best moment. No menu, no film over the fight. [SESSION | feeds: AFK return, drops]

### G. Stupid, dumb, absurd (odds and scale beyond reason)
48. **The swab that circles the world.** 1 in 5,000 star-launches: the enemy doesn't become a star; he keeps flying. Some 30 seconds to 30 minutes later he crashes onto ANOTHER player's deck in the same server, with a tag "launched by [your name]" and a chest strapped to him that BOTH of you get. Physical comedy across players. [MINUTES | feeds: presence, rolls]
49. **Your star in the server sky.** 1 in 250,000 kills: the star stays in the SERVER's sky for the rest of that server's life with your name on it, visible to everyone in the server. 1 in 50,000,000: it goes into the GAME's permanent constellation, every server, forever (cross-server delivery: to be tested). [FOREVER | feeds: fame]
50. **The Armada.** 1 ship in 20,000 is an armada: the horizon fills with sails, 1,000 tiny swabs board in waves for 25 seconds, the multi-kill stamp climbs to x1000, the loot rail goes solid colour, the server sees your flare go up a hundred times. [SESSION | feeds: drops, presence]
51. **The enemy who refuses to die.** 1 in 100,000 killing blows, the swab survives on 1 HP, sweating, shaking, sword up. The hero lowers his sword. The swab joins your crew: a unique, numbered, never-repeated mate ("#3,881 in the world") with his own weak but proud idiom. Mercy recruits. [FOREVER | feeds: crew, flex]
52. **The cracked HUD.** 1 in 1,000,000 overkills hits the camera: the enemy flies INTO the screen, cracks the glass over your coin counter, slides down it. The crack stays on your HUD forever as a trophy (toggleable). Players will show this to each other. [FOREVER | feeds: flex]
53. **Kill number one billion.** The game counts every kill in every server (to be tested). Whoever lands the billionth kill gets a statue on everyone's horizon for a day and a sword skin nobody else will ever own. Also the millionth kill in each SERVER: smaller version, server-only. [FOREVER/DAY | feeds: presence, reason to be online]
54. **The fight that summons the Sea King.** Mirror of the owner's fishing example from the fight side: 1 in 50,000,000 kills, the corpse sinks, the sea goes black, and the Sea King rises in YOUR server right now, off the clock. "Woken by [name]" shown to every player in the game (to be tested). [FOREVER | feeds: the raid, fame]
55. **The gull returns with interest.** 1 in 2,000 drops, a gull snatches it mid-air (it was yours, it stays yours: the loot rail shows a gull icon in its slot). 10 to 60 minutes later the gull lands on your rail and gives it back x10, or as the next rarity up. The game takes nothing; it only delays and multiplies. [10 MIN | feeds: drops, surprise]
56. **The ten-thousand ship streak.** Sink 10,000 ships without leaving the server: your ship grows a second mast permanently, and the server sees a ship with two masts on their horizon. Only reachable by AFK legends. [FOREVER | feeds: flex, AFK presence]
57. **The ghost of your best kill.** 1 in 1,000,000: a translucent copy of your hero from the moment of your highest-ever overkill appears and fights beside you for one minute, replaying that exact swing on every enemy. [SESSION | feeds: flex, kills/s]
58. **Raining swabs.** 1 in 30,000 ships: it rains enemies from the sky for 10 seconds (dropped by a storm), every one a one-hit kill, and each has a 1 in 1,000 chance of being gold. [MINUTES | feeds: drops]

### H. Small touches that make the hour
59. **The first kill of every session is special**: slow-mo, the hero's head turn to camera, a cocky wink. It says "we're back". [SESSION | feeds: return]
60. **Hero's sword records kills.** A notch on the hilt for every 1,000 kills; at 100 notches the hilt is redrawn (wrapped, then gold-wrapped, then glowing). [FOREVER | feeds: mastery feeling]
61. **Shanty verses unlock per sea.** The fight music grows a new verse at each sea (instruments, not words). By sea 5 the shanty is a full band; an hour of listening keeps changing. [SESSION | feeds: watching]
62. **Seasickness joke.** When kills exceed 3/s, a green mate in the crow's nest leans over the side. Pure character, tells you "this is fast". [MINUTES | feeds: progress read as comedy]

## 2. TOP 8

### T1. Ships are the stages (#12 with #21, #11, #39)
- 10-year-old: you sink a whole ship and keep its flag. That's a pirate, not a dot.
- Hour 50: flags are a collection with variants (#16) and gold "clean" versions (#30); a sea's flag line is a trophy wall; quirk ships are still rare.
- Against: more drawings per sea (an enemy ship, a sinking animation, 4 backgrounds), and the fight changes place constantly, which could hurt readability if the camera jumps.
- Needs: one rival-ship sprite per sea with 3 damage states, a sink animation, plank/rigging backgrounds (4 per sea), a flag per ship kind.
- Phone: yes, the ship sits in the background band; no extra UI.
- Robux: none directly. (Ship skins for YOUR ship, seen by others on their horizon (#37), would be an honest cosmetic.)

### T2. You see your power in the fight (#3, #4, #17, #23)
- 10-year-old: enemies jump overboard when they see you. You get stronger and the world reacts.
- Hour 50: you outgrew sea 3 long ago; when you visit it, they surrender; when you push into a new sea, they fight again. The game's whole "number" story becomes a feeling.
- Against: needs a clear "outclass" ratio from the economy; if numbers are retuned, the thresholds move (keep them as knobs on the ratio, not on named enemies).
- Needs: cleave logic, 3 reaction animations per enemy role (sweat, kneel, jump), the iai sequence.
- Phone: best possible fit: it reads without any number.
- Robux: proof-based: a paid power boost would show its effect as enemies starting to sweat. Honest because it's on the player's own screen.

### T3. The death vocabulary with overkill as distance (#2, #3, #35)
- 10-year-old: guys fly into the sky and turn into stars. Then the stars make a picture.
- Hour 50: rare deaths (the shark fin, the cabin door) still surprise; the sky constellation is a session goal for AFK players.
- Against: 14 deaths x many enemy kinds sounds big; it isn't if deaths are made as motions applied to any sprite (rotate, flatten, split mask, tint), drawn once.
- Needs: a death-motion library (code + a few overlays: water splash, barrels, star ping), sky layer.
- Phone: yes; deaths are big motions, not detail.
- Robux: kill-effect cosmetics (enemies burst into petals, coins, bubbles) are the genre's honest seller; seen by others in the raid and on the horizon.

### T4. Colour-first kill + loot rail + return replay (#1, #8, #9, #47)
- 10-year-old: the guy flashed GOLD! Every kill could be that.
- Hour 50: the rail and the replay make AFK readable: you come back, look at a strip of colours and one replay, and know how your hour went.
- Against: if gold-flash slow-mo happens too often, the lane stutters; the colour ladder must be strict.
- Needs: one flash shader per rarity, the rail strip, a ring buffer of "best kill" for the replay.
- Phone: the rail is thin and at the top; colours read at any size.
- Robux: luck boosts sold by proof: the rail shows how many more colours appeared during a boost (its own numbers on its own screen, odds shown as Roblox requires).

### T5. The 20-second verse with formations and smart skill timing (#15, #28, #31, #32)
- 10-year-old: it's calm, then lots of guys, then BOOM, then the ship sinks. Again, but different.
- Hour 50: hand-written scores and three clip tails keep the same skills from turning into wallpaper; the player taps skills to hit the burst better.
- Against: composed rhythms can be "learned" and then feel scripted; needs 40+ scores per sea and shuffling.
- Needs: a score format (one line per ship), the auto-timing rule per skill type, 3 tails per clip (camera + small FX changes, not new clips).
- Phone: yes.
- Robux: none.

### T6. The hero moves and never repeats a move (#21, #22, #24)
- 10-year-old: he jumps onto their ship and fights on the mast!
- Hour 50: the hero has personality (the coin bite, the yawn) and the iai becomes his signature.
- Against: more animation per hero; if the hero is rolled/customised later, every move needs every look.
- Needs: 8 basic moves, 4 locations, 5 tics. The figure already has the slash/dash beats in the dojo strips.
- Phone: yes; the hero stays in the left third, only the background changes.
- Robux: none (maybe hero outfits later, not here).

### T7. Everyone's ships on your horizon (#37, #38, #48)
- 10-year-old: that's my friend's ship over there! She just got something gold!
- Hour 50: you see who's in the server, you see the Sea King coming, a swab you launched lands on someone else's deck.
- Against: it's background clutter if too busy; and the network cost of showing others' events is to be tested (only rare events need sending, not kills).
- Needs: a small ship silhouette per player (with their ship skin), a flare per rarity, the server events feed.
- Phone: as background, yes; tap on a flare must be generous (whole ship area).
- Robux: ship skins and flare colours (cosmetic); a paid server luck boost would show on every horizon as a golden sky over the buyer's ship (Roblox: server-wide paid luck must show its numbers).

### T8. Your star in the sky (#49, with #35, #54)
- 10-year-old: my name is in the sky and everyone can see it.
- Hour 50: the 1 in 50 million global star is the impossible dream; seeing someone else's name up there proves it's real.
- Against: cross-server messaging is to be tested; moderation of names in a permanent place (Roblox display names are already filtered, but permanence is a risk for a one-person studio: keep a removal switch).
- Needs: a sky layer, a server star list, a global list (datastore; to be tested).
- Phone: yes.
- Robux: none. Must never be buyable; buying it would kill it.

## 3. THREE COMBOS
1. **THE LAUNCH ECONOMY (#3 + #35 + #48 + #49 + #37).** Your kills physically fly. Most become stars in your sky that make constellations; some cross to other players' decks with a shared chest; one in a quarter million stays in the server sky with your name; one in fifty million goes to every sky in the game. One mechanic (overkill distance) runs from SECOND to FOREVER and makes other players part of your fight.
2. **THE SHIP AS SCOREBOARD (#12 + #16 + #30 + #39 + #40 + #41).** No dots, no "stage 7": enemy ships sink and give flags, quirk ships give rare flags, clean ships give gold flags, the deck collects scars, the net collects captains, the poster collects bounty. Every progress number in the game is an object in the scene.
3. **THE FIGHT AS A SONG (#7 + #28 + #29 + #31 + #61).** Kills on the beat, 20-second verses, flow on the chorus, skills on the downbeat by auto (and better by a tap), and a shanty that grows a verse every sea. An hour of watching is an hour of a song that keeps changing, with sounds saved for the rare.

## 4. WHAT I WOULD CUT (in my lens)
- The one-enemy-at-a-time lane where every enemy slides in the same way and dies flying up-right (toy). Replace with boarding entrances and formations.
- The road of 10 dots and a skull: replace with flags of sunk ships.
- Digits on light hits (25, 35, 248): gone.
- The centre-bottom row of four skill icons: move to side columns under the thumbs.
- Skills firing in fixed order: auto should fire by situation (pack, brute, captain).
- The 9 book pips in the top-left corner: too small on a phone; the book entry should fly from the ship/flag instead.
- The screen flash on every variant kill (1 in 12 kills is too often for a full flash over an hour): ring and outline only, flash for gold+.
- The gull as a tap-or-miss x2: AFK players always miss it. If untapped, a mate catches it for a smaller share; tap = the full share.
- "GET STRONGER" as words on the wall: the arrow can stay; replace the words with the enemies' reaction meter (they are not afraid of you yet).
- Old game: any text between kills, any results screen after a stage, any "defeat".

## 5. OPEN QUESTIONS
1. "Sounds only for rare things" vs a shanty that carries the kills on its drum: is music exempt? I assumed yes.
2. How many sprites can a Roblox UI move at 60 fps on a mid phone (packs of 6 + crew + horizon ships + coins on deck)? To be tested; the Armada (#50) needs a cheap crowd trick.
3. Does a moving hero (4 locations per ship) confuse the youngest players, or is it the thing that holds them? Needs a toy and a child.
4. Kill speed vs readable reveal: at 1.6 kills/s with 1 in 12 variants and blue+ drops, how often does the lane slow? A budget (max one slow-mo per 5 s) needs testing.
5. Should overkill ever be "wasted"? Cleave makes outclassing feel great but means sea 1 at hour 50 is a blur; is that the reward or the boredom?
6. Cross-server events (global star, billionth kill, Sea King woken by a kill): to be tested on Roblox; and is permanent name display safe enough for a one-person studio?
7. Does the streak reset per ship feel like a loss to anyone? I think not because it always ends in a sinking, but it's a guess.
8. The calm AFK camera: does widening make the fight less exciting on a phone where it's already small? Maybe phones skip the widen and only lower music.
