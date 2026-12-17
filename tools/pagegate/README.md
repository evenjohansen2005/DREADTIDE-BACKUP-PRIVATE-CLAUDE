# tools/pagegate: THE PAGE GATE (brief 313-G, 2026-12-17)
Re-run in 3 lines (server 8765 serving docs/redesign/v3; OUT = a scratch folder; SHOTS = the review's shots/ folder):
```
node tools/pagegate/gate.js $OUT                 # 11 pages x NEW/MID/RICH at 1280x720: stills, load, errors, failed requests, every text with its size (~4 min)
python3 tools/pagegate/measure.py $OUT           # pixel grid (pixelgrid.py), eye (salience.py), text size + contrast, words, primary-button blobs -> measured.json
python3 tools/pagegate/pack.py $OUT $SHOTS       # JPG q85 stills + anonymised NEW|MID|RICH sheets + JUDGE-PROMPT.md for the stranger judges
```
Then: write/update `ANSWERS.md` from the CODE first, judge the sheets as J1 (11-year-old Roblox player), J2 (idle fan), J3 (art director with HIS-TASTE), and score against ANSWERS.md.
PASS = load < 2 s, 0 errors / failed requests, art on one pixel grid (no mixels), the main thing or the NEXT in the salience top 3, small text >= 4.5:1,
exactly ONE primary NEXT, honest NEW state, understood by >= 2 of 3 judges, appeal median >= 8, one WOW, consistent with the other pages, all states look right.

Weak points (read before trusting a number):
- `measure.py` primary-button blobs over-count (gold chests, gold rarity frames read as buttons): count primaries BY EYE on the still; the blob list only points.
- The MIXEL tile check misses objects in tiles with > 80 colours and flags big flat areas: LOOK at each flagged tile, and crop suspect objects with `tools/pixelgrid.py <png> x0 y0 x1 y1 <grid>` (2, 3, 4, 6, 9).
- Canvas text drawn as bitmap glyphs (the pass page) is not recorded, so its text size / contrast is not measured.
- Contrast ignores letter outlines (as WCAG does) and uses the median background in the text's box.
- EYE boxes (CFG in measure.py) are fixed per page: a state that moves its main thing (daily RICH) needs a look.
- Stills only: motion, taps and flows are not judged here (tools/motionlint.py for films). Colour-blindness is NOT part of this gate (owner 168, 320).
