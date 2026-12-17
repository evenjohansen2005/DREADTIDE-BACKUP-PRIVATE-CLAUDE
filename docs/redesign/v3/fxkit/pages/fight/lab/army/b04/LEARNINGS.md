# b04 LEARNINGS (MYTHICAL: THE PRINT TEARS). Written 2026-12-16 18:31 UTC by Opus 5.5 (soldier b04)
Honest, with numbers. World = 427x240 art px (crop (107,60) of the 640x360 deck art). Wide shot k=3 (all of it), close shot k=4 (crop (53,44) 320x180).

## What I tried (5 filmed versions)
1. **v1**: everything at once. Worked structurally, but behind the hole the storm was a dark maroon mush: the shared blood_wall_high_loop covers the whole sky, so the red moon was hidden; the chest had nothing behind it. The end looked like a06's dim aftermath again.
2. **v2**: moon drawn before a lowered wall + paper cast shadow + bigger claws. The moon was still hidden because the HOLE was too low (centre y 160, radius 64): a hole only shows what is behind it. The seal was clipped by the right edge of the close shot.
3. **v3**: no sea wall at all, the moon centred right behind the chest (213,112), hole centre raised to y 148, radius 76. Now the dominant picture exists: chest before the red moon inside a torn hole. But the other ship's black hull (part of blood_deck) sliced the moon in half with a hard vertical edge, and its rigging drew lines across the moon.
4. **v4**: blood_deck masked at bake time to our deck + crew only (alpha of deck-deck + deck-us): a clean moon. Shreds' backs had a stripe every 3rd row and read as striped balls: replaced by plain bone with sparse ink flecks, and 4-5 vertex polygons instead of 7 (angular = paper). Carving lines got a 1 px light lip under each cut (groove), which doubled their visibility on gold.
5. **v5 (final)**: scraps of the print blowing across the end hold (something always moves), hold shortened (fade at 8450).

## What WORKED and why
- **Carving lines over the GOLD (no drain).** Edge-only pixels, 16 stages in 1000 ms, threshold = ellipse distance from the chest (x/1.6) *0.86 + run noise *0.12 in 3-12 px runs. With an ink cut + bone lip below + the newest stage drawn bright, it reads as wood being cut, and LEGENDARY's gold stays beautiful while being cut. The frame at 2600 ms (wave scales in a gold sea, the moon's ring, plank grooves) is one of the best-looking frames. a06's grey drain is not needed: the carving IS the tell.
- **A cause for the tear.** A bolt in our own style hitting the print and cracking it along its path (5300) makes "our world breaks back in" readable before the burst. 600 ms of crack (with a second bolt) is a held promise; then the burst.
- **The tear as a baked field + fillRect runs.** Per pixel at bake: ellipse distance, angle bin (180 bins, jagged radius 1 +/- sines + random runs), distance to the crack polyline. Per frame: classify hole / bone fibre lip (1.5-4.5 px) / ink edge / shadow, emit runs. ~100k checks per frame, no getImageData, hard pixels, any radius.
- **Wide shot -> close shot under the impact frame** (k=3 -> k=4, same art, different crop). The chest goes from 282 to 376 px at the climax: the punch-in reads as the chest coming AT you.
- **The chest leaping UP through the hole from below** (+30 -> -12 -> 0 in 450 ms) sells "it burst through". The paper still covers its bottom for 2-3 frames.
- **The seal stamped twice** (on the print at 4440, then torn loose and stamped onto our world at 7560 with a bolt on the same frame): an action ending that connects both media.
- **Tumbling paper by squash only** (draw width = w*|cos(phase)|, back side when cos<0): stays on the pixel grid, reads as flat paper flipping.
- **Masking a shared composite with the alpha of its source layers** (blood_deck minus the ship) costs 3 lines and fixes a composition.

## What FAILED or is still weak (honest)
- **6.3-7.2 s is the weakest stretch**: after the burst, the remaining print border is a static frame for ~1 s; only rain, embers, the counter pop and one bolt move. It needs one more motion (the border flaps whipping in the wind, 2-3 drawings).
- **The torn edge reads as "map coastlines" as much as torn paper.** The lip is a flat bone band. Real torn paper has a curled flap; I never drew curl.
- **The claw waves**: a06's wave mirrored. The mirrored left wave's claws look like a row of letter "J"s. Hokusai's claws are fractal; these are hooks.
- **The carving over the other ship's hull** turns into dense horizontal hatching (the ship posterize uses a line every 4 rows): busy.
- **The end is still dark** (blood_sky + blood_deck are low-value). The moon carries it; without the moon it would be a06's dim aftermath.
- The impact frame (red field, bone ring, printed chest) is fine but plain.

## What surprised me
- **A hole only shows what is behind it**: two versions were lost because the moon sat behind paper. Lay out the climax picture FIRST (moon, chest, hole) and fit the print around it.
- **Shared composites carry hidden objects**: blood_deck includes the enemy ship; blood_wall_high_loop covers the whole sky. Check every shared layer alone before stacking.
- Stripes on paper backs read as balls; plain bone with a few flecks reads as paper.

## 3 things the next army should try
1. **Curled flaps on the tear**: 4-6 big triangular flaps at the hole's edge that fold back (bone back, ink hatching by the fold) and whip in the wind in 3 drawings during the hold; and the remaining border pulled away by the wind in one continuous move instead of sheets.
2. **The print's elements turn real as it tears**: a claw crest becomes real foam spray, the print moon's position becomes the red moon (match-cut the bone moon -> the red moon at the burst).
3. **Use the tear as the MYTHICAL -> CALAMITY break grammar too**: if CALAMITY follows, the blood world itself tears the same way and navy/teal shows through (an honest second tear, only when CALAMITY is certain).

## 3 things the next army should never do
1. **Never tear a hole where nothing good is behind it.** Compose the reveal behind the paper first.
2. **Never stack shared full-frame layers blind**: blood_wall hid the moon, blood_deck's ship cut it in half.
3. **Never draw a tear with a canvas path per frame at art scale** (anti-aliased edges become soft 3-4 px blocks); use a baked distance field and whole-pixel runs.

## Numbers to reuse
- Palette: ink (27,12,22), print red (222,30,72), bone (236,222,188); seal #FF2E63; bolt core (255,246,250) / PINK (255,150,175) / MYTH.
- Carve: 16 stages over 1000 ms, centre (213,156), x stretch 1.6, radius scale 190, newest stage (255,244,200), lip (255,236,190).
- Tear: centre (213,148), x ratio 1.7, final radius 76 rows, opens in 260 ms ease-out, lip 1.5-4.5 px, shadow 2-4 px at INK 55%.
- Crack polyline (150,-4) (142,22) (156,44) (134,70) (152,94) (176,122) (200,150); width 1->3 px (bolt 1), 3->5 px (bolt 2).
- Burst: 22 shreds, speed 230-450 art px/s, spin 8-20 rad/s, gravity 160; chest +30 -> -12 (300 ms ease-out) -> 0 (150 ms ease-in).
- Moon blood_moon_104 centred (213,112); close shot crop (53,44) at k=4.
