# skill-d (brief 244): GHOST FLEET: AWAKENED, LIGHTHOUSE, ANCHOR RAIN

Made 2026-12-17 by an Opus 5.5 builder. Invented skills for TikTok (not in the game), built to copy Ghost Fleet's QUALITIES (lesson 45):
one idea readable in 1 s, a picture that fills the sky, stacking hits (xN) then one mega hit and one big number, an own colour, a hook frame, an ending beat.

## What changed against skill-b (its two weak points fixed)
- `kit.js` (copy of skill-b's) has an optional CAMERA: `o.cam(t) -> [z, cx, cy]`, z = 1 or 2 only (whole-number scale, hard cuts), plus `o.overlay` for screen text. Every skill CUTS IN 2x on the captain when he acts (0.4-0.5 s), so he is not tiny in 9:16.
- `skd.js` (shared): 5 boarders SPREAD over the deck (3 front) and the rail bar (2 back, higher); every hit lands on a different one than the hit before and pops its OWN number at that spot (short life, no pile); ONE running total + xN at the top; the hit values ADD UP exactly to the total before the mega hit; the mega adds the rest (`SKD.split`).
- `quick.js`: a fast sheet (one frame every N ms) without filming: `node quick.js <page> <out.png> [--v] [ms]`.

## The three skills (9:16 beat times in real seconds; hit-stops included)
- **GHOST FLEET: AWAKENED** (5.2 s, `ghost-fleet-awakened.html`, green on dusk). 0.0 hook: five ghost galleons, gunports flaring, comets in the air. 0.15-1.33 twelve hits (x12, 177,777). 1.42-1.95 2x on the captain: AWAKEN! 1.95-2.15 the ships streak into a ball of ghost light; 2.15 MERGE: one colossal flagship (skull sail, two gun decks, skull figurehead) fills the sky. 2.48-2.95 it tips bow-down and RAMS through the boarders. 2.95 mega: 2 inverted frames, 140 ms hit-stop, green pillar, planks of ghost light. 3.0-3.56 count to **777,777** (slam 3.56). 3.6-5.2 the flagship's ghost rises back and burns away from the keel up (the sequel's echo of the original ending).
- **LIGHTHOUSE** (4.8 s, `lighthouse.html`, warm white-gold beam, the dusk drops a step darker). 0.0 hook: a red/cream lighthouse bursting out of the sea beside the ship (ragged water column, spray), lamp igniting. 0.06-0.7 the beam swings down out of the sky. 0.7-1.9 it sweeps the boarders left to right, accelerating: 13 hits (155,555). 1.9 it STOPS on the last one (the Drowned Captain), narrows, lifts him. 1.98-2.36 2x: FOUND YOU! 2.70 he explodes into light (inverted cream frames, gold rays). Count to **555,555** (slam 3.28). 3.5-4.8 the beam swings up, the lighthouse sinks back into the sea.
- **ANCHOR RAIN** (4.8 s, `anchor-rain.html`, cold iron blue + yellow sparks). 0.0 hook: iron storm sky, cloud lid, dozens of anchors on chains falling. 0.12-1.70 fourteen counted anchors land on boarders and the enemy ship (CLANG sparks, each yanked back up by its chain) + 52 more into the sea/enemy deck (188,888 x14). 1.78-2.18 2x: THE BIG ONE! 2.18 a shadow spreads, a GIANT anchor drops on a fat chain; 2.60 slam (inverted frames, spark fountain, planks, deck crack, boarders flung). Count to **888,888** (slam 3.19). 3.2-4.8 the giant anchor stands in the deck, the enemy ship tips and sinks.

## Files
`kit.js`, `skd.js`, the three pages, `index.html`, `film.js` (URL now follows the folder name), `sheet.py`, `quick.js`.
`films/<skill>-9x16.mp4` (1080x1920) and `-16x9.mp4` (1920x1080), 30 fps; `<skill>-<fmt>-sheet.png` (a frame every 250 ms).

## Re-film
```
cd "/home/user/Ny mappe/docs/redesign/v3" && (python3 -m http.server 8765 --bind 127.0.0.1 &)
cd "/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/trailer/skill-d" && export NODE_PATH=$(npm root -g)
for s in ghost-fleet-awakened lighthouse anchor-rain; do node film.js $s.html films/$s-9x16 --v; node film.js $s.html films/$s-16x9; done
```

## Passes (looked at the sheet each time)
- Ghost Fleet: Awakened. 1: worked first time but the ram was invisible (ease-in put all motion in the last 100 ms) and early hit numbers piled up. 2: ram on a power-1.7 curve + 3 after-images + speed lines (now readable 2.5-2.95); number life cut to 280-420 ms. 3: 16:9: wider flatter flagship (290 px), counter moved under the band. (Restart note: the container restart at 00:08 truncated the page's last line; repaired.)
- Lighthouse. 1: hook frame was a flat light-blue rectangle (the water column); "FOUND YOU!" clipped at the screen edge. 2: water column redrawn as ragged foam strips with white crests; text size cut. 3: the lamp ignites before frame 0 so the hook frame already has the light + water.
- Anchor Rain. 1: anchors too small and thin, chains dominated (the rain read as dotted lines), giant anchor only visible for ~100 ms. 2: counted anchors 30-36 px, rain anchors 12-20 px, rain chains dimmed so anchors pop, enemy ship raised, the giant descends visibly from 2.2 s. 3: "THE BIG ONE!" moved off the counter and resized.

## Honest weak points
- The 2x cut-ins mix two pixel sizes across the video (1x scene, 2x captain); every frame is one size, but it is a camera move the game itself does not have outside its 3x punch-ins.
- Hit numbers in the last third of each stack still overlap a little at phone size (the hits come every 60-80 ms).
- Anchor Rain 16:9 is weaker: the hook frame shows few anchors and they are small; the 9:16 is the good one. The enemy ship is partly hidden behind the boarders.
- Lighthouse: the dark "night" overlay makes the deck darker than the game's normal dusk while the lamp is on (deliberate contrast for the beam).
- Ghost Fleet: Awakened's flagship is skill-b's ghost galleon scaled up (same drawing routine, + skull sail, second gun deck, figurehead): it is a sequel by design, not a new design.
- All numbers are invented.

## Catalogue (clips.json, real: false, src_folder skill-d)
d1-gfa-hook/volley/awaken/merge/ram/number/burn, d2-lh-hook/sweep/found/lock/burst/sink, d3-ar-hook/rain/bigone/drop/number/end (9:16 files).

## Factory videos (docs/videos/loop/factory/skills2/)
skd-01-ghost-fleet-awakened (13-calamity-synth), skd-02-lighthouse (01-hype-trap), skd-03-anchor-rain (02-shanty-stomp). Jessica from 0.05 s, ~9-10 s body + outro, real clip at its best (rg-best-950 / rg-best-keel / rg-boss-slam), never as a weak contrast (lesson 51). All qc PASS, speech ok.
