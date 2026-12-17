# Fishing page, exit gate reviews (2026-12-14 08:18 UTC). Version reviewed: 1797234003-a3ba. BOTH FAIL.
How to repeat: the reviewers' scripts and about 400 pictures are in docs/redesign/v3/fxkit/sea/lab/review_player and lab/review_art (file names below are in those folders). The bug hunter was stopped by the owner's wish (entry 55); its partial scripts are in lab/review_bugs.

## NEW PLAYER (25 hand casts over three fresh loads + 5 Auto casts, real clicks). FAIL.
1. SOFT-LOCK (the owner's bug, entry 55): open BAG/LOG/QUESTS/BAIT once, close it, tap the rod button or the pearl counter: an empty invisible #logHost layer (1280x720) lies over the Rods sheet and eats every click (v2_rod_stuck.png). FIXED in sea.js 2026-12-14 (logHost hidden when not in use; an old pop-up is closed before a new one opens), check qa/stuck.js.
2. The wheel's words and colours promise a rarity it does not give: "MYTHICAL! +105%" then a RARE fish (s_d3.png). Proposed: hook grades with their own names and colour ramp. NOTE: the owner himself asked for the last slice to be called MYTHICAL (entry 50), so this is told to him, not changed silently.
3. The line under the big button cannot be read (dark green on green 22 px, overlapped by the big word): "70% IT HOLDS", "TAP WHEN THE BALL IS ON A COLOUR", "LAST SLICE = MYTHICAL", "TAP FAST". Nothing says a snapped dive loses the cast; no way to say no to a dive.
4. The Beli counter reads 0 for the first two minutes (the bag): nothing on the main screen says fish must be sold. Proposed: first catch pulses the BAG with "SELL TO THE CAT", or show the bag's worth beside the wallet.
5. Text on text: weather pill over the streak pill; pop-ups stacked ("CLEAN SWEEP" on "NEW DEPTH FOUND"); the feed line clipped by CAST.
6. The Quest Board's pearl counter shows quest earnings, not the balance (0 while holding 8).
7. The first tap only removes the "TAP TO FISH" overlay; the first HOOK comes 5 to 9 s after CAST. Proposed: first tap also casts; first sink capped at about 4 s.
8. The ice breaks itself after 7.8 s and says "YOU BROKE THE ICE".
9. The streak pill holds two streaks ("STREAK 15 PERFECT x4 · FIRE AT 5").
10. The bait box is a wall of words with terms not met yet. Proposed: later rows "???" until met.
11. Small: Rods title stays "RODS" when opened from the pearl counter; rod lines name depths that are still "???"; the chest picture on the stamp card is not tappable; "FINISHES" is an odd word; a declined dive has no skip; the Auto upsell opens itself once after the trial.
Timings he measured: sink 3.8 to 9.5 s, reveal 2 to 6 s, whole loop 9.3 to 22.6 s. Blind tapping always hooks (no bonus) and never loses the fish.
Best moments: the descent to the Wreck with the MOLTEN MYTHICAL reveal; feeding the cat 799M; the quest pay-out chain. Would come back if the freeze is fixed.
Not tested by him: sound, motion, phone, tug-of-war, chests, depths below the Wreck, buying a rod.

## ART JUDGE (about 300 pictures at 1280x720, one pass at 1920x1080). FAIL.
Measured: chrome at rest 29.4% (limit 18%): deck 15.0%, CAST sticking up 1.7%, depth panel 8.0%, top plates and title 4.7%. Canvas labels use Luckiest Guy (not the pixel font) at 22 and 44 px. 1920x1080 is 1.5x: art pixels alternate 1 and 2 screen pixels.
1. The frame takes 29.4%. Proposed: deck about 72 px with CAST no taller; depth list as a thin rail (about 40 px, colour pips, names only for current and next zone).
2. Label pile-ups in deep zones: 4 to 5 "TAP! A PEARL" at once over the depth tag and zone title; a found secret prints four lines on each other; "x10 IN A ROW" over the weather chip; the zone name three times at once. Proposed: bubbles wordless after three casts; ONE queue for centre text; hide the depth tag while a title is up.
3. The cat's monster mouth is sloppy (owner entry 54): no outline on the monster head, muzzle and green eyes vanish, teeth = flat triangles fanned like a sunburst, chomp looks like a zip, tongue a flat disc, mouth two flat fills, one flat orange, three unrelated eye designs in a second, the change is a hard cut at about 280 ms, the chomp flash whitens the whole panel. Direction: keep outline, green eyes (pupils to slits) and muzzle; grow the mouth over 3 to 4 frames from the real mouth position; hand-placed teeth in two sizes with a shade side and gums; tongue inside the lower jaw.
4. The lower reward ladder is flat: Common to Legendary share one staging (rays, ellipse, letters); Mythical and Secret jump. Proposed: Common a quick flip into the bag; each tier adds one named thing (Rare camera push, Epic sky dims, Legendary freeze frame and gold rain).
5. The letterbox bars cut the HUD in half (name plate, Beli plate, deck). Proposed: slide plates and deck out with the bars.
6. Smooth vector shapes beside pixels (PERFECT ring, glow ring, reveal ellipses, caustics, rays, rotated blurred letters) and four pixel sizes in one frame.
7. The wheel and the pull are the plainest moments: flat six-colour ring; the pull is scrolling scenery. "PERFECT!" text is gold whichever slice was hit. Proposed: wheel belongs to the zone; fish outline lit in rarity colour at the bite; speed lines and glow on the pull.
8. Rarity colours used for non-rarity: streak fire orange/blue/white (the best fire is the least visible), zones 7 to 9 reuse colours, rod names, bait tier borders, variant words in yellow.
9. Weak art: the chest (small box, "OPEN!" = flat yellow rectangle), the crate, CHARGED (white blob), GHOST (washed out), FROZEN (flat pale rectangle); the rarity tag sits on tall fish.
10. Panels are three different games: Quest board is a PLACE (pass); Log, Bag, Bait are navy boxes; Rods and Sky are list rows. Rods weakest (tiny rod in a wide row, fifth row cut off); Bait is a 16-cell dashboard; Sky is a price list. Proposed: each panel a place (rods on a rack on the pier wall, bait as an open tackle box, sky as four windows).
Smaller: weather chip over streak plate; flat fish silhouettes in the Shallows; revealed fish over the depth panel; "FIRE AT 5" while STREAK 5; seahorse thumbnail a speck; dark bands across the Graveyard; Blood Moon turns the sea muddy mauve.
WOW gate: pass = idle picture, sink zones 4 to 9, Mythical/Secret reveals, quest board, bag (except the mouth). Fail = wheel, pull, lower reveals, chest, fire, bait/rods/sky panels, bubble clarity.
Zone ladder weakest to strongest: Open Blue, Twilight, Shallows, Reef, Trench, Wreck, Abyss, Graveyard, Vents, Void. Open Blue and Twilight look alike.
Keep: idle picture, set pieces from the Wreck down, the invented creatures, top reveals, quest board, the cute cat and coin burp, the secrets as ideas, GOLD/DIAMOND/RAINBOW/MOLTEN.
Not judged: motion, sound, phone, Roblox, dive offer, Auto, bait in use, claim shows, three of the skies.
