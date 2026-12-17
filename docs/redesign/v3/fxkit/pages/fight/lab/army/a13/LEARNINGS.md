# a13 LEARNINGS: THE WEAPON AND THE END (for army round 2). Written 2026-12-16 18:12 UTC by Opus 5.5 (soldier a13).
My own judgement, from frames I looked at (watch.png, strip.png, strip-temper-S.png, single frames at full size), not from the owner.

## What I tried, in order (including what I threw away)
1. Probe pages first: drew the captain's dojo animations (idle, victory, cast, ...) and the m4 weapons at several sizes. This decided two things: `victory` ticks 1-2 are a fist raised high (the catch pose) and ticks 6-10 are the held hero pose with the blade straight up; and `starforge` has its own heat states (fr 0 iron, 1 red-hot, 2 golden, 3 white), which the whole film now uses as its colour story.
2. v1: the whole film built in one go (the lid, the rise, the catch, the temper, the hero card). Its problems, seen in the frames: the first 1.7 s did not move (a 1 px rattle is invisible at 4 px per pixel); the inverse impact frames filled the screen with bright #FF2E63 (a big brightness flip); after the catch there was 1 s of nothing; the temper showed a "0" before the heat started; the grade seal sat on top of the weapon name on the card; the deck recolour was mud (6 ramp steps flatten the planks).
3. v2 (kept): THE KNOCKS replaced the rattle; the inverse impact frame uses the tier's DARK tone (#8A1030) so the frame reads as a hit but the screen never goes bright; the catch hold got settling dust, dripping sparks and the breathing pose; the number only appears when the heat reaches F; the seal moved beside the POWER number; the ramp is interpolated to 12 steps.
4. v3: LEGENDARY got its own verb (light descends, the lid swings open on its hinge, coins fountain and stay); a weaker new weapon shows a red "-13% vs yours" and makes COLLECT the gold button (v2 printed "+-13%"); the seal letter was missing in the temper (the seal art is on the art layer, the letter on the screen layer: forgetting one half is an easy bug).
5. Thrown away: M4.warm() (it pre-rasterises every angle of every clip: 23 s of boot, which made film.js time out at 30 s). The raster is lazy and works without it; boot is now 6 s.

## What WORKED, and why
- **ONE small art canvas per shot, scaled by a whole number.** 320x180 drawn at 4x, 214x120 at 6x for the hero shot. Every frame has exactly one pixel size, including a spinning lid and a spinning blade (rotate at art size, then upscale). This is the cheapest way to obey the pixel rule and it made the m4 weapons, the chest sprites and the deck sit on one grid. Recommend it as the backbone for every army piece.
- **The silhouette spin.** A pure dark weapon (#0A0410) with a 1 px rim of the tier colour, rising 1.4 s while spinning 450 degrees with an ease-out, resting at a 30 degree tilt, in front of a bright pillar. In the frames it reads instantly as "something precious is coming" and the shape is guessable. The rim is essential: without it the dark blade vanishes against the dark sky above the pillar.
- **Tip-first ignite with a moving hot front** (500 ms, pixels sorted by their distance along the blade, baked once with getImageData). It is the Godzilla withhold in pixel form: the head of the weapon is revealed before the hilt.
- **The heat front IS the power number.** POWER climbs from 2,320 to 4,930 with the front, letter by letter. You see that the grade is the strength (171) without one word of explanation.
- **Symmetric suspense is cheap to guarantee and to test.** Build the timeline from the grade so a lower grade is the same list of surges and pauses, cut short. Then md5 each frame of the g=S film against g=A: identical until the A pause ends (11000 vs 10970 ms). Round 2 should run this test on every climb.
- **The knocks.** Five pushes from inside, 850/1180/1420/1580/1690 ms (gaps 330, 240, 160, 110), lid lift 2 to 5 art px, a slit of light, then 250 ms of total stillness, then the blast. The accelerating rhythm does music's job.
- **1 in N on a log scale.** n = exp(ln(N) x ease): 1, 8, 125, 1,108, 4,720, 6,742. Linear counting would sit on 4-digit numbers almost the whole time; on a log scale the number visibly gets LONGER, which is the "high numbers" feeling he described (184).
- **Using the weapon's own art states as the story**: red-hot when it ignites, cooled to iron for the temper, then golden-hot in the hero pose because it got S. Nothing new was drawn and the blade "changes with what happened to it".

## What FAILED, or is weak (honest)
- **The worlds are too dark.** The blood-night recolour (luminance -> a 6-stop red ramp) loses the deck planks and the ship; the frame reads as dark red mush around a bright chest. Good for focus, bad for "good looking". A painted zone (revealkit-art world, when it exists) or a ramp with more contrast in the mid tones is needed.
- **The S moment in the temper is smaller than the blast.** Thin rays, a 13 px seal, a 3 px shake. That matches 172 ("the grade is not the HEADLINE"), but the S landing could still be more of an event (a ring of sea, a second seal stamp, the whole blade flaring).
- **The catch.** The blade falls in for only 100 ms (3 frames); in the strip it is hard to see that it came from above. Give it 200-250 ms with a longer smear.
- **The lid split.** The r2a ladder sprites have their rays baked in; I strip them from the lid with a box mask (keep the chest box plus the crown). It works for r2a rungs 5-7 only; other chest families need their own masks. A chest sheet with lid, body and aura as separate layers would make every open better.
- **CALAMITY was not built.** `?tier=CALAMITY` is MYTHICAL in teal (a recolour), which is exactly what he rejected. The World Anchor at 1.35 scale is also too big for the hero shot (it leaves the frame at the top).
- **The captain is small in the 4 px shots** (about 200 px tall). Fine for the catch, weak in the temper where he is a spectator in the corner.
- **The card is text on a dark slab.** It reads well but it is not designed: no frame art, no ribbon, the rarity word is plain. ref 08's ribbon name plate looked richer.

## What surprised me
- How much the dojo engine already gives you: a grip probe per animation frame (M4.grip), a native rasteriser for any size and angle (M4.raster) and a silhouette in any colour (M4.silW). Nobody needs to draw a weapon by hand for a reveal.
- The full-screen inverse impact frame on the BRIGHT tier colour looked cheap in stills, and the dark-tone version looks better as well as being safer.
- The biggest improvement of the whole day was not an effect but rhythm: the five accelerating knocks plus 250 ms of nothing before the blast.

## The 3 things the next army should try for this piece
1. **CALAMITY's own open**, as a new KIND of event: the light goes DOWN. The deck around the chest turns to water, a whirlpool forms (rings of navy, teal and foam #E8FFF9 from revealkit-art/world/maelstrom_ring*), the chest sinks into it, and the weapon rises out of the whirlpool wrapped in a ring of sea that briefly takes the weapon's own shape before it is flung into the captain's hand. No pillar, no lightning, no lid.
2. **A designed end card**: a ribbon name plate in the rarity colour, the seal stamped ON the card with a dust ring, POWER count-up with digit reels (each digit its own 3-frame roll, staggered 50 ms), and "1 in N" given a frame of its own (a wax tag or a rope label). Test it at the end-card size beside ref 08.
3. **A bigger S in the temper**: when the front reaches S, the blade should leave the frame's rules for a moment (the rays reach the screen edges, the letterbox bars are pushed open by the light, the seal is stamped twice). Keep A and below exactly as they are, so S is the one new KIND of event inside the temper.

## The 3 things the next army should never do
1. **Never animate a strain toward the next letter and fall back** (v5 did: 0.42 of a letter in 420 ms, then sink back over 300 ms). It is a small manufactured near-miss. Use surges and identical pauses; tell a stop by cooling.
2. **Never call M4.warm() in an army piece**: 23 s of boot and film.js times out at 30 s. Rasterise lazily, and bake once what you need (pixel lists, recoloured worlds) in your own boot.
3. **Never draw a shot at mixed pixel sizes** (a 4 px captain over a 2 px deck over a 3x chest). Pick the shot's pixel size, crop the 2 px deck at zoom 2 (or 3), put every sprite 1:1 into the art canvas, and scale once.

## Numbers worth reusing
- Art canvases: 320x180 at 4x; 214x120 at 6x (drawn at 1284x720; the extra 4 px fall off the edge).
- Silhouette: #0A0410 plus a 1 px rim of the tier colour; rise 1,400 ms, spin 450 to 0 degrees with eo(); rest at 30 degrees; hold 800 ms.
- Ignite: 500 ms, front from tip (along = L + 2) to hilt (-6); colour behind the front, HOT #FFF4D8 for 3 px, tier light for 2 px.
- Impact frames: 2 frames dark ink + the shape in the tier colour, then 1 frame the tier's DARK tone + the shape in ink. Measured: at most 2 big luminance jumps in any second, brightest frame mean 0.185.
- Temper: surges 260/260/280/320/440/760 ms, pauses 90/90/110/170/280 ms, S burst at once, quench 350 ms after a stop (900 after S), steam 22 puffs over 1.6 s.
- Card cadence: word +350, name +400, seal +400, POWER roll 1,200, vs +150, 1 in N roll 1,500, buttons +450: 4.6 s from the cut to the buttons.
