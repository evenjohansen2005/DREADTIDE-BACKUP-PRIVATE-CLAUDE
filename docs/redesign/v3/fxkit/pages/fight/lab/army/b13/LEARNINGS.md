# b13 LEARNINGS: THE WEAPON v2 (for army round 3). Written 2026-12-16 18:47 UTC by Opus 5.5 (soldier b13).
My judgement from the frames (watch.png, strip.png, contact sheets of single frames), not the owner's.

## Versions (4 filmed, each judged on watch.png + strip.png)
1. **v1**: a13's film rebuilt with a bright painted noon sky, the temper moved into the raised hand (6 px shot), the starforge in its red "ember" state everywhere, the S seal FALLING onto the card, the crew page. Judged: the bright stage and the big captain worked at once; the v5 bands at 55% over the red blade turned it BROWN and muddy (a new colour change, the very fault I was fixing); the falling seal crossed "MYTHICAL / STARFORGE BLADE"; the sword fell into his hand in 2 visible frames.
2. **v2**: the iron state everywhere; the seal stamps by native size steps (2.6 -> 1.0); the fall starts just above the frame. Judged: at 2.6x the seal covered the whole card and left the frame; the grey bands were INVISIBLE on the grey blade (the temper did not read as filling at all).
3. **v3**: the blade goes dark before the temper (the same sprite in shadow) and the light fills it; seal hover 1.6x; shot A re-cropped to open sea (the other ship's hull was a brown block behind the chest). Judged: the temper reads like v5 and like filling; the crew page was static for 1 s (one frame per face); 4 brightness jumps in 0.4 s around the cut + catch.
4. **v4 (final)**: the crew act in two beats (wow -> cheer, jolt, bounce, sparks); the dark frames at the A->H cut removed; a soft first knock at 380 ms (lint: 0 still runs); COLLECT/EQUIP gold-button rule fixed.

## What WORKED, and why
- **A bright stage costs nothing and changes everything.** A painted noon sky (9 stepped blue bands, a pale sun, cream clouds, a lit sea with white glints) + the deck lifted ~12% warm. Mean luminance up to 0.48 vs a13's 0.185. Red (#FF2E63) and gold pop on blue; the night recolour flattened everything into one hue.
- **Put the temper in the hero pose.** One continuous 6 px shot from the catch to the buttons (13.6 s). The sword cannot change look between shots because there is no shot change; the captain is 342 px tall the whole time; POWER is on screen 12 s. The pose and the strength are the same picture, which is exactly 169.
- **One sword = one raster size + one state.** M4.raster at k = 2, iron, used for the silhouette (tinted), the ignite (its own pixels), the catch, the temper and the pose. Every overlay works ON those pixels (a rim, a shadow, a band blend), never a new drawing.
- **The fill needs an empty.** Darken the unfilled blade 60% toward #161428 for 450 ms before the temper; then lit = mix(pixel, band colour by the pixel's own light/mid/dark, 70%). The sprite's shading shows through, the bands read as v5, and below S the dark part STAYS dark on the card: the grade is visible on the weapon itself.
- **The S beat as freeze -> hover -> press.** 2 frames hot cream on dark red, 350 ms grey world with everything stopped except the blade's white-hot wave, the seal hovering at 1.6x over its final spot, then 3 native steps down (1.4, 1.2, 1.1, 34 ms each) and colour snaps back with the stamp. Then 650 ms later the crew page. It reads as a separate event from the climb.
- **Crew acting in two beats.** Surprise (wow) on entry, cheer (tears) at +420 ms with a -5/+2 px jolt and a 2-frame bounce. One beat per face read as stickers in v3.
- **Honesty is built in by construction** (a13's timeline from the grade). Measured: C identical to S until 8833 ms (C pause ends 8830), A until 10067 (pause ends 10040).

## What FAILED, or is weak (honest)
- **The starforge is a plain sword at 6 px.** At k = 2 it is a flat bar with a short point; with the bands it reads a bit like a crayon. The weapon art, not the reveal, is now the weakest picture. A mythical weapon for a 330 px hero shot needs a silhouette with more shape (a curved edge, a crossguard with flair, a gem).
- **The storm knot** (the cloud the lightning comes from) is a few dark blobs at the top edge; it reads as smoke. A proper cloud sprite, or none.
- **The hover seal overlaps the POWER number** by ~10 art px for 350 ms during the freeze.
- **The card slab** (ink glass at 55%) darkens the right 45% of the bright frame. Needed for the words, but it halves the brightness win there.
- **Below S the end is plain** (quench steam + a small seal). Honest, but A should maybe get a smaller beat of its own (a silver flash) so A feels better than B.
- **?tier=LEGENDARY is not designed** (MYTHICAL's lightning and storm; the dark-fill over the lance's red/white stripes looks wrong).

## What surprised me
- The bands I picked to "fill" were invisible on the iron blade: material colours only read as a fill when the empty part is darker than all of them.
- Removing two dark frames at a cut fixed the flash budget more than any effect change.
- The captain at 6 px (342 px) is so big that the sword must be 2x his hand-weapon size or it looks like a toy; k = 2 was the largest that fits 120 art px with the fist raised.

## 3 things the next army should try
1. **A real MYTHICAL hero weapon sprite** drawn for the 6 px pose (60-70 art px long, a shaped edge, a gem in the guard that lights at each letter), then reuse it in every shot as this piece does.
2. **The grade as a light that stays on the card**: let A and S each keep a different living effect on the blade in the pose (A: a silver glint loop; S: white-gold halo + sparks), so the result keeps "breathing" while the player decides.
3. **Merge the crew page into the hero shot** at the same pixel size (busts redrawn at 6 px as small inserts sliding in from the edges), to avoid the k = 6 -> 3 cut and keep the hero on screen during the cheer.

## 3 things never to do
1. **Never blend a grade colour over a sprite of a different hue** (bands over the red blade turned it brown). Fill a neutral sprite, or use pure light (lighten), never a material tint.
2. **Never fill without an empty**: a meter that starts at the same brightness as its filled state does not read.
3. **Never stack a cut flash next to an impact frame**: 2 dark frames at a cut + 2 at the catch = 4 flips in 0.4 s. A plain cut on motion is enough.

## Numbers worth reusing
- Hero shot: 214x120 at 6 px; feet at (60, 114); deck crop (150, 118) of the 640x360 deck; captain victory tick 2 for the catch, ticks 6-10 every 450 ms for the hold; sword grip from M4.grip('victory', tick).
- Sword: starforge, k = 2, fr 0; blade u range U0 = 3.6k + 2 = 9.2 to tip - 1 (about 54).
- Freeze: 2 frames impact (66 ms), 350 ms grey (L' = 40 + 0.62 L, slightly blue), stamp steps 1.6 hover, 1.4/1.2/1.1 at 34 ms, shake 4 px over 520 ms.
- Crew page: 427x240 at 3 px, panels 128x150 with skew +-8..10, 120 ms stagger, slide 150 ms ease-out from +-250 px, overshoot 5 px over 100 ms, cheer at +420 ms; page held 1,250 ms.
- Card: name 984,104 (96 px font, 118 for the first 66 ms); POWER 720,334 at 118 px; seal at art (184, 54); vs 724,420; 1 in N 724-818,486 at 80 px; roll 1,600 ms; buttons at art y 96.
