# a12 THE OMENS: learnings for the next army
Soldier a12, 2026-12-16. Honest and specific. Times are ms in film.mp4; sizes are art px (screen px = x2).

## What I tried, including what I threw away
1. **v1 (first film):**
   - Gulls 11x8 on the far ship's yards, an arm tip 10x14, the sea darkening as a 32% overlay, the shadow at revealkit's native size (360x96) placed deep (y 212), a hollow bait ball (orbit radius 18-48).
   - Result: the look-ahead was INVISIBLE. You could not find the gulls, the arm tip read as a worm, and you could not see the darkening (74,48,88 to 57,35,66 is too small a change).
   - The shadow was almost black on near-black at the bottom of the frame, and it never showed its eye. The maths was wrong: the eye sits at x=340 of the sprite, and it only reached the screen centre after the cut.
2. **v2:**
   - Gulls 15x11 (three of them on OUR sail yard, closer); an arm tip 22x30 drawn procedurally with a curl; the sea darkening as an OPAQUE darker colour (#2c1a3a) that rolls in from the left in 4 column steps.
   - The shadow redrawn at 2x geometry (840x192) with alphas 150/215/238 instead of 110/165/200, raised to mid-depth (y 150).
   - A filled ball (radius 4-38); the near row of flying fish skimming low over the deck.
3. **v3:**
   - The shadow retimed so its eye opens under the hull at 18.2 s. It enters at 15.5 s, which is ALSO what makes the shoal ball up: the cause comes first.
   - The eye is an opening almond (3/8/13 px wide) with a stepped glow.
   - The eclipse moved under the shadow, so it no longer dims the eye.
   - Shimmer on the sea, motes around a held tier, and the rain on the last deck shot FALLS for 420 ms before it stops (v2 cut straight to frozen rain, which read as ordinary rain in a still).

## What WORKED and why
- **Three omens, three KINDS of event.** Gold = abundance above the water, red = presence below it, CALAMITY = absence. Nobody can mistake one for another even in a 220 px thumbnail (see watch.png rows 5, 15 and 19). This answers "legendary and mythical feel the same" better than any colour change could.
- **The cut under our own hull (C).** It is the best moment in the piece (16.5-19.9 s, eye at 18.2 s).
  - The keel at the top gives the scale: the shadow at 840 px is 2.5x the hull.
  - At 440 screen px/s it still needs ~4 s to pass. SLOW = HUGE.
  - Cutting away while its arms are still on screen (19.9 s) means you never see all of it.
  - The deck HEAVE right after the cut (the frame lifts 1/3/4/2 px, drops 1/2, back over 800 ms) connects the two shots into one cause and effect. Cheap, and it really lands.
- **Fear before the monster.** The shoal ribbon tightens into a ball 500 ms AFTER the shadow's tip enters. The audience reads the shoal's fear before they understand the shadow. The animals are the omen of the omen. Same trick in A: the gulls lift their heads and freeze for ~260 ms before they bolt.
- **The full sea before the empty sea (D, 24.1-27.2 s).** 70 fish of all three colours plus the shadow, a 200 ms dead stop, then everyone bolts LEFT (the opposite of the gold shoal), with 1 px speed streaks 10-40 px long. The flee frame is one of the best stills (25.4 s). The emptiness only works because the frame before it was the fullest.
- **The kraken fleeing.** It is the clearest honest tell I found for "something bigger than the kraken": no text, a child gets it instantly.
- **Flying fish with a GLIDE pose.** Wings beat on the climb and the dive, and hold flat near the apex (32-62% of the path). Without the glide they looked like confetti. With it, they look like animals.
- **The premium whales (`?premium=whale`).** revealkit's gold humpbacks, breaching in a 110-160 px arc across the deck. It might be the single most delightful picture in the piece (premium-whale.png). Rare variants of an omen are cheap and strong.

## What FAILED or is weak (honestly)
- **The look-ahead (A) is still the weakest section.** Everything happens at the frame's edges while the centre is empty: motionlint says the first 1.2 s are "still" in the focal area. In the real game a boss would fill the centre, so it may be fine there, but on its own it is a quiet 5 s.
- **The "fin" is small.** At 22x30 art px it is only noticed if you are looking left. It is honest and subtle, but probably too subtle for a 10-year-old mid-fight.
- **The hull in the underwater shot** is a flat brown box above the waterline. It reads as "a ship" mostly because of the rudder and the gunports.
- **The empty sea is grey on grey for 1 s (26.2-27.2 s).** That is intended, but in the mp4 it can look like the video stalled. A tiny anchor would help, such as one bubble rising from where the kraken dove.
- **Small chest.** I kept r2d at 1x (80x71 art px) to respect "one pixel size per frame". So the omens are far bigger than the chest, which is right for an omen, but the chest feels small (his 164 complaint).
- **The LEGENDARY and MYTHICAL stubs are crude** (they were never my job). Don't judge the tier hits from this piece.
- **motionlint:** 43% of the time is "still" (>=400 ms runs with less than 0.5% focal change). Most of it is deliberate: the BOSS DEFEATED hold, the tier holds, the empty sea, the frozen rain, the black. The shimmer and motes I added are real motion, but too few pixels for the linter to count. Use the linter to FIND stills, then decide; don't obey it blindly.

## Surprises
- The deck art's sea band is tiny: y 156-220, and only x 0-276 is open (the other ship covers the rest). Any "behind the ship" sea effect has about 280x45 art px to live in. Plan omens for the AIR above the deck or a different SHOT, not for that strip.
- Darkening by alpha overlay barely shows on these dark dusk colours. Replace the colour (an opaque step), and move it: a rolling edge is far more visible than a fade.
- The best scale cue for the giant was not the giant's size. It was cutting away before it finished passing.
- Changing the order of cause and effect (the tip enters first, THEN the ball tightens) took one number. It changed the scene from "fish do a thing, a shadow appears" into a story.

## The 3 things the next army should try
1. **Make the omens touch the luck counter (a10).** Each fish that crosses the counter makes it pop and tick up by a few. The shadow passing under it makes the digits shiver. In D, the counter's digits FLEE with the fish (they slide off left, then snap back), right before it cracks. The omen and the counter become one machine.
2. **Put a FACE on the omen, in one 600 ms insert.** A crew bust (revealkit busts) looking over the rail at the gold shoal (wonder), at the heave (fear), at the empty sea (confusion). Reaction-first (BS-182-4 q8) would double the read of C and D.
3. **Build the look-ahead INTO a real boss fight frame**, and give it a stronger centre beat. For example, the boss itself flinches and looks at the sea for 300 ms before dying (the animals AND the boss feel it). And/or show the arm tip bigger and closer, splitting the water right behind our rail.

## The 3 things the next army should never do
1. **Never put an omen only in the deck's sea strip** (y 156-220, x < 276). It reads as glitter. Use the air over the deck, a new shot, or the whole frame.
2. **Never let the tier's own colour or its next colour appear in the STRAIN.** My strain is a 1 px tremble, identical before LEGENDARY, MYTHICAL and before a step that never comes. The omen is the confirmation; the strain must stay symmetric. And never let an omen play for a step that does not come: no fake shoals.
3. **Never show the whole kraken, and never leave it idling.** Each appearance has a job and an exit: the tip far away (1.7 s), the pass with the look (~4 s), the flight (0.7 s). The moment it is wallpaper, the tentacle complaint (182) is back.

## Numbers worth reusing
- Gold flyers: 26 fish, starts 75 ms apart (+0-120 jitter), path 1.5-2.2 s across 700 art px. High row arc 70-140 px; low row (every 3rd fish) arc 34-60 px at y 232-258. Wing cycle 75 ms per pose; glide for the middle 30% of the path. Glints every 200 ms along the path, living 520 ms and drifting down 0.02 px/ms.
- Far fry: 40 fish, 150-270 art px/s, a 25% chance to leap 14-32 px.
- Shadow: 840x192 art px, alphas 150/215/238 with a 1 px checker rim. 220 art px/s. Eye opening over 3 steps in 200 ms, then a flare 200-400 ms after.
- Flee: a 200 ms freeze, then each fish starts after (640 - x) x 0.35 ms (a wave from the right), x -= 120k + 820k^2 (k in s), streak 10-40 px.
- Heave: dy = -1, -3, -4, -2, +1, +2, 0 at 100-120 ms steps.
- Stop: rain falls for 420 ms after the cut, then freezes; the tint steps .3 -> .5 in 60 ms; the bars close in 140 ms, 580 ms after the stop.
