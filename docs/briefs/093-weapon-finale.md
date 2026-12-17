# Brief 093: THE WEAPON FINALE: the end of every chest: the weapon is revealed so it feels REWARDING and COOL, with a big EQUIP NOW and a COLLECT beside it. Three variants.
Written 2026-12-15 21:35 UTC by Opus 5.5 (his entry 156). Helper: Opus 5.5, medium effort. Two other helpers work in the same folder (briefs 091 chain, 092 calamity): touch only your files.
GOAL (one sentence, what he will SEE differently): after the chest, the weapon he won is the most beautiful thing on screen for a moment, and one tap equips it.

## His words (verbatim)
- "then the weapon reveal at the end must feel rewarding, and cool to look at. Perhaps \"Equip now\", with \"Collect\" to the side" (156)

## Read first
1. docs/briefs/HIS-TASTE.md (pasted in your prompt), docs/DOPAMINE.md, docs/DISLIKES.md.
2. research/2026-12-15-brainstorm-58-the-chest-chain.md (the chain; the grade F-S; "1 in N").
3. The m4 weapons (docs/redesign/v3/fxkit/pages/fight/lab/swarm/m4-weapons/: weapons.js rasteriser, arts.js) and the CHEST lab (chest.js: how it draws a weapon big and the captain), read-only.

## Files you own (and ONLY these)
- NEW docs/redesign/v3/fxkit/pages/fight/lab/chest/finale.html, finale.js, NOTES-finale.md.
- finale.js exposes window.FINALE = { variants: ['pose','showcase','drop'], play(ctx, item, opts, done) } where item = { id, name, rarity, grade, serial, oneIn } and done(choice) gets 'equip' or 'collect'.
- Do NOT edit any other file.

## What to change
1. THREE VARIANTS (all at desk size 1280x720, on the deck with the captain):
   - F1 HERO POSE: the weapon bursts out spinning in a rarity-coloured flare, the captain catches it and does ONE signature swing (its m4 clip or a 1 s pose), then the name card slides in.
   - F2 SHOWCASE: the scene dims; the weapon floats at the centre at about 3x size with its rarity aura, turning slowly (m4 rasteriser angles); then the card.
   - F3 DECK DROP: the weapon falls and sticks blade-first into the deck in front of the captain with a shockwave; the card rises; EQUIP NOW = he pulls it out.
2. THE CARD is NOT a framed info plate (his "generic" problem): the weapon drawn big, its name in the game font (Jersey 25) across a rarity-coloured banner or torn sail, the GRADE letter big beside it, "1 in N" and the serial small; for EPIC up a short rarity tag.
3. BUTTONS: EQUIP NOW (big, gold, the main choice) and COLLECT (smaller, beside it). EQUIP NOW: the captain holds it at once. COLLECT: it flies into a bag icon. If the player does nothing for 6 s: COLLECT (AFK safe; nothing is ever lost).
4. SIZE BY RARITY: COMMON/UNCOMMON a small fast version (<= 1 s, buttons still there); RARE/EPIC medium; LEGENDARY/MYTHICAL/CALAMITY the full show (2.5-4 s before the buttons).
5. finale.html: buttons for F1/F2/F3, rarity, grade, a random weapon, REPLAY.

## Do NOT
No sound, no phone, no new systems (no shop, no stats screen), no wanted posters, no text walls, no thin line art, no edits outside your files, no publish.

## Check (desk 1280x720)
- 0 page / console / failed requests for each variant.
- A strip per variant at LEGENDARY + A (16 frames) and one at COMMON; LOOK at each enlarged: is the weapon the most beautiful thing on screen? Is the card cool, not a plate? Are the buttons obvious?

## Report (under 150 words, weakest first)
Which variant is weakest and why, timings, files changed, what you did NOT check. No praise. One round, then stop.
