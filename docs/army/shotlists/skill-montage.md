# SKILL MONTAGE: "30 skills in 30 seconds" (editor list, 2026-12-16)

**Idea and length:** 30 skill moments, exactly 1.0 s each, each cut on its single best impact window (never the wind-up), colour and direction alternating every shot, then "WHICH ONE IS YOURS?" (1.5 s) and the DREADTIDE logo (3 s). **Total 34.5 s**, vertical 1080x1920. (The 12-25 s short rule in the brief is broken on purpose: this job is "30 in 30".) Three strongest: shot 1 (0 s, AURORA GLAIVE), shot 16 (15-16 s, MAELSTROM BREAKER), shot 30 (29-30 s, SKYFIRE SALUTE). Loops: the logo hands back to shot 1.

All paths under `docs/redesign/v3/fxkit/pages/fight/lab/` (S = `swarm/`). Every strip below was opened and looked at. Source clips are filmstrips: "window" is the clip time in ms (printed under each tile) to render, retimed to fit 1.0 s (hold the last frame of the window, small push-in, no wind-up frames). Crop centres are my estimates from the strip tiles (game frame 1280x720, a 9:16 window is 405 px wide): check each in the real clip. CROP c=N means the 405 px window centred on x=N; where the damage number would be clipped, put the number big in the top band instead. Every gameplay shot carries a small "in development" tag bottom-left. Numbers shown are the lab clip's own damage numbers; no LUCK or odds are claimed anywhere. Skill names and tier words are as printed in the labs (the dojo skills are lab concepts).

## SHOT TABLE
| # | s | source (file + window) | framing | on-screen text | sound | why |
|---|---|---|---|---|---|---|
| 1 | 0-1 | S/m4-weapons/strips/aurora.png 1050 -> 1322 ms | CROP c=600 for the bands, hard cut to FULL+BANDS for the 1322 card | AURORA GLAIVE / MYTHICAL / "THE SKY FALLS." | Sub boom on frame 1, a glass chime on the card | Whole sky turns teal, purple, pink: the most extreme frame, scored 10 |
| 2 | 1-2 | S/s1-blades/strips/needleF.png 1705 ms (black frame, cyan silhouettes, gold 24000) | FULL+BANDS (frame is already black) | NEEDLEPOINT 24000 | Single sharp tick then bass hit | Biggest number so far on pure black, huge contrast after the colour burst |
| 3 | 2-3 | S/s1-blades/strips/keelF.png 1600 -> 1700 ms | CROP c=700, number 12800 in top band | KEEL BREAKER 12800 | Heavy whoosh + slam | Gold crescent hits the boss up and to the right, amber |
| 4 | 3-4 | S/s3-element/strips/lighthouseF.png 1240 -> 1370 ms | CROP c=1000 (moon and pillar), 11000 in band | LIGHTHOUSE 11000 | Rising tone, slam on the pillar | Vertical white pillar through a ringed moon, dark navy, breaks the amber |
| 5 | 4-5 | S/m4-weapons/strips/comet.png 1950 -> 2220 ms | CROP c=560 | COMET FLAIL 999 | Fire roar hit | Blood-red sky, fire pillar and gold ring, mythical |
| 6 | 5-6 | dojo/strips/skill_stormcall.png 620 -> 860 ms (cream silhouette 600, then gold ring) | FULL+BANDS | STORM CALL 600 | Thunder crack | Cream flash silhouette, violet lightning: light/dark flip |
| 7 | 6-7 | dojo/strips/skill_sunfangcleave.png 430 -> 750 ms | FULL+BANDS | SUNFANG CLEAVE 640 | Gold chime into low hit | Giant gold-white pillar vertical, warm |
| 8 | 7-8 | S/s3-element/strips/bilgeF.png 1270 -> 1345 ms | CROP c=900 (geyser, boss flung up right) | BILGE FLOOD 1440 | Water burst | Teal water column, boss thrown across, cold colour |
| 9 | 8-9 | dojo/strips/skill_thousandpetals.png 550 -> 790 ms | CROP c=520 (pink slash bursts on the left) | THOUSAND PETALS 520 | Fast shimmer slice | Green night, pink slash sparks, left-to-right motion |
| 10 | 9-10 | S/s3-element/strips/lodestoneF.png 1255 ms (970 ms moon-anchor as the first 0.3 s) | CROP c=900, 1680 in band | LODESTONE 1680 | Anchor clank, dust | Anchor drops out of the moon: downward direction |
| 11 | 10-11 | dojo/strips/skill_eclipse.png 1328 -> 1562 ms | CROP c=640 then cream flash | ECLIPSE | Low swell then crack | Purple night, red-ringed eclipse moon, star burst into cream flash |
| 12 | 11-12 | S/s1-blades/strips/moonwellF.png 2120 ms | FULL+BANDS | MOONWELL 9877 | Ring boom, sparkle rain | White ring edge to edge, debris spray, mythical |
| 13 | 12-13 | S/s3-element/strips/hourglassF.png 1380 -> 1840 ms (boss tumbling in glass, then 9600) | CROP c=900 then FULL+BANDS | HOURGLASS 9600 | Sand rush then slam | Sepia, boss trapped in the glass |
| 14 | 13-14 | S/s2-body-powder/strips/deadeye_s.png 1264 ms (red starburst 999) | CROP c=640 | DEADEYE 999 | Gunshot, ringing silence | Red starburst, enemy knocked back; epic purple tag |
| 15 | 14-15 | dojo/strips/skill_abyss.png 620 ms (yellow eye, ABYSS LEVIATHAN!) | FULL+BANDS | ABYSS LEVIATHAN | Deep drone riser (starts here) | Dread beat: yellow slit eye on navy before the big one |
| 16 | 15-16 | dojo/strips/skill_master.png 1852 -> 2272 ms (cream flash, blue sword, then MASTER 91308 ring) | FULL+BANDS | MAELSTROM BREAKER / MASTER 91308 | Riser cut to silence 0.1 s, then the biggest hit of the cut | Mid-point spike: cream flash into blue vortex pillar and gold ring |
| 17 | 16-17 | S/s6-ultimates/strips/glassS.png 800 ms (portrait cracks, FOURTH WALL!) | FULL+BANDS (letterboxed card) | FOURTH WALL | Glass crack | Screen itself breaks, slate and salmon, new colour |
| 18 | 17-18 | dojo/strips/skill_shadowmaw.png 520 ms (zoomed close-up) | CROP c=640 (already a close-up) | SHADOW MAW 300 | Low growl, thud | Purple blow, pre-zoomed, intimate after the card |
| 19 | 18-19 | S/m6-rewards/strips/egg_hatch.png 3890 -> 4110 ms | CROP c=620 | TIDE WYRMLING / MYTHICAL | Egg crack, bright stinger | Pink radial burst, a creature appears: different kind of moment |
| 20 | 19-20 | dojo/strips/skill_twincyclone.png 787 -> 977 ms | CROP c=560 | TWIN CYCLONE 280 | Pixel crunch | Enemy shatters into pixel blocks mid-spin |
| 21 | 20-21 | dojo/strips/skill_frostbloom.png 540 ms | CROP c=520 | FROST BLOOM 160 | Ice crackle | Ice-blue spikes erupting vertically, cold |
| 22 | 21-22 | S/s4-strange/strips/seamF.png 1860 ms (rift with bat), crop excludes the coin counter | CROP c=600 | SEAM RIPPER | Rip + low hum | Deck tears open to a starry black rift |
| 23 | 22-23 | S/s4-strange/strips/diceF.png 2890 ms (gold 5500 over dice) | FULL+BANDS | LOADED PIP 5500 | Dice clatter, coin burst | Gold on amber, coin burst, a different mood |
| 24 | 23-24 | S/s5-beast/strips/serpentS.png 1285 ms | CROP c=1000 (serpent against the moon) | SEA SERPENT | Roar | Teal serpent rearing, jaws open, scale |
| 25 | 24-25 | S/s2-body-powder/strips/bombjuggle_f.png 2570 ms | CROP c=720 | BOMB JUGGLE 2400 | Explosion | Fire column in a gold ring on a blood-red screen |
| 26 | 25-26 | S/s5-beast/strips/chimeraF.png 2563 -> 2895 ms (10000 then 99999 over whale splash) | FULL+BANDS | CHIMERA SHIFT 99999 | Whale boom, splash | Turquoise sea, huge splash, scale jump |
| 27 | 26-27 | S/m4-weapons/strips/frameblade.png 1050 -> 1524 ms (sepia shift then 50968) | FULL+BANDS | THE FRAME / CALAMITY 50968 | Paper rip, heavy clunk | Calamity tier: sepia snap, golden pole, 50968 |
| 28 | 27-28 | S/m6-rewards/strips/sky_tear.png 2760 -> 3040 ms (crimson pillar, sword rising, MYTHICAL! DAWNSPLITTER) | CROP c=360 (the pillar is left of centre) | DAWNSPLITTER / MYTHICAL | Choir note + pillar hit | Crimson pillar of light, sword in the sky |
| 29 | 28-29 | S/s1-blades/strips/lanternF.png 350 -> 865 ms (black outline monster, white laser, then 4800) | FULL+BANDS | LANTERN SNUFF 4800 | **Silence** from 28.5 s, no music, a single thin whistle | Dark pre-peak: the quiet frame right before the last hit |
| 30 | 29-30 | S/s2-body-powder/strips/skyfire_f.png 2690 -> 2890 ms (99999 with firework bursts and the dotted anchor) | FULL+BANDS | SKYFIRE SALUTE / MYTHICAL 99999 | Biggest boom of the cut, firework crackle | Pink and blue fireworks, 99999: loudest end of the numbers |
| Q | 30-31.5 | Freeze on shot 30's dotted anchor firework | Text card centred | WHICH ONE IS YOURS? | Music tail |  |
| L | 31.5-34.5 | LOGO REVEAL 3 s | | DREADTIDE | Logo sting (loop frame back to shot 1) |  |

**Voice (8 words in total):** "Thirty skills. Thirty seconds." (low, calm captain, over shots 3-5), then silence for the middle, then "Which one is yours?" over the end card (30.2 s).

## First 2 s frame by frame
- 0.00-0.20 s: AURORA at the 1050 ms frame, NOT the wind-up: teal wave, purple band and pink band cover the top half of a night ship, hero holding the glaive up. Sub boom on frame 1.
- 0.20-0.55 s: push-in on the bands (nothing static).
- 0.55-1.00 s: hard cut to the 1322 ms letterbox card, glaive on a teal sky, "THE SKY FALLS." in the band.
- 1.00-1.12 s: black cut. 1.12-2.00 s: NEEDLEPOINT black frame, two cyan silhouettes and gold 24000; the digits stamp on the beat.

## Where I expect a swipe, and the fix
1. 0-1 s: the hook must beat the scroll: first frame is the sky already full of colour, a 10-scored card, not the wind-up.
2. 3-4 s and 8-9 s (small impacts after huge ones): every cut changes both hue and direction, and the number goes in a big band.
3. 14-16 s (mid-clip drop): shot 15 is a dread eye, then the strongest shot lands at 15-16 s with a riser into one beat of silence.
4. 20-22 s (smallest numbers, 280 and 160): Twin Cyclone (pixel shatter) and Frost Bloom are visual shots; 23 s onwards numbers climb again (5500, 2400, 99999, 50968) so the end feels steeper.
5. 28-29 s: the silence is the plan, not a gap: the black Lantern Snuff frame still holds a laser line and a monster outline.

## Weakest second
21 s: FROST BLOOM, only 160 and a small ice spike. If it fails in review, swap it for RISING DRAGON or the Comet "CAUGHT A COMET." card.

## Three runner-ups
1. Belltoll Hammer, S/m4-weapons/strips/belltoll.png 790 -> 990 ms: gold shockwave ring "DONNNG" (number only 180, replaced by Moonwell).
2. Rising Dragon, dojo/strips/skill_risingdragon.png 630 ms: cyan crescent lifting the foe, 140 (small number).
3. Comet Flail "CAUGHT A COMET.", S/m4-weapons/strips/comet.png 908 ms: red letterbox card with comet (good tie to fishing; can replace shot 5 if you want a story beat).

Also considered but not opened and so not used: Horizon Cut, Orbit, Porthole, Looking Glass, Barrel Bowl, Lantern Shade (scouts flagged thin or I ran out of room); worth a look in a second pass.
