# The swarm: twelve lane reports, verbatim (2026-12-14 22:50 UTC). Workflow wf_1b79aef5-ad9, brief 039, 12 Opus builders, 897 tool calls, about 2 h 35 min.

S2 BODY AND POWDER is done: 17 items, each with a short and a FULL form. Every FULL form adds a new move. Everything plays on the dojo deck scene, with a mast, a swinging lantern and barrels added.

**Items:** KEG KICK, DRUMROLL KNUCKLES, ANCHOR HEEL, RIPTIDE THROW, MAST RICOCHET, TOLLING PALM, QUICKDRAW, DEADEYE, SMOKE FAN, RECOIL ROCKET, HARPOON REEL, BOMB JUGGLE, POWDER TRAIL, POWDER FIST, BARREL BOWL, CHAIN-SHOT BOLA and the mythical SKYFIRE SALUTE. SKYFIRE has its own cut-in: the foe becomes a firework, and the sparks form the ship's anchor in the sky before falling as a coin rain.

**Numbers:** I played all 34 clips live at 1x with 0 page errors, 0 engine errors and at least 59 fps. The ALL loop ran at 60 fps. Clips run 0.9 to 4.4 s.

**The three weakest, by my own eye:**
1. CHAIN-SHOT BOLA: the chain coil reads as a black bar, and its still frame shows nothing.
2. TOLLING PALM: the delayed shock through the body is hard to see in a still, and the sea follow-up is small.
3. BARREL BOWL: three foes on 60 px of deck crowd together.

Also weak:
- DEADEYE is long for an epic (2.0 / 2.9 s).
- The pistol is only 10 px tall at phone size.
- On the 844x390 phone screen, the idea line in the bottom bar gets cut off.

**Not checked:** sound, a real judge (only my own eye), the 1600x900 window, anything in Roblox.

Files are in `/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/swarm/s2-body-powder/` (`NOTES.md` has every item's idea, weakness and Roblox port difficulty; per-item strips are in `strips/`):
- index.html
- sheet.png
- sheet_phone.png
- NOTES.md

The lesson line is appended to `docs/seats/toy-maker.md`.

S1 BLADES is built: 22 items, which is 11 blade skills, each with a short form and a full form. The full form always adds a new beat, not a bigger flash. Eight skills come from brainstorm 25: LANTERN SNUFF (draw-cut), SCISSOR SNAP (twin blades), KEEL BREAKER (greatsword), GULL'S TETHER (chain-sickle), NEEDLEPOINT (rapier), BOOMERANG GULLS (thrown blades that return), STILL WATER (sheath counter), and MOONWELL (moon-reflecting slash; mythical, own cut-in). Three are my own: TREASURE MARK, TIDE RIBBON, RETURN TO SENDER. Everything plays on a dressed deck (lanterns, sail, moon, a ship on the horizon) that the skills change: lanterns go out, the sail is cut, the moon cracks and falls, the ship sinks.

**Weakest (I looked at the enlarged sheet):**
1. RETURN TO SENDER full: the coins are tiny dots and the hero stands idle for over a second. WEAK.
2. BOOMERANG GULLS short: the blades are 9 px, so the first pass reads as sparks on a phone. WEAK.
3. NEEDLEPOINT short: the star points are small until they join up.

SCISSOR SNAP and STILL WATER also still have one frame where the hero touches the foe.

**Numbers:** I cycled all 22 live at 1x: 0 page errors, 0 PEOPLE errors, 61 fps. Short forms run 910–1835 ms, full forms 1470–2708 ms.

**Not checked:** sound, the real shell at 1280x720, how they read inside the farm loop, an outside judge, and Roblox port (estimated only).

Files are in `docs/redesign/v3/fxkit/pages/fight/lab/swarm/s1-blades/`:
- index.html
- sheet.png
- sheet_phone.png
- NOTES.md (idea, weak point and port note per item)
- strips/
- shoot.js (makes the strips and sheets, runs the check)

One lesson line is appended to `docs/seats/toy-maker.md`.

S3 ELEMENT FRUITS is finished: 10 skills, each with a short and a full form, so 20 items.

**Items:** LIVE WIRE (storm), FORGE FLOOR (magma), BLACK ICE (frost), BILGE FLOOD (tide), HOURGLASS (sand), SMOKE DOUBLES (smoke), LIGHTHOUSE (light), ROLLING DECK (quake), plus two of my own: PRESSURE (gale) and LODESTONE (iron). Every element changes the deck for a moment: puddles carry a current, plank seams glow, an ice sheet mirrors both fighters, the deck floods, sand drifts, fog rolls in, the deck goes dark, the deck rolls like a wave, nails pop out of the planks. Every full form adds a new move: the bolt comes back down from a cloud, he taps the stone statue and walks away, the ice block slides like a curling stone, a waterspout rises from the sea, the hourglass flips, a smoke ring drops over the foe, a beam of moonlight falls, the whole ship tilts, the gust rebounds, the anchor drops on him.

**Weakest three (not a ranking):**
1. LODESTONE short: the nails are 2 px and the cannonball is 9 px, so at phone size the idea doesn't read.
2. PRESSURE (both forms): a plain lane-only common; nothing on the deck changes except a small bucket.
3. LIVE WIRE short: in the still, the puddles look like small yellow smudges, not water.

Also at risk: SMOKE DOUBLES puts four hero shapes on screen and hides the hero for 270 ms. FORGE full's statue is a dark silhouette.

**Numbers:** check script cycled all 20 items live at 1600x900: 0 page errors, 0 PEOPLE errors, 61 fps. Shorts run 1090-1740 ms, fulls 1480-2530 ms.

**Not checked:** sound, the 1280x720 shell, a second judge, the Roblox port (estimated only), the shake reduce option, the tilt on wide screens.

One lesson line is appended to docs/seats/toy-maker.md.

Files are in /home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/swarm/s3-element/:
- index.html
- sheet.png
- sheet_phone.png
- NOTES.md
- elements_a.js
- elements_b.js
- kit.js
- page.js
- shoot.js
- strips/

S4 STRANGE FRUITS: done. 12 fruits, each in a short and a full form, so 24 items. Folder: /home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/swarm/s4-strange/ (index.html with a switcher, sheet.png at 1950x1818, sheet_phone.png with 4 items at 844x390, NOTES.md, strips/). The 12 are bubble, porthole, inkwell, bottle, mirror, rigger, shadow, gravity, folding page, dice, clock rewind and zip. The two mythicals have their own cut-ins: in BACKSPRING the clip really plays backwards, and SEAM RIPPER unzips the whole screen.

Three weakest:
1. INKWELL short: in a still the shark looks like a black hooded blob. It is marked WEAK. It only works while you watch it being drawn.
2. RIGGER'S HAND: the threads are 1 px and vanish at 844x390, so it reads as "the barrels jumped".
3. DEADWEIGHT short: the squashed foe is a stretched sprite lying in a pile.

Also long: LOADED PIP full runs 4.1 s and BACKSPRING runs 3.45 s (short) and 4.49 s (full).

Numbers: I cycled all 24 live at 1x at 1600x900. Page errors 0, PEOPLE errors 0, fps 61. Shorts run 1300–3450 ms, fulls 2180–4490 ms.

Not checked: sound, the 1280x720 shell, reading next to the 2 kills/s farm loop, a second judge (I wrote them all), and the Roblox port (estimated only).

I appended one lesson line to docs/seats/toy-maker.md.

S5 BEAST FRUITS is done: 12 beast skills, each with a short and a full form, so 24 clips. All play on the deck at /home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/swarm/s5-beast/index.html.

The skills are Kraken Grip, Thunderbird, Crab Guard, Sea Serpent, Wolf Pack, Whale Fall, Snap Claw, Puffer Bounce, Angler Lure, Shark Deck, Chimera Shift (mythical) and Ink Squid. Two rules hold across the lane:
- Every beast keeps the hero's orange hair crest and teal scarf, so he can be found in a still.
- One shared change cue, "the bite": orange jaws close over him and open on the beast, and the same bite turns him back. No white silhouettes.

**Three weakest (I don't rank winners):**
1. **Wolf Pack:** the five wolves bunch into one orange blob at every bite. Only the giant-wolf pounce reads.
2. **Snap Claw:** the claw and bubble are small at phone size until the bang, and it is the least changed hero.
3. **Puffer Bounce:** small and plain (common, lane only, on purpose).

**Numbers:** check cycled all 24 clips at 1x with 0 page errors, 0 PEOPLE errors, 61 fps. Shorts run 2065–3100 ms and fulls 2675–3935 ms. About 450 ms of each is the bite out and back.

**Not checked:** sound, the real shell at 1280x720, a second judge, actual Roblox porting (estimated only), and whether the 450 ms bite is too slow at farm speed.

Files are in /home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/swarm/s5-beast/:
- sheet.png
- sheet_phone.png
- NOTES.md
- strips/
- beast_core.js
- beasts_a.js
- beasts_b.js
- beasts_c.js

Lesson line appended to /home/user/Ny mappe/docs/seats/toy-maker.md.

S6 ULTIMATES is done: 11 mythical ultimates, each with a short and a full form, so 22 clips. All of them break the game's own frame, HUD included, and then mend it: WIDESCREEN CRUSH (the letterbox bars crush the foe), HORIZON CUT, FOURTH WALL (foe hits the screen glass), WORLD WRAP, FULL DAY (time-lapse), TORN PAGE, ORBIT (pull-out to the planet), LAST REEL (film burns), BIT CRUSH, SPLASH PAGE (comic) and BUTTON BASH (the HUD buttons are the weapon). Each has its own cut-in, and each full form adds a new beat.

Weakest three (marked WEAK in NOTES.md):
1. HORIZON CUT short: as a still the cut is only a dark band and the lower half never moves; it reads in motion.
2. WIDESCREEN CRUSH full: the clapped foe is a thin scaled sprite and most of the frame is black.
3. BUTTON BASH full: the hero is small on the plate and the foe is unsquashed in the best frame.

Numbers: the check cycled all 22 clips live at 1x, 68.4 s in total, with 0 page errors, 0 PEOPLE errors and 61 fps. Shorts run 2.5–3.0 s, fulls 2.8–4.0 s.

Not checked: sound, the 1280x720 shell, how they sit next to the farm loop, the shake reduce option, the Roblox port (estimated only), and a second judge. The HUD is my own stand-in, not the judged icons. I enlarged and inspected the sheet; the FULL DAY beard and TORN PAGE number are fixed, and the WEAK items are left as marked. The lesson line is appended to docs/seats/toy-maker.md.

Files are in docs/redesign/v3/fxkit/pages/fight/lab/swarm/s6-ultimates/:
- index.html
- sheet.png
- sheet_phone.png
- NOTES.md
- strips/

M1 ENEMIES is done: 29 items, 28 new enemy recipes, 4 original families. Folder: /home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/swarm/m1-enemies/ (index.html, sheet.png, sheet_phone.png, NOTES.md, strips/).

Each family has its own way of boarding and its own death:
- **Tarbacks:** swing in on a rope; punted overboard into a splash.
- **Brinebound:** climb over the rail; wash away into the deck.
- **Tick Court:** a crate unfolds; they burst (head on a spring, gears roll).
- **Gillfolk:** leap from the sea; flop home as a fish.

Each family also has 1 elite. Each elite gets a new beat, not a bigger flash:
- a blade bind in slow motion
- a re-form from its puddle
- a rewind
- a mid-air chase

**Weakest:**
1. FLOUNDER FENCER: the side-on frame is a hand-drawn stick, and in a still it reads as a glitch.
2. WATCH CRAB: 18 px wide, so on a phone it is a gold dot.
3. TICK COURT bursts: the head on the spring is a rectangle cut from the body sprite, and the cut edge shows.

**Numbers:** check cycled all 29 live at 1x: 0 page errors, 0 PEOPLE errors, min 60 fps. Clips run 2970–5910 ms. Sheet is 2036 px wide.

**Not checked:** sound, farm speed (each item is a showcase), a real phone, a second judge for originality. On the 844x390 phone sheet the side panel narrows the scene.

Lesson appended to docs/seats/toy-maker.md.

M2 BOSSES: I made 10 island bosses. That is the 6 the lane asked for plus 4 more. Each one is a separate idea and plays as a 9–9.7 s loop on a golden-hour deck. The loop is the same every time: an entrance with the boss's name, a tell (a red band on the deck plus a warning of its own), a trick the hero dodges, the hero's counter (numbers, a white outline flash on hits), then a break state that changes the boss.

The ten:
- OLD BEACON: a lighthouse whose eye fires a beam
- MOTHER NACRE: an oyster with ten eyes, the face is a pearl
- MAJOR MORTAR: a man who is a cannon and arrives as a cannonball
- LADY TATTERSAIL: our own sail comes alive
- GRANDFATHER ATOLL: the island on the horizon is the boss
- STEWPOT GRANNY: a granny in a walking cauldron
- THE HOARD: coins pour out of your coin counter and become a golem, then fly back so you end with more
- MISTER MURK: a fog bank
- THE BOWSPRIT OWL: the figurehead of an enemy ship
- BARON HOURGLASS: rewinds the hero's attack

Weakest, from my own enlarged look:
1. STEWPOT GRANNY's break: the tipped pot is a dark blob at the frame edge. I mark it WEAK.
2. THE HOARD: the coin texture reads as bricks up close.
3. LADY TATTERSAIL: the cloth folds look like a striped curtain, and her rope arms are 1 px.

Numbers: I played all 10 live at 1x (93.7 s) and got 0 page errors. fps was 60 for most bosses, 56 for the lighthouse, and 45 for the oyster, all headless. The 844x390 sheet is legible; nothing is cut off.

Not checked: sound, a real phone, fresh judges, whether the roughly 1 s tells are fair with a real player (the hero is scripted here).

Files are in /home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/swarm/m2-bosses/:
- index.html
- sheet.png (10 bosses × entrance/tell/trick/break, 2078 px wide)
- sheet_phone.png
- strips/
- NOTES.md
- shoot.js

The lesson line is added to docs/seats/toy-maker.md.

M3 HERO LOOKS: 33 items in /home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/swarm/m3-hero-looks/. There are 13 outfits, 9 auras/trails, 8 skill finishes, and 3 new "putting it on" moments (the look arriving on the hero). 7 are Robux items, each carrying the screen's one rainbow; 26 are earned, marked in gold. All play on the deck and are switchable in index.html. Each item's idea, weak spot and how hard it is to port are in NOTES.md.

Numbers: 0 page errors, 0 PEOPLE errors, all 33 items cycled live, fps 60–61 (minimum 60). Clips run 2.7–4.0 s.

Weakest (my own look at sheet.png enlarged):
1. THE SEA TAKES HIM: the fish head is a flat polygon, and closed it reads as a teal pillar. WEAK.
2. HEARTBEAT DECK: the deck ring is a big pink ellipse and still reads like a glitch circle. WEAK.
3. GULL WAKE and GILDED STRIDE (tied): 7 px gulls and 3x2 prints are invisible at phone size. WEAK.
Also thin: the TIDE RING spiral crosses his face, the FORGE-APRON heat is a few pixels, and THROUGH THE MIRROR's chosen frame (still on sheet.png and the phone sheet) shows the mirror before the reflection.

Not checked: no outside judges; nothing tried in Roblox; no sound; idle loops at farm speed untested.

Outputs: sheet.png (2036x1798), sheet_phone.png, NOTES.md, strips/<id>.png. The lesson line is appended to docs/seats/toy-maker.md.

M5 CREW AS HELPERS is done: 18 items, each a different idea, all played on the deck with the dojo engine, in /home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/swarm/m5-crew/.
- The eight listed jobs: Oro's mid-air shot, Brakka's plank patch, Sorrel's meal toss, Tide's singing tempo, Hale's revive, Pim's lookout cry, Quill's sack kick, Wren's glint.
- Ten extra: pickpocket, all-hands relay, rail wave, roll the deck, kite catch, siren's wave gift, powder break, cargo winch, a new hire arriving, night shift (AFK).
- The mates are the builder's eight crew sprites at half the hero's size, standing at the rail. Each item ends with coins flying to the counter.

Three weakest (my look at the enlarged sheet, not a ranking):
1. MEAL TOSS: the skewer is just a few orange dots, so the still only shows a cook by a pot.
2. SHIPWRIGHT'S PATCH: Brakka and the broken plank are small at phone size.
3. NIGHT SHIFT: the fast-motion crew just jitters, and the pile of sacks looks like barrels.

Numbers: cycling all 18 live at 1x gave 0 page errors, 0 errors from the figure code, and 59-61 fps (min 59). The phone sheet is at 844x390 and the main sheet is 2036 px wide.

Not checked: sound, the real cast/deck staging, any judges.

Files are in that folder: index.html, sheet.png, sheet_phone.png, NOTES.md, strips/. The lesson line is appended to /home/user/Ny mappe/docs/seats/toy-maker.md.

M4 WEAPONS is done: 36 weapons, each playing as a loop in the hero's hand on the deck scene, with a switcher.
- 6 common: the ship's tools; each tests a different enemy reaction.
- 6 rare: one mechanical trick each.
- 6 epic: the weapon changes shape or moves him.
- 6 legendary: the weapon changes the scene.
- 6 mythical: alive or a power, each with its own cut-in.
- 6 calamity: a proposed tier above mythical, made of the world itself (mast, anchor, whale, horizon, mimic chest, the screen's own frame), each ending on a paper-and-ink beat.

The weapons are my own pixel drawings, rasterised natively per angle (never rotated images). The hand and angle for each pose come from probing the builder.

**Weakest three:**
1. SHADOW SPEAR: the tentacle is a thin dark band on a dark deck.
2. LANTERN FLAIL: the whirl doesn't go overhead, and at rest the lantern hangs in front of his legs.
3. COMPASS RAPIER: the needle is 3 px, unreadable on a phone.

**Numbers:**
- Check, all 36 played live: 0 page errors, 0 engine errors, fps min 60, ALL loop 60. The first run had frameblade at 46.8 fps; it's fixed by pre-rasterising its angles at load.
- Lengths: commons 0.9–1.8 s, calamity 2.1–2.8 s.

**Not checked:** sound, judges, Roblox, the 1600x900 window, load time. At 844 px the idea line is cut off with an ellipsis.

The one lesson line is appended to `/home/user/Ny mappe/docs/seats/toy-maker.md`.

Files are in `/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/swarm/m4-weapons/`:
- index.html
- sheet.png
- sheet_phone.png
- NOTES.md
- strips/

M6 REWARD MOMENTS is done: 15 items in docs/redesign/v3/fxkit/pages/fight/lab/swarm/m6-rewards/. 10 are mythical reveals: ink spill, sky tear, sea parts, moon breaks, ring tower, heartbeat, lanterns out (crew watching), world flips like a card, constellation, egg hatches into a pet. 5 are haul openings: firework salute, net haul, card fan, beat the sack, keg tap. All play on the deck, show the colour before the item, climb one rarity at a time and stop at the true result. Each mythical lands in the hero's hand (held up, eaten, swung, or the pet on his shoulder), a copy flies into the book, and coins go to the counter.

WEAKEST (my own look at the enlarged sheet, not a ranking):
1. THE SEA PARTS: the water walls read as blue tents, and the rays and trident crowd the coin counter.
2. RING TOWER: the rings are thin outlines in a still.
3. TAP THE KEG: the coin stream is a dotted line, thin on a phone.

Numbers: the check cycled all 15 live at 1x (104 s), fps 60–61 (min 60), 0 page errors, 0 PEOPLE errors. Clips run 5.5–8.1 s each.

Not checked: sound (none made), a real phone, fresh judges, the real cast/deck staging, skip-by-rarity (not built), and whether 6–8 s feels too long by the tenth reveal.

Files (in that folder): index.html, sheet.png (2036 px), sheet_phone.png, NOTES.md, strips/. One lesson line added to docs/seats/toy-maker.md.
