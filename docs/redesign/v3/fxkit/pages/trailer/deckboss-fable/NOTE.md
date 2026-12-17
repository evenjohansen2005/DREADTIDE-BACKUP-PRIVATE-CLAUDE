# DECK BOSSES (owner entry 221), Fable 5.2, 2026-12-16 ~23:00 UTC. MOCKUP footage: neither boss is in the game.

His words: "try making some fake content bosses at like regular size, yk the ones we fight on the ship? Like make them REALLY cool ... ominous, feel like a boss".
What this is: two invented bosses at the Harbour Warden's size (about 120 art px; the crew are 58), filmed on the fight page's OWN deck, mast, sky and crew
(bitmaps captured read-only from slice2 by `deck-capture.js`; nothing in slice2/ or src/ was edited). 12 clips: 2 bosses x (boarding, signature attack, stage change) x (9:16, 16:9).

## The five candidates (one line each); built: 1 and 2
1. OLD TOLL: a drowned salvage diver wearing a ship's bell as a helmet; he rings it with a hammer and the sound itself hits the whole crew. BUILT.
2. MOTHER LANTERN: an anglerfish bride in a wet white dress; her lure is a ship's lantern, and whoever stands in its light walks to her. BUILT.
3. CAPTAIN NOBODY: an empty admiral's coat held up by seawater, two coin eyes; steals one of your skill cards and plays it on you. (Dropped: a navy coat and hat reads as a Warden reskin.)
4. THE FIGUREHEAD: a carved wooden mermaid torn off a wreck's bow, walking on her snapped bowsprit; wood cannot be cut, only burnt.
5. BROADSIDE: a hammerhead-shark bosun with a ship's cannon on his shoulder; the cannon has to be loaded, and the crew can shoot the powder.

## The two bosses
| | OLD TOLL | MOTHER LANTERN |
|---|---|---|
| home sea | THE SUNKEN MILE (a sea of wrecks; he salvages ships by sinking them) | THE LAMPLESS DEEP (no moon, no stars: the only light is hers) |
| silhouette | a bell on a barrel body, a ball hammer held out front, a chain trailing back into the sea | tall thin S-curve, big toothed head, a lantern hanging in front of her |
| ONE STORY LIGHT / ONE FOCAL GLOW | the teal porthole (rim light on the bell and hammer) | the amber ship's lantern on her lure (the dusk dims in flat steps, the lantern gives the scene back in three flat rings) |
| fight gimmick | THE TOLL: the hammer goes back (the tell), the bell rings, rings of sound hit ALL three crew. Each toll is louder (1st, 2nd, 3rd = a wipe): stagger him during the wind-up to cancel the count | THE LURE: the lantern's light picks one crew member, who walks to her; hit the lantern before the bite to break the charm. If the healer is taken, the fight gets hard fast |
| stage change | the bell cracks, the glass bursts, an EYE opens in the porthole and tentacles spill from under the bell: the diver was never a man | the lantern goes out; in the dark, nine eyes open on her dress; it relights CRIMSON, the veil blows off, she grows spines and stands taller |
| drop | THE DEAD BELL (LEGENDARY trinket: every 12th hit tolls, damaging every enemy on deck) | WIDOW'S LIGHT (MYTHICAL aura: a lantern floats by the captain; enemies in its light take more damage and walk toward him) |

## HOW THIS COULD BE IN THE GAME
Both are wave-5 bosses of new seas, built to the Warden's contract: one deck, three stages, a wind-up the player can read and punish. They are drawn per frame from a pose
(`BOSSES.toll(pose)`, `BOSSES.lantern(pose)` in `bosses.js`: hammer angle, lean, jaw, lure position, crack, eye, tentacles, eyes on the dress), so the fight page could drive them
straight from its boss state machine instead of from sprite sheets. Art rules met: the game's 2-px grid (tools/pixelgrid.py: 100% PASS for both, the captain is 90%), flat tones,
the shared #0A1226 outline per body part (the R25 rule for every future boss). Old Toll's toll is an all-crew attack, which the Warden does not have; Mother Lantern's lure moves a
crew member, which nothing in the game does yet (it needs crew positions to be free during a boss fight).

## Files
- `index.html?boss=toll|lantern&clip=enter|attack|stage[&v=1][&t=<ms>]`: 16:9 1280x720 (the fight page's own framing, 2 screen px per art px) or `v=1` 1080x1920 (270x480 art px at 4x; deck in the middle, sky above). No `t` = loops.
- `px.js` (pixel rasteriser: parts with outlines, the rim-light pass), `bosses.js` (the two bosses), `deckboss.js` (the six scenes; every frame is a pure function of t; timings are in each scene), `poses.html` (pose sheet).
- `assets/`: sky, mast, deck (the fight page's own 640x360 layers; the enemy ship layer `ship.png` is captured but not drawn, so the boss stands against the sea), sorrel/wren/captain (12 idle frames each, alpha-exact from black/white double captures), crew.json.
- `films/<boss>-<clip>-<9x16|16x9>.mp4` (30 fps, H.264 yuv420p crf 18) + `films/sheet-<...>.png` (a tile every 250 ms).
- Finished TikTok: `docs/videos/loop/c2/FDB/he-brought-a-bell.mp4` (15.1 s with the outro; QC PASS; every spoken word found by speech-to-text).

## Beats (ms, real time incl. hit-stops)
- toll-enter (4140): 0 the bell's crown and ring already above our rail, foam, a chain; 200-1200 he rises, water pouring off; 1400-1850 he vaults the rail; 1850 LANDS (130 hit-stop, dust, the crew hop); 2280-2760 hammer back; 2760 the first toll (110 hit-stop, rings, the crew slide); 2910 name card OLD TOLL / BOSS OF THE SUNKEN MILE.
- toll-attack (2740): 300-850 wind-up (hammer out, porthole charges); 910 THE TOLL (140 hit-stop); rings reach captain / WREN / SORREL at about 1300 / 1480 / 1670: -412, -356, -331, HP bars drop with a white lag.
- toll-stage (2520): 0 our hit (1,204), he staggers; 350 / 560 / 770 the crack grows in three jolts, the porthole flickers; 1050 the glass bursts (120 hit-stop); 1170-1800 the eye opens, tentacles unroll; 1620 roar, STAGE II; 2020 the eye turns to YOU.
- lantern-enter (4010): 0 a lantern on a stalk floats above our rail, the dusk dims in steps; 1350-2200 she rises behind the rail, teeth lit; 2230 the lantern flares; 2290-2750 she flows over the rail and leans over the crew; 2750 screech (110 hit-stop); 3060 name card.
- lantern-attack (3070): 220-560 the lure stretches to the captain; 480-1130 he walks into the light (charm marks circling his head); 800-1100 she rears, jaw wide; 1100 the lantern whips away, "!"; 1200 THE BITE (170 hit-stop): -968, he is thrown back to his spot, HP to 12%; then she chews.
- lantern-stage (2630): 0 our hit (2,750); 250-600 the lantern flickers; 600 it dies: dark; 680-1150 nine eyes open on her dress; 1200 crimson relight (130 hit-stop), the veil flies off, spines, taller, STAGE II; 2130 every eye turns to YOU.

## Re-film
cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1   (if down)
bash film-all.sh <scratchdir>     (all 12 films + sheets, about 100 s);  one clip: node shoot.js <scratchdir> film|stills <boss> <clip> <9x16|16x9> [stepMs]; python3 sheet.py <framedir> <out.png>
Re-capture the deck and crew from the live page: node deck-capture.js in a scratch folder (writes layer0-3.png + K/W crew frames), then the cut step, which was run inline and is NOT saved as a script: layer0/2/3 -> assets/sky, mast, deck; per crew frame alpha = 1 - mean(W - K)/255, colour = K/alpha, keep alpha > 0.9, crop screen x 176-250 / 260-336 / 346-444, y 384-510, take every 2nd pixel, 12 frames side by side.

## The weakest second (fixed once) and honest weak points
- WEAKEST SECOND was lantern-stage 1.5-2.5 s: both raised arms crossed her open mouth, so the new stage-2 face was a tangle. FIX: the arms drop to a forward reach after the burst and the jaw stays wider.
- The crew are the real idle frames: they slide, hop, flash and are thrown, but they do not turn, swing or shoot back. No clip shows the crew attacking the boss.
- The enemy ship is not drawn (the boss needs the bright sea behind it); a real boss fight would have to decide whether the boarding ship is there.
- Mother Lantern dims the scene by up to 38% (62% for the half-second dark beat): the darkest footage of the two; her head is small at 16:9.
- Old Toll's legs and torso are plain next to the bell; the stage-2 tentacle on the right touches the 9:16 frame edge.
- In 9:16 the action is a band in the middle; the lower third is empty deck planks (captions go there in the TikTok).
- Text (numbers, name card, stage plate) is drawn with Jersey 25 at screen resolution as the game does; the stage plate is my simplified copy of the HUD's boss plate, not the real DOM HUD.
- Not judged by fresh eyes or by the owner. I could not listen to the voice or the bell sound (checked by transcript and loudness only).
