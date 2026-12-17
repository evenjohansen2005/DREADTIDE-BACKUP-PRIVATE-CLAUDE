# seas/ (brief 080, lane H, 2026-12-15): three candidate places for the waves after the first boss
Repeat it from `/home/user/Ny mappe` with the server on 8765: `node docs/redesign/v3/fxkit/pages/fight/lab/slice2/seas/run-seas.js` (about 20 s). The numbers go to `run-seas.json`.
Page: `slice2/seas/index.html`. Keys 1-4 switch between sea 1, A, B and C, all animating. Nothing is wired into the fight.

## Files
- `seas.js`: `window.SEAS = [{key, name, paint(ctx, tMs, s, opt), light}]`. Sea 1 is the code of slice.js `buildBackdrop` copied verbatim. Its paint is drawBackdrop with the storm, world, clip and shake parts left out, and the gull runs on a fixed 10 s cycle.
- `index.html`: the same 7 test fighters on every sea, drawn with the real engine sprites the way deaths-demo draws them: sorrel, wren and the captain at x 255/335/415; swinger, chief, gunner and brawler at x 700-1000; feet at y 500.
- Pictures: `seas-1/A/B/C.png` (t = 6000 ms), `seas-sheet.png` (2x2 grid with names), `seas-A-strip.png` (16 frames, 50 ms apart, 800x450 crop, running from 250 ms before a flash).

## Numbers (last run)
0 page errors, 0 console errors, 0 failed requests, 0 loop errors.
Sky hue is the hue of the mean colour of the sky layer alone (y 0-300): sea 1 298, A 94, B 235, C 174. The closest pair is B and sea 1, 63 degrees apart.
Fighter contrast is |mean luminance of the fighter's pixels - mean luminance of the backdrop under them|, averaged over the 7 fighters, with the weakest fighter in brackets: sea 1 31.3 (gunner 6.7), A 57.2 (32.1), B 67.1 (40.5), C 33.3 (wren 8.2). Full detail per fighter is in run-seas.json.
Light comes from a different place on each sea: sea 1 from a low sun ahead; A from above, out of the clouds; B from the right (the volcano); C from a low sun on the left.

## Still weak or unfinished
- C is the weakest for contrast. It only matches sea 1's number. Pale fog behind pale-clothed fighters reads flat.
- The A swell moves only the sea, the stacks and the ship (ship at half the amplitude). Our rail and deck stay still.
- C's frost at the deck edges reads as grey walls more than as frost.
- B's long shadows and C's breath puffs are drawn at the fixed test positions.
- None of these places has been judged in a live fight.
