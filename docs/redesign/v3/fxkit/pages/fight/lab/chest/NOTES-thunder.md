# THUNDERSTRUCK (brief 095, 2026-12-15, Opus 5.5 helper)
Open: http://127.0.0.1:8772/fxkit/pages/fight/lab/chest/thunder.html (serve docs/redesign/v3). Bar: A CLIMB / B STACK / C TAP, STORM! (rolls 2..7 strikes first; weights 30/26/20/13/8/3, sample). URL: ?v=climb|stack|tap&s=2..7, ?noauto=1. In C, tap anywhere to call the bolt.

## Files (mine only)
thunder.js (everything; window.THUNDER = { variants, play(ctx, opts, done), frame(ctx, opts, ms), plan, tap, knobs }), thunder.html, thunder-strip-{climb,stack,tap}.png (16 frames each, 6 strikes, no captions; frames snapped to strike moments).
Reused read-only: deck-*.png layers, PEOPLE captain (as chest.js). The chest drawing is a new parametric version (whole pixels at any scale) of chest.js's chest.

## Beats (knobs at the top of thunder.js)
- B stack: cell forms 0-0.9 s, rain, rattle; strikes at gaps 1200/900/600/400/300/250/220 ms; s2 bands glow + lit cracks; s3 lifts 26 px, floats, arcs to our mast; s4+ grows x1.08 per hit; wind-up 550 ms (sparks pulled up, cell swells); FINAL giant bolt + the ONE full-screen flash (blue-violet #6A4CFF, 0.62 -> 0, 260 ms); 300 ms held beat (world frozen, the old chest inside a ball of storm-light); wood shards fly, shockwave, the Lightning chest pops in at 1.6x; tag at +150 ms; done() 2.7 s later.
- A climb: gaps 1200/1000/850/700/600/500/450; each strike swaps the model REGULAR -> GOLD -> DIAMOND -> RUBY -> ABYSS (brainstorm 59 s.2 names) with a ring + shards in the tier colour; 6% bigger per tier; pill shows tier + luck (1,2,4,8,20,25,30,40; final x1.5).
- C tap: first bolt callable at 0.9 s, next 0.3 s after each strike, auto after 1.5 s idle; the final bolt is a tap too (bigger TAP). Same chest states as B.
- Luck (B, C): 1,2,3,4,5,6,8,10 per strike; final by N: 5,6,8,10,12,15 (6 strikes -> THUNDERSTRUCK x12). Placeholder: the counter must later BE the odds.
- Shake: 4 -> 9 px rising per strike, 10 at the final, 80-150 ms after the flash, 300 ms.
- Bolts: polyline stamps, glow #8A4CFF (2w+3 art px), mid #4FC3FF (w+1), core #EAF8FF; strike w = 3-4 (mid 8-10 screen px), mast arcs w = 2, final w = 5.

## Lightning chest (pixel-shaded, one light top-left, ink outline)
Indigo metal frame with lit top/left edges, storm-glass front (6 solid bands) with drifting cloud puffs and a big trapped bolt glyph (3 layers, flicker every 90 ms, small arcs to the glass edges), domed lid with a glass strip and a bolt, steel rim, steel shield lock with a bolt, steel corner brackets, two lightning rods with an arc between them, arcs crawling along the frame, a crackling ring at its base (back half behind, front half in front), motes rising, a stepped violet halo. Idle loop runs forever after done().

## Check (2026-12-15, desk 1280x720, own server 8772; script: scratchpad b095/shoot.js N)
- Page errors 0, console errors 0, failed requests 0, all three variants (frame() sweep + live play to done(), C with real clicks).
- Duration (6 strikes): climb 8.40 s, stack 7.20 s, tap 8.24 s (scripted taps 600/500/400/320/260/240 ms after ready). 2 strikes: 5.75 / 5.65 / 6.00 s. Live (4 strikes): 7.30 / 6.65 / 7.12 s.
- Full-screen flashes (screen corners jump > 25 luma between 33 ms frames): 1 per run, max 1 per second, every variant.
- Chest box mean luma vs whole screen: strike 3 + 300 ms: climb 75.5/59.9, stack 99.1/59.3, tap 99.2/59.8; end: 94.4/51.1, 92.6/51.0, 97.2/51.3. Worst ratio after strike 1: climb 1.02, stack 1.23, tap 1.22.

## Weak (my eye)
- C looks like B in stills; only the TAP and the captain's cast pose differ.
- A: the tier chests are small (6% per tier) and ABYSS is dark; climb's chest is barely brighter than the scene (1.02) right at some strikes.
- The ring under the final chest and the halo discs can read as a hover disc; the shockwave is a big ellipse outline for 0.4 s.
- Not judged by fresh eyes. Hard to port: per-frame procedural drawing (bolts, rings, glass); would need baked sprite sheets.

## Brief 099a (2026-12-15 22:31 UTC, Opus 5.5 helper): variant B 'stack' rebuilt + THE HOST CONTRACT
- READ THIS FIRST: the Lightning chest is now chests.js 'lightning' A, PIXEL ART in the game's style (lead's style correction: 2-screen-px grid, flat 3 tones + highlight, 1 art px outline, side view). thunder.html loads ../art/seaking/sculpt.js, kit.js, chests.js (chests.js no longer needs them; kept for the old sculpt bakes). Without CHESTS, the old drawn chest is the fallback.
- Live on top of it: the trapped bolt inside the glass pane (anchors gf0..gf3, new shape every 80 ms, white-blue core, violet glow, side arcs, reflection streaks over it), an arc between the rod orbs, arcs on the rails, the crackling ring (back half behind, front half in front), floating 30 art px.
- Stack: N strikes in all = N-1 strikes + the final bolt; the pill climbs tools/chain-sim.py STRIKES (x2, x3, x5, x8, x12, x20, x30) times opts.luck. Tag 'THUNDERSTRUCK x<mult>' (+ 'LUCK x<total>' when luck != 1).
- Birth: final bolt + the ONE full-screen flash (violet, 0.6 -> 0, FLASH = 120 ms, world frozen); then a snapshot of the old chest (or the HOST's chest) is cut into 12 pieces (4 plank rows x 3 band columns) that fly out, spin, bounce twice on the deck, blink out at 1.8-2.4 s; the Lightning chest is there at once (0.8 -> 1.0 pop); HOLD 300 ms before the tag. end = fin + 120 + 300 + 2700.
- Cloud: three layers of deep blue-grey (back, belly shadow, body, lit tops); its underside (below the middle line) lights violet-white for 150 ms per strike.
- HOST: opts.host = { backdrop(ctx, ms), chest(ctx, x, y, scale, t, state), chestPos { x, y, scale }, captain(ctx, ms, pose)?, space 'art' (default: 640 x 360, deck-*.png space) | 'screen' }. Host chest measured once (alpha box) so cracks, sparks, halos and the Lightning chest's size (1.5x the host chest, 90..150 art px) fit it. The storm dimming is a tint overlay over host.backdrop. Mast arcs only standalone. Hosted: the loop STOPS after done({ ms, strikes, luck, mult, chest: 'lightning', pos { x, y, floor, lift, scale, space } }); draw it on with THUNDER.drawLightningChest(ctx, pos.x, pos.y, pos.scale, t). Added: THUNDER.STRIKES, drawLightningChest, model(), knobs.FLASH. No signature changed. Bug fixed on the way: an old unused var FLASH = [] would have made S.end a string.
- Check (scratchpad b099a/strip.js, own server 8775): 16-frame strips thunder-B-{4,7}-{standalone,hosted}.png (hosted = a fake host: CHEST lab deck + chests.js GOLD B + PEOPLE captain; thunder.html?host=1&luck=40 shows it live). Page errors 0, console errors 0, failed requests 0, THUNDER.errors 0; climb + tap frames still run. Full-screen flashes: 1 per run (corner luma jump at fin+17 ms). Chest box vs screen luma: strike3+300 100/52 (4, standalone), 114/52 (hosted); born+300 81-91 / 53; end 90-99 / 52. Live play to done(): 6.37 s at 4 strikes in both modes.
- Weak: hosted, the host's chest stays at fight size (whole-multiple scaling: 1x until 1.5x) so the escalation is in the bolts and halo, not the chest; its burst pieces are tiny. The trapped bolt is one shape per 80 ms (can read as a white squiggle). Pieces fly over the new chest for the first ~150 ms. Not judged by fresh eyes.

## Brief 101 polish (2026-12-15 23:04 UTC, Opus 5.5 helper). Backups: scratchpad/pre101/. Checks: scratchpad/b101/ (tools/frames.js, errs.js).
- WORK CANVAS is now 1280 x 720 with a 2x transform (same 2-px grid for art shapes); a 'screen' host's chest is drawn at its own whole screen px. chests.js gets a proxy ctx (640 wide) so it does not force even multiples.
- STACK/TAP GROWTH in whole steps: 2 px -> 3 px at strike 3 -> 4 px at the last strike (fewer strikes: the last two); 140 ms anticipation squash (stack only: transform 1.08 x 0.88, the one non-whole moment), 90 ms hit at one whole px per art px above, settle. Knobs STEPS, ANTIC, HIT.
- BURST = 9 PLANKS (7-8 x 3 art px) + 5 BANDS (5-6 x 2, rivet) + 2 brackets, cells on the chest's art grid, outlined, colours sampled from a clean copy of the old chest, spin, bounce, fade 600-1000 ms. No specks, no cut-outs.
- TRAPPED BOLT (fatBolt): one zigzag on the chest's art grid, 3-art-px white core, blue rim, violet glow, new shape every 120 ms, a fork on some shapes.
- Hosted Lightning chest = 2x the host chest (was 1.5x: it shrank at birth). Hosted idle after the title kept at 2.7 s (lead: nothing shorter). thunder.html ?host=1 = a SCREEN-space fake host (GOLD B at 2 x scale px).
- Numbers: 0 page/console/failed, THUNDER.errors 0 (stack, stack hosted, climb, tap with clicks). pixelgrid: captain 100% (grid 2), Lightning chest 100% (grid 2), grown chest 3 px 80% (crack-free area; the storm cracks/halos over it are on the 2-px grid and fail).
