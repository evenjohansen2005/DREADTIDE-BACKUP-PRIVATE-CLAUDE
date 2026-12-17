# SEA KING: THE ZOOM OUT (brief 037, toy-maker, 2026-12-14)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/art/seaking/index.html (`?k=leviathan|angler|turtle`, `&at=ms`). Keys 1 2 3 switch, space pauses.
Files: `index.html`, `toy.js` (scene, script, camera, deck fight, HUD; every number in `KN`), `kings.js` (the three kings as parts), `sculpt.js` (bakes parts once),
`strip.js` + `strip.py` (strips), `check.js` (fps, errors, tab clicks), `shot.js`, `lab.html` / `labdraw.js` / `labshot.js` (dev views of the parts). Copied from `../../cast/deck/toy.js`: helpers, digits, deck planks and rail, PEOPLE figures.

## What it does (one 34.5 s cycle, pure function of time)
0-8 s deck fight as in DECK (boarders leap from the bow rail, ~1.7 kills/s). 8 s the palette steps darker (4 steps), last boarders jump overboard. 9-12.3 s the camera pulls back 3.1x
(144 -> 450 world px tall): the deck becomes the cutaway deck of a whole ship (stern castle, three masts, furled sails, bowsprit). 11-13.9 s a dark shape passes under the hull.
13.9-16.3 s the king rises (water sheets breaking into drops, splash columns, ship rocks); 16.1 s roar + name; fight: 17 hero slashes (crescents fly ship -> king, big numbers
above the deck), one telegraphed attack at 20.7 s (1.2 s wind with red reticles), hit = 2 px white outline + recoil + squint on big hits, death 3.6 s (eye goes dark, sinks, coins);
zoom back in, loop.
- SERPENT "THE HORNED DEEP": horned head on an S neck, coils across the horizon (behind stern, behind ship, near right). Attack: rears back, throat glows, torrent at the deck.
- ANGLER-KRAKEN "THE LANTERN MAW": the whole scene lit by its lure (parts baked with a point light at the lure), one huge veined eye tracking the ship, underbite of glass fangs, tentacles. Attack: lure flares, tentacle rises over the stern, slams.
- TURTLE "THE DROWNED FORT": scuted rock shell with a ruined fortress (burning windows, cannons, torn flag), hooked beak on a long neck over the bow. Attack: cannon mouths glow, three reticles, broadside.

## How the kings are made
Each king = 7 to 12 baked images (neck/body, head, 3-4 jaw frames, 3 eye frames, pupil, coils/tentacles/flipper, rod + lure), each with a pre-made white outline copy.
`sculpt.js` stamps ellipsoids, sphere-swept tubes, flat webs and blocks into a depth buffer and bakes them ONCE: one light, cast shadows, crevice darkening, palette ramps,
2x2 dither only at band edges, ink where a nearer surface overlaps. Per frame the king is only moved and swapped (no per-pixel work on the king).

## Numbers (check.js, 2026-12-14 ~21:10 UTC)
fps over one whole live cycle, 2 s windows: 844x390 min 60; 1600x900 min 59. Page errors 0, engine errors 0. Boot 3.2-4.0 s (all three kings baked before the first frame).
Tabs: 3 of 3 real clicks switch; tab size 60 CSS px (phone), 113 (1600x900).

## Weakest first
1. Turtle: its head sits behind the ship's masts (mast lines cross the face); the beak still reads a little bird-like; the open mouth is a dark flat wedge.
2. Effects are drawn by code each frame (torrent, splash columns, water sheets, hull shadow, slash crescents): they look the most "made by code" and must become sprite sheets.
3. The ship rocks by canvas rotation at nearest neighbour: 1 px seams in the rails while it tilts. The ship goes dark by a canvas op (Roblox: a pre-made dark copy).
4. Serpent coils still read a little like smooth tubes; the angler's name plate covers its lure during the roar.
5. Phone at DPR 1: the wide view (450 world px in 390 screen px) is downsampled with smoothing. DPR 2+ phones get ~2x.
6. Taps do nothing but the tabs (no tap-to-strike); the fight is scripted.

## Hard to port
Baking (sculpt) is offline work: in Roblox the parts are PNGs (largest ~520x400: split or 1024 sheets). Per-pixel now: water sheets, torrent, splash columns, hull shadow dither,
foam lines, crescents, coin spray, sea glints, palette steps of sky/sea (pre-made per level already as tiles). Light pool = one translucent image (fine). Sea painted again over a body
below its waterline = a sea image in front of the king (fine).

## Not checked
Sound by ear; a real phone; fresh judges (never ranked my own); reduce-shake; long runs past two cycles.

## Fix round (judges' notes, 2026-12-14 ~21:40 UTC)
Water: the white bars are gone. Each part now gets baked water sheets (3 frames + 3 thin frames) that start on its top contour, run down its surface and thin into drops; a baked spray skirt (3 frames) with a foam line where a body meets the sea. Clouds are solid strata, the sky bands solid, the hull shadow a translucent solid shape (no checker).
LANTERN MAW: rim light from the lure (sculpt `rim` option: grazing surfaces facing the light), wet highlights, gill ridges; the title is low over the sea for all kings and blinks out after 1.3 s.
HORNED DEEP: near-black cold green body with pale belly, plates + scars + barnacles, heavier brow with a bone shelf, thin slit pupil, 13 upper / 11 lower longer teeth, dark fins.
DROWNED FORT: head 1.75x and drawn IN FRONT of the rigging, narrow pale dead eye, rounded black throat (no wedge), armoured neck knobs, cold teal fire in the fort, heavier cannons aimed down at the deck.
Numbers: fps min 60 (844x390), 58 (1600x900); page errors 0; boot 3.7-4.4 s (water baked at boot).
Weakest now: the turtle's head covers the hero while it rises (it rises in front of the ship); the water sparkle reads busy on the angler's lower body; the leviathan's mouth inside is still one flat dark-red area; per-frame effects still need sprite sheets.

## Last pass (round-2 judges, 2026-12-14 ~22:05 UTC; Maw and serpent only, Fort parked)
Water: no loose pixels anywhere. Baked SOLID sheets per part (start on the top contour, follow it down, narrow, end in a drop), a solid foam crest at the waterline, solid foam runs, splash columns without dither. Sculpt bakes now use no dither at all (COMMON 26).
MAW body: gill slits with raised lips, pectoral fin, scar ridges, 9 dim cyan light organs on the flank, rim light from the lure + a thin top rim, the right side fades in 4 solid fog steps instead of ending as a blob. Eye, lure, teeth unchanged.
SERPENT: plates of varying size (bigger toward the head, warped, broken by scars), cold moonlight rim on every part incl. the back coil (less fog), a dark body shape under the surface joins coils, foam rings where coils enter; teeth curved and uneven.
Pull-back: sky darkens during it (9.0-11.0 s); the last two boarders jump overboard at 9.1 and 9.5 s with splashes. COMMON 26/27: soft feet shadows; hero drawn after the night overlay (bright) in a warm mast-lantern pool.
Numbers: fps min 60 / 60 (844x390 / 1600x900), page errors 0, boot 4.1-4.6 s.
Weakest: the serpent's back coil is still mostly hidden by the hull, so its foam rings sit behind the ship.
