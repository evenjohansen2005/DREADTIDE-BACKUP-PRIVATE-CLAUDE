# JOB A: FISHING (brief 203). Opus 5.5, 2026-12-16

## What it is
The approved fishing page (fxkit/sea/out), copied into `sea/` and played by a DIRECTOR (`stage.js`) on a VIRTUAL CLOCK (`clock.js`: rAF queued, performance.now/Date.now virtual, Math.random seeded), so every frame is exact and repeatable. The director only presses the page's own buttons (cast, hook at the PERFECT wedge, reel), changes its game speed (K.fast: the throw real-time, the dive x2.1, the wait x3.2), hides the HUD, pushes a camera on the whole picture (whole-pixel rests 1x / 1.5x / 2x, smooth moves between) and draws an overlay in Jersey 25: zone name + depth, SOMETHING HUGE..., REEL! + LINE tension meter, MYTHICAL! slam (red #FF2E63 flash, freeze, shake, rings, the silhouette turns into the real coloured creature), the rarity card. White flashes are recoloured (gold / mythical red).
The original page was never edited. Patches in the COPY `sea/sea.js` are all behind `window.STAGE_*` flags (bigger trophy, name position, no WORTH pop, no tiny depth label, no variant pops, `SEA.actor()/cur()` getters, `a.raw` coloured actor).

## Films (`films/`, 30 fps H.264 yuv420p crf 18, each with a `_sheet.png` watch sheet, a frame every 250 ms)
- `fishing_mythical_16x9.mp4` (1280x720) and `fishing_mythical_9x16.mp4` (1080x1920 native), 12.5 s: cold open 0.5 s (the MYTHICAL hit) -> 2x push on the pier, cast -> the dive Shallows..The Abyss with the depth running -> a huge silhouette passes -> hook wheel -> PERFECT -> reel with tension meter -> MYTHICAL! hit -> it bursts out of the sea -> DREADNOUGHT BONEJAW held up against red rays + MYTHICAL 1 IN 5,000 card.
- `fishing_rods_rainbow_16x9.mp4` / `_9x16.mp4`, ~15 s (owner entry 207): the rod rack flips BAMBOO -> STORM -> SEA KING -> PRISM (each lands with a flash in its colour, name + perk), SIREN'S TEAR bait (40 PEARLS) snaps onto the hook, cast, dive, then the second luck climbs GOLD! -> DIAMOND! -> RAINBOW! (x30 BELI), reel, MYTHICAL hit, a RAINBOW Young Sea King, card RAINBOW MYTHICAL 1 IN 625,000.

## Re-film
Server: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1`. Live: `.../fxkit/pages/trailer/fishing/sea/index.html?full=1` (+ `&v=1` in a 540x960 window, `&cut=rods`, `&catch=<id>`, `&t=<ms>` to seek).
`node film.js <framedir> <durMs> "<query>" 2` (frames at 2x), then `bash cut.sh <framedir> <film.log> <out.mp4> [1280:720]` (the log is film.js's stdout: it needs the "MYTHICAL HIT" line for the cold open). Durations used: main 12000, rods 14500.

## Honest weak points
- The abyss wait (hook arrived -> bite) is ~1.3-1.5 s of dark blue with only the passing shadow and SOMETHING HUGE...; the haul shows the catch as a flat dark silhouette until the hit.
- The page's own "PERFECT! +50%" pop overlaps REEL! for ~0.4 s; one stray "TAP! A PEARL" label flashes in the vertical dive (~2.75 s).
- The MYTHICAL flash frame is a strong red wash (0.5 alpha): striking, but the creature is hard to read for ~3 frames.
- The trophy is scaled up from the page's frames by a non-integer factor in the reveal tween (as the approved page does); at rest it is on the 4-px grid.
- Odds on the cards (1 in 5,000 / 1 in 625,000) are trailer numbers, not the game's knobs.
