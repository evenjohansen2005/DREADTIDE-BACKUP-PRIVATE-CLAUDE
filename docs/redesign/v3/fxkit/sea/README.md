# The Fishing page as a cut-through sea (first version, 2026-12-13 23:55 UTC)

PUBLISHED (private, new artifact; the live demo is untouched): https://claude.ai/artifact/Lipg9Cd1mNbt5TRrMFqcbp , slug `9fb48281-00aa-407d-bdfa-ec92abcbbeef`,
version `1797212179-b378` (strict pass 1; the first was `1797206056-4042`). Why it exists: owner log entries 21 to 23; the design: `docs/research/2026-12-13-brainstorm-4-fishing-page.md`.

## Files
- `creatures.js`: the 20 fish, 3 junk things, crate, chest (closed and open), Devil Fruit. Each is a list of flat shapes in "fish space" (nose at x 0, tail
  root at x 1), bent by one swim wave (`warp`). `C.frames(kind, 'sil' | 'col', pixelsPerLength, gain, n)` makes a loop of picture frames, exactly what
  Roblox would be given. `C.tinted` = a grey copy multiplied by a colour (gold, diamond) or a gradient (rainbow).
- `scenery.js`: PAINTED PIECES baked once into pictures (rock ledges with corals, the wreck, the bones, light shafts, the pier posts) and LIVING PLANTS made
  like the fish (kelp, ribbon kelp, sea grass, anemones, two jellyfish). Where each stands: `SCN.init`.
- `sea.js`: the page. The roll and its KNOBS (a proposal, not the game's data), the scene, one cast from throw to payout, the Log, the rod.
- `index.html`, `build.py` (run `python3 build.py`: makes `out/`, the folder that is published), `../kit.js`, `../kit.css`.
- `sheet.html`: every catch on one sheet (colour, dark shape, gold), for looking at the art.
- `qa/`: pictures taken while checking, and the scripts that took them (`play2.js <prefix> '<force json>' <variant>` plays a forced catch in a headless
  browser; needs `python3 -m http.server 8765 --bind 127.0.0.1` in `docs/redesign/v3`).

## The proposal in numbers (KNOB in sea.js; src/ untouched)
Seven depths = the seven rarities: Shallows Common, Reef Uncommon, Open Blue Rare, Twilight Epic, The Wreck Legendary, The Abyss Mythical, The Trench Secret.
Weights per 10,000 casts at luck 0: junk 1400; fish 4480 / 2200 / 1100 / 450 / 160 / 50 / 10; crate 74, chest 37, fruit 37 (the game's own odds for those
three). Beli before multipliers 5K / 20K / 60K / 200K / 800K / 2.5M / 10M, chosen so the average cast pays about what it pays today (about 74K against 71K).
The second luck (fish only): gold 1 in 16 (x3), of those 1 in 5 diamond (x10), of those 1 in 5 rainbow (x30). Luck (Fisherman's Eye): each point adds 6% per
depth to the deeper weights. PERFECT hook: +25% Beli and a boot cannot break the streak (mine, unapproved). Giant fish 2% (x2 Beli).

## Roblox recipes (none tested in Studio)
Water = a Frame with a UIGradient. Fish, plants, jellyfish = flipbook pictures; dark shapes and gold/diamond = ImageColor3; rainbow = a UIGradient on the
picture. Slow loops (kelp, jellyfish) = two neighbouring frames, the second fading in. Ledges, wreck, bones, shafts = placed pictures. Glows, sparks,
droplets = ParticleEmitter2D (additive). The line = Path2D. The camera = moving one Frame. Freeze and slow motion = the kit's one clock.

## Known weak points (after strict pass 1, 2026-12-14)
Sound was never heard by me (headless browser). Not tried on a phone. The Sea King's horns sit awkwardly. Junk, crate and chest are plain next to the
fish. The Log and rod panels are plain boxes. The Sea King server event is not built. Nothing is tested in Roblox Studio.
