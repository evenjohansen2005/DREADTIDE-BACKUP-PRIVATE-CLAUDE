# ARMY ROUND 2 (written 2026-12-16 18:13 UTC by Opus 5.5 from all 14 round-1 pieces; final)

Read `docs/army/README.md` first (his words, refs, rules, starter, deliverables: all still binding). Then `docs/army/LEARNINGS-R1.md` (the lead's judged learnings of round 1) and the round-1 piece(s) your id names below: open its film.mp4 frames / watch.png and its LEARNINGS.md. You BUILD ON what worked; you do not repeat what failed.

## What round 1 taught (the short list every soldier obeys)
1. ONE DOMINANT PICTURE per tier, then at most 3 supporting beats (a05 did ten small beats and was the weakest; a07's chest alone in colour inside the black sun was the strongest MYTHICAL picture).
2. THE CHEST IS BIG at every climax: at least 1/3 of the screen height (round 1 chests were 50-160 px of 720: too small almost everywhere).
3. ONE PIXEL SIZE PER SHOT: draw each shot into `STAGE.shot(k)` (k=4 -> 320x180 art canvas, k=6 -> 214x120) and `STAGE.present(ctx, k)` once (new in the starter, tested). No mixing 2x/3x/4x in a frame.
4. MATCH-CUTS are our strongest transition: one shape becomes the next (a08 speed lines -> sunburst rays; a03 the gem's last light -> the first teal pixel; a05 the gem -> the red moon).
5. EACH TIER DESTROYS THE LAST TIER'S SYMBOL (a07: MYTHICAL eats LEGENDARY's sun; a04: CALAMITY swallows MYTHICAL's red world). Candidate rule: prove or break it.
6. EACH TOP TIER HAS ITS OWN PLACE: LEGENDARY = up / the sky (a09), MYTHICAL = the sea and the night (a07, a12 under the hull), CALAMITY = the abyss.
7. FREEZE beats storm (a01: rain hangs, colour drains, the counter shatters). Black max ~1.25 s, with one sign of life.
8. A FALL OR TRAVEL IS ONE CONTINUOUS CAMERA MOVE, never slide swaps (a04, a01 fell in steps).
9. HONESTY: never a number that is not real (a10's strain reels showed x914,199 over a real x311,040: banned). Suspense identical for every outcome (a11, a13 proved it by pixel comparison: keep doing that).
10. GUESTS EXIT ON SCREEN (the kraken shuts its eye and sinks: a01): answers his "why is the tentacle there at all times" (182).
11. ONE WEAPON STAYS ONE SPRITE through every shot (a13's sword changed colour three times).
12. OMENS GET THEIR OWN SHOT (a12: the deck's sea strip is ~280x45 art px; anything there is noise).

## ROUND 2 ROSTER (draft; each a direction, not a cage; freedom on the named thing)
- b01 LEGENDARY: ASCENSION + SUNBURST (merge a09 + a08). The chest rises through the clouds into the sky; the sunburst, coin rain, comic page of crew (2-3 frames of motion each) and the crown happen UP THERE; the dive back to a golden deck where the crew look up. Heaven needs depth (layered cloud banks, a sun disc, god rays).
- b02 LEGENDARY: FREE, with rule 6 (the sky) as the only constraint. Beat b01.
- b03 MYTHICAL: THE ECLIPSE v2 (from a07). The sun is eaten; ONE dominant picture (the chest, big, alone in colour inside the black sun); "falling up" made readable (camera tilt + debris passing the lens); a growing crimson ring through the dim middle; the gem -> red moon match-cut (a05) welcome.
- b04 MYTHICAL: THE PRINT TEARS (from a06). Carving LINES spread from the chest (not a grey drain); the print is pressed; then the print TEARS and the storm bursts through into our style (an action ending, not a quiet peel).
- b05 MYTHICAL: FREE, using the under-the-hull shot (a12) as the omen and ONE picture of your own as the peak.
- b06 THE BREAK v2: SHATTER (merge a01 + a02): a01's FREEZE + counter shatter as the surge, the REAL MYTHICAL frame (3+ readable things) falls as glass (a02), black <= 1.25 s, one teal pixel at the lock cracks the black itself and bursts onto the maelstrom, ONE continuous fall into the eye (no steps); lock = pixel = burst = eye = chest on one screen point.
- b07 THE BREAK v2: SWALLOW (from a04, + a03's gem -> pixel link): the chest eats the MYTHICAL world, black, the maelstrom spirals back out along the same path; the fall as ONE camera move; must not end on the chest-in-a-hole-on-a-whirlpool picture all four round-1 breaks ended on (hand off to an arrival).
- b08 THE CALAMITY ARRIVAL (unsolved in round 1). What the world looks like AFTER CALAMITY lands: the ship on the rim of the maelstrom? the sea standing as walls? the crew as silhouettes against teal light? the chest enthroned on frozen waves? 8-10 s from the landing to the hold, with something always moving. Navy/teal/foam only.
- b09 THE CALAMITY ARRIVAL: a second, different answer (freedom).
- b10 EPIC: GRAVITY (nobody owned EPIC in round 1). The first tier where the chest grows, the floor shakes, the first camera punch, debris; must feel like a level above RARE and clearly below LEGENDARY.
- b11 THE SEALS v2 (from a11). Chest at 6 px per art px from COMMON; the exhale is a visible sigh; the DOUBLE is its own beat (freeze, two seals glow, a double snap, the skipped tier flashes past); one fixed chest skin per tier on every path.
- b12 THE COUNTER v2 (from a10, using its kit.js). The strain with the REAL number only (shake, crack, heat); the docked counter 2x bigger; the luck stream into the chest at every charge from RARE up; the shatter merged with a01's freeze.
- b13 THE WEAPON v2 (from a13). One sword sprite through every shot (the temper fills THAT sprite); the S landing as its own impact beat; ONE comparison on the card (vs yours); the captain at least 1/3 of the screen in the pose; a bright, readable stage (no muddy night deck).
- b14 THE OMENS v2 (from a12). Each omen its own 1.2-2 s cut-away: LEGENDARY = a gold shoal of flying fish crossing the sun in silhouette; MYTHICAL = under the hull (keep a12's shot, make the shadow bigger); CALAMITY = fish in panic passing the lens, then the emptiness, one last fish frozen mid-water; each followed by a deck shot showing the consequence.
- b15 THE ARRIVALS v2 (from a14). Keep each type's verb; the end frame is a14's close shot (chest ~290 px, spotlight, name plate) which is also the climb's first frame; the KRAKEN arm at full screen height in the wide shot; the waterspout a twisting column with foam rings and spray (not a hose); each higher type changes the world a little (time of day, weather) so the arrival says "special" before the climb.

## Every soldier, in addition to README
- Your folder is fight/lab/army/<your b-id>/; copy army/_template/index.html (its stage.js now has STAGE.shot/present). You own ONLY your folder (a12 wrote screenshots outside its folder in round 1: never).
- Open the round-1 film(s) your line names: fight/lab/army/aNN/watch.png + strip.png + LEARNINGS.md + NOTES.md, and read docs/army/LEARNINGS-R1.md (my judged verdict on each, with times). Steal freely from any round-1 piece (code included) but credit it in NOTES.md.
- HONESTY CHECK you must run and report: film your piece twice with two different OUTCOMES where your piece has an outcome (e.g. the seal exhales vs surges, grade C vs S, MYTHICAL stays vs CALAMITY breaks) and confirm the frames are pixel-identical until the resolve (a11 and a13 did this). If your piece has no outcome, say so.
- SIZE CHECK: measure the chest's height (or the hero's) in px at your climax and report it (target: at least 240 px of 720).
