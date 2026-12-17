# DECK BOSSES 1: two human / cursed pirate bosses at REAL fight size (owner 221, brief 209, builder DB1, Opus 5.5, 2026-12-16)

The owner (221): "try making some fake content bosses at like regular size, yk the ones we fight on the ship? Like make them REALLY cool, REALLY REALLY COOL! They can be ominous, feel like a boss etc, u have creative freedom."

Invented content (not in the game). Everything is code-drawn pixel art in ART px on the game's grid, the shared #0A1226 outline on every part, flat tones.
EVERY frame is the real fight page: the deck, the ships, the sky (world.png, captured from slice2), the captain, WREN and SORREL drawn by the game's own
figure maker (shared/people.js, 58 art px, the real anims: idle, crouch, dash, flurry_c, jump, fall, land, hit, hurt_air, getup, walkin), the fight page's HUD
(cut from a live screenshot: level, buttons, coins, the four skill cards, the mates) and the fight page's own UI styles redrawn live: crew HP bars,
the CAPTAIN panel, the boss frame (STAGE tag, name, bar, three skulls), stage segments over the boss, Jersey 25 damage numbers in the fight page's ladder colours
(slice.js NCOL, pop/bump/rise), the red stage band ("THE WARDEN: ANGRY" style) and the white weapon TELL before every boss attack (the fight's one rule).
Lessons 23-25: looks exactly like the game, real gameplay in every shot.

## Five concepts (written first; the two strongest built)
1. **KING SALTMARROW, THE DROWNED KING** (BUILT). Home sea: THE WRECK FOG. Silhouette: a CROWN OF FIVE LANTERNS fanned wider than his head, a long drowned robe and a
   torn cape, a barnacled trident taller than him. ONE STORY LIGHT: the lantern crown (amber; it lights his shoulders and mantle). ONE FOCAL GLOW: sea-glass eyes.
   Gimmick: each lantern is a drowned crew he took; his signature THE KING'S TIDE (trident slam, a wave rolls over the whole deck). Stage II: his robe tears away into
   a water column, he FLOATS, the lanterns turn drowned-green. Drop: THE LANTERN CROWN (MYTHICAL hat: five little lights over your head).
2. **LADY CORDITE, THE POWDER DUCHESS** (BUILT). Home sea: THE EMBER REEF. Silhouette: a powdered tower wig with a little galleon riding on top (a real 1778 fashion),
   a bell gown that IS a gun deck (gold rail on the hips, planks, a row of red-lidded gun ports, a lace ruffle hem). ONE FOCAL GLOW: a slow match in a long gold
   holder (it lights her porcelain face). Gimmick: BROADSIDE GOWN, a ripple of four shots, one per crew mate (the captain takes two). Stage II: her porcelain face
   cracks and a shard falls (an ember eye behind it), the lower hull bursts open: a second gun deck. Drop: THE POWDER WIG (LEGENDARY hat with the tiny ship).
3. THE HEADSMAN OF GALLOWS BAY: a hooded executioner with a boarding axe twice his height (the blade is a ship's anchor fluke), one red eye slit; marks a crew mate
   with a noose (a countdown over the head), breaking it needs X damage in time. Not built: closest to the Warden (big man + anchor).
4. THE EMPTY COAT, CAPTAIN NO-ONE: a captain's coat and hat with nothing inside but smoke and two pale eyes; only visible while a lantern lights him; the crew must
   keep a lantern lit. Not built: hard to read at 120 px on a dusk deck (smoke on a purple sky), weaker silhouette.
5. ADMIRAL BELLWETHER, THE HANGED ADMIRAL: hangs from his own mainmast by a rope he swings on, a ship's bell as a helmet; rings it to stun. Not built: the swing needs
   rigging above our deck (off the real frame) and the bell helmet hides the face.

## Files
- `index.html` + `deckboss.js` (the deck, crew, camera, effects, UI and the six clip scripts) + `bosses.js` (the two bosses: a pixel painter, every part outlined)
  `?boss=king|duchess` `?clip=enter|attack|stage` `?v=1` (native 9:16 1080x1920; default 16:9 1280x720) `?t=<ms>` (that exact frame) `?fit=0`. No ?t = loops.
- `lineup.html` (both bosses beside the crew on the real deck, 2x + zoom; `?st=1` stage II, `?tell=1`).
- `world.png` (640x360 art: the fight page with no people), `rail.png` (the rail, transparent, drawn over the King while he is behind it), `hud-*.png` (the HUD pieces),
  `capture.js` (how they were cut from slice2, read-only), `shoot.js`, `sheet.py`, `film.sh`.
- `films/<boss>-<clip>-<9x16|16x9>.mp4` (30 fps, H.264 yuv420p crf 18) + `films/sheet-<boss>-<clip>-<tag>.png` (every 250 ms).

## Re-film
cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1   (if down)
bash fxkit/pages/trailer/deckboss-1/film.sh <scratch dir> [king|duchess] [enter|attack|stage] [9x16|16x9]
Timings: the `T` table at the top of each clip in deckboss.js (SCRIPT.<boss>.<clip>).

## Scale and frame
- 16:9: the fight page itself (640x360 art at 2x). The boss stands at stage x 880 (the Warden's 900), feet on the crew's line.
- 9:16: the same scene pushed to 3x (a whole-scene push, still one pixel size), a 360x640 art window: the deck and the fight in the middle third (crew feet at y 1080),
  the boss frame + a manga CUT-IN PANEL (a 5x push on the boss's face / weapon, the same art pixels) in the top third, the CAPTAIN panel + skill cards in the bottom third.
  The 9:16 boss stands a little nearer (the NEAR gap) so the crew and the boss both fit.

## Beats (ms; ?t= seeks any of them)
KING SALTMARROW
- enter (3.8 s): 0 the sea bursts behind our rail, his lantern crown and sea-glass eyes are already up (9:16: a cut-in panel on his face from frame 0) /
  0-950 he rises out of the sea behind the rail, water pouring off him / 1000-1250 he climbs onto the rail / 1480 he drops onto our deck (70 ms hit-stop, shake,
  a ring of water, the crew flinch) / 1700 the trident is planted: the lanterns flare, the boss frame slides in / 2150 card BOSS / KING SALTMARROW /
  HE WEARS HIS DROWNED CREW AS A CROWN (held to the end, 1.65 s).
- attack THE KING'S TIDE (2.8 s): 120 the attack tag / 240-670 the trident goes WHITE (the tell) raised over his head / 700 it slams the deck (90 ms hit-stop) /
  700-1350 a wave rises at the tines and rolls left over the deck: captain -644 (CAPTAIN 1,000 -> 356), WREN -286, SORREL -301, all three knocked into the air /
  1350-2300 they land, get up, walk back; the water drains / 1700-2400 he lifts the trident back.
- stage (2.3 s): 0-230 the captain crouches and dashes / 230 the cut: CRIT 2,480 (110 ms hit-stop, the boss flashes white) / 470 the first stage bar breaks, STAGE II /
  640-1150 the robe tears into shreds and a water column takes his legs, he floats, the lanterns turn drowned-green (a teal flash) / 980 band KING SALTMARROW: ANGRY.
LADY CORDITE
- enter (3.8 s): 0 a cannonball from her ship explodes on our deck (frame 0 is the fireball) / 150, 300 two more / 300-1100 a smoke bank, a warm backlight;
  her tower wig and its little ship rise out of the smoke as a dark silhouette / 800 the slow match ignites (the focal glow; 9:16 cut-in on it) / 1100-1800 the smoke
  rolls away / 1850-2150 the four gun ports open one by one (a clack each) / 2150 the boss frame / 2270 the fan snaps open / 2400 card BOSS / LADY CORDITE /
  HER GOWN HAS TWELVE CANNONS (1.4 s).
- attack BROADSIDE GOWN (2.8 s): 60 the lids open / 260-700 the muzzles go WHITE (the tell), she raises the match / 420-700 a spark runs along the gold rail /
  700, 800, 900, 1000 four shots in a ripple (flash, smoke, recoil) / 960-1260 they land: captain -318, WREN -240, SORREL -226, then the captain's number COUNTS UP
  to -655 when the fourth ball lands (CAPTAIN 1,000 -> 345) / 1300-2800 smoke, the crew get up, the lids close.
- stage (2.3 s): 0-230 the dash / 230 CRIT 1,980 / 470 the first bar breaks / 640 her porcelain face cracks, 800 half of it is gone (a shard falls; an ember eye behind) /
  900 the lower hull bursts: planks fly, a second gun deck of three glowing ports, the gown widens, the galleon on her wig fires a salute / 1000 band LADY CORDITE: ANGRY.

## HOW THIS COULD BE IN THE GAME
Both are real "every fifth wave" bosses for the fight page we already have: they board the same deck, use the Warden's frame (three stage bars, the STAGE tag,
the red ANGRY band) and the fight's one rule (the weapon goes white before it strikes, so a well-timed card or the crew's auto-dodge answers it). They are the
first bosses of two of the three painted seas that are waiting: KING SALTMARROW for THE WRECK FOG (the Warden stays the Harbour's), LADY CORDITE for THE EMBER REEF.
THE KING'S TIDE hits the whole crew at once, so it is the "heal or brace" check (SORREL's heal, a guard); stage II floats him, so melee reach changes and his tide
gets a second wave. BROADSIDE GOWN aims one ball per crew mate and two at the captain, so it rewards keeping the crew alive; stage II adds the lower gun deck
(seven ports, a longer ripple) and the open lower hull is her weak spot (the Warden's "open window" bonus). Drops for the PLUNDER chest after the boss:
THE LANTERN CROWN (MYTHICAL hat: five little lanterns that light over the captain's head) and THE POWDER WIG (LEGENDARY hat with the tiny galleon on top),
both drawable by the avatar maker's hat slot. The bosses are a parts painter like the Warden's rig (every part a small canvas with its own outline,
moved by pose numbers), so the fight page could drive them the same way: idle, tell, strike, hurt, stage, death.

## Checks
- Looked at every sheet at real size and at phone size (360x640): bosses, numbers, tags and the name card read on a phone; the crew read as the game's figures.
- `python3 tools/judge/qc.py films/*.mp4 --outro 0`: frame 0 luma 77-85 (never dark), no black stretch, no frozen stretch. LOUDNESS FAIL on all twelve = no audio track
  (silent raw clips for editors, like boss-4); length WARN = these are 2.3-3.8 s parts by design.

## The weakest second (fixed once) and honest weak points
- WEAKEST SECOND was LADY CORDITE enter 0.5-1.5 s: a grey ball-pit of smoke hid her and the ember was a dot. FIX: the smoke now hugs the deck and her skirts, a warm
  backlight sits BEHIND her (a new back-light layer), so the tower wig and its little galleon rise out of the smoke as a dark silhouette; the match ignites with a
  spark burst; the 9:16 cut-in waits for that moment. It is still the slowest beat of the six.
- The bosses are new art made today: 'look like the game' by construction (2-px grid, #0A1226 outline, flat tones, beside the real crew), not judged by fresh eyes or the owner.
- 9:16: the boss stands near the right edge (the crew and the boss together need ~360 of the 360 art px); the King's cape tips touch the edge, and in 9:16
  the crew stand 14 art px nearer than on the fight page (the NEAR gap). The top third is a cut-in panel / card / boss frame, otherwise dusk sky.
- The HUD (level, buttons, coins, skill cards, mates) is a static cut of the live page: the card charges never move. The CAPTAIN panel, bars, boss frame and
  numbers are live.
- The white whole-boss hit flash (70 ms) looks like a white blob on the 4 fps sheet; in motion it is the game's normal hit flash.
- KING enter in 16:9: 0-0.9 s he is a small crown behind the far rail (9:16 has the face cut-in from frame 0, 16:9 does not).
- No sound (the owner said: never add sounds).
