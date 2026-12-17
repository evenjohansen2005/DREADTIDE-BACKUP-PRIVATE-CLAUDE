# TIDE PASS: three new concepts (brief 274, PASS half) · 2026-12-17 · helper

His words: "also on the battlepass page same creativity is allowed" and "learn like the color and animation of the buttons on this tiktok" (274).
Nothing published. Nothing outside this folder was edited. The current pass page (`../../`) is untouched.

Open (server on 8765): `http://127.0.0.1:8765/fxkit/pages/pass/lab/c274/<raise|chart|wall>/index.html`
Switches: `?tier=n&xp=m`, `?premium=1`, `?fast=1` (robots), `?noshell=1`; wall also `?slide=0..2`, `?chap=0..5`.
Sheet: `sheet.png` (the three main stills, named). Stills: `<name>/shots/` (main, claim, claim_kraken, claim_fleet, premium, premium_unlocked; raise also film; wall also premium_button).
Check: `node docs/redesign/v3/fxkit/pages/pass/lab/c274/check.js` from the project root. Last run: `CHECK PASSED: 3 concepts, 0 page errors, 0 console errors`.

## The three ideas
1. **RAISE THE FLEET** (`raise/`): the prize IS the progress bar. The ghost flagship lies sunk and dark; the ghost-light line climbs her hull one notch per tier, up a depth gauge that carries the six milestone prizes. One card to flip through (arrows), no track. Claims are winched up out of the deep on a chain.
2. **THE CHASE** (`chart/`): the whole season on ONE sea chart, no scrolling. 29 islets ring a bank of fog, the fleet waits inside it, your own boat sails the ring as XP comes in. You tap the islet itself to dig up its prize.
3. **LOOT WALL** (`wall/`): the pass as a sweet shop, the closest to his TikTok shop. A featured banner that turns every 4.2 s (Ghost Fleet, premium looks, Kraken's chest; dots and arrows), six chapter pills, five big candy cards per chapter with the prize bigger than its card.

## What follows BUY-BUTTONS.md (all in `kit.js`)
- The pill: dark outline, gloss band on the top half, a white highlight row, a 6-px dark lip that goes down 4 px when pressed. Robux = LIME with the Robux mark and a big 449. Free CLAIM = GOLD.
- Candy cards: a two-stop gradient cut into flat stair-stepped bands (no smooth gradient), twinkling specks, the rarity colours as the stops.
- The hero breaks its frame, bobs in 2-px steps, sparkles orbit it (behind and in front).
- The shine sweep: a stepped diagonal sheen every 3.4 s on pills and hot cards.
- Pop-in 90% -> 103% -> 100% on the offer panel, the wall's cards and banner.
- Chunky white titles with a thick dark outline, a drop shadow and "!".
- One concrete line of what you get on every card (`KIT.what`).
- Stickers: flat labels sheared in whole 2-px steps (a pixel-true tilt).

## Money honesty
- Premium = looks only, 449 Robux. The offer says so three times ("LOOKS ONLY", "NO POWER FOR ROBUX: NO CHESTS, NO LUCK, NO XP", "THE GHOST FLEET SKILL STAYS FREE FOR EVERYONE").
- "ENDS 14 JAN 2027" is the season's real end (`SEASON_END` in pass.js). No countdown, no struck-out price, no sale.
- "7 READY NOW" is a true count of the premium looks already reached.
- The offer opens only on the player's own tap. After a claim the page shows the NEXT FREE tier, never the offer.
- The lime pill is a DEMO toggle: "DEMO: PREMIUM UNLOCKED. NOTHING WAS BOUGHT."
- No tier skips for sale. "+1 TIER (TEST)" is a test button.

## Reused (read only)
`shared/shell.js`, `shared/state.js`, `shared/people.js` (the captain in premium gear on every offer), `fight/lab/reveal4v2/chest.js` (CHEST4: the real chests at 2x and 3x), `fight/lab/chest/chests.js` (the same chests small), `skills/films/fleet.webm|mp4` (the real Ghost Fleet clip at 2x, behind WATCH IT FIRE), and from `pass.js` a COPY of lines 11-190 (the 60 rewards, the galleon, the 32-px icons), because pass.js exports none of it.

## Mock / invented
- All numbers are pass.js's proposals (1,000 XP a tier, 449, the 60 rewards). Demo player: tier 7, 640 XP, tiers 1-5 claimed.
- "LUCK x10,000" on a chest is `CHEST4.TYPES[].luck` from reveal4v2/chest.js, shown as LUCK xN, never as odds.
- Invented here: the three layouts, the names RAISE THE FLEET / THE CHASE / LOOT WALL, the chapter split in fives, the "BIG ONE" and "THE PRIZE" stickers, the islets and the boat, the fog bank, the depth gauge, the wording of every line, which gear the captain wears on the offer.
- Colour choice of mine: free CLAIM is gold and only Robux is lime (COMMON rule 17 says gold = free). His reference uses lime for the main buy; if he wants lime on CLAIM too it is one word per button.

## Weak (blunt)
1. One claim engine serves all three. Only the lead-in differs (chain from the deep, out of the sand, a card pop). The landing, rays, words and CONTINUE are the same.
2. A COMMON claim (100K Beli) still gets rays and the word COMMON. It is too much show for the smallest reward and too close to the big ones.
3. RAISE: the unlit ship is dim, and the hull is dark by design, so at tier 7 the lit part is a green band on a dark hull. It only becomes beautiful once the light reaches the sails (about tier 12).
4. CHASE: crowded. Claimed prizes are faded pictures that look washed out, the left column of islets overlaps, the boat is small, and the numbers at the corners sit under neighbouring prizes.
5. WALL: you see five tiers at a time; the season as a whole is only six pills. The banner's captain is drawn at 4 px per art px beside 2-px cards (two pixel sizes on one screen); the same on the offer panel.
6. The fleet galleon is pass.js's procedural drawing, plainer than the ship in the real skill clip.
7. The film is cut to the page box (40 px of sky, 96 px of deck lost) and has a zoom of its own.
8. Small icons are the old 32-px drawings; premium looks are icons, not shown on the ship or as a real coat on the captain (the captain wears existing gear ids, not the pass's coats).

## Not checked
No fresh stranger looked. No frame-rate measurement. No 30 fps frame dump of the claim (motion judged from stills and the robot only). `tools/pixelgrid.py` not run. Nothing persists beyond the tab.
