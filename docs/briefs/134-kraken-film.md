# Brief 134: THE KRAKEN FILM, round 1: four directors, four MOTION films of the same story. Written 2026-12-16 16:26 UTC by Opus 5.5 (owner entry 175).
This brief is COMPLETE; read ONLY the files it names (many other files in docs/ are old and wrong for this job).

## The owner, verbatim
"Also whatever happened to this? The photo was really cool, if it had really good upgrades like we could really see it going up from a common to a calamity, see how much better the chest is than a regular one, if it could go EVEN BIGGER on animaton, special effects, really, and even more cinematic, it could be good I can feel it. But you must work it in the right direction." (175)
"this" = our storyboard KRAKEN'S -> CALAMITY -> S (16 shots, 22 s): docs/redesign/v3/fxkit/pages/fight/lab/chest/animatic-kraken.png; every shot's text and drawing is in chest/animatic.js (the 'kraken' film, SHOT(...) entries). It was a set of STILLS. He loves it. Your job: make it MOVE, bigger and more cinematic.
What he rejected before (169), so the "right direction" is clear: "its INSANELY fast I cant even process"; "it opened the chest INSTANTLY on epic, then STRAIGHT to legendary, like why did it upgrade, it felt nothing like upgrading?"; "The animation from opening the chest was choppy, bad, not planned out". And (171): "THE MOST IMPORTANT IS GOOD LOOKING ... animations need to be good looking, cinematic needs to be good looking". And (172): the rarity climb is "the most important part of the entire cinematic moment".

## The story (round 1 scope: from the first frame to CALAMITY and the weapon rising; the grade comes in round 2)
Storyboard shots 1-10 (+ a short end): stillness at night -> THE TELL (one teal eye opens in black water) -> the STAKES (the six chests REGULAR, GOLD, DIAMOND, RUBY, DEEP-SEA, KRAKEN'S: where this one sits) -> the kraken's ARM rises and OFFERS the chest (a gift, gentle) -> the chest close-up -> the crew react -> the HELD BREATH on the beak lock -> THE CLIMB -> the freeze on MYTHICAL -> CALAMITY: the sea itself breaks (a maelstrom) -> end on the lid bursting open and the weapon's light rising (hold).

## THE CLIMB (the headline; design: docs/atlas/CLIMB.md, read sections 2, 3b, 4, 5)
- EVERY chest starts at COMMON. The KRAKEN'S chest's luck makes COMMON -> UNCOMMON -> RARE -> EPIC -> LEGENDARY CERTAIN: it BLASTS through them with gathering momentum, each rung still gets its colour, a burst and a readable word (>= ~700 ms each), the odds line says "CERTAIN"; then it slows for the real gambles: MYTHICAL 1 in 2 (a long charge), CALAMITY 1 in 10 (the longest held breath of the film), then the break.
- THE SAME CHEST all the way: each rung ADDS to it (the band glow takes the rarity colour, the lock lights, it lifts, the aura grows, the world reacts); it never becomes a different chest.
- Every step has a visible CAUSE before the colour (the light charging into the seams, the kraken's touch, a strike, the crew's heave...).
- Rarity colours, exact: COMMON #C8D0DC, UNCOMMON #5CE06A, RARE #4AA0FF, EPIC #B060FF, LEGENDARY #FFD23C, MYTHICAL #FF2E63, CALAMITY = the sea breaking: navy #0B1026 + teal #19D3C5 + foam #E8FFF9 (never orange, never a rainbow).
- "see how much better the chest is than a regular one": REQUIRED and judged. Make the viewer FEEL the gap (the six-chest ladder, a regular chest's struggle remembered in an insert panel, scale, the certain rungs flying by: your choice, but it must land).

## The four directors (your prompt says which you are; go far)
K1 STORYBOARD+: the 16-shot storyboard as the script, every shot animated with continuous motion inside it, bigger effects; keep its shot list unless a change is clearly better.
K2 ONE TAKE: the whole film as ONE continuous camera: pushes, pans, rack-focus by depth layers, the camera rides the climb; no cuts at all.
K3 SAKUGA: anime animation language: anticipation and huge impact frames (two-tone, never white), speed lines, smears, manga cut-in panels, hold-then-snap, big hand-drawn-feeling FX bursts.
K4 THE WORLD REACTS: scale: parallax depth (sky, moon, far sea, ship, deck, foreground), weather, the sea, the moon and the ship answering every rung; the maelstrom as a huge pixel-art event.

## Craft rules (all directors)
- MOTION FIRST: inside every shot something meaningful moves; anticipation before every impact, follow-through after; pace by feeling: never rushed, never dragging; the first-ever CALAMITY may run 20-30 s.
- CUTS (K1, K3, K4): cinematic cuts between shots are welcome (he loves the storyboard's shots), but each shot lasts >= 1.2 s and moves; never a chain of quick cuts; NEVER cut in the middle of an upgrade: each rung happens in one continuous shot.
- PIXELS: one pixel size per frame (a close-up may use a bigger pixel size than a wide, but never two sizes in one frame); whole pixels; hard edges; glows as stepped rings, rays as 3-tone wedges; a dark outline on characters and the chest.
- FLASH SAFETY: no solid white fills (an impact uses a white OUTLINE or a two-tone frame); never full-screen white; at most 2 big brightness flips in any second.
- PERFORMANCE: no ctx.filter and no getImageData per frame (pre-bake); it must run smoothly in a browser.
- No sound (another rule of his); no UI menus; the camera may letterbox.

## Assets to reuse (read-only; copy what you need into your folder)
- The kraken: docs/redesign/v3/fxkit/pages/fight/lab/chest/kraken.js (window.KRAKENGIFT: drawChest(ctx, x, y, scale, t, state) = the KRAKEN'S CHEST, the head, the eye, the tentacles; its NOTES-kraken.md says how). A new flat-2D kraken chest is being drawn by another helper right now (fight/lab/chestswarm/s11/): make your chest drawing ONE swappable function so we can drop the new art in.
- The six chests for the ladder: chest/chests.js (window.CHESTS; NOTES-chests.md).
- Captain and crew: docs/redesign/v3/fxkit/pages/shared/people.js (PEOPLE.avatar / PEOPLE.draw; how others use it: chest/finale2.js).
- The deck at night/dusk: chest/deck-sky.png, deck-ship.png, deck-deck.png, deck-us.png (640x360 layers, drawn at 2x); the storyboard drawings in chest/animatic.js.
- The font: 'Jersey 25' (docs/redesign/v3/fxkit/pages/shared/jersey25.woff2).

## Files you own (ONLY these)
docs/redesign/v3/fxkit/pages/fight/lab/kfilm/<k1|k2|k3|k4>/: film.html, film.js, NOTES.md, outputs film-*, dumps in dump/. Page: plays on load, loops; ?t=<ms> to seek; window.KFILM = { ready, dur, t(), seek(ms), shots() }.

## Checks (from /home/user/Ny mappe; a static server on 127.0.0.1:8765 serves docs/redesign/v3)
- 0 page errors / console errors / failed requests.
- A 30 fps dump of the whole film; python3 tools/motionlint.py <dump>: no still stretch >= 400 ms except the planned held breaths (name them); hard cuts only where you placed shot cuts (list them with times).
- film-watch.png: one frame every 250 ms of the whole film, labelled ms (the contact sheet I watch first).
- film-ladder.png: one frame per rung at its NAME moment, COMMON ... CALAMITY: is every rung visibly MORE of the same chest?
- film-strip-<moment>.png: 36 CONSECUTIVE frames (33 ms apart) around three moments: the arm's offering, the LEGENDARY -> MYTHICAL step, the CALAMITY break. LOOK at them: is every frame part of a motion?
- NOTES.md: the shot list with times, what serves each of his lines above (with frame times), what is weakest.
Iterate from your own strips at least twice before reporting. Do not report a first draft.

## Never
Never read env files or keys; nothing that costs money; no image-generation AI; no publishing; no edits outside your folder; times from `date -u`.

## Report (under 150 words, weakest first)
Length, shot count, cuts, still share; the moment you are proudest of and the one that is weakest; does the regular-vs-kraken gap land; what you did NOT check.
