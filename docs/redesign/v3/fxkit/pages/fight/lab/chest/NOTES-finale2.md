# THE WEAPON REVEAL, ROUND 2 (brief 097, 2026-12-15, Opus 5.5 helper)
Open: http://127.0.0.1:8774/fxkit/pages/fight/lab/chest/finale2.html (any server on docs/redesign/v3). Buttons: A HERO / B ALTAR, 7 rarities, 7 grades, MARK, WORSE, RANDOM WEAPON (25% chance of a serial 1-10), REPLAY. Top left prints the measured time to the buttons.
Files: finale2.js, finale2.html, this note, finale2-*.png strips. Nothing else touched. Read-only: deck-*.png, shared/people.js, dojo engine + clip files, m4 base/weapons/arts/items_a-d. Copied from finale.js: helpers, torn sail, seal, buttons, bag.

## API
`FINALE2.play(ctx, item, opts, done)`, `FINALE2.frame(ctx, item, opts, ms)` (pure; opts.choice + opts.choiceT draw an outro), `FINALE2.plan(item, opts)` (phase times), `FINALE2.flashes(item, opts)`, `ready(cb)`, `demoRuns()`, `errors()`.
item = { id (m4 id), name, rarity 0..6, grade, serial, oneIn, mark, dmg, equippedDmg }; opts = { variant 'hero'|'altar', drawBackdrop(ctx, ms) optional }; done('equip'|'collect').
Input: a tap after 1 s skips to the buttons; Enter = the gold button; 6 s without a click = COLLECT. WORSE (dmg < equippedDmg): the gold button says COLLECT, EQUIP is the small dark one.

## How the demo runs (the real m4 clip)
finale2.js boots the dojo engine on a hidden canvas#lab (makes one if the page has none), then `DJ.seek('m4/<id>_s', ms)` draws the exact clip frame; it is copied at 0.8 (5 screen px per art px -> 4: whole pixels) into a slanted window with a rarity-colour frame. The clip's own damage numbers are hidden during the seek (c.nums swapped out and back); item.dmg pops at the clip's hit instead (150 px). Window = the clip slice ending 380 ms after the hit nearest the clip's best frame.
PORT / NEXT ROUND RISK: the dojo engine draws into the #lab it found at boot. On a page that already booted the dojo with its own visible #lab (the fight page), the seek would draw into THAT canvas. The chain page does not boot the dojo, so it is fine there.

## Timings (ms to the buttons, plan = measured live within 6-35 ms)
Toss (COMMON/UNCOMMON at F-D): 800 into the bag, no card, no buttons. Short card: COMMON/UNCOMMON at C+ 1200, RARE 1500. EPIC 2500, LEGENDARY 3500, MYTHICAL 4500, CALAMITY 5500, each x (1 + 0.2 x grade/6) (S = +20%). THUNDERSTRUCK adds a 520 ms prelude.
HERO full: [intro, demo, splash, card] = EPIC 350/1300/0/850, LEG 450/1500/600/950, MYTH 600/1900/600/1400, CAL 800/2200/600/1900.
ALTAR full: [chest opens, weapon rises, splash, card] = EPIC 350/750/0/1400, LEG 450/900/600/1550, MYTH 600/1200/600/2100, CAL 800/1500/600/2600; the demo (1300/1500/1900/2200) plays after EQUIP NOW.

## Elements (m4 has no element field: a table in finale2.js, read from each weapon's idea text)
fire (embers rising + warm floor): starforge comet piston lantern lighthouse. ice (frost blocks creep in from the edges): starglass aurora hourglass. lightning (bolts along the screen edges, then along the buttons): skysail belltoll mainmast frameblade. water (spray arcs + foam): tideglass coral clamshell serpent whale worldanchor horizon figurehead oar mop boathook. Others: sparkles in the rarity colour. CALAMITY adds the four-colour sparkles and sky bands to its element.
CALAMITY colour: four saturated bands (gold, magenta, violet, cyan) everywhere the other tiers use one colour (rays, sail, splash, numbers, pillar, aura). Solid bands, never a moving rainbow shimmer (COMMON 17: that code is Robux).

## Pixel scale
Captain and weapons at 4 screen px per art px (2x the fight page's 2 px grid; the splash captain 6 px = 3x); the demo copy 4 px. pixelgrid.py on the demo crop: 100% of runs on the 4 px grid. Rays and glows are drawn on a 320x180 canvas scaled 4x (stepped, chunky).

## Port notes (Roblox)
Hard: the demo (a whole dojo clip rendered live: would have to be a pre-rendered sprite sheet per weapon, 36 sheets); slanted clip window (a rotated frame image instead); frost and ember fields (pooled image labels, fine). Easy: sail, seal, buttons, count-up, speed-line splash (one sheet per rarity).

## Check (2026-12-15, scratchpad tools/shoot097.js; strips in the session scratchpad b097/ and three copies here: finale2-hero-leg/-hero-cal/-altar-cal.png)
- finale2.html: 0 page errors, 0 console errors, 0 failed requests; FINALE2.errors() empty; demoRuns() = true (the real m4 clip ran for piston, lighthouse, starforge, worldanchor, whale, belltoll, mainmast).
- Live time to the buttons (plan / measured): toss 800 / 801-812; COMMON-UNC short 1200; RARE C 1650 / 1652-1657; EPIC C 2750 / 2755; LEG C 3850 / 3852-3855; MYTH C 4950 / 4951-4961; CAL C 6050 / 6058-6073; CAL S 6600 / 6616. AFK: collected 6886 ms after the buttons (6000 + 900 outro).
- Full-screen flashes (mean luminance rise > 0.08 per frame, 60 fps): max 2 in any second (MYTH S thunderstruck: 850, 3017 (inside the m4 clip), 3533); all others 0-1.
- pixelgrid.py: demo crop 100% on the 4 px grid; captain crops 65% because the translucent aura and glow sit over him (the sprite and weapon themselves are drawn at whole 4 px).
- Known weak: the held weapon crosses his torso (idle grip, the only front-facing pose; attack poses show his back); the THUNDERSTRUCK prelude bolt is small; the toss is small by design; the m4 clip's own cut-in words show inside the window and its first word band is cut by the slant.

## Brief 101 polish (2026-12-15 23:04 UTC). CALAMITY = sea: LAD[6] teal/navy, CALP foam + teal (no rainbow), the sky bands navy -> teal (CALSKY). Card pose = RAISE IT: victory grip (weapon straight up, drawn behind his head and hand: capHold o.behind) at 4 px. Light/rays drop to 30% from 600 ms into the card. EQUIPPED 72 px, held 1 s. THUNDERSTRUCK prelude bolt spans 0-720 px, 44/24/10 px wide. Holds (lead, owner 'too fast'): card >= 2,000 ms before the buttons (FULL_H/FULL_A card 2000-2800; short card 450 + 2,050+). pixelgrid: the captain sprite is whole 4 px (crop measures 43-45% because the deck and glow behind count).
