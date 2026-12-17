# a08 LEARNINGS (LEGENDARY: sunburst and comic page), for army round 2
Opus 5.5, 2026-12-16. Honest and specific. The times refer to film.mp4 (9.6 s, 30 fps).

## What I tried, in order (including what I threw away)
1. **v1, 3x for everything (428x240 art canvas), 10.2 s.** The page worked, but the chest was 228 px tall on screen, and his own words are "the chest look tiny" (164). The panel busts were badly cropped: Wren showed only her hair and Brakka was cut at the eyes, because I positioned the busts from the panel's BOTTOM. Position them by the TOP of the bust instead (`top: -6` for a 70 px tall panel shows the head).
2. **v2, 4x from the impact on (320x180), with a 3x establishing shot.** It looked right after the impact. But at 3x the charge was unreadable: 1 art px motes and gold cracks on gold bands vanished. I also first tried a per-pixel "golden hour" palette remap of the deck, and it came out beige and flat (low contrast). I threw it away and used a baked `overlay` (#FFB43C, 0.75) plus a `soft-light` sky pass, then `destination-in` with the original. That keeps the plank lines and reads warm.
3. **v3, 4x everywhere.** The establishing shot moved to 4x too. I lost the 3x to 4x "push" under the impact, but nobody can see that push anyway, because the sunburst replaces the whole picture. Readability of the cause beats a hidden zoom.
4. **Reaction shot, three tries.**
   - (a) I drew the gold-lit bust over the unlit one. The change was invisible, because the two busts are close in value.
   - (b) I dimmed the unlit bust toward dusk plum (`source-atop` #2A1240 at 0.42) and climbed the gold bust bottom-up with `drawImage` source rows. This works: you SEE the light climb his face.
   - (c) For the "last breath" I first laid a full-frame alpha flood of gold. It looked foggy and cheap, and I threw it away. What I kept: the dark focus lines swap to gold/amber lines for the last 230 ms. That is crisp, and it becomes the sunburst's rays 1 frame later (a match cut). It is the best small idea in the piece.
5. **The crown.** First I eased it out over the whole descent. It arrived 150 ms early and hovered on the lid before the clank, which felt broken. The fix: float down (ease-out) to 14 px above the lid, then DROP the last 14 px with ease-in over 130 ms, so the contact frame IS the beat.
6. **The word.** At 33 px font (3x) it was about 12% of the screen height. Now it is 39 px at 4x (about 15%), baked once with the pixel font and thresholded at alpha 110, filled with a 6-step hue-shifted gold ramp, a 1 px warm under-edge (#8A3E0E) and a 2 to 3 px dark outline (#2A0E06).

## What WORKED and why
- **One art canvas per shot, scaled by an integer.** Everything (font, wedges, discs, panels) stays hard-pixel without effort. Make this the army default: stage.js draws the deck at 2x and the example draws chests at 3x, which mixes pixel sizes in one frame.
- **The sunburst as a baked pixel field.** 20 wedges, 6 radial bands (18, 40, 70, 106, 150 px), two 6-step ramps: light #FFF1C2 → #C86A16, dark #FFE07A → #9A4A14. 36 frames for 36 degrees, stepping every 90 ms. That is about 11 degrees a second: slow enough not to shimmer, fast enough to feel alive. It needs an 8 px margin, or the shake shows the edge.
- **The beat pulse.** A second baked set with the bands pushed out (24, 52, 86, 126, 172) shows for 100 ms on each beat. Five beats at 370, 350, 280 and 200 ms gaps make the page feel musical with no sound. Pair every pulse with a 2-4 art px shake.
- **The word as the LAST beat.** Panels pop, pop, pop, then the word slams. The drumroll makes the word land harder than any size or shine could.
- **The iris out.** The sunburst collapses as a hard disc (49 baked discs, 4 px steps, ease-in over 500 ms) INTO the chest, with golden hour already underneath. The world change is the exit of the set piece, so it costs no extra time.
- **The panels as reusable baked parts:** a hard polygon mask, a 3 px dark border, a 1 px cream keyline, and 3 fills (halftone dots whose radius grows outward, plus focus lines in a different phase in each). Composite per frame on a small canvas (`source-over` fill, the bust, `destination-in` mask, then the border). That is cheap, and the flicker of 3 fills every 100 ms makes still busts feel animated.
- **The coin pile that stays.** After all the noise, 16 coins resting on the planks tell you something happened.

## What FAILED or is still weak (honestly)
- **The establishing shot is the dullest 1.4 s.** Even at 4x, 34 motes of 1-3 px and a lock glint read only if you look for them. Round 2 should use a11's seals and a10's luck stream here.
- **Static busts.** The shared busts are single frames. A 1 px cheer bounce and 3 px pops help, but tears do not fall, Brakka's wrench does not wave and mouths do not move. A comic page with frozen faces is still a sticker sheet. 2-frame busts (tears falling, wrench up and down) would roughly double the page.
- **Coins clutter the crown.** At 3850, rain coins cross the crown at the moment it lands, and the 8 stars (7-15 px) are too small to read as a burst. Stop the rain for 300 ms around the crown, or keep the rain off the centre column.
- **The golden hour is very orange.** Overlay at 0.75 saturates the planks. 0.55 might be better, but I did not compare.
- **The impact silhouette is a block.** The chest silhouette at 4x is a rounded rectangle, and nothing says "chest" in those 3 frames.
- **It is one long take of gold.** From 2850 to 7250 (4.4 s) the dominant colour never changes. The page and the iris vary the composition, but the palette is a single key. That is right for LEGENDARY's identity, but watch for fatigue.
- **No real camera move after the impact.** Everything is staged flat to the camera. Within LEGENDARY, the blueprint's "slow push-in, then snap out" is not done.

## What surprised me
- How much the match cut (focus lines turn gold, 1 frame later they are the rays) does for 0 cost.
- How invisible a "lit" bust is unless the "before" is darkened. Light is relative: build contrast into the before, not just the after.
- motionlint flags a smooth fade as a dozen "cuts". A dip to black in 4 hard steps reads better and is more pixel-honest.
- Bust placement by its bottom edge is wrong for cut-ins: faces sit in the top 70% of the 96x112 frame.

## 3 things round 2 should try for LEGENDARY
1. **Animate the faces:** 2-frame busts (tears dripping, the fist pumping, the wrench spinning in 4 frames). Also, a panel could break its own border: the wrench pokes out of panel 2 (Marvel Snap's frame break). That is an escalation the page has not used.
2. **Make the charge and the omen part of the page.** Start on a11's seal strain and a12's gold shoal. Then make the reaction shot's light visibly come FROM the chest: in the reaction shot, show the chest's crack light in the bottom edge of the frame.
3. **One camera move inside the sunburst:** a whole-step zoom 4x → 5x on the crown clank (hidden under the beat pulse), then back to 4x as the panels slam in. Also try the panels sliding in on a diagonal rather than from the sides.

## 3 things round 2 must NEVER do
1. Never mix pixel sizes in one frame (chest at 3x on a 2x deck, as the example does). Pick an art canvas per shot and scale it by a whole number.
2. Never brighten the whole frame with a translucent full-screen fill (my "flood" attempt). It reads as fog, not light. Light must come as hard bands, lines or shapes.
3. Never let the crown or the word arrive early and hover. The contact frame must be the beat: ease-in into contact, plus a hit-stop, never ease-out into contact.

## Numbers to reuse
- Art canvas: 320x180 at 4x. Letterbox 14 art px (8%). Chest 76x74 art (304x296 on screen).
- Impact: 2 frames A (gold #FFD23C field, #B8661A sun-ray shadows, #2A1206 chest), 1 frame B (#2A1206 field, #E8921E rays, #FFF1C2 chest). With the cut in and the sunburst arrival, that is 3 big flips in 1 s, the limit.
- Panels: slide 170 ms with back-ease (s = 1.9) from 150 art px off; exit with ease-in 180 ms, staggered 80 ms. Pop: -3 px for 70 ms, -1 px for 60 ms. Cheer: 1 px every 200 ms.
- Word: fall 160 ms ease-in from y = -40 to y = 22; squash 45 ms (baked at 0.84 height); settle +3, -3, +1 over 140 ms; shine 12 frames x 30 ms, starting 80 ms after the hit and repeating every 2.4 s.
- Shake: impact 6 art px over 650 ms (quadratic decay, vertical bias); crown 3 px over 260 ms; word 4 px over 380 ms; panel arrivals 2 px over 150 ms; thud 4 px over 300 ms.
