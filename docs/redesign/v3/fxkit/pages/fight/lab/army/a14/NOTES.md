# a14 THE ARRIVALS: NOTES (army round 1, Opus 5.5 soldier a14, 2026-12-16)

## What this is
One looping film (28.3 s, 1280x720) of the six chest TYPES arriving, each with its own verb, from the smallest to the biggest:
REGULAR is DROPPED, GOLD STREAKS down as a comet, DIAMOND is BORN out of ice, RUBY DESCENDS through a crown of light,
the SEA GIVES the DEEP-SEA chest on a waterspout, and the KRAKEN GIVES its own chest. Every arrival ends on the same CLOSE SHOT
(the chest about 290 px wide) and the type name stamped under it, held at least 900 ms, then a 260 ms fade and a hard cut to the next.

Files: `index.html`, `piece.js` (everything), `make.py` (the six type skins, palette maps of the round-2 chests, run `python3 make.py`),
`type-*.png`, `types-sheet.png`, `film.mp4`, `watch.png`, `strip.png` (36 frames of the kraken's lift and moon silhouette).
Shared art used: the deck layers, round-2 chests r2a/r2b/r2c/r2d (via the skins), `revealkit-art/busts/busts_captain.png` (captain_wow).
The kraken's arm, the eye, the waterspout, the ice shards, the crown of light, coins and all particles are drawn by code at art scale.

## The pixel rule, solved once for the whole piece
Each shot is drawn into a LOW-RES canvas at 1 art px = 1 canvas px, and blown up by a whole factor P (2 = wide, 3 = medium, 4 = close).
So the deck, chest, particles and creatures always share one pixel size per frame, and my own shapes (discs, rings, polygons) are
filled as integer scanline spans: no anti-aliased edge ever reaches the screen. P only changes on a cut hidden under an impact frame,
a 2-frame tinted flash or 2 black frames.

## Timings in film.mp4 (ms)
| type | in film | beats |
|---|---|---|
| REGULAR (2.2 s) | 0-2200 | 100-650 the fall (on twos), 650 THUD: 2-frame two-tone impact (wood-brown/black), 100 ms hit-stop squashed 76%, 6 px shake, dust both ways; 1000 REGULAR CHEST (40 px, warm grey) |
| GOLD (3.0 s) | 2200-5200 | 0-500 gold sky glow; 2450-2850 a gold STAR wakes over the sea (the tell); 2850-3300 it falls as a comet, the chest shows itself only in the last third, with 3 gold afterimages and a sparkle trail (on twos); 3300 gold impact frame, the cut to the close shot, gold dust ring, 3 coins pop from the seams and bounce twice; 3650 shine sweep; 3700 GOLD CHEST |
| DIAMOND (3.7 s) | 5200-8900 | cold light; 5450-6300 frost spreads over the planks from the spot; 5900-7000 eleven ice shards grow out of the deck in a ring (staggered, on ones); 6850-7200 they lean in, a core forms; 7200 FUSE: ice impact frame, the chest is there; the shards burst into spinning fragments, glitter, cold mist breathes off the base; 7550 DIAMOND CHEST |
| RUBY (4.6 s) | 8900-13500 | the camera looks UP; the scene dims; 9150-10050 a crown of red-gold light opens in the sky, a pillar of light under it, motes falling; 9900-11900 the chest is lowered through the crown (it appears out of it), the camera tilts down with it, red glints run round its edge; 11900 it TOUCHES (no thud): 2-frame soft gold flash, cut to the close shot, three red-gold ripples cross the deck; the crown closes; 12200 RUBY CHEST |
| DEEP-SEA (4.7 s) | 13500-18200 | WIDE (P2): the sea darkens; 13700-14250 the sea beside the ship bulges; 14200-14900 a waterspout bursts up with the chest riding a boiling foam crown; 15050-15950 the column arcs over the rail and lowers it; 15750 set down: the column falls as heavy water, spray, a puddle spreads and drains along the planks; 16300 cut (blue flash) to the close shot, dripping; 16500 DEEP-SEA CHEST |
| KRAKEN'S (10.1 s) | 18200-28300 | letterbox thickens; 18200-19100 the sunset dies to night, the moon appears, the sea goes flat and black, a still moon path; 19050-19900 a long curve of lights comes on under the surface one by one; 19950 CUT (2 black frames) to an INSERT: 20150-20850 one huge eye opens in the black water, pale moon-gold; 20800-21700 cut-in: the captain, eyes wide, leaning back; 21300 cut back to wide; 21950-22600 an ARM rises from the sea holding the chest, water pours off it, its suckers light up in sequence; 22550-23350 the chest passes in front of the moon as a black SILHOUETTE with a moonlit rim; 22600-24350 the arm arcs over the rail and sets the chest down gently (1 px dip, a water ring); 24350-24650 the coil around the chest unwinds; 24650-25750 the arm withdraws and sinks; 25000-25900 the eye closes slowly and sinks (the bow); 25500 the night lifts a little; 26100 cut under a moon-cream flash to the close shot in a cone of moonlight; 26400 KRAKEN'S CHEST (64 px) |

## Which of his words it serves
- 155: "BOSS DEFEATED, REWARD : CHEST (Regular chest, Gold chest, Diamond chest, Ruby chest, DEEP-SEA chest, Kraken's chest)" and "stuff that people remember like OMG i want to get that kraken chest". The six types are six different events, not six colours.
- 165: "I didn't feel anything about getting a golden chest really, like how will I know if a golden chest is good, compared to like KRAKEN chest". Every type is a bigger VERB and a bigger WORLD: an object (dropped), light (streak), the deck itself (ice), the sky and the camera (descent), nature (the sea), a living giant plus the crew (the kraken). Length grows 2.2 -> 3.0 -> 3.7 -> 4.6 -> 4.7 -> 10.1 s.
- 157: "if that chest being dropped up by the kraken the chest should look cool, the kraken animation coming up should look really cool, it should feel like a gift is coming". The arm OFFERS: slow, set down gently, a coil that lets go, then the eye closes as a bow. No slam.
- 175 (the storyboard he loved, refs/07): stillness, the eye, the lights in a curve, the captain stepping back, the arm offering the chest, moon backlight, gentle set-down. The ladder insert (shot 3) is left out: it belongs to the type stamp / a10's counter, not to the verb.
- 182: "the kraken tentacle is there at all times". Here the arm enters when it acts and is gone 1.4 s after the chest is down; the eye closes. Things enter, act, leave.
- 164/165 "the chest look tiny" / "Chest is still small": every arrival ends at P4, the chest about 290x230 px, the biggest it has been.
- 169 "INSANELY fast I cant even process": every type word is held on screen 0.95 s (REGULAR, honest and quick) to 1.65 s (KRAKEN'S) before the fade, and every beat was checked on consecutive frames.
- 171 "THE MOST IMPORTANT IS GOOD LOOKING": hard pixels, one pixel size per frame, outlines, ramps; the whole piece was judged on strips.

## Blueprint (loop 3 A, loop 2 Q34) ideas: used, changed, dropped
- USED: all six verbs as written (dropped/thud, gold streak + coins, crystals grow and fuse, crown of light + descent + ripple, bulge + waterspout + set down + water spills, the kraken delivery beat by beat).
- CHANGED, the KRAKEN'S EYE COLOUR. The storyboard's eye is TEAL. Teal is CALAMITY's colour and must never appear below CALAMITY; a red eye would promise MYTHICAL. Both would be lies at the moment the chest TYPE arrives (THE RATCHET). So the eye is pale moon-gold (#e8d49a, #f0dca0, never the saturated LEGENDARY #FFD23C): the kraken's eye carries the moon. The lights under the sea and the lit suckers are the same moon colour. This keeps the colour language clean for the climb.
- CHANGED, the GOLD STREAK starts as a STAR that wakes over the sea, then falls; the chest is only visible in the last third. A chest flying in from off-frame was on screen for 2 frames in v1 and read as nothing.
- CHANGED, the arm HOLDS the chest by a COIL across its front (a cradle that unwinds), not by balancing it on its tip: that reads in every pose of the swing.
- ADDED, an EYE INSERT (close-up cut on 2 black frames): in the wide shot the eye is 76 art px in a 50 px band of sea and was unreadable.
- ADDED, the MOON BACKLIGHT as a silhouette beat: for 0.8 s at the top of the lift the chest is black with a cream rim ("rarity before identity" from loop 4, used for the type).
- ADDED, the cut-to-close at the end of every arrival, always hidden under an impact or a flash, so the rule "whole-step zooms only under a flash" holds.
- DROPPED: the sky glow in the type colour for REGULAR (honest: nothing special), the "upgrade mid-arrival" (REGULAR struck into GOLD) (no time; it is a good round-2 piece), BOSS DEFEATED (not this piece), the luck counter's first pop (a10's piece).
