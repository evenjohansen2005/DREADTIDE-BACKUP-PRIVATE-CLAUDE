# f1 THE EVERYDAY FLOW (army flows, Opus 5.5 flow builder f1, 2026-12-16 18:58-19:55 UTC)

A GOLD chest climbs COMMON -> UNCOMMON -> RARE (surge, sigh, surge), the result is RARE: the WHALER'S HARPOON. One film from the REAL game back to the REAL game.
Mockup: the fight, the kill, the victory and the return are the real slice2 page filmed 1:1; everything between is the proposed reveal.

Files: `index.html` + `piece.js` (the flow; `?out=USU` default, `?out=USS` = the other outcome, the third seal sighs), `kit.js` (copied from army/b12, the honest counter kit),
`art/` (chest skins made by `art/make.py` from b15's type-gold; the w1 harpoon + its fill mask; the kit's gold seal + chain; two busts), `frames/` (captured real-game frames, lossless WebP),
`cap/` (the capture: `cap.js`, `hook.js`, `pack.py`, `patch.py` (tried, not used), `stills.js`, `board.py`), `honesty.js` + `honesty.txt`, `film.mp4`, `watch.png`, `strip.png` (the RARE beat), `STORYBOARD.png`, `versions/`.

## How the real game is in it (1:1)
- `cap/cap.js` opens slice2 `?boss=1` (read-only) and drives ITS OWN clock: an init script replaces requestAnimationFrame + performance.now and steps CSS animations, so a screenshot never advances the game. Each game frame (30 fps) is shot twice: the world (#hud hidden) and the HUD alone (#fight/#lab hidden, transparent). The fight runs unfilmed until the Warden is low in STAGE III, then films his real last 3 s, his real death (frame 152) and 3 s after.
- Run 2 (`F1WPN=spyglass`, `hook.js`): the same capture with `?wpn=spyglass`, while an init script swaps what m4 returns for that weapon with the w1 WHALER'S HARPOON sprite (rotated natively, hard alpha) and renames it. Result: in the return the REAL game draws the captain holding the harpoon in every pose, and its WEAPON card reads HARPOON. No game file was touched.

## Beat sheet (film.mp4 times, s)
| time | beat |
|---|---|
| 0.0-3.0 | THE FIGHT, 1:1: STAGE III, BREAK!, SMOKE FAN, every button (portrait LV 2, PAUSE, AUTO, plate, 1x, SETTINGS, gold, MODES, DMG/S, crew, captain HP, WEAPON KEEL / STYLE SMOKE / FRUIT MOON / ULTIMATE SKYFIRE, the dock). |
| 3.0-5.45 | THE KILL (owner 189: its own beat, no chest): the real finisher flash, a 330 ms FREEZE-FRAME on the hit, then the fall at 0.24x; THE HARBOUR WARDEN / DEFEATED stamps (3.45); the crew cheer as two bust cut-ins (captain, Wren: 4.15-5.45). The REAL HUD stays: its plate breaks and its coins fly, as the game does. |
| 5.48-7.0 | VICTORY: SEA 1 CLEARED stamps (+ "THE SHIP SAILS ON TO SEA 2"), XP +60 floats into the chip, GOLD +40 floats at the purse while the real purse counts 80 -> 165 and the real ribbon reads WAVE 5 CLEARED. |
| 7.1-8.75 | REWARD! bursts, shrinks into a STAR (match-cut), the warm low sun wipes in from the right (b15's GOLD verb on the real deck), the star falls as a comet. |
| 8.75-10.25 | THE CHEST AS ITS OWN EVENT: it lands on the real deck (squash, dust, ring), GOLD CHEST plate, CLAIM button with the AUTO ring draining (3 s); the hand taps CLAIM at 10.15. |
| 10.25-11.0 | the HUD LEAVES (each piece to its nearest edge), letterbox in; two impact frames hide the punch-in from 2 px to 6 px. |
| 11.0-13.1 | CLOSE SHOT (6 px, chest 354 px tall, spotlight). LUCK arrives BIG in the centre: x1, the GOLD CHEST x4 tag slams in, the reel locks on x4, pop, it flies to its dock. |
| 13.4-14.34 | seal 1: next-glow, the green luck stream from the dock into the seal, crack, throb. SNAP 14.34 -> UNCOMMON spreads out from the seal. |
| 14.57-16.2 | LUCK centre: UNCOMMON! x1.25 -> the reel locks x5 -> dock. |
| 16.34-17.24 | seal 2: the same strain. SNAP -> the sigh (grey smoke, the chest sinks 1 px). |
| 18.34-19.24 | seal 3. SNAP 19.24, 90 ms hit-stop, one navy impact frame -> RARE AS LIGHT: the world dims, blue light runs out from the gem and catches THINGS (plank edges, rail posts, the wreck, the chest's own rim), five rays turn, motes rise; RARE writes itself in light. |
| 19.87-21.5 | LUCK centre: RARE! x1.79 -> x9 -> dock. |
| 21.74-24.59 | knock, knock, the lid flies open, a blue beam; the harpoon rises as a black silhouette while the camera tilts up with it (one move); it ignites tip-first; it drops. |
| 24.59-27.46 | HERO (6 px, captain 348 px): it falls into his fist (2 impact frames); the temper darkens it and fills it F E D C B by w1's fill mask; the B seal stamps. |
| 27.58-29.03 | THE CARD: RARE, WHALER'S HARPOON, POWER 860 counting up, B seal, +39% VS YOURS, LUCK x9 = 1 IN 9 (rolling up), EQUIP NOW / COLLECT; no timer; a glint runs up the harpoon every 1.4 s. |
| 30.48-30.97 | the hand taps EQUIP NOW; one navy frame with him and the harpoon as light. |
| 30.97-34.87 | BACK IN THE GAME (run 2): the world holds 450 ms ("the game resumes when its frame is back"), the letterbox opens, the HUD RETURNS piece by piece from where it left, the WEAPON card first (HARPOON, a blue glint, NEW), a ring of light on the harpoon in his hand; the next Warden arrives (the real "BOSS: THE HARBOUR WARDEN" banner, STAGE I plate) and he fights with the harpoon. |

Boss fall to end card: 3.0 -> 29.03 = 26 s (the brief asked 18-25; the owner's 189 kill / victory / claim beats added 4 s and the 188 centre luck 2.5 s). Whole film 34.9 s.

## The HUD: how each piece leaves and returns (`P` in piece.js, rects measured from the #hud capture's alpha)
- LEAVES when CLAIM is tapped (it stays through the kill, the victory and the chest: those are still the game): top row up (chip, goal, PAUSE, AUTO, 1x, SETTINGS, gold: a 60 ms dip, then up, staggered from the edges in); the plate: a crack line, then two halves tip apart and fly up; MODES and DMG/S go up first; crew + captain HP slide left; the dock drops; the cards drop right to left and the WEAPON card goes LAST, after a glint (the reward will be a weapon).
- RETURNS in the reverse: the dock rises first, then the WEAPON card (with the new weapon, glint, NEW tag), the other cards, crew/HP, the top row, the plate last. Each piece is cut from the LIVE captured HUD frame every frame (cards charge, coins land in the purse, the plate updates), and each lands with a 3 px bump.

## Pieces used, and the fixes my verdicts asked for
- b15 GOLD arrival: warm low sun wiping in from the right, the star, the comet, the spotlight close shot, the name plate. FIX: the star is born from the word REWARD! (match-cut), the comet is fat; the chest now lands in the WIDE as its own event (owner 189) before any cut. The spotlight has two levels only (b11's "target rings").
- b11 seals: the chest big from COMMON (6 px, 354 px), the strain identical for every outcome, the sigh (grey smoke + 1 px sink), the surge spreading from the broken seal, a 1 px kick. Seals = the kit's GOLD seals (revealkit-art). FIX (his "RARE light is a blue floor patch"): RARE is now light falling ON things: a pre-baked LIT layer where every pixel whose neighbour toward the gem is darker (a plank's lit edge, a post, the wreck, a crate) takes a blue highlight (3 hard distance bands, 2 px deep), revealed outward from the gem in 380 ms over a dimmed world; the chest gets a blue rim; five slow rays = light in the space. No disc, no floor tint.
- b12 counter: kit.js (copied), the honest slot reel (a blur window, only the true digit drops in), the pop (dip, leap, shake), the luck stream into each seal. FIX (owner 188, the BIG luck): every rise goes to the CENTRE huge (F110 art = ~140 px digits), the step tag slams in with its multiplier, the reels lock, pop, then it docks. LUCK model (owner 190): starts at the chest type's rarity (GOLD x4), x 1/p per stage (GOLD .80 .56: x5, x9), nothing from fighting; the card shows LUCK x9 = 1 IN 9. The grade is separate.
- b13 weapon structure at RARE scale: knocks, lid, black silhouette, tip-first ignite, the catch, the temper in the hand, the card; no lightning, no S freeze, no crew page. FIX (b13 "a MYTHICAL weapon on a noon deck loses the tier's world"): the weapon stays in the RARE world: the beam and the rays are blue, the sky above the warm deck.
- Weapon art: army/w1 WHALER'S HARPOON (the lead's RARE pick, 19:08), tilted -18 deg in the fist (the artists' tip), its fill mask drives the temper. On the WEAPON card the game's own card art is used (its m4 clip with the harpoon swapped in).

## Changed from the list, and why
- The HUD does NOT leave at the boss's fall (my v1-v3 did): after his 189 note the kill, the victory and the chest are still THE GAME, so the HUD stays and does its own real things (plate breaks, ribbon, coins into the purse). It leaves only when the player claims the chest: the tap is the doorway into the cinematic. That makes "the HUD disappears during the cinematic" literally true.
- "SEA 1 CLEARED", not "SEA 2": in the real game the Warden ends wave 5 = the end of SEA 1; the plate then reads SEA 2. The subline says "THE SHIP SAILS ON TO SEA 2".
- "The next stage" in the return is the next Warden (the ?boss=1 capture mode jumps to the next boss; a normal run would bring wave 6). Labelled honestly here.
- The GOLD chest keeps its gold body at every tier; the tier lives in its lock gems (grey -> green -> blue), the words, and the light. A gold body could be read as LEGENDARY: risk noted.

## Honesty and size
- HONESTY: PASS on 3 outcome pairs (USU vs USS identical for 1,155 frames to 19,233 ms; first difference 19,250 ms, the frame after the 19,240 snap). Details at the bottom of LEARNINGS.md.
- SIZE: chest 354 px at every climb climax (UNCOMMON, sigh, RARE), 59 art px x 6; captain 348 px in the hero shot, harpoon 396 px; the big LUCK digits ~140 px. The chest in the wide (the claim) is 118 px: deliberately the game's own scale before the cinematic.
