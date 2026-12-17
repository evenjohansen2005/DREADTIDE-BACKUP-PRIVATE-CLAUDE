# THE WEAPON FINALE (brief 093, 2026-12-15, Opus 5.5 helper)
Files: finale.html (lab page), finale.js (window.FINALE), this note. Nothing else touched. Read-only uses: deck-*.png (chest lab), shared/people.js, dojo engine, m4 base/weapons/arts.

## API
`FINALE.play(ctx, item, opts, done)`: ctx = 1280x720 canvas 2D context; item = { id (m4 id), name, rarity 0..6, grade 'F'..'S', serial, oneIn }; opts = { variant: 'pose'|'showcase'|'drop', seed }; done('equip'|'collect').
Returns { stop, choose(c), t, show }. Tap before the buttons = skip to the buttons. Enter = EQUIP NOW. No input for 6 s after the buttons = COLLECT (AFK safe).
`FINALE.frame(ctx, item, opts, t, choice, choiceT)` draws any moment (pure); `FINALE.ready(cb)`, `FINALE.BT` (ms to the buttons by rarity), `FINALE.errors()`.

## Timings (ms to the buttons): COMMON 700, UNCOMMON 900, RARE 1500, EPIC 1900, LEGENDARY 2800, MYTHICAL 3300, CALAMITY 3900. Choice outro 900 ms.
- F1 POSE: burst at 0, catch at 0.3T, swing (crouch -> flurry_a with a thick rarity crescent) to 0.42T, victory pose, card slides in from the right at 0.68T (0.45T for common).
- F2 SHOWCASE: world dims; star gathers to 0.14T; weapon at about 3x (m4 raster, k = 118/len) turns 150 deg and settles to 0.62T; glides into the card at 0.66T while the sail unfurls.
- F3 DROP: falls tip-down, sticks at 0.34T (0.3T low tiers): flash, two thick shock rings, dust, sparks, a light pillar from LEGENDARY; wobbles; card rises from below. EQUIP: he runs to it and pulls it out.
## Card: no frame. A torn sail in the rarity colour (ragged 4 px rows, seams), the name across it (Jersey 25, ink), the m4 weapon big above it with a 3-ring rarity outline and slow rays, a scalloped seal with the GRADE letter slammed on the sail's left end, "1 in N" and #serial small under it, a rarity tag ribbon from EPIC up. Card scale 0.82 (common) .. 1.0.
## Buttons: EQUIP NOW (330x96 gold, pulse, glint) and COLLECT (200x72, a bag icon; the button fills over the 6 s AFK window). COLLECT: the weapon flies into the bag, the bag bumps.
## Check: strips in the session scratchpad (b093/strip-*.png); 0 page errors, 0 console errors, 0 failed requests; live AFK run collected at 8426 ms (RARE: 1500 + 6000 + 900).
## Known weak: F1's hero swing is small (the captain is ~30 art px); F3's stuck weapon is mid size, the card carries the beauty; rays are smooth polygons, not pixel-stepped.
