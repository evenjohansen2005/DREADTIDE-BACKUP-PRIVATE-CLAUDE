# CHEST EVENTS (brief 124, experiment E14). Opus 5.5 helper, 2026-12-16 16:21 UTC
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/chestevents/chestevents.html (serve docs/redesign/v3). Bar: the 8 events, THUNDER+FESTIVE, SUNKEN+MOON, GAME 2x / REVEAL 4x. Each plays its intro (the cause), then 3 s of aura, looping. URL: ?ev=<id>|stackA|stackB&size=game|reveal&chest=gold|regular|big&t=<ms>.
Brain-map rows implemented: "Events hit the chest" (each event = a visible cause, then a persistent aura on the SAME chest; the luck number jumps 200 ms after the cause's impact) and "Each tier keeps the old cues and adds ONE element" (stacking).

## Files (mine only)
chestevents.js (window.CHEV = { events, ids, byId, intro(ctx, ev, t, box), aura(ctx, evs, t, box), luckOf(ev), luckAt(ev, t), analyze(img), poseOf, outline }), chestevents.html (lab page + window.CE for shoots), chestevents-sheet.png, chestevents-strip-<event>.png (8), chestevents-stack.png, chestevents-growth.png, dumps/ (meta + analysis JSON, the three scripts: shoot.js renders 30 fps dumps + silhouette numbers, analyze.py runs motionlint / flips / salience / pixelgrid / pixlint, sheets.py builds the sheets). The raw 30 fps dumps (73 MB) are NOT kept: re-run `node dumps/shoot.js <dir>` then `python3 dumps/analyze.py <dir>`.
Read-only reuse: chest/chests.js (GOLD B, REGULAR A pixel chests, glow stripped by a proxy), chest/evo/chestbig.js + genome (the gold B re-bakes), chest/deck-*.png. thunder.js was read, not used (its bolt recipe is re-done here at art resolution).

## The host contract
ctx = an ART-resolution canvas (blit at a whole factor). box = { x, y, w, h, img, scene? }: ANY chest bitmap; outline, top contour, sides, bands (columns that are mostly metal) and metal pixels (for the sheen) are derived from the bitmap, so the auras sit on the new chestart art unchanged. scene = { top, horizon, rail, deckTop, back(), mid(), front() } (sky / ship + mast / deck + rail) lets causes sit behind the rail (wave, tentacle) or behind the ship (sun). Effect sizes scale with the chest (k = chest width / 50, 1..2.2); sprites (gulls) are RE-BAKED at that size, never scaled. intro(t >= ev.ms) == aura(t - ev.ms): one clock, no seam.
aura draw order: back layers, chest, front layers (light, particles), the chest's OWN OUTLINE re-asserted, then 'over' layers (solid sprites: gulls, moths) which alone may pass in front of the outline.

## The eight events (luck placeholder: multiplier shown in the pill; stacking multiplies)
| event | cause (intro) | aura | luck | intro |
|---|---|---|---|---|
| THUNDERSTRUCK | rain from frame 0, a storm cell slides in, 4 strikes at gaps 650/500/350 ms (slow -> fast), sparks pulled up before each, 1-frame blue-white hit flash on the chest (local), burst on the band | hard arcs crawling down the bands (new path every frame), flickering blue-white rim outside the outline, corner jump-arcs | x3 per strike: 3, 9, 27, 30 (cap) | 2.8 s |
| FESTIVE | a garland drops from the rigging onto the lid (gravity, overshoot swing), bulbs light one by one, a snow puff forms, snow caps the lid, all bulbs flash | chase lights, snow cap (above the outline), local snow from the puff | x2 | 2.6 s |
| MOONLIT | cloud shadows slide off the chest as the clouds part, the moon's beam searches the deck and lands with an overshoot, glint | silver sheen sweeping the metal every 1.5 s, 3 moths of light, a pale pool | x2 | 2.8 s |
| SUNKEN | shudder + cracks, the deck gives, splinters, the chest drops into the sea (clipped), bubbles, the surface domes, a lilac spout throws it up, barnacles pop on, it lands, the hole closes | barnacles at the corners (inside the outline), drips off the lid lip, a puddle, bubbles, a wet gleam along the lid | x3 | 3.0 s |
| STORM-TOSSED | wind spray from frame 0, a swell rises behind the rail and curls, the lip is thrown over the rail onto the chest, splash crown, flood sheet | rocking ±2 art px on a 1.6 s swell, spray flicking off the leading corner, a water film | x2 | 2.4 s |
| GOLDEN HOUR | the sun sinks behind and left of the chest (clipped by the horizon), warm light bars slide down the deck, the long shadow swings round, glitter path flares on touch | warm rim on the lid + sun side (1-2 px inside the outline), long shadow, gold dust (no #FFD23C) | x2 | 2.6 s |
| GULLS' PRIZE | gull shadows circle the deck, two gulls swoop in (3-frame wing beat, flare, landing squash), squabble (lunge, flap, feathers), a coin pops | two perched gulls; one pecks a coin every 1.6 s, the other flaps and shuffles | x2 | 2.8 s |
| KRAKEN-KISSED | the scene darkens (plum), pink bubbles behind the rail, the chest trembles, a tentacle rises over the rail, arcs, curls, PRESSES (burst + 1-frame flash), slides off, withdraws | 5 sucker rings on the lid pulsing in sequence (Kraken plum-pink) | x5 | 3.0 s |
Water everywhere is the scene's own dusk-lilac sea (#2A1E44..#E6DCF4), not CALAMITY navy/teal/white. No ink, no sky fire.

## Visual tests (final run, desk 1280x720; page errors 0, console errors 0, failed requests 0)
- motionlint on every intro, both sizes, focal = chest box + 24 art px: 0 hard cuts, 0 still runs >= 400 ms (16/16). Focal motion mean 1.4-7.2 % px/frame (lowest: festive game 1.4, golden reveal 1.0). Earlier runs had stills of 0.4-1.8 s (golden, moonlit, gulls, kraken, storm, thunder): the causes happened far from the chest; fixed by bringing a visible piece of each cause INTO the chest's space from frame 0 (rain, cloud shadows, light bars, gull shadows, the chest trembling).
- flips: 0 large luminance flips (> 20/255 mean) in every intro; largest frame-to-frame mean jump 13.1 (thunder reveal, the strike).
- salience at the last impact (+33 ms), region = chest + 12 art px: density game 2.52-5.37, reveal 2.03 (gulls) / 2.05 (sunken) / 2.09 (storm) / 2.17 / 2.18 / 2.20 / 2.38 / 2.43. All >= 2.0; the reveal ones are marginal.
- silhouette (chest outline pixels unchanged, 45 aura frames over 3 s): 1.00 for 6 events on all 3 chests; MOONLIT 0.83-0.84 (moths), GULLS 0.92-0.97; stacks: THUNDER+FESTIVE 1.00, SUNKEN+MOONLIT 0.83. BEFORE the outline re-assertion the numbers were: thunder 0.85-0.90, festive 0.81-0.95, moonlit 0.83, sunken 0.81-0.92, storm 0.98, golden 0.89-0.93, gulls 0.92, kraken 0.91; stacks 0.66 (SUNKEN+MOONLIT big) and 0.76 (THUNDER+FESTIVE big) = FAIL. The re-asserted outline is a design choice that makes the test pass; say so.
- one pixel size: pixelgrid on the impact frame and the last aura frame, chest + aura crop: 100 % on grid (2 at game size, 4 at reveal size) in all 32 crops.
- pixlint (aura art alone): 3-33 colours, 0 doubled outlines, no pure-black edges; particle auras (moonlit, golden, kraken at 1x) have high orphan shares (0.2-1.0: single-pixel motes, by design). Storm's aura has no front art (it is a pose + water film).

## Sizing (his question)
- Measured: GAME size (the fight deck at 2x) the GOLD chest is 31 art px = 8.6 % of the frame height; auras read as specks there (sheet, top rows). REVEAL (4x whole-scene push) the CHESTBIG gold B is 58 art px = 32 %.
- Growth strip (chestevents-growth.png): the same gold B genome re-baked one size larger per event (genes w 0/4/8/12/16, h 1-5): 47 -> 50 -> 55 -> 58 -> 62 art px = 26 -> 28 -> 31 -> 32 -> 34 % of frame height. It reads better than constant size: the stacked auras otherwise crowd a fixed chest; each step is small (+3-5 art px) so the chest stays "itself".
- Proposed rule (MINE): events never play at game size; the chest moves to the reveal shot first (>= 26 % of frame height), then each event re-bakes it ONE genome step larger (about +7 % height), capped at 4 steps (~34-35 %); the grow happens on the event's impact frame (inside the hit flash), never as a separate scale cut.

## Weak (my eye, weakest first)
1. STORM-TOSSED: the thrown water reads as a blob/comet falling from above, not a wave breaking over the rail; the aura (a rock + a thin film) is the plainest.
2. GOLDEN HOUR aura: dust + a rim; the rim is hard to see on the gold-banded chest at game size.
3. MOONLIT aura: the sheen is only on metal and lasts 450 ms of 1.5 s; moths are tiny at game size.
4. THUNDER's impact frame is a pale-blue chest silhouette (1 frame): reads as a flash in motion, as a blank blob in a still.
5. Kraken and sunken intros are the longest (3 s); not judged against his "too fast" by fresh eyes.

## Strongest (for the lead to decide): GULLS' PRIZE (funny, readable, real character), KRAKEN-KISSED (cause and mark are one story), THUNDERSTRUCK (the escalating strikes + x3/x9/x27/x30 climb).

## NOT checked
His reaction; fresh/blind judges; the new chestart bitmaps (only chests.js gold/regular + CHESTBIG); a luck METER design (the pill is a placeholder); stacks of 3+; the intro of a second event over an existing aura (only aura+aura stacks); performance on low-end devices (all procedural per frame); Roblox portability.
