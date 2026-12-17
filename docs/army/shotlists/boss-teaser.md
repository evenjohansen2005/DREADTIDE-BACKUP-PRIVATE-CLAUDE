# SHOT LIST: THE BOSS TEASER, "Every boss in DREADTIDE" (editor, 2026-12-16)

**Idea and length:** 22.0 s, vertical 9:16 (1080x1920). Nine bosses and sea kings, one name card each, slamming in every 2 s, rising from a man in a coat to three sea kings, then THE LANTERN MAW last: the screen goes dark except its lure, the lure becomes the DREADTIDE logo, and the logo ends on a red eye opening, which is frame 1 of the loop.

Paths are under `docs/redesign/v3/fxkit/pages/`. Every picture below was opened and looked at.

## Shot table

| # | time (s) | source | framing | on-screen text | voice | sound | why |
|---|---|---|---|---|---|---|---|
| 1 | 0.0-2.0 | `fight/lab/revealkit-art/creatures/preview-scene.png`, the BOTTOM scene (y 1440-2160 of the 1280x2160 sheet): giant red eye, tentacles, red moon, lightning | CROP, window 405 px wide centred x=880 (eye plus right tentacle; native 1280x720 so sharp). Slow push-in 100% to 112%. | top band "EVERY BOSS IN DREADTIDE"; bottom card "THE KRAKEN" (slams at 1.3) + tiny "in development" | 0.3 "Every boss." | one deep boom on frame 2, low drone under it, one thunder crack at 0.9 | the most extreme frame in the library at phone size: one huge eye, nothing else |
| 2 | 2.0-4.0 | `fight/lab/boss1/rest.png` (Harbour Warden idle) 2.0-3.2, then `fight/lab/boss1/strip-death.png` tiles 600/800 ms (he bursts into pieces) 3.2-4.0 | ZOOM on rest.png box x740-1020, y215-515 (280x300) scaled to full width, bands above/below; death frames: CROP window ~230 px wide centred x=640 of the 880x410 tile | "THE HARBOUR WARDEN" + "in development" | none | anchor chain clink on the cut, then a crunch + hit-stop on the shatter | the first boss, a face, the red eye; the shatter gives the shot its second event |
| 3 | 4.0-6.0 | `fight/lab/swarm/m2-bosses/strips/hourglass.png` tile 1 (606 ms, the sand beam) 4.0-4.3, tile 2 (1819 ms, tall purple clock-faced boss) 4.3-6.0 | CROP window centred x=950 (of 1280) | "BARON HOURGLASS" | none | one impact; a ticking clock under it, 2 ticks | tall silhouette, clock face, instantly different from the first two |
| 4 | 6.0-8.0 | `.../m2-bosses/strips/beacon.png` tile 3 (2875 ms): lighthouse on legs, big eye | CROP centred x=1030 | "OLD BEACON" | none | impact; a foghorn blast tail | a lighthouse that walks: pure new-to-Roblox |
| 5 | 8.0-10.0 | `.../m2-bosses/strips/atoll.png` tile 3 (3000 ms) (tile 2, 1800 ms, with the wave crest, as a 0.2 s flash first) | CROP centred x=940 | "GRANDFATHER ATOLL" | none | deep rumble swell under the impact | an island with a face; first real scale jump |
| 6 | 10.0-12.0 | `.../m2-bosses/strips/murk.png` tile 3 (2938 ms): storm cloud with glowing eyes and grin | CROP centred x=900 | "MISTER MURK" | none | impact + thunder | breaks the pattern: the boss is the weather |
| 7 | 12.0-14.0 | `fight/lab/art/seaking/strips/m1.png` (THE HORNED DEEP, 1600x900): sea serpent, open jaws, full moon, tiny ship and hero | CROP window 506 px wide centred x=1150 (head, horns, jaws, neck). Slow tilt down; rain streaks already in the art | "THE HORNED DEEP" + "SEA KING" | 12.2 "Every sea king." | big impact, a riser starts under it | first sea king: the hero is a dot on the deck, so scale reads |
| 8 | 14.0-16.0 | `fight/lab/art/seaking/strips/m3.png` (THE DROWNED FORT): turtle titan with a ruined fort and cannons on its shell | FULL+BANDS (16:9 frame in the middle; it needs the width, and it is the one shot that breaks the crop rhythm on purpose), big name text in the top band | "THE DROWNED FORT" + "SEA KING" | none | riser climbs; impact with a stone-grind tail | biggest thing yet: a whole fort on its back |
| 9 | 16.0-19.0 | `fight/lab/art/seaking/strips/m2.png` (THE LANTERN MAW): 16.0-17.2 eye and teeth, 17.2-17.7 pan left to the lure, 17.7-19.0 dark | CROP centred x=1000 then pan to centred x=640 on the cyan lure (640,210). Edit: a radial mask darkens everything to near-black over 17.4-18.2 and leaves only the lure bulb and its halo, which drifts and pulses. | "THE LANTERN MAW" + "SEA KING" slams at 16.0 and is wiped by the dark at 17.6 | 17.2 "Follow the light." | impact at 16.0 (the biggest one); riser cut at 17.6; **SILENCE 17.9-19.0**, only a faint hum on the lure | the 10/10 frame; the last boss is the dread payoff |
| 10 | 19.0-22.0 | **LOGO REVEAL 3 s** (the lure swells into the DREADTIDE logo). Last frame: logo fades to black and one red slit eye opens, so it cuts back to shot 1 | full 9:16 | DREADTIDE | 19.1 "DREADTIDE." (low, one word) | one low hit on the reveal, then the drone that opens the loop | brand, and the loop |

Voice total: 7 words + the title. Gameplay shots carry a small "in development" in the corner for the whole cut. Cinematic treatments: the lure blackout in shot 9 (an edit of the real art) and the red-eye loop frame; shot 1 is reveal-kit concept art, not a fight screen, and is labelled as such.

## The first 2 seconds, frame by frame (30 fps)
- f1 (0.00): pure black, no sound. Nothing earlier, so the loop's red eye on the last frame of the cut lands here.
- f2-f4 (0.03-0.13): hard cut to the kraken eye at full brightness, with a white-flash overlay fading over 3 frames. Boom. The slit pupil is dead centre-upper.
- f5-f9 (0.17-0.30): the top band "EVERY BOSS IN DREADTIDE" slams in from above. Voice "Every boss." starts at 0.3.
- 0.3-0.9: push-in from 100% to 108%, the right tentacle drifts, the red moon glows.
- 0.9 (f27): lightning, a 2-frame white flash, thunder crack.
- 1.3: bottom card "THE KRAKEN" slams in with a 4 px shake.
- 1.9-2.0: pupil narrows over the last 4 frames, then hard cut to the Warden.

## Where a viewer swipes, and what I did
- **10-12 s (Mister Murk):** a flat grey cloud on a dull frame; the weakest second of the cut. Fix: put the lightning flash and thunder on 10.0, and the grin appears at 10.3 as the hit. If it still drags, swap it for the Hoard (runner-up 1).
- **12-16 s:** two sea-king stills in a row. They are painted stills, not animations. Fix: a different move on each (tilt down on the Horned Deep, FULL+BANDS on the Drowned Fort), a white lightning frame at 13.0, a cannon flash on the fort at 15.0, and a riser under both so they feel like one build.
- **2.0-3.2 (Warden idle):** he mostly stands. Fix: he holds only 1.2 s, with the chain clink, and the shatter lands at 3.2.
- **17.9-19.0 (silence and dark):** the one deliberate near-black stretch. It holds only because the pulsing lure is on screen and the voice line just ended; do not extend it.
- **Source resolution:** the `m2-bosses` strips are 640x360 tiles, so a 405 px crop scaled to 1080 is soft. Recapture shots 3-6 at 1280x720 from the page (freeze at the same ms) before building. The boss1 death strip tiles are 880x410, recapture with `BOSS1.freeze` the same way.

## Three runner-ups
1. **The Hoard**, `.../m2-bosses/strips/hoard.png` tile 3 (2969 ms): gold-brick coin golem with two eyes. Readable and big, but cartoon-bright against a dread cut. Backup for Murk.
2. **Mother Nacre**, `.../m2-bosses/strips/nacre.png` tile 3 (2844 ms): giant clam opening around a pearl. Beautiful, but cute, not dread.
3. **The red eyes in the dark**, `fight/lab/army/b05/watch.png` at 5500 ms: two glowing red eyes on black. The best hook idea by pure shape, but the sheet tile is tiny (240 px wide) and blurs when scaled; it would need re-rendering from the reveal page, which I did not do. (Also left out: Lady Tattersail 2906 ms, a ghost sail with a face; fine, but weaker than the Beacon.)

## Notes for whoever builds it
- No numbers, no damage popups, no LUCK claims, no username: nothing here can be untrue.
- Cut the in-game HUD (coin counter, boss bar) off with the crop or cover it with our bands; the m1/m2/m3 images have a coin counter top right and three part-thumbnails top left.
- The three sea kings are the game's own set (HORNED DEEP, LANTERN MAW, DROWNED FORT).
