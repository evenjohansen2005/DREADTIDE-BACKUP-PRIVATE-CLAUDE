# DECK ART: four art directions for the deck fight (brief 036, toy-maker, 2026-12-14)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/art/deckart/index.html (`?d=1..4` picks a direction, `&clean=1` hides the switcher). Switch with the four picture tabs bottom-left or keys 1-4. The scenes without fighters: `scene.html?w=256&k=4&t=9000`.
Server: `cd "/home/user/Ny mappe/docs/redesign/v3" && python3 -m http.server 8765 --bind 127.0.0.1`.

## Files
- `art.js`: the four directions and every builder (sky bands, clouds, sea crest frames, the raider ship + sails + jib + flag + foam, our deck / mast / furled sail / lantern, front rail, shadows, light patches, weather). `window.DECKART`.
- `toy.js`: COPY of `../../cast/deck/toy.js` (the fight is unchanged). Changed: `drawBack`, the deck/mast/lantern line and `drawRailFront` call DECKART; shadows under every fighter; weather in front of the fighters; boarders hop DOWN from the raider's rail (`newSpec` x, `drawQueue` y); a 1-px rim on figures in the two dark directions; the raid's storm is a wipe to direction 2's sky and sea (no dither veil); `TOY.dir(i)`.
- `index.html` (switcher), `scene.html` (scenes alone), `strip.js`, `check.js`, `shot.js` / `sceneshot.js` (dev stills to `strips/tmp/`).

## What each direction is trying to prove (not ranked)
1. GOLDEN HOUR: the sun sets exactly between the two duelists (backlit duel), long flat shadows run away from it across the deck, the raider is a backlit silhouette with a hot rim, burning at the bow and sails, smoke leaning on the wind, embers drifting over the fight, a sun path glittering on the water.
2. STORM NIGHT: swells break above the horizon, two rain layers, lightning every ~5 s swaps in lit sky/cloud/ship images for a blink (the raider shows its detail only then), spray bursts over our rail, lanterns swing on both ships and light the wet deck (a reflection streak), the strongest sway.
3. TROPICAL NOON: sun high behind us, short hard shadows, turquoise water with sparkles, an island with swaying palms and surf on its shallows, gulls (one sits on the raider's foremast), a black-sailed raider with a skull on its course, red band and gold trim.
4. GHOST FOG: a sick moon with its reflection, fog banks at three depths (one hugs our deck below the feet), a rotten raider with tattered sails, seaweed, green gunport glow and green lanterns with their reflections, will-o-wisps between the ships; our one lantern is the only warm light.
All four: our far bulwark with pin rails and coiled lines, a deck gun, the mast with ratlines and a furled sail, the front rail as the nearest layer, the raider lying a few metres off with grapples and a plank to our rail, the sea between the hulls, the world beyond the rail swaying against our deck.

## Numbers (2026-12-14 20:40 UTC; repeat: `node docs/redesign/v3/fxkit/pages/fight/lab/art/deckart/check.js`)
- Page errors 0 in every direction at both sizes (check.js, strip.js).
- fps (rAF frames over 6 s, live, after the sprite warm-up): 60 / 60 / 60 / 60 at 844x390 and at 1600x900. During the first seconds (warm-up, and `warmAll` building the other three directions in one burst) runs measured 36 to 60.
- Cost: 3 to 7 ms per tick+render (cast/deck: 2.8 to 3.8 ms) measured with 300 x `TOY.advance(16)`; noisy container.
- Build time of one direction's layers: 20 to 130 ms (storm is the largest: lit copies of sky, clouds and ship).
- Strips: `strips/dir1..dir4.png` (1600x900, 14.5 s into the fight, the same moment), `strips/phone.png` (844x390, switcher visible), `strips/scenes.png` (scenes alone, 4x).

## Weakest first (my view, not checked by a fresh eye)
1. All four share ONE composition (our mast left, raider right, same ship model and deck); the difference is light, weather, palette and story props. A judge may call two of them "the same idea".
2. The raider sits behind the queue of boarders and the counter; at 16:9 its stern and mizzen are off-screen, at the phone it is whole. Its upper sails sit under the coin counter.
3. Storm: the lightning never shows in a still (only ~140 ms every 5.2 s); in the strip the raider is a dark mass with two lanterns.
4. Ghost fog: the most muted; the moon halo is a ring dither, the far fog is a flat band.
5. Shadows are one sprite per fighter on the deck line: they do not follow jumps beyond a small "air" sprite, and they are hidden behind figures in a crowded frame.
6. `warmAll` builds the other three directions in one burst after boot (up to ~300 ms once): a hitch on a slow phone.

## Hard to port to Roblox
Everything per frame is drawImage of pre-made layers (scroll, bob, frame swap) plus a few dozen 1-px rects (rain, embers, splashes) and line-drawn grapples/plank (would be pre-made rope sprites). Harder: the raid wipe uses a rect clip (a moving mask; could be a slide-in panel), the tiled layers need wrap-around copies, the rim on figures needs pre-made outline copies of every frame (as the variants already do). Building the layers is per-pixel but happens once (would be pre-made images).

## Not checked
Sound by ear. A real phone. Fresh judges (never ranked my own). The ink freeze, boss and roll in each direction were not looked at frame by frame (the raid was, in directions 1 and 3). Colour-blind contrast. Whether the sway reads on a real screen (it is 1.6 px, 3 px in the storm).
