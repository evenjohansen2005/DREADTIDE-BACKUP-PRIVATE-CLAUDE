# b01 LEGENDARY: ASCENSION + SUNBURST (army round 2; merges a09 + a08)
Opus 5.5, soldier b01. Started 2026-12-16 18:17 UTC, finished 18:46 UTC (times from `date -u`).
Page: http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b01/index.html (loops, 13.1 s). Honest twin: `index.html?outcome=stay` (3.6 s).
Files: `piece.js` (the piece), `index.html` (adds shared/state.js + shared/people.js for the crew), `film.mp4`, `watch.png`, `strip.png` (4400-5567 ms: into the cloud, the impact, the burst into heaven), `versions/v1..v5-watch.png` + `-strip.png` (every filmed version).
Art used: chest/crack/crown/coin/star PNGs copied from a08 (its make.py made them from chestswarm r2a), the busts from `revealkit-art/busts/`, `revealkit-art/world/golden_sky.png` + `golden_deck.png`, the starter's dusk deck, the crew as PEOPLE stage figures (captain = PEOPLE.avatar(), Wren, Brakka, Tide). Code taken from a08 (sunburst bake, panels, word bake, face shot, coins, impact frames, shake) and the idea from a09 (go up; hard-pixel rows). Clouds, heaven, the camera column, the dive and the crew staging are new.

## One pixel size
Every frame is drawn into `STAGE.shot(4)` (320x180 art px) and `STAGE.present(ctx, 4)` once. The deck pictures (640x360) are shown at 1:1 art px, so the deck is seen 2x closer than in the starter (like a08). The chest, crew, clouds, busts and the word are all 4 screen px per art px in every frame.

## Beat sheet (ms in film.mp4)
| ms | beat |
|---|---|
| 0-400 | the dusk deck: EPIC chest floating, the captain and Wren left, Brakka and Tide right, all idle |
| 400-1250 | THE CHARGE (identical for every outcome): tremble 1 then 2 px, 34 pale motes drawn into the lock, 3 lock pulses in purple; 1100-1250 the motes hang |
| 1250 | RESOLVE: gold cracks run from the lock in 3 steps, light leaks rise from the lid (the stay twin exhales here instead) |
| 1600-2500 | REACTION FIRST: the captain's face, gold climbing it from below (a08); from 2280 a shaft of light falls on him from ABOVE |
| 2500 | MATCH-CUT: the same shaft, same screen x, now falling on the chest on deck; 2533 one gold silhouette frame: EPIC becomes the LEGENDARY body |
| 2800-4900 | THE ASCENSION: ONE camera move. The chest hops, then rises on the beam; the crew throw their arms up and drop out of the bottom of frame; the ship, the masts, the dusk sky; the cloud underside (pink-lit lumps) comes down as a ceiling with a gold hole where the beam enters; billows rush past inside the cloud |
| 4900-5000 | IMPACT: 2 frames gold field + dark chest, 2 frames dark field + cream chest |
| 5000-5900 | HEAVEN OPENS on the break frame: the sun disc right behind the chest, the sunburst = the sun's own rays (20 wedges, 6 bands, turning), far cloud islands, a mid bank, a flock of tiny gold birds, the cloud sea in 3 depth rows; the camera is still rising (the sea sinks 46 px and settles); the chest bursts up out of the sea throwing cloud chunks, overshoots, settles; 18 coins burst, then coin rain |
| 5900-6500 | THE CROWN IS BORN IN THE SUN: a cross glint at the sun's core, a dark crown silhouette lights up, floats down, hovers, drops the last 14 px onto the beat; the coin rain keeps the crown's column clear |
| 6500 | CLANK: 100 ms hit-stop, 8 stars, the sunburst pulses |
| 6700 / 7050 / 7330 | THE COMIC PAGE: captain, Brakka, Wren slam in (170 ms back-ease). Each has 3 motion layers: arrives wide-eyed (goldlow "wow" bust), 230 ms later the emotion hits (tears / grin) with a 4 px jump, then a 2-step cheer bounce (170 ms), plus moving tears (2 drops falling on a 480 ms loop) or a twinkle for Wren |
| 7540-7700 | LEGENDARY falls and slams (squash frame, dust, shine) |
| 7700-9250 | the page holds 1.55 s; the word shines again every 2.4 s |
| 9250-9550 | the panels leave the way they came |
| 9550-9950 | THE DIVE: a 8 px lift (anticipation), then the camera DIVES WITH the chest: the cloud sea rushes up past it, sea billows stream up over the lens; the chest never leaves the frame |
| 9950-10850 | under the clouds the world is now GOLDEN: the gold-lit underside, the golden sky, the masts, the golden deck rises; the crew stand with their arms up, looking up; the camera brakes at the deck framing and the chest drops the last 20 px |
| 10850 | LAND: 2 impact frames (gold field, dark crowned chest), 6 px shake, dust; the crew jump (6 px) then cheer in their victory loop with a 2 px bounce |
| 10900-12600 | afterglow: coins rain onto the planks and stay, rising motes, the chest glints, the word stays |
| 12600-13100 | dip to black in 4 hard steps (the loop) |

## His words it serves
- "Every higher tier is a NEW KIND of event" (182) and "legendary and mythical feels somewhat the same" (182): LEGENDARY is the first tier that LEAVES THE DECK. Its place is the sky (round-2 rule 6), its light comes from above, its symbol is the sun. MYTHICAL can eat this sun (a07's eclipse).
- "THE MOST IMPORTANT IS GOOD LOOKING" (171): one pixel size everywhere, hue-shifted gold ramps, lit cloud billows with rims, a heaven with five depth layers.
- "the chest look tiny" (164): the chest is 288 px tall (crowned, 72 art rows at 4x) in heaven, 40% of the 720 screen; EPIC on deck 288 px too.
- "its INSANELY fast I cant even process" and "why did it upgrade" (169): a visible cause chain (cracks -> the face -> the beam -> the gold flash -> the rise), the crown has its own beat, the page holds 1.55 s, the word is on screen 5 s.
- "Nothing on screen without a reason; things enter when they act and leave after" (182): the beam exists while it hauls; the panels leave; the crew are there at the start and are the witnesses at the end.

## Blueprint / brief: used, changed, dropped
- USED (a09): the ascension, reaction first, the crowning, the dive back, golden hour after. USED (a08): the sunburst, coin rain, the 3-panel page, the word as the last of an accelerating drumroll, the crown dropping onto the beat, the coin pile that stays.
- CHANGED: the sunburst is no longer an abstract full-frame pattern: it is the rays of a SUN DISC that sits right behind the chest, so the most a08-like element now has a physical source in heaven.
- CHANGED: the crown no longer comes from off-screen; it is born at the sun's core (heaven gives the crown). a08's lesson "keep coins off the crown" is applied (the rain skips the crown column).
- CHANGED: a08's match-cut (speed lines -> rays) became a new one: the beam that falls on the captain's face is the beam that hits the chest in the next shot (same x, same width).
- CHANGED: a09's heaven arrived 300-650 ms after the cloud break (a flat beat); here the break frame IS heaven (sun, rays, clouds all present on the first heaven frame).
- CHANGED: the dive is a camera dive WITH the chest (the world rushes up), not the chest falling away from the camera.
- ADDED: the crew on deck (PEOPLE figures) from the first frame to the last; they throw their arms up as it rises and are standing with their arms up when it comes back, then jump and cheer.
- DROPPED: wings and halo ring around the chest (a09): the sun disc behind it does the halo's job; wings were a09's hardest art and read as scribbles.
- DROPPED: letterbox in heaven (it would hide the word and the top of the sun).

## Rules check (measured on the final 30 fps dump)
- Big brightness flips (mean luminance change > 40/255): 1633 (cut to the face), 4900, 4967, 5033 (the impact into heaven), 9967 (under the clouds), 10867, 10933 (the landing). At most 3 in any 1 s window.
- No pure white: 0 pixels of #FFFFFF in the page frame at 8000 ms; the lightest fill is #FFF8E0 (the sun core).
- motionlint: 0 still runs >= 400 ms, focal motion mean 22%.
- No getImageData or filters per frame: all bakes run before `window.PIECE` exists (sunburst 72 frames, clouds, panels, word, impacts, crew frames cached on first use).
- HONESTY CHECK: the default film and `?outcome=stay` were seeked frame by frame at 30 fps from 0 to 1700 ms and compared by hash: 38 frames identical (0-1233 ms), the first difference at 1267 ms (the resolve is at 1250). The stay twin: grey-violet wax breath puffs out sideways, the chest sinks 1 px and stays EPIC.
- SIZE CHECK: the crowned chest is 72 art rows = 288 screen px tall at the climax (40% of 720); the target was >= 240.
