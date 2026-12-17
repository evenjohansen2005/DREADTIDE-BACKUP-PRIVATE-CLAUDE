# BUILDER K (brief 209): three NEW skills that are not in the game, filmed as real casts

Made 2026-12-16 by an Opus 5.5 builder. Invented content (owner 203/208: "it just needs to look good"). Code-drawn pixel art, no sound, no voice.
Each clip opens on the skill CARD (kind, name, rarity badge + word, one-line effect) for 0.6 s over the dimmed scene (frame 0 = the card, never black),
then the captain casts it on COMMODORE BRASSWICK (the game's own boss, `PEOPLE.boss('brasswick', 2)`, 190 art px: 60 % of the frame), ending on a huge number and a name plate.

## Files
- `index.html?skill=sea|echoes|double[&v=1][&t=<ms>]`: the page (always 9:16; `v=1` accepted). `t` = one frozen frame. `window.SHOT = { ready, W, H, S, dur, frame(t), png(t) }`.
- `skc.js`: everything. ART 360x640 shown at 3x (1080x1920); the WORLD (sky, sea, deck, figures) is 180x320 drawn at x2; effects/text on the art canvas (Jersey 25, thresholded). Helpers copied from `skill-a/sk.js`. Captain = `PEOPLE.avatar()`; rarity badge = `shared/rarity.js` (variant B, sea objects).
- `films/<skill>-9x16.mp4` (1080x1920, 30 fps, H.264 crf 18, yuv420p): sea 5.0 s, echoes 5.3 s, double 5.0 s. `sheets/<skill>-9x16.png`: a frame every 250 ms, time printed.
- `film.js` (films one skill + its sheet), `sheet.py`, `stills.js` (a quick sheet of chosen ms: `node stills.js echoes out.png 300,1900,3400`).

## Re-film
```
cd "/home/user/Ny mappe/docs/redesign/v3" && (python3 -m http.server 8765 --bind 127.0.0.1 &)
cd "/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/trailer/skill-c" && export NODE_PATH=$(npm root -g)
node film.js sea 1 films/sea-9x16.mp4 sheets/sea-9x16.png      # also: echoes, double
```

## 1. THE SEA STANDS UP: CALAMITY ULTIMATE, "The ocean rises as a wall and falls on every enemy." (5.0 s)
0-0.68 card (navy/teal/foam CALAMITY card, the icon is the wall with the fish) / 0.68 captain casts (open palm) / 1.0-2.5 the horizon itself climbs: a wall of sea rises behind the boss, past the top of the frame, crest of foam and spray, the setting sun glowing THROUGH the water, a wreck and a GIANT FISH lifted inside it; from 1.6 everyone is a backlit silhouette with a foam rim / 2.0-2.3 the fish's gold eye opens / 2.5-3.06 the curtain falls right-to-left, the captain's corner stays an open pocket / 3.06 white frame + navy frame (foam silhouettes) / 3.13 inside the crash: foam churn, the boss tumbling in quarter turns, the captain in an air bubble; the number climbs 0 -> 20,000,000 / 3.42-4.2 the sea drains off the deck (boss visible under the water) into a clear night after the storm / 3.6 OVERKILL! 20,000,000 slams / 3.9 captain's victory pose, the boss soaked with seaweed and a fish on his head, fish flopping on deck / 4.15 plate.

## 2. ECHOES OF THE DROWNED: MYTHICAL STYLE, "Six drowned captains copy your next swing. One is late." (5.3 s)
0-0.68 card / 0.64-1.3 six drowned copies of the captain (sea-green, dithered, legs fading into mist, pale eyes) rise from the sea in a column behind him, rings on the water / 1.48 he dashes and cuts (11,111) / every 170 ms the next copy replays his exact move at its own height on the boss (11,111 each; total climbs at the top) / 2.6 the sixth dashes the WRONG way, stops, "?" / 3.08 turns, charges / 3.26 LATE! 33,333, a triple teal slash / 3.48 99,999 slams / 3.56 every ghost's eyes go red at once (creepy beat) / 3.95-4.9 they sink back one by one, the late one waves goodbye last / 4.3 plate.

## 3. DOUBLE OR DROWN: LEGENDARY WEAPON, "Every hit doubles the next. It does not stop." (5.0 s)
0-0.68 card / 0.64 dash / 0.8 hit 1 does 1 damage (the joke) / 18 hits, accelerating (300 ms -> 46 ms apart), each one doubles: per-hit numbers 1, 2, 4 ... 131,072 grow in size; hit i adds 2^i gold streaks (cap 28) so the boss disappears into a gold storm; HUD at top: total + HIT n xN / 2.7-3.36 the held breath: shake stops, sky dims, NEXT HIT x262,144 blinks, captain hops back and crouches / 3.36 final thrust: white frame, gold silhouette frame, rays / 3.4 524,287 + "x262,144 FINAL HIT" / 3.4-4.1 the boss is launched in an arc over the rail into the sea / 4.06 the splash; later only his helmet floats / 4.2 plate.

## HOW THESE COULD BE IN THE GAME
All three fit the four-card fight (WEAPON, STYLE, FRUIT, ULTIMATE; the player fires them during AUTO). THE SEA STANDS UP is the CALAMITY ultimate: a rare, once-per-boss screen-clearer whose look is the house CALAMITY idea (the sea breaking, navy/teal/foam, entry 161), playable as a 3-s cinematic that ends the stage's wave; the giant fish inside the wall can be the tease for a sea-king boss. ECHOES OF THE DROWNED is a STYLE card: damage = your last swing x (1 + copies), the copies are your own avatar recoloured (so any gear the player wears is copied: free personalisation), and the "late one" is a random bonus crit (1 in 6 casts it is late and hits x3), a little joke players will clip. DOUBLE OR DROWN is a WEAPON card for a skill weapon: a hit chain that doubles per hit until the boss dies or the chain cap (18) is reached; the doubling is the "number goes up and up" luck feeling he loves (entry 153) in fight form; tuning = start at 1 and cap the chain, so it is weak against trash and absurd against bosses. Numbers here are display values, not balanced.

## Rounds (looked at every sheet; real size + phone size)
1. First cut: the card's start flash washed frame 0 white; the fish read as a submarine and hid behind the boss; the crash's air bubble was cut by the left edge; the boss flashed full white at every ghost hit (strobe); ECHOES' name overflowed the card; per-hit numbers clipped on the right; DOUBLE's captain teleported off the right edge and vanished under the gold storm.
2. Fixed: no start wash; the fish redrawn (tail, fin, gill, open mouth, gold eye) and moved left/up into the visible sky; bubble moved in; hit flash = one frame at 50 % white; long names on two lines; numbers clamped to the frame; the captain is redrawn over the storm with an ink outline; ghosts sink BEHIND the rail; red eyes with a dark halo; the slam never starts wider than the frame.
3. Weakest second, fixed once: SEA 2.0-2.8 s was four near-identical frames (the wall had already left the top). The crest now climbs through the frame until ~2.4 s and the fish's eye opens 2.0-2.3 s. DOUBLE: the boss left the frame at 3.5 and the last 1.5 s were empty: he now arcs over the rail in frame and lands in a real splash, helmet floating, clip cut to 5.0 s.

## Honest weak points
- The captain is small (58 world px = 348 screen px) next to a 190-px boss: the scale gap is the point, but he reads as small at 360x640. The cut-in bust of skill-a would help.
- SEA: during the backlit phase the boss covers the middle of the wall; the wall itself is seen mostly above his shoulders. The crash curtain (3.0 s) is a flat slab with streaks.
- ECHOES 1.9-2.6 s: five copies hit in 170-ms steps; at phone size the "copying" reads as a teal crowd swinging, the exact copy is clearer at real size.
- DOUBLE 2.2-2.6 s: the gold storm is noise by design; the per-hit numbers overlap there.
- All numbers are invented and not balanced.
