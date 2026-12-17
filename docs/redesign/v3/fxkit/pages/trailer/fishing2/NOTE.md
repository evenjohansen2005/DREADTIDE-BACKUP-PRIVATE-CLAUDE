# fishing2 (brief 209, owner 212 + 219). Opus 5.5, 2026-12-16

A copy of `trailer/fishing/` (the approved fishing page played frame-exact on a virtual clock). `trailer/fishing/` and `fxkit/sea/` were not touched.
Everything in the picture is the page's own (sea, sky, pier, fisher, rod, line, hook, PIX creature sprites with their outlines, K.burst/ring/flash/shake). The words are the fishing films' overlay (Jersey 25, navy outline, red rarity card).

## JOB 1: the two cuts re-filmed, the camera follows the action (owner 212: "when the fish is biting, its nearly out of bounds")
- `films/mythical-9x16.mp4` (11.4 s) and `films/rods-rainbow-9x16.mp4` (15.4 s), 1080x1920, 30 fps, crf 18, sheets beside them.
- What changed (stage.js, all marked "fishing2"):
  - Vertical camera `vcam()`: the pier is framed at 1.375-1.5x with the WHOLE rod across the frame and a navy band on top carrying the words (the rods cut used to show the rod as a thin strip). From the wait on, the camera frames the box around the hook + the fish's real drawn frame (four rotated corners of its PIX frame): the approach at 0.75x (nose to tail), a PUNCH-IN to 0.875x on the bite with the hook wheel kept inside, the reel at 1.25x, a 1.5x hit on MYTHICAL. Zooms are on the 1/8 grid (whole art pixels at 1080).
  - The reel: the sea camera holds the hook at one height (`STAGE_CAMK`, patched into the copy's sea.js), so the whole fish hangs in the page under it (before: half of it fell off the page's 720-px bottom).
  - The fish is LIT, not a flat silhouette: on the bite the lure light shows its real colours (`a.raw` cold blue glow, `rawA` 0.4-0.5); MYTHICAL turns the glow red. (Rods cut keeps the GOLD/DIAMOND/RAINBOW tinted silhouette: that is the luck show.)
  - Labels never overlap: the page's "PERFECT! +50%" pop is off (`STAGE_NOGRADEPOP`); PERFECT! is drawn in the overlay's top slot for 0.62 s, REEL! only after it.
  - The dead abyss wait runs at x7 until the fish shows; SOMETHING HUGE... lands when it shows. Mythical cut: hook arrives 3.3 s, fish in frame ~3.5 s (before: ~1.5 s of empty blue).
- Beats (mythical, film ms incl. the 0.5 s cold open): 0 cold open MYTHICAL / 500 pier, whole rod, HOW DEEP CAN YOU GO? / 2000-3800 the dive / 4000 the fish swims in whole / 5000 bite, punch-in / 5750 PERFECT! (lit fish) / 6500 REEL! / 7300 MYTHICAL / 8500 out of the sea / 9000 name + card.
- Weakest second: rods 6.5-7.5 s, the Sea King silhouette is wider than the 0.75x frame (its tail is cut); mythical 1.25-1.75 s, sky and empty sea while the cast flies. A stray page label "TAP! A PE" still flashes at 2.75 s.

## JOB 2: three new moments (not in the game yet), played ON the page: `moment.js` (stage.js hands over when the address has `?m=`)
Patches in the copy's sea.js: `STAGE_DRAW` (extra creatures drawn in the page's own layer with its own blit), `STAGE_TIP` (where the line starts), `STAGE_SNAP` (the rod drawn to segment k, the top piece moved/turned or hidden).
- `films/snap-9x16.mp4` (5.9 s) THE ROD SNAPS: a Rapier Marlin leaps in front of the pier, the BAMBOO ROD bends to the water, creaks, SNAP!, the top half is dragged off on the line, "IT TOOK THE ROD.", card RAPIER MARLIN / NEEDS A STORM ROD OR BETTER. Best: 0.0-0.5 (cold open snap) and 2.5-3.0 (the piece flying behind the leaping fish). Weakest: 4.5-5.9, the stump at rest under the card.
- `films/breach-9x16.mp4` (6.1 s) BREACH BESIDE THE PIER: antennae break the surface (WAIT...), an ADULT SEA KING (the game's Sea King sprite, 1000 px, quarter-turned) rises beside the fisher, towers over him ("YOU" marks him: he is ~1/8 of it), THAT IS NOT A FISH., falls back, the wave hits; card ADULT SEA KING / TITAN 1 IN 1,000,000. The page has a pier, not a boat, so it breaches beside the pier (owner 219: only the page's own sprites). Best 1.5-3.5 s. Weakest 4.5-6.0 (empty sea + card).
- `films/abyss-9x16.mp4` (5.7 s) THE ABYSS BITE: at the bottom of The Abyss the STARLESS MAW (the game's own voidmaw sprite, 560 px, eyes glowing) is already at the lure in frame 0.5 (after the 0.5 s cold open of the bite), SOMETHING IS LOOKING BACK., it blinks, IT OPENS..., the jaw takes the hook (violet flash, freeze), the line goes taut and it drags it down (depth 5,980 -> 6,810 M), card STARLESS MAW / THE ABYSS 1 IN 50,000. Best 0.5-2.3 s. Weakest 4.2-5.7 (it just sinks).

## HOW THIS COULD BE IN THE GAME
- Rod snap = ROD CLASS LIMITS: every catch has a weight class; hooking one above your rod's class runs a "breaking" haul (the tension meter crosses into red and stays), and if you lose it the rod's top half goes with the fish (repair costs Beli, or the fish is marked on the map and can be caught later with a better rod: a reason to buy the STORM / SEA KING rod).
- Breach = a SERVER EVENT / TITAN sighting: once an hour a titan surfaces beside the pier for everyone online (no catch, a gift of pearls and a titan "page" in the log); the Young Sea King already in the game is its child, so the adult is the long-term goal.
- Abyss bite = the deepest zone's BOSS CATCH: in The Abyss some bites come with the eyes first; the haul is a multi-phase fight (it dives, you hold), the catch is the existing Starless Maw (tier 6) at a 1-in-50,000 rate.

## Re-film
Server: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1`. Live: `.../trailer/fishing2/sea/index.html?full=1&v=1` (540x960 window), `&cut=rods`, `&m=snap|breach|abyss`, `&t=<ms>`.
`node film.js <framedir> <durMs> "<query>" 2 > film.log`, then `bash cut.sh <framedir> film.log <out.mp4>` (needs the "MYTHICAL HIT" log line for the 0.5 s cold open; moment.js logs it at the snap / the peak / the bite).
Durations: mythical 10900, rods 14900, snap 5400, breach 5600, abyss 5200.
