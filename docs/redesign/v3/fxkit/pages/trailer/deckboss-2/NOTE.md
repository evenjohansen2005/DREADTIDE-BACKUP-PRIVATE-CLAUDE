# DECK BOSSES DB2: sea creatures that climb onto the deck (brief 209 + owner entry 221), Opus 5.5, 2026-12-16

Owner 221: "try making some fake content bosses at like regular size, yk the ones we fight on the ship? Like make them REALLY cool ... ominous, feel like a boss".
Invented content (not in the game), filmed on the REAL fight deck: the backdrop, the lanterns, our rail, the captain, WREN and SORREL (24 real idle frames each)
and the HUD (boss plate, skill cards, HP) are cut from slice2 (read-only) by `deck-capture.js` + `cap-cut.py`. The bosses are code-drawn pixel art
(`px.js`: filled pixel by pixel at ART resolution, flat palette tones, the game's #0A1226 outline, 2 screen px per art px on the deck; 3 px in 9:16).
They are drawn fresh every frame, so the story light really lights them (a point light in the shading, not a glow pasted on top).

## Five concepts (theme: sea creatures small enough to climb onto the deck)
1. **THE LAMPLIGHTER** (BUILT). A deep-sea angler the size of a rowboat that walks on its pectoral fins; its lure is a drowned ship's lantern on a bony rod.
   Home sea: THE BLACK TRENCH. Story light: the lantern (lights its teeth and the deck warm amber). Focal glow: the lantern, then (stage II) its own lit-up belly.
   Gimmick: LURE: the lantern hypnotises one crew member, who walks toward the jaws; hit the LANTERN (a weak point on the HP plate) to break the lure before SNAP.
   Stage II "it swallowed the light": it eats its own broken lantern; the light is now inside it (an x-ray of ribs and spine, a furnace mouth); it can no longer lure, but every bite burns (BLEED).
   Drop: THE DROWNED LANTERN (LEGENDARY trinket: the first enemy each wave walks toward you).
2. **THE VEIL WITCH** (BUILT). A jellyfish with a sea-glass bell shaped like a witch's hat, a gown of frilled oral arms, stinging hair down to the deck. She comes DOWN from the rigging.
   Home sea: THE GLASS SHALLOWS (a calm, too-clear sea at night). Story light: her bell (cold blue, lights the deck and our crew from above). Focal glow: the heart in the bell.
   Gimmick: STING RAIN: she charges (bell contracts, crackle) and lashes ALL three lanes, twice; a hit during the charge cancels it. Stage II: the bell opens SIX EYES inside it (they look at you), and she grows more tentacles (wider stings).
   Drop: THE WITCH'S VEIL (EPIC coat: a translucent shawl; the first hit each wave stuns the attacker).
3. SIR BRINESHELL, a hermit-crab knight in a conch helmet with a barnacled ship's door for a shield. Gimmick: GUARD (front hits bounce; WREN's shots go round). Not built: a crab was just done (boss-4 Old Beacon) and the conch helmet reads as "a snail" at 58-115 px.
4. THE KNOTTED EEL, a moray that coils round OUR mast and strikes any lane from above. Not built: our mast stands BEHIND the crew on the left of the real deck, so the eel would cover the crew; at fight size a coiled tube reads as rope.
5. OLD BARNACLE, a golem of barnacles and hawser with a ship's figurehead for a face; it grows a plate per wave. Not built: no story light (only a dull glow), the weakest silhouette (a lump).

## Beats (ms). Both bosses face left at the game's boss spot (16:9 x 900; 9:16 x 700 = the game's GAP: NEAR, so crew and boss both fit)
### THE LAMPLIGHTER
- ENTRANCE `in` 3.8 s: 0 a lantern floats above the sea past our rail on a long line, the crew in plain dusk light (frame 0 bright); 220-1050 the deck lights go out one by one (windows right to left, then the mast lanterns: a flare, a puff); dim to 42%;
  1000-1400 the head rises behind the rail as the line reels in: milky eye opens at 1150, teeth lit by its own lantern; 1400-1750 it vaults the rail on its fins; 1750 LANDS (shake, splinters, sea water, dust);
  1880-2300 ROAR (jaw wide, rings, lantern swinging); 2300 NAME CARD "BOSS / THE LAMPLIGHTER / DON'T FOLLOW THE LIGHT" held to 3.8 s; 2800+ lights creep back; 3000 the pupil turns to the viewer.
- SIGNATURE `atk` 2.8 s "LURE / SNAP!": 150-800 the lantern flares, hypnotic rings drift to the captain, who walks toward it (glowing); 800-1000 jaw opens, body rears; 1000-1060 the lunge; 1060 SNAP: two rows of teeth close on him,
  120 ms hit-stop, amber flash, shake, sparks; number -486 (step 3 colours) then 1380 bump to -544 BLEED (the game's own number ladder); 1180 he is flung back; 1700-2300 he walks back to his slot.
- STAGE CHANGE `stg` 2.4 s: 100 our hit on the lantern: boss flashes white, 1,250 + LANTERN BROKEN, glass cracks; 520 the HUD plate shatters to STAGE II; 300-820 it rears and whips its own lantern into its mouth; 820 GULP (shards, near dark);
  1000-1350 it lights up from inside (ribs, spine, furnace mouth, amber eye), embers, rings; 1080 "STAGE II"; 1350-1900 roar with the light pouring out; to 2.4 s.
### THE VEIL WITCH
- ENTRANCE `in` 3.8 s: 0 glowing tentacles hang down from above the frame over a bright deck; 0-1400 she descends in jelly pulses (bell contracts, pushes down) and the lanterns die as she passes; 1400-1650 the last drop;
  1650 her tentacles SLAP the deck (stings crackle along the planks, shake); 1700-2200 the gown unfurls; 2000 her eyes open under the brim (ring, heart flare); 2300 NAME CARD "BOSS / THE VEIL WITCH / SHE COMES DOWN FROM THE RIGGING" to 3.8 s; 3100 a slow blink.
- SIGNATURE `atk` 2.8 s "STING RAIN": 150-650 she rises, bell contracts, arms up, crackle; 650 three thick stings hit SORREL, WREN and the captain (hit-stop, cold flash, crew flash white-cyan); -138 / -142 / -151;
  1120 second lash: the numbers bump to -276 / -284 / -302 + STUNNED; crew jitter and flicker (stunned) to 2.3 s.
- STAGE CHANGE `stg` 2.4 s: 100 our hit: white flash, 1,480; 520 plate shatters to STAGE II; 400-900 she shudders and contracts, the heart goes dim (held breath); 900 the bell bursts open: SIX EYES open inside it one by one,
  four more tentacles whip out, rings, shake; 1300 "STAGE II"; she rises 10 px and hangs there, all eyes on you.

## HOW THIS COULD BE IN THE GAME
Both are made for the real boss slot (every fifth wave, three stages on the HP plate, the Warden's size class ~115 art px), and both are built from separate, re-drawable parts
(px.js draws them from a pose table: jaw, lantern swing, fin steps, glow; bell squash, arms, eyes), which is how slice2 moves the Warden, so a port is a new `warden.js`-style move list:
THE LAMPLIGHTER = the boss of THE BLACK TRENCH: move LURE (target: one crew member walks out of formation; hitting the lantern weak point cancels it), SNAP (single-target, huge, applies BLEED),
stage II after the lantern breaks (no more LURE; SNAP burns). THE VEIL WITCH = the boss of THE GLASS SHALLOWS: STING RAIN (all lanes, twice; a hit during the charge cancels it, which rewards
saving a card), stage II "six eyes" adds a wider sting. Their drops (THE DROWNED LANTERN trinket, THE WITCH'S VEIL coat) fit existing gear slots. The art is already on the game's grid and
outline; the remaining port work is the move timings in the fight's own clock and real HP numbers.

## Files
- `index.html` + `px.js` (the rasteriser) + `bosses.js` (the two bosses) + `scene.js` (deck, light, FX, numbers, HUD, card). `?boss=lamp|veil&clip=in|atk|stg`, `?v=1` = 9:16 1080x1920 (else 16:9 1280x720), `?t=<ms>` one exact frame, no `?t` loops.
- `lineup.html`: both bosses at rest on the real deck beside the crew + zooms (stage I and II).
- `cap/`: the captured deck, lanterns, rail mask, crew idle strips, HUD (stage I/II per boss). Re-capture: `node deck-capture.js` then `python3 cap-cut.py` (server on 8765) and re-make hud-*-1.png (hud-*-2 with the plate of hud-*-in).
- `films/<boss>-<clip>-<9x16|16x9>.mp4` (30 fps, H.264 yuv420p crf 18) + `films/sheet-<boss>-<clip>-<fmt>.png` (a frame every 250 ms).
- Re-film: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1` (if down), then `bash film.sh <scratch dir> [lamp|veil] [in|atk|stg] [9x16|16x9]`. Timings: the clip functions in scene.js (lampIN, lampATK, ...).

## Weakest second and honest weak points
Checked every sheet at real size and the key frames at phone size (360x640); all 12 films pass qc.py on picture (frame 0 luma 56-85, no black or frozen stretch);
qc.py's loudness FAIL is because these are SILENT raw clips (no audio track), like boss-4's. pixelgrid.py on boss crops of the films: Lamplighter 93%, Veil Witch 94% on the 2-px grid (PASS).
- WEAKEST SECOND (fixed once): two candidates found on the sheets, both fixed and re-filmed: (1) veil `in` 16:9 0-0.75 s: she started above the frame and the HUD covered her,
  so nothing but the lights dimming happened; now she starts 170 px lower and her glowing tentacles hang in frame from frame 0. (2) veil `atk` 9:16 1.0-2.0 s: the three crew numbers
  overlapped into one unreadable string and SORREL's was cut by the left edge; now they are staggered in height and every number is clamped inside the frame.
- The crew cannot act: they are 24 captured idle frames; they slide (lured), flash, jitter (stunned) and get flung, but never strike back or flinch with their own poses.
- The Lamplighter's stage II reads as a glowing orange ball at 16:9 desk size (the ribs show well only in 9:16 at 3 px per art px). The roar/pulse rings are plain circles.
- The light pools are flat discs; around the lantern they look a little like a glass lens. The 16:9 card covers the enemy ship's rigging (never the crew or boss).
- 9:16: the deck is shown at the game's GAP: NEAR (boss at x 700) so crew and boss fit at 3 px per art px; the bottom 420 px is repeated deck under the real skill cards (TikTok's UI covers it).
- The HUD's tutorial hand ("TAP" on KEEL) is in the captured HUD. Not judged by fresh eyes or by the owner.
- OVERLAP: the Fable deck-boss builder (../deckboss-fable/) made MOTHER LANTERN at the same time: also an angler with a lantern lure and a LURE-then-bite attack (we did not see each other's work).
  Differences: THE LAMPLIGHTER is a fish that walks on its fins with a drowned SHIP's lantern, and its stage II swallows the light (x-ray glow from inside); hers is an "anglerfish bride" with eyes on a dress.
  If only one angler boss ships, pick one; THE VEIL WITCH has no twin.
