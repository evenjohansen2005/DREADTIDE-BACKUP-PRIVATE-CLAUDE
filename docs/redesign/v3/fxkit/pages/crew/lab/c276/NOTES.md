# c276: THE CREW, 8 original mates (brief 276). LAB MOCKUP, MOCK NUMBERS, nothing is in the game.
Written 2026-12-17 by the crew helper (Fable 5.2). Desk 1280x720 only, no sound, nothing published, only this folder was written.

## Pictures (all looked at enlarged)
- `sheet.png` (1280x1180): the 8 cards + the row of 8 on the real deck beside CAPTAIN, WREN, SORREL.
- `roll.png`: a LEGENDARY landing on the ROLLS page, CREW tab (one still of the landing moment).
- `page.png`: the CREW page (who is on deck with you, stars, bond, the roster).
- `cards/<id>.png`: each card alone.
- Repeat: preview server on 8765, then `node docs/redesign/v3/fxkit/pages/crew/lab/c276/shoot.js` (0 page errors, 0 console errors, 0 failed requests on the last run). Live: `index.html?view=sheet|roll|page|dbg`.

## The line held
Original characters only. Archetypes, not look-alikes. KNOX started as blond spikes + a headband with tails: that named a famous ninja, so two of three changed (red hair, an ivory band with a blue stripe). KUROSHIO has ONE blade and it is a sharpened oar, black hair, a straw hat, one eye under sailcloth: no famous swordsman has that set.

## The 8 (fight units as on the SKILLS page: DAMAGE, RECHARGE, REACH; every number is a knob)
Every mate has BOND = "HITS TAKEN FOR YOU" (a counter that only grows) and stars 1 to 5 from duplicates.

### 1. KNOX: hot-blooded brawler: RARE
- Hook: the one who punches an enemy into the sky in your first hour.
- Face + object: red spikes, ivory headband, a plaster on his nose, fists wrapped in anchor chain.
- CREW card ANCHOR UPPERCUT: he runs past you and uppercuts the front enemy off the deck; it drops on the enemy behind. DAMAGE 260 + 130 on landing, RECHARGE 9 s, REACH front + where it lands.
- AVENGE: you throw the same uppercut with a ghost anchor twice your size: 520 to the whole front row.
- 3 stars: the headband tails grow long and the chain turns gold. 5 stars: he catches the falling enemy and slams it (second hit 260, splash 50%).
- Synergy: STACKS. The airborne enemy counts every hit twice for 1.5 s (stacking and multi-hit cards).
- Shout: "UP YOU GO!" Idle: shadow-boxes the mast and hurts his thumb. Reaction: flexes at every chest.

### 2. VESPER: cold genius strategist: EPIC
- Hook: she makes your biggest card hit like two.
- Face + object: navy bob, brass glasses with one white glinting lens, the brass flagship piece from her battle chart.
- CREW card CHECKMATE: she taps her glasses; a red X pins the 3 strongest enemies. Your next card hits each marked enemy +80%. DAMAGE +80%, RECHARGE 12 s, REACH 3 marks, any distance.
- AVENGE: you put on her cracked glasses: EVERY enemy is marked, +120%.
- 3 stars: gold admiral braid and a chart floating behind her. 5 stars: a marked enemy that dies passes its X to a neighbour.
- Synergy: BIG HITS (one large card, the ULTIMATE).
- Shout: "Already solved." Idle: pushes the glasses up, they glint. Reaction: writes your lucky crit down as her plan.

### 3. NETTLE: cheerful healer with a scary side: EPIC
- Hook: she heals you smiling and the enemies melt.
- Face + object: mint buns, pink slit-pupil eyes, a live pink jellyfish as a hat, a giant syringe.
- CREW card STING OPERATION: she jabs the syringe into the deck; pink jellyfish rise under every enemy and sting; the crew heals 15%. DAMAGE 45 a second for 8 s, RECHARGE 14 s, REACH all.
- AVENGE: her jellyfish lands on your head: your next 5 hits each inject full poison.
- 3 stars: a second small jellyfish and a pink-stained apron. 5 stars: a poisoned enemy that dies bursts and stings its neighbours.
- Synergy: POISON + BURN (damage over time ticks 50% faster on stung enemies).
- Shout: "This won't hurt ME!" Idle: pets the jellyfish, gets stung, giggles. Scary side: under 30% captain HP her eyes go dark and the poison doubles.

### 4. FATHOM: masked stranger: EPIC
- Hook: nobody knows who is in the helmet, and it repeats your best card for free.
- Face + object: a brass diving helmet, one teal eye in the porthole, an air hose going nowhere.
- CREW card ECHO: two knocks on the helmet; a teal copy of the LAST card you fired plays again. DAMAGE 70% of that card, RECHARGE 16 s, REACH the copied card's.
- AVENGE: the helmet rolls to you; you wear it: your next card fires twice.
- 3 stars: the glass cracks and a second eye shows. 5 stars: a copied FRUIT card plays at 100%.
- Synergy: FRUITS (and any long-recharge card).
- Shout: only bubbles (". . o O"). Idle: tips the helmet, water and one fish pour out. Reaction: the glass fogs up at a chest.

### 5. KUROSHIO: silent swordsman rival: LEGENDARY
- Hook: one line across the screen and the whole row is cut.
- Face + object: a wide straw hat, one steel-blue eye, sailcloth over the other, a sharpened OAR for a blade.
- CREW card ONE STROKE: he is gone; a gold line crosses the enemy row; he stands behind them wiping the oar, then every number lands at once. DAMAGE 900 each, RECHARGE 18 s, REACH the whole row. Counts as a CRIT on enemies under 50%.
- AVENGE: you pick up the oar: ONE STROKE at double, across the screen, the boss too.
- 3 stars: a gold cord and tassel on the hat (drawn on `page.png`), a blue glint under the cloth. 5 stars: the line comes back (second cut +50%).
- Synergy: CRITS (every on-crit effect fires once per enemy cut).
- Shout: "Done." LEGENDARY idle: balances the oar on one finger until a gull lands on it. Reaction: the gull steals his hat.

### 6. MARROW: the cursed one with something sealed inside: LEGENDARY
- Hook: his arm is tied shut for a reason, and you get to untie it.
- Face + object: black hair over one eye with teal light leaking out, the arm in rope, lead seals and barnacles, an eye opening on the hand.
- CREW card UNSEAL: he pulls one rope; a claw a third of the screen wide bursts from the arm and crushes the biggest enemy; the rope ties itself again. DAMAGE 1,600, +10% per 10% HP you are missing, RECHARGE 22 s, REACH one, any distance, the boss first.
- AVENGE: the seal breaks: the thing fights alone for 6 s, three slams of 1,000 to all.
- 3 stars: an eye opens on his coat shoulder and the hair lifts off the hidden eye. 5 stars: the claw holds the target 3 s (stunned, takes +30%).
- Synergy: LOW HP builds.
- Shout: "Don't look at it." LEGENDARY idle: the arm pulls toward the enemies and he slaps it down. Reaction: the hand steals SORREL's food.

### 7. BARNABY: the old legend who still has it: LEGENDARY
- Hook: he sleeps through the fight and wakes for one throw.
- Face + object: a navy admiral hat, a white beard to his belt, one eye open, a harpoon, a pipe.
- CREW card STILL GOT IT: he wakes, cracks his back, throws the harpoon through every enemy into the far ship and hauls the row into one bunch, then sleeps again. DAMAGE 700 to all it passes, RECHARGE 15 s, REACH pierce. Bunched enemies take your next wide hit +40%.
- AVENGE: you throw his harpoon with his ghost hand on yours: 1,400 pierce and a 2 s stun.
- 3 stars: gold rings braided in the beard and medals on the coat. 5 stars: the harpoon comes back through them (second pierce 350).
- Synergy: WIDE HITS (splash and cleave cards).
- Shout: "In MY day..." LEGENDARY idle: asleep on his feet with a snore bubble. Reaction: gets every boss's name wrong.

### 8. BISCUIT: the tiny mascot that is secretly terrifying: MYTHICAL
- Hook: a baby kraken in a bucket, and the rest of it is under your ship.
- Face + object: huge wet eyes with one red glint, a tiny captain hat, a ship's biscuit; behind it two red eyes the size of a sail.
- CREW card SNACK TIME: it drops the biscuit; the sky goes dark pink; tentacles as tall as the mast rise on both sides and flatten the enemy deck; BISCUIT burps. DAMAGE 3,000 to everything, RECHARGE 40 s, REACH the whole screen. Every card you fire takes 2 s off.
- AVENGE: the bucket tips over and all of it comes up: it lifts the enemy ship and drops it: 6,000, once a fight.
- 3 stars: gold bands on the bucket and a crown for the hat. 5 stars: after the slam one tentacle drags a non-boss enemy under (dead).
- Synergy: FAST CARDS (short recharges feed it).
- Shout: "Blep." MYTHICAL world effect: tentacles stand in the sea around YOUR ship all the time (on the deck row and the CREW page), and other players see them around your ship on the horizon. Reaction: eats coin drops and spits them back shinier.

## Rarity at a glance
- Card: RARE plain frame; EPIC corner gems + rays; LEGENDARY gold frame, spiked corners and the bust LEANS OUT of the frame top; MYTHICAL the same plus a toothed frame and the giant behind.
- Deck: RARE nothing; EPIC a purple light pool + rising motes; LEGENDARY gold pool, motes and its own idle prop (snore Z, teal wisps); MYTHICAL the tentacles in the sea.

## How it is drawn (no image tools)
- `pix.js`: a hard-edged pixel rasteriser (polygons, ellipses, lines, no anti-aliasing), layers with the game's #0A1226 rim.
- `busts.js`: 8 busts, 80x84 art px, shown at 3 screen px; each part its own rimmed layer.
- `rigs.js` + `crew.js`: deck bodies come from the avatar maker (records pushed onto RIG.CREW at runtime in this page only; shared/ not edited), plus hand-written props (jellyfish, helmet, oar, wraps, harpoon head, headband). BISCUIT is fully hand-written.
- `deck-plate.png`: the real fight backdrop, captured from slice2 with the figures left out.
- Grid check (`tools/pixelgrid.py`): deck row 94% on the 2-px grid (PASS); the four bust windows measured 100% on the 3-px grid (PASS). The roll still has smooth light rays, so a whole-frame number means nothing there.

## Reused from the shelf
The avatar maker bodies, the fight deck, the shell (top strip and dock), the SKILLS page's stat tiles and tabs look, the m5 "A NEW HAND" rope arrival idea for the roll.

## Weak, unfinished, not checked
- The deck sprites are weaker than the cards: maker bodies with small props. KUROSHIO, MARROW and VESPER lose most of their face at 2x.
- No motion: every idle, shout, move, AVENGE and star change is words here; only KUROSHIO's 3-star cord is drawn. No move clip exists.
- The roll is ONE still, not a reveal film (REVEAL-BIBLE: tells, a ramp, a hold). Where crew come from is still open (Q6), so the vessel is only a rope.
- The cards use 3 screen px per art px and the deck 2: fine on a card, a mix if both share one scene.
- The shell dock still says REROLLS (shared file, not mine to change).
- Card backdrops use the rarity colour over a large area (ART-DIRECTION R3 keeps it out of scenery; a card is not scenery, but he may disagree).
- Numbers are invented; nothing was balanced against the fight.
- Hard to port: nothing special (sprites and flat rectangles); the smooth rays of the roll would need a baked image.
- Not done: no judges, no variants per mate (one take each), no seat notebook entry (outside my folder).
