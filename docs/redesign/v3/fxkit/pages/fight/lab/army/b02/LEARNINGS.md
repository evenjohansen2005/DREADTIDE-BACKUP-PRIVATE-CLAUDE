# b02 LEARNINGS (for army round 3). LEGENDARY, focus FREE (the sky): "THE SKY ANSWERS"
Opus 5.5, 2026-12-16 18:41 UTC. Film: `film.mp4`, 10.57 s, 30 fps. All times are in film.mp4.

## What I tried, in order (6 filmed versions)
1. **v1 (10.8 s): the whole structure worked on the first film** (flare, tilt up, glow, opening, ship, salute, crown on the chain, tilt down, crowning, word). Faults found by LOOKING at the frames:
   - **The galleon was a flat yellow blob.** I drew the hull, then ran a `source-atop` gold fill over "everything above y=76" to colour the hull top. That pass also painted every SAIL gold. Gold hull plus gold sails on a gold sky = no picture.
   - **The glow before the opening read as an EYE**: concentric ellipses around a small dark hole (the dusk sky showed through). An eye in the clouds says kraken/MYTHICAL: a false promise. Caught on the watch sheet at 2.0-2.8 s.
   - The fireworks were 1 px dots: confetti, not bursts. The crew (14x24 art) read as stick figures.
2. **v2: the ship rebuilt as separately outlined PARTS** (masts, jib, 6 sails, 6 yards, hull, flags each baked on its own canvas with `finish()` = a 1 px #3A1A06 outline, then stacked). The hull became dark wood (#6A3414 / #8A4A1C / #4A220C) with gold trim bands, glowing gun ports (#FFB43C) and cream stern windows; the sails cream with a #FFDD98 / #F2B860 right-side ramp; the heaven sky got a rose top (#A84A6C) for depth. **This is the version where the ship became the picture.** The glow became lumpy shapes, with heaven visible through the hole (no dark centre, so no eye). The crew became chunky 18x28 silhouettes with tricorn hats and a gold rim on the top and sides.
3. **v3: the salute made readable.** The bursts moved fully on screen (one was at screen y -26 in v2), grew from 30 to 44/48/62 px, and draw solid 2 px streaks from the centre while expanding (dots read as confetti), with a 4x4 dark-orange (#C8601A) outline on each head so cream shows on a light sky.
4. **v4: the hush shortened.** The flare-hits-cloud to opening gap went from 850 to 620 ms (all later beats 230 ms earlier). The strip on the opening then showed two faults: on the opening frame the bottom strip of the frame and the near clouds snapped from dusk to gold at once, and dark puffs clumped in the centre of the still-tiny hole. Also, cubic ease-out did ~150 px of a 360 px opening in 3 frames: too fast to process.
5. **v5: heaven clipped to the hole** (`ctx.ellipse` clip of radius r+14 until the opening ends), puffs only once r > 24, and the opening in TWO stages: the tear (0 to 32 px, ease-out, 220 ms) then the burst (to 360 px, ease in-out, 440 ms). The strip now reads frame by frame: rip, gold-rimmed ring of torn cloud, burst, the ship sails in.
6. **v6 (final): EPIC's purple motes in the establishing shot** (killed by the flare), and the departing far ship enters from behind the cloud floor at the right, clear of the word (in v5 it popped into the middle of the sky and slid behind the "Y").

## What WORKED (and why)
- **A guest from the sky is a new KIND of event without a new colour.** The ship (3.0-4.5 s) is a picture nobody has seen in the climb: sun disc, cream sails, dark hull, beam below, cloud floor. It is pirate-specific, so it reads as THIS game's heaven, not a generic jackpot.
- **Call and response gives the upgrade a cause.** One flare goes up; the sky answers with three shots and a gift. The player sees WHY the chest upgrades: it was given a crown by someone.
- **One continuous camera line ties it together:** flare UP -> hole -> sun -> beam DOWN -> crown on the chain DOWN -> chest. Both tilts are one move each (124 art px in 950 ms up, 1200 ms down), and the crown stays near the same screen height while the world slides, so the eye never loses it.
- **Separately outlined parts** are what make a complex procedural sprite read. One outline around the whole ship fused the sails into one shape.
- **Contrast inside a single-colour tier:** a dark-wood hull and a rose sky top keep a gold tier from becoming one orange smear (a08's "4.4 s of gold" fatigue). The dark hull is the "one thing that is NOT the tier colour" (lesson from a05).
- **The two-stage opening** (a slow tear, then the burst) reads at 30 fps. A single ease-out did not.
- **One crown sprite from start to end** (lesson 11): the crown drawn over rung 5's own crown means the crown you watched come down is the crown that stays.
- **One pixel size, cheaply:** everything is on the 320x180 shot canvas, presented once at 4x; the word is baked at art resolution; all shapes go through my scanline `poly()` and row `disc()` (no anti-aliasing). Bakes use getImageData once in init; per frame there is none.

## What FAILED or is still weak (honest)
- **The weakest stretch is 0-950 ms.** The establishing shot is a chest on a dusk deck with small purple motes and a 1 px seam glow; motionlint calls 167-633 ms still. Round 3 should open on the low-ladder's last seal (a11/b11) or the luck stream (b12) instead of an idle chest.
- **The crown is small next to the ship** (27x23 art = 108x92 screen). In heaven it reads as a trinket under a giant ship; it only reads as THE crown once it is over the chest. A bigger crown (40x32 art) would sell the gift.
- **The crew are silhouettes, so they cannot react with faces.** The cheer (arms up, 2 frames) reads, but nobody looks up in awe while the crown comes down.
- **The salute bursts are still medium-sized and at the edges.** They are clear in the strip, but they do not stop the heart; the third (62 px) is the only one that feels like a celebration.
- **The pre-opening glow (2.0-2.6 s) is OK, not great:** soft lumpy light behind a flat cloud ceiling. The ceiling texture (discs on a flat fill) has no form; it looks like wallpaper.
- **The hold after the word (7.6-10.2 s, 2.6 s)** has motion (motes, cheering, the far ship, parting clouds) but no new event. It is a good end card but long for a set piece that hands off to MYTHICAL or the weapon.
- **Not tested inside the climb:** whether a 10.6 s LEGENDARY is too long when MYTHICAL follows. If MYTHICAL follows, it should cut in at the crown's contact (7.16 s) and eat the sun (a07/b03's eclipse would fit perfectly: the sun the ship came out of goes black).

## What surprised me
- **A single `source-atop` pass can repaint parts you did not mean to touch.** Composite passes on a multi-part sprite must run on that part's own canvas.
- **"Eye" is the default reading of concentric rings around a dark centre.** In a game where MYTHICAL has the kraken's eye, any ring-and-dot shape in the sky is a false promise. Put LIGHT in the centre, never dark.
- **The ship cost less than the crew.** The ship is about 60 lines of procedural parts and reads at once; the 18x28 crew silhouettes took two tries and still only read as "people".
- **The sun behind the ship works as a halo for free.** The ship sits inside the sunburst a08 built, so a08's picture survives as the background of mine.

## 3 things the next army should try for LEGENDARY
1. **Merge mine with b01 at the right joint:** b01's chest rises into heaven; the ship could be WHAT IS UP THERE (the chest is lifted aboard the golden galleon, crowned on its deck by a captain of light, and lowered back on the chain). Rule 6 holds and both stories get their best picture.
2. **Make the crown the size of a reward** (40x32 art at 4x = 160x128 px) and give it a 3-frame turn on the chain as it comes down (front, 3/4 flat, side), so it catches the light like a coin.
3. **Feed the ending into the next tier:** if MYTHICAL follows, cut at the crown contact and let MYTHICAL eat THIS sun (the galleon's sails go black against an eclipse and it flees). That makes lesson 5 (each tier destroys the last tier's symbol) a story.

## 3 things the next army should never do
1. **Never run a `source-atop` colour pass on a canvas that holds more than one part** of a sprite. Bake each part on its own canvas, outline it, then stack.
2. **Never put rings around a dark centre in LEGENDARY's sky** (or anywhere before MYTHICAL): it reads as an eye and promises the kraken.
3. **Never open a reveal with a single cubic ease-out over ~400 ms.** Most of the change lands in 3 frames and the brain gets a cut, not an opening. Use a slow first stage (a tear, a crack, a breath) and then the burst.

## Numbers worth reusing
- Canvas 320x180 at 4x. Chest bottom at art y 170, chest centre x 160. Horizon at art y 112, rail 124-131, planks 131-180.
- Camera: up 124 art px in 950 ms (ease in-out); down 124 px in 1200 ms. The sun at world (160, -64); in the up view it sits at screen y 60.
- Galleon: 168x118 art. Masts at x 46/84/124 with tops at 14/0/20. Sails (centre x, top, height, width): (46,22,18,26) (46,44,20,32) (84,8,22,30) (84,34,26,42) (124,28,14,22) (124,46,11,26), bellied 5 px to the bow. Hull points: 10,64 22,68 40,74 116,72 118,58 150,54 156,62 150,82 136,100 46,102 26,92 14,78. Sail ramp #FFF1C2 / #FFDD98 (from 60% of the width) / #F2B860 (from 84%); hull #8A4A1C / #6A3414 / #4A220C with gold bands at rows 58, 75-77 and 89-90.
- Heaven sky, 14 bands top to bottom: #A84A6C #BC5868 #CE6862 #DE785A #EA8A54 #F49E54 #FBB45A #FFC462 #FFCA6A #FCBC62 #F6AA5A #F09A54 #E8884E #DE7A4C, with a 2-row checker between bands. Sun discs r 72/56/42/32: #FFD47A #FFDC8C #FFE6A6 #FFF1C2. Rays: 14 wedges, cream at alpha .28, stepping 0.012 rad every 90 ms.
- Opening: r = 2 + 30*easeOut(0..220 ms) + 330*easeInOut(160..600 ms), ellipse y-scale 0.8, lumpy radius 1 + .12 sin 3a + .07 sin 7a + .05 sin 13a; rim gold at +5 px, cream at +2 px.
- Salute: shots 350 then 250 ms apart; shell 160 ms; burst radius 44/48/62; streaks 2 px; heads 2x2 cream in a 4x4 #C8601A; fall 0.00006*(t-300)^2 px after 300 ms; gone by 1.1 s.
- Crown: 27x23 art incl. outline. Hover 800 ms with a 1 px bob, released 400 ms before the drop, drop 16 px ease-in in 140 ms, impact 2 frames (34 ms #FFD23C with #E8921E rays and a #2A1206 silhouette, 33 ms #2A1206 with #6A3A10 rays and a #FFF1C2 silhouette), shake 5 art px over 520 ms.
