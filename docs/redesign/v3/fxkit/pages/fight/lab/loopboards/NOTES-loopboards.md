# NOTES: LOOP STORYBOARDS (brief 116), Opus 5.5 helper, 2026-12-16

These are stills only. Nothing is built into the fight (his 159). Page: `loopboards.html` (tabs THE HAUL / SHADOW AUTO / THE ON-RIDE PHOTO; click a still to see it at 1280x720). Sheets: `loopboards-haul.png`, `loopboards-shadow.png`, `loopboards-photo.png`.

## How it was made (to repeat it)
1. **Real frames** (`raw/`): Playwright at 1280x720 on `slice2/index.html?boss=1`. For each still I took a full-page screenshot (`<name>.png`, with the HUD) and the game canvas on its own (`<name>-c.png`, without the HUD, used for close-ups and panels). `raw/frames.json` holds the fight clock `t` for each frame (the captions use it).
   - Run 1 (MANUAL at each break): wait for `SLICE.test.boss().brk`, call `SLICE.setAuto(false)`, then call `SLICE.test.cardBoss(i)` every 15 ms until it fires (it returns false during the break hit-stop). Snapshots at +100/300/600/1000/1600 ms, each taken with `SLICE.pause(true)`. Then AUTO goes back on, and `SLICE.test.bossKill()` starts the fall, with snapshots at +80..2500 ms.
   - Run 2 (AUTO all the way, used as "next fight"): snapshots at each break, and when AUTO's own clip starts plus 300/700/1200 ms.
2. **Overlays** are drawn on a 640x360 art canvas and blitted at exactly 2x. Every overlay object gets a 1-art-px `#0A1226` outline. Close-ups push the whole scene (frame and overlay) by a whole factor: THE SLAM at x4, the sail at x4.
3. **Under the water**: a colour mask of the frame's own open-sea pixels (the colours that make up more than 1.5% of the patch x 440-540, y 318-392). The glow and the submerged chain are painted only on those pixels, so the crew, HP bars, rail and rain stay in front.
4. Chest = `CHESTBIG.bake` with a neutral genome (tarred wood, iron chain bands and chains, padlock, no aura, no rarity colour). Auto-score 89. Its bbox is 103x56 art px.
5. LUCK ladder: notches 1-7 give x1, x2, x3, x5, x12, x20, x30. The lead's addendum (as corrected) asks for the honest odds of the top chest under the number: the Kraken's chest is 1 in 1,000 at x1, so the plate shows 1,000 / LUCK rounded (1,000 / 500 / 333 / 200 / 83 / 50 / 33). It is never shown as a percentage. AUTO typically reaching about 3 notches is an ASSUMPTION, stated on the sheet.

## Choices and their reasons
- The capstan stands at the far left over the crates, behind the crew. Its chain runs up to a block on our stay (near the lantern) and drops straight into the sea at x ~490, in the only open water on our side (x 440-550). The plate is a board on a post above the capstan (y 264-352), so it sits clear of the fight band.
- The glow is a neutral warm light (#4A3858 to #FFF0D2), never a rarity colour. Its shape is a box with a dome lid and a dark rim. As it rises it grows, gets brighter and shows the seam and two bands. At notch 4 and up the water bulges.
- The impact frame for THE JUMP is a deep orange multiply over the whole frame, with no white.
- The tell under the lid at THE SLAM is EPIC #B060FF, as an example of the rolled tier.
- The SHADOW is the captain's own people.js silhouette: a teal #3FD0C4 edge, a dark teal fill at 30%, and a #0A1226 rim, drawn at 35-60% alpha. The "learned" mark is a teal corner triangle in the bottom-right corner of the card frame.
- The PHOTO: the big panel is a crop of the real hit frame (kneel1-1000), inked in a 4-tone duotone (ink #1A1430 to paper #F2D8A8) inside a slanted parallelogram. The gold rope frame means the hit landed in a window; a plain wood frame means AUTO's photo. C15 warned that a screenshot reads badly when small, so the sail panels are redrawn from the captain's bust portrait.

## Lint (tools/pixlint.py --grid 1, on raw/lint-*.png)
- Capstan + chain + block + plate board: 9 colours, outline dark 100%, orphans 0.4%, doubles 0.
- Shadow captain: 3 colours, outline dark 100%, orphans 0.1%, doubles 0. Pillow is "suspected" (r_edge -0.41), but that is the design (a bright edge on a dark fill), not shading.
- The plate WORDS are screen-resolution text, as the game's words are, and are not in the lint.

## Known weak spots
- The sail panels all show the same face. They read as "the captain", not as different hits.
- Our sail is a small triangle under the HUD, so the strip is tiny at fight size; still 5 is the only place it reads.
- The shadow is faint by design. At the sheet's half size it is hard to see in shadow still 5.
- The teal of the shadow and the marks sits near CALAMITY #19D3C5 (R3 risk). The photo's rope gold sits near LEGENDARY.
- "His kneel" frames in run 1 show MANUAL in the HUD. Late frames (fall-*) show the live game already on WAVE 9.
