# THE KRAKEN'S GIFT (brief 096, 2026-12-15, Opus 5.5 helper). Dev files only; nothing published.
Files: kraken.js (window.KRAKENGIFT), kraken.html (CRADLE | OFFERING | THE CHEST | REPLAY), kraken-*.png (bakes + strips + still).
Run: `cd docs/redesign/v3 && python3 -m http.server 8773 --bind 127.0.0.1`, open /fxkit/pages/fight/lab/chest/kraken.html.
Shoot script (scratch, not in the repo): node shoot.js [cradle,offering] -> 16 frames per variant + chest still + luminance; compose-strip.py makes the strip.

## THE CHEST (sculpt.js bake, no runtime 3D): 100 units wide; 92 art px on the deck (regular chest 70 = x1.31), 46 at fight size, 130 at reveal (2x zoom)
black pearl-shell barrel body (growth lines) + a black SCALLOP dome lid (ribs, wavy lip); the two BANDS are plum tentacles with glowing teal suckers that
run over the lid and down the front, their tips curl into the feet; the LOCK is a beak (two hooked horn mandibles closing over the seam); a coral crown;
one warm pearl in a nacre rosette = the only focal glow (halo + bloom + glint drawn at runtime). Open: lid lifts, bands let go and rise like opening arms, light pours up.
drawChest(ctx, x, y, scale, t, state): scale 1 = 92 px (fight), 2 = 184, 2.83 = 260 px. Bakes cached per width+state (~0.1 s each).

## Beats (ms). cradle: 0 wind dies (flag drops limp, streaks + glints stop, the moon's reflection goes still), sky/sea to teal night by 900;
600 bubbles in a ring + a shadow with glowing spots slides under; 1400 the ship lifts 6 px on a swell, captain staggers back, tentacles rise around and curl INWARD;
2400 the head rises (water pours off), 2750 eye opens, 2950 pupil goes ROUND and wide (gentle), 3500 the lid half-lowers (soft); 3200 a tentacle rises from the sea
with the chest in its PALM (held from below, never hooked over the lid), held high 3800-4400 in a moonbeam, water pouring; 4400-5000 set down centred before the captain;
5000-5450 the arm slides back out; 5200 the head dips (bow), eye closes, 5500-5880 it sinks, the sea closes (ring), wind returns 6000; 5700-6250 the camera pushes in to an exact 2x;
6000 title, 6300 LUCK x60 pill, captain cheers; 7400 end.
offering: same opening; arms rise in a ring; arm A rises from the sea with the chest (2400-3100), holds, passes to B (3700-4100), B to C (4100-4500), C lays it down (4500-5100); the arms dip and sink.

## Numbers (2026-12-15, desk 1280x720): page errors / console errors / failed requests 0 / 0 / 0 both variants; live run 7.40 s; all bakes ~0.8 s at load.
Luminance (art canvas, chest box vs eye box), cradle: from 3.45 s chest max/p98 255/253 vs eye 248/184 (3.45 s), 232/133 (3.9-4.9 s), 233/220 (5.4 s, eye closed); offering has no eye.
## Weak / not done: the beak reads as two horns more than a beak; while held high (3.4-4.4 s) the eye is still the biggest SHAPE though the pearl is the brightest;
the shell is dark slate-teal more than true black pearl (no iridescent hue shift); captain reactions are existing anims (stagger, crouch, victory).
Not judged by fresh eyes. Hard to port: the 2D tentacles are drawn per frame (discs along a path); the chest/kraken are baked PNGs (port fine).

## 099 (2026-12-15, helper 099b): held-up moment, chest model, style pass, HOST CONTRACT. Backups: scratchpad/pre099b/. Checks: scratchpad/b099b/.
- HELD UP 3.2-4.4 s: centred (x 320 art), higher, 1.5x (the 69 px bake drawn at exactly 2x = 138 art px, 4 screen px per px), moonbeam with a bright core + drifting motes.
  The head sinks 62 px and drifts 56 px right/back (holdBack 3.25-5.05 s), uses the new 'low' bake (lid 0.66, head darkened 50%); the eye's light is OFF while held.
- CHEST: ONE hooked beak (single tapered tube, black lacquer, hard highlight; the two horns + jaw are gone); pearl = 3 body tones + pink/teal rim + 1 sharp highlight, no bloom on top;
  shell = true black pearl, flat 3 tones + rose highlight. STYLE PASS (lead's correction): every material 3 tones + 1 highlight, no fbm noise, dark 1-art-px outline,
  drawn only at whole multiples (2x / 4x screen px); only the 0.6 s set-down transit is scaled. pixelgrid.py: fight size 91% PASS (captain 100%), held 93% at grid 4, landed 100%.
- LUCK x10,000. Captain: steps back 30 px with a hop at 1.4 s, looks up ('hit' tick 3) at 2.4 s, shields his eyes ('victory' tick 6) at 4.7 s, cheers from 6 s.
- Blit is 1:1 now (no 1288x728 overscan); the work canvas is 1280x720 with a 2x transform (same pixels as before).
- HOST: see the header of kraken.js. Tested with a fake host (lab deck + chests.js GOLD B + a host captain): 0 errors, done({ chest:'kraken', pos }).
  Hosted, the host backdrop is ONE layer: the kraken is drawn over it and the foreground is re-pasted through a mask (default: the lab's deck-us + deck-deck); other layouts need host.mask.
- Numbers (cradle): live 7.3 s; held 3.45 s chest max/p98 255/241 vs eye box 112/62; 3.9-4.4 s eye box p98 233 is the foam line, not the eye. Full-screen flashes: 0.

## Brief 101 polish (2026-12-15 23:04 UTC). Backups: scratchpad/pre101/.
- THE BEAK: the sculpted tube (read as a question mark) is gone; beakPix() stamps a side-view HOOKED BEAK after the bake: upper mandible curving down over a plum lower one, hook tip bending back, glossy black 3 tones + 1 highlight, a teal rim light on the right (cuts it off the dark shell), 1-px black outline. 16 x 17 for bakes >= 60 px, 8 x 8 at fight size, doubled >= 120 px.
- DRIPS: 2 art px wide, 3-7 tall, foam head, 5 streams (rule 7).
- SET-DOWN in whole steps on beats: 4400 4 px, 4600 3 px (the 69 bake at 1.5), 4800 2 px (landing bake), 1-art-px hop per step, path snapped to whole art px.
- kraken.html ?host=1 = a fake host (lab deck + chests.js GOLD B). pixelgrid: chest reveal size 99%, fight size 95%, the 3-px step 91%.
