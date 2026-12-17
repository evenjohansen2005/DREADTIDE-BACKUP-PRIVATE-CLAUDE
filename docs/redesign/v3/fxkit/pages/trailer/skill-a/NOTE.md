# JOB E1 (brief 203): two new skill shots, TIDAL GUILLOTINE and LIGHTS OUT

Built 2026-12-16 by an Opus 5.5 builder. Invented skills for TikTok (not in the game). Code-drawn pixel art, no sound.

## Files
- `index.html?s=guillotine|lightsout[&v=1][&t=<ms>]`: the page. `v=1` = native 1080x1920 (art 216x384 x5), else 1280x720 (art 256x144 x5). `t` = one frozen frame (deterministic). `window.SHOT` = { ready, W, H, S, dur, frame(t), png(t) }.
- `sk.js`: everything. The captain and the boarders come from `shared/people.js` (the avatar maker poses crouch, dash, flurry_a/b/c, stagger, tumble, victory, bust). The world (deck at dusk, sun, rail, lanterns, figures) is drawn 1:1 on a small world canvas and scaled by a whole number (vertical: x3 for Guillotine, x2 for Lights Out; wide: x1); effects, words and numbers are drawn on the art canvas. Words and numbers are Jersey 25, thresholded to whole pixels.
- `films/guillotine-9x16.mp4` (3.8 s), `films/guillotine-16x9.mp4` (3.8 s), `films/lightsout-9x16.mp4` (4.3 s), `films/lightsout-16x9.mp4` (4.3 s). 30 fps, H.264, yuv420p, crf 18.
- `sheets/<same>.png`: a frame every 250 ms with the time printed.
- `film.js`, `sheet.py`: the filming tools.

## Re-film
```
cd "/home/user/Ny mappe/docs/redesign/v3" && (python3 -m http.server 8765 --bind 127.0.0.1 &)
cd "/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/trailer/skill-a"
node film.js guillotine 1 films/guillotine-9x16.mp4 sheets/guillotine-9x16.png   # skill, vertical 1|0, mp4, sheet
```

## Beats
TIDAL GUILLOTINE: 0 captain crouched at the hilt in front of a huge low sun, boarders rushing in, a gold glint on the blade / 0.26-0.76 cut-in band (bust + TIDAL GUILLOTINE!, Tide Breaker's language) while the world drains to one teal colour and the figures turn into dark silhouettes with a rim / 0.86 ONE white frame-wide cut line (one thick frame, then a humming hair line with a glint running along it) / 1.22 the world splits along the line: the halves slide apart with a hard shake, water pours off the cut edge, a stripe of seabed (wreck ribs, anchor, skull, gold, kelp) shows, and a huge gold eye opens down there / 1.56 the sea-blade: a giant water crescent sweeps across / 1.72 white held 3 frames + 2 inverted frames / 1.84 "77,777" slams (gold, Jersey 25, ring), CRITICAL! / 2.30 the halves SNAP back (gold line flash, shake), colour floods back, the boarders' tops slide off along the cut / 2.9 TIDAL GUILLOTINE plate, captain in victory pose.

LIGHTS OUT: 0 a night deck lit only by lanterns, red eyes in the dark, a gold spark on the blade / 0.12-1.26 the lanterns click out one by one (white pop, smoke), the big hanging lantern last / 1.66, 2.00, 2.34 three swings in the black: each blade trail is gold light-painting that lights the figures around it and stays as a glowing scar; small hit numbers / 2.90 the sky tears white (jagged rift) / 3.10 white held 3 frames, then inverted silhouettes / 3.27 every light comes back at once, a gold wash, the boarders blasted off, "88,888" slams / 3.57 LIGHTS OUT plate.

## Improvement rounds (looked at the sheets each time)
1. Vertical figures were too small at a 2x world: Guillotine's vertical world went to 3x (captain ~45 % of the frame height).
2. The one-colour mapping turned the figures into teal mush, then into one black blob: figures now use a 4-tone dark ramp with a teal rim; the cut-in text overflowed and was resized; the rigging line and sail block were removed from the vertical; the boarders' split was simplified (tops fly off, bottoms drop, dust).
3. Lights Out was too dark and the trails were thin and off-centre: albedo now uses lit wood, stronger lantern pools, red eyes from frame 0, thick gold trails with a dithered halo, the third swing is a giant arc across the sky; hit numbers no longer overlap; per-lantern rings at relight removed; the vertical was recomposed (figures higher, a big hanging lantern centre-top).

## Honest weak points
- Lights Out 16:9: the figures are small (58 of 144 px) and the dark middle (1.3-2.9 s) reads as mostly black with gold arcs; it works on a big screen, less at phone size. The vertical is better.
- Guillotine vertical: during the mono phase the three figures overlap into one crowd (the world is only 72 px wide); the shapes read by their rims, not clearly as three people.
- The first frame of each number slam is drawn white at 2x and clips at the frame edges (intended as an impact frame, but it is cropped).
- The last ~0.9 s of both shots is a hold on the number + plate (no new event); trim it in the edit if the cut needs pace.
- The sky tear in Lights Out reads as a jagged white band (more lightning than a "tear").
