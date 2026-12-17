# w1 LEARNINGS (weapon art pass). Written 2026-12-16 19:08 UTC by Opus 5.5. Be specific, be honest.

## My verdict per weapon (judged at 6 screen px per art px, on the deck and in black)
- STRONGEST: EPIC, THE DROWNED ANCHOR. The silhouette is unmistakable (an arch with two spades over a T), and its mask FORKS: the light climbs the shank, reaches the crown and pours down both arms. The fill path itself tells the shape.
- Strong: CALAMITY, THE MAELSTROM EDGE (four stamped breaking-wave crests; "the sea itself" at a glance; the hollow under each curl shows the sky through it); UNCOMMON axe (green edge + langets read clearly).
- WEAKEST: LEGENDARY, THE HELMSMAN'S GREATSWORD. The ship's wheel makes it, but the blade is plain steel in the same ramp as COMMON; in the colour row it is the closest to "a sword again". It needs a blade that is as much a new kind as the wheel (a gold-edged, broader, sun-shaped blade, or the wheel spinning).
- MYTHICAL in the pose: the fang reads (red edge, saw back, the fill is clear on it), but its tentacle guard is half lost in his hair: the b13 victory pose holds the fist at his FOREHEAD, so any guard sits on his head like a hat.

## What worked
- Draw at 1 art px, judge at 6x, always with a black-silhouette row next to the colour row. The silhouette row caught three problems the colour row hid (the wheel as a spider, the wave crests as blobs, the fang as a plain leaf).
- A hand-drawn STAMP beats a formula for organic shapes: one 11x10 breaking-wave array, stamped four times, read instantly; ring-segment maths for the same crests read as bulbs.
- The mask as GREY = ORDER (not just on/off): it lets the fill take a designed path (the anchor forks; the axe climbs its langets before the head). One PNG, no code per weapon.
- Darken the empty, never tint: unfilled = the same pixels 74% toward #161428 (62% in the sheet). On a dark crimson blade 60% was too little; 74% reads.
- Rotating the sprite natively (nearest pixel about the grip) and re-drawing the 1 px outline AFTER rotation keeps the outline whole at -18 deg.
- The rarity colour as the weapon's EMISSIVE part (an edge, a channel, a fuller, runes), so the temper turns the tier's colour on.

## What failed
- Ivory + red veins (mythical v1) = a bloody bone. A red "light" on a pale material reads as blood; red on a DARK material reads as heat.
- Thin veins with many branches at 6x = noise. One clean channel + sparse branches.
- Auto-bevel shading on big flat areas (the axe head, the harpoon head) leaves them one flat tone; they needed explicit rim-light and shadow passes (`bevel()` with a gradient).
- Full-turn spirals as a guard read as eyes/goggles. Open curls (1.3 turns) read as tentacles.
- Upright hold in b13's pose: the weapon looks like a horn on the captain's head. -18 deg fixed most of it; a proper fix is a pose where the fist is ABOVE the head or across the body (ref 08).

## Surprises
- The black silhouette is a harsher judge than colour: CALAMITY-B (the spine) has the most striking silhouette of all, but it reads as a fish skeleton or a pine tree, not as the biggest thing in the game.
- Length 57 art px (342 px) is fine in the pose because the blade starts above his head; the 260-330 px band from the brief is the BLADE, the grip adds ~10 art px.

## 3 do's for the next artist
1. DO make the sheet first (colour on the real deck, black silhouette, temper at 55%) and rebuild it after every change; never judge a sprite at 1x or in the piece only.
2. DO put the rarity colour into one emissive part and draw the mask over it with a designed ORDER (grey values), so the fill follows the weapon's shape (forks, langets, joints).
3. DO draw organic parts (waves, curls, teeth) as small hand-placed arrays and stamp them; keep formulas for straight parts (blades, shafts, rings).

## 3 don'ts
1. DON'T put red veins on a pale material (it reads as blood); for MYTHICAL use red light on a dark body.
2. DON'T rely on auto-bevel for areas wider than 4 px; flat 1-tone heads look unfinished at 6x.
3. DON'T hold a guarded weapon upright in the victory pose (fist at the forehead): it becomes a hat. Tilt it (-18 deg here) or change the pose.

## For the merge
- LEGENDARY needs a second pass (the blade). The CALAMITY-B spine's joint-by-joint fill is the best temper idea of the set; it could move onto the Maelstrom Edge (light each crest in turn).
- The piece reads `?tier=CALAMITY` (cal/index.html) only as a weapon test: b13's noon deck, chest and crew page were designed for MYTHICAL.
