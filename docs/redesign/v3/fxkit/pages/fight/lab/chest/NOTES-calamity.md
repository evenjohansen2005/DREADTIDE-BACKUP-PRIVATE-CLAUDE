# CALAMITY: 3 READABLE REVEALS (brief 092, 2026-12-15)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/chest/calamity.html (desk 1280x720). Buttons: THE SEA OPENS / THE SKY BREAKS / THE KRAKEN'S GIFT / REPLAY.
Replaces the old white-on-black ink CALAMITY (verdict 153). Nothing in chest.js / chain* / slice2 / art/seaking was edited (seaking sculpt.js + kit.js are loaded read-only).

## Files
- `calamity.js` - everything. `window.CALAMITY = { concepts: ['sea','sky','kraken'], DUR: 5800, WORD: [3300, 4300], play(ctx, opts, done), frame(ctx, concept, ms), ready(fn), measure(concept, ms), chestAt(concept, ms), errors(), bakeMs() }`.
  `play(ctx, { concept }, done)`: ctx = 2D context of a 1280x720 canvas; draws the whole deck scene (sky, ships, deck, captain, chest) for 5.8 s, calls done() once, returns { stop }.
  Needs before it: `../../../shared/state.js`, `../../../shared/people.js`, `../art/seaking/sculpt.js`, `../art/seaking/kit.js`. Uses this folder's `deck-*.png`.
- `calamity.html` - the three with buttons and REPLAY. `shoot-calamity.js` (node, from the repo root): 16 frames per concept + peak + live timing + luminance; writes to the scratchpad.
- `strip-calamity-sea|sky|kraken.png` - 16 frames over 0..5800 ms, 4x4.

## Timeline (all three)
0-400 ms the MYTHICAL state (red sky, lit swells), white flare on the chest at 300 (the step to CALAMITY) -> the colossal element builds -> 3300-4300 the word CALAMITY (190 px Jersey 25, two-tone fill, dark outline, slam-in, at the bottom so it never covers the chest or the colossal thing) -> 4400-5800 colour calms back to dusk, ONE thing lingers.
- SEA: walls of water rise from the horizon and part from the middle (600-2100), sky goes red-violet bands, a geyser lifts the chest into a gold shaft (1700-2600), hold, lowered back at 4500-5100. Lingering: the walls, settled lower.
- SKY: thick hot cracks spread (620-1500), 22 sky shards (cut from the real sky picture) fall out and turn into coins after 650 ms each, coins rain onto the deck and bounce; a giant amber eye opens in the void (2000-2450), its slit narrows and turns to the chest, an amber cone lights the chest. Lingering: the dark hole with its glowing rim (eye closed to a red line).
- KRAKEN: sculpt-kit bake (3 lid states, ~0.5 s at load): mantle, head, brows, one cyclops eye (teal sclera, gold iris), lit from below-front by a point light, teal edge rim. Rises 500-2100 in front of the enemy ship, holding the chest in a 2D tentacle (animated disc chain with suckers); eye opens 2150-2300 and floods the sky teal; the arm hooks over the chest and lays it on the deck (2300-3200), lets go and retracts. Lingering: the monster and its eye glow, sunk a little.

## Checks (2026-12-15, shoot-calamity.js)
0 page errors / console errors / failed requests per concept. Live play: 5816-5827 ms. Kraken bake 430-630 ms.
Luminance (Rec.709, art canvas, word excluded; chest box = chest +10 px; background = everything outside the chest's halo, captain excluded):
peak 3500 ms: SEA chest 255 / bg max 233 (p95 255 vs bg p99 165); SKY 255 / 237 (250 vs 143); KRAKEN 255 / 207 (243 vs 164).
All 16 frames: chest max 255 > bg max in every frame where the chest is out, EXCEPT: KRAKEN 0-1160 ms (chest under water; its glow on the sea is the light) and 1547-1933 (chest half behind the rail: 201 vs 184).
The captain sprite's own highlights reach 249-255: the chest TIES the captain's eye whites, it does not beat them.

## 099 (2026-12-15, helper 099b): 'sky' is THE calamity; host contract for 'sky' and 'sea'. Backups: scratchpad/pre099b/. Checks: scratchpad/b099b/.
- FISSURES: fissure() stacks square stamps on the art grid along a jagged path: red glow (lighter) + deep red edge + orange body + gold core + white-gold centre;
  spokes 15 -> 5 art px wide, ring 9, the hole's rim a 12 px molten band (no pale rims; falling shards edged deep red/orange). Outer ends cool and close 1.9-2.5 s.
- END: the eye closes 4.4-4.9 s, the hole SEALS (shrinks to its centre 4.8-5.45 s), a last molten seam cools by 5.75 s. Nothing lingers in the sky.
- COINS land in a ring around the chest (never within 44 px of the captain). The chest GROWS to exactly 2x (2.45-2.8 s) and drifts 34 px toward the eye, back to 1x by 5.1 s.
- SOLID shapes (void, eye, shards) are drawn on an art-res layer and blitted 2x (pixelgrid 100% on the eye at 3.0 s). Blit is 1:1 now (no overscan scaling).
- HOST (header of calamity.js): 'sky' and 'sea' take opts.host; 'sea' hosted = the Deep-Sea arrival (teal bands, teal shaft, the HOST's chest on the pillar, walls fall back fully).
  Moods fade in over 320 ms and lift by 5.75 s; the last frame is the host scene with its chest at chestPos. done({ chest:'host', pos }). Tested: RUBY B (sky), DEEP-SEA A (sea), 0 errors.
- Numbers: sky standalone at the hold chest p95 244-255 vs bg p99 151-161; sky hosted (ruby B) 198-204 vs 119; sea hosted 236 vs 204 (foam crests 233). Full-screen flashes: 0. Live 5.3-5.4 s.
- chain.js's old call (CALAMITY.play(ctx, { concept, tier }, done)) still runs: done() with no argument, 0 errors.

## Brief 101 polish (2026-12-15 23:04 UTC). 'sky' NOT touched (rejected, 161). 'sea' (the CALAMITY concept in chain2) is ALWAYS the sea palette now: navy #0B1026 / teal #19D3C5 / foam #E8FFF9 bands, teal shaft and pool, navy overlay, the word CALAMITY foam over teal with a navy outline, the step flare foam. calamity.html ?host=1 = a fake host (RUBY B). Strip: scratchpad/b101/calamity-sea-hosted-ruby.png.
