# Brief 084: the fight page stops asking the graphics card for slow things on every hit (same pictures, less lag).
Written 2026-12-15 18:04 UTC by Opus 5.5 (after brief 083 shipped: workbench 1797357796-3e46). Helper: Opus 5.5, medium effort.
GOAL (one sentence, what he will SEE differently): nothing changes on screen (pixel-identical sprites, same dim look); the fight stops stuttering on hits on a real graphics card.

## His words (verbatim, with OWNER-LOG entry numbers; never paraphrase as a quote)
- "The fight workbench feels a bit laggy, im unsure what it is and why it feels laggy but it was way smoother before. It happens on hits it feels like or something." (entry 139)

## What is known (measured by me, `node tools/wb/gpucost.js http://127.0.0.1:8767/fxkit/pages/fight/lab/slice2/index.html 30`, 2026-12-15 18:02 UTC)
- Headless Chromium draws on the CPU, so it CANNOT show the lag. We count the operations that are slow on a real GPU instead.
- gpu read-backs 2.5/s (limit 2): `slice.js:131` x54 (bbox: `getImageData` on a sprite canvas, first sight of every new key), `engine.js:57` x10 (sprite modes ghost/edge/tint read back), `world.js:212` x6, `deaths.js:36` x3.
- ctx.filter draws 19.7-31/s: `slice.js:1223` (the dim of non-attackers: `brightness(..%) saturate(60%)`).
- new canvases 19.5/s: `engine.js:46` x379 (sprite cache `spr()`), `maker.js:12` x193. In a steady fight new canvases should be near 0: a cache keyed by `h.id` misses for every new enemy of a look already seen (my guess; prove or disprove it first).
- Already fixed (entry 139 round): the clip canvas has `willReadFrequently` (slice.js:70). `?nodim=1` turns the dim off (a test tab exists).

## Read first (only these, in this order)
1. docs/briefs/COMMON.md, docs/DISLIKES.md.
2. `tools/wb/gpucost.js` (how the counts are made; run it, do not change its limits).
3. `docs/redesign/v3/fxkit/pages/fight/lab/slice2/slice.js` lines 120-135 (put, bbox), 330-340, 1215-1230 (drawFoe: dim), 1350-1356 (GREY copies).
4. `docs/redesign/v3/fxkit/pages/fight/lab/dojo/engine.js` lines 1-60 (`spr()` and its cache `SPR`), `.../swarm/m3-hero-looks/maker.js` (or wherever `maker.js:12` is; find it from the gpucost stack).

## Files you own (and ONLY these)
- `slice2/slice.js` (bbox, dim, and the calls into the sprite cache), `dojo/engine.js` (ONLY `spr()` and its cache), the `maker.js` file found above (ONLY its canvas creation / cache), `slice2/world.js` line ~212 and `slice2/deaths.js` line ~36 only if the fix there is one line.
- Do NOT edit: anything else. `slice2/defeat.js` and `defeat.css` in the source are lane J's unreviewed versions: never touch, never copy.
- `dojo/engine.js` is shared by about 20 pages (slice2 demos, swarm/*, engine1). Its sprites must stay pixel-identical for all of them.
- PRE-MORTEM (me): the publish crawl ships every changed file loaded by the page; engine.js and maker.js are live in the workbench. A pixel change there would change every lab page. Hence the identity check below.

## What to change (numbers are the spec)
1. FIND first, then fix: print for one 30 s AUTO run which cache keys miss after wave 2 (count per key prefix), so we know WHY 12 new sprite canvases a second are made. Report it.
2. New sprite canvases after the first 2 waves: < 3 per second (cache by look, not by individual, if that is the cause; enemies of one look share sprites).
3. bbox: no `getImageData` on a sprite canvas during the fight. Compute it once when the sprite is made (the pixels are known then) or from a CPU-only copy made with `willReadFrequently: true` at creation. Target: gpu read-backs < 0.5/s over 30 s.
4. DIM without ctx.filter: a cached dimmed sprite per key (made once, by compositing, e.g. draw + `source-atop` dark fill for brightness + a `saturation` blend fill for saturation; no read-back), drawn instead of the filter. It must look the same as today's dim within 3 levels per colour channel on average (measure: draw both on two canvases, compare). Target: ctx.filter draws < 2/s in a normal fight (the GREY freeze/defeat filters on lines 1353-1354 are rare; leave them).
5. Memory: the sprite cache must not grow without end: print `Object.keys(SPR).length` at 30 s and 90 s (it should level off).

## Do NOT
No visual change (same pixels, same dim look), no phone, no sound, no new systems, no change to fight rules or timing, nothing outside the owned files, no publish.

## Check (desk 1280x720 only; from /home/user/Ny mappe; servers 8765 / 8767)
- `node tools/wb/gpucost.js http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html 30` -> GPUCOST PASS, numbers printed (before and after).
- Pixel identity: hash every sprite canvas in `SPR` after the same seeded 20 s run, before and after your change (same keys must give the same hash). Print both totals and any key that differs.
- These pages load with 0 page/console errors (10 s each): slice2/index.html, `?space=depth`, `?ult=tide`, `?nodim=1`, slice2/deaths-demo.html, swarm/m4-weapons/index.html, swarm/m3-hero-looks/index.html, engine1/index.html.
- A 16-frame strip (50 ms) of a hit moment, before and after, side by side: they must look the same. LOOK at it enlarged.

## Report (under 150 words, weakest first)
The before/after counts, the cause found in point 1, the identity result, the dim difference number, the cache size at 30/90 s, the files changed, what you did NOT check (a real GPU: only he can judge the feel). No praise, no quality adjectives. One round, then stop.

## After the report (for me, not the helper)
Run gpucost myself, re-run the identity hash, look at the strip, `python3 tools/wb/ship.py prepare` (it checks lane J and GPU cost), publish, `ship.py record`, then ask him if the hits feel smooth.

## Rules added 2026-12-15 (brainstorm 43, entry 138: "make sure those helpers are insanely good")
- What HIS EYE should see first: nothing new. The proof is in numbers and in his feel on a real machine.
- DO NOT INVENT: no new system, button, currency or label the brief does not name.
- For anything that fights: not this round (no rule changes).
- VARIATIONS: not for a pure performance fix.
- After the report (me): read the output file, verify two claims in the source, look at the picture enlarged, md5-check what a publish would send, log "checked: yes, how".
