# NOTES: the grade, shown as power (brief 128). Written 2026-12-16 16:43 UTC (date -u) by a motion helper (Opus 5.5).

Page: `grade.html?v=1..5&g=F..S&rar=mythical|legendary` (add `&nostart` to only load). `window.GRADE = { ready, t(), seek(ms[, {v,g,rar}]), plan, T }`. Every frame is a pure function of (v, g, rar, ms).
Weapon: MYTHICAL = Starforge Blade (m4 `starforge`), LEGENDARY = Lighthouse Lance. Power = finale2's knobs: base (MYTHICAL 2,900) x grade multiplier (F 0.8 ... S 1.7), so the same MYTHICAL is 2,320 at F and 4,930 at S (+113% vs F). Odds line "1 in N" from chain-sim GRADE_P.
Grade language: cream letter, 4 px dark outline, on a per-pixel seal: F/E driftwood (rough edge, grain), D/C iron (rust, C 4 bolts), B steel + 8 rivets, A silver double ring, S white-hot silver double ring + 8 hard rays + larger letter. No rarity hue on the grade (the rarity colour only tints the world and the header tag).

## Shared timing (all variants)
Climb in letters with a ratchet: step F->E 170 ms, each next step +70 ms (A->S 520 ms), each letter ticks (lights, bumps, sparks). Below S it then STRAINS 0.42 toward the next letter for 420 ms and sinks back 300 ms (the honest "almost"), then the seal falls 180 ms and stamps (dust ring, sparks in its material, shake 0-12 px by grade), the power number counts in 420 ms and lands, "+N% vs F" under it. Hold after the stamp: 1,300 ms (F-B), 1,450 (A), 1,750 (S); a slow glint crosses the held seal. A and S: the captain dips and lifts the weapon; the weapon's own outline charges with the climb (B steel, A silver, S white-hot + sparks).

## Results (30 fps dumps in dump-v<N>/S and /F, 640x360; motionlint with --focal on the instrument)
| v | length F / S (ms) | still share F / S | where still | hard cuts |
|---|---|---|---|---|
| 1 RANGE BAR | 2,840 / 4,660 | 36% / 22% | only the end hold | 0 |
| 2 TEST STRIKE | 2,800 / 4,800 | 38% / 23% | only the end hold | 0 |
| 3 SHIP'S BELL | 2,930 / 4,700 | 0% / 20% | only the end hold | 0 |
| 4 LETTER + NUMBER | 3,230 / 4,780 | 31% / 23% | only the end hold | 0 |
| 5 THE TEMPER (mine: the blade itself is the meter, F line left on it) | 3,090 / 4,910 | 0% / 0% | none | 0 |
0 page errors / console errors / failed requests for v=1..5 at g=F, C, S (MYTHICAL). LEGENDARY not checked.

## Open conflict for the lead
The brief asks A-S at 4-6 s AND always shorter than the MYTHICAL rung (~3.5 s). The S beats here are 4.7-4.9 s (A ~4.3 s): they meet the first and break the second. Shortening means cutting the slow top steps (A->S 520 ms) or the S hold.

## Outputs
grade-strip-v1..5.png (36 consecutive frames around the stop at g=A, labelled ms), grade-FvsS.png (end frames F | S per variant), grade-sheet.png (6 frames per variant, g=S).
How to repeat: scratchpad script `cap.js` (Playwright: open the page with &nostart, GRADE.seek(ms), canvas.toDataURL) + `strip.py`; then `python3 tools/motionlint.py <dump> --focal x0,y0,x1,y1`.
