# CREW: the crew page (pages/crew, brief 280 JOB 4, 2026-12-17, Fable helper)

## Brief 307-B (2026-12-17, one crew): read this first
In the game (?game=1; state.js gives PLAYER.crew) the roster, stars and deck are PLAYER.crew's (fxkit/game/DATA-CONTRACT.md section 4), not the mock: a new game = WREN in front, SORREL behind, both 0 stars, bond 0; mates you do not own stay "?" ROLL tiles. Every tap that changes the deck writes PLAYER.crew.deck + PLAYER.changed('crew'). The selected mate on arrival = deck[0]. Outside the game: the mock as before. "Owned" is now has(id) (a 0-star mate is owned).
Walk robot: node docs/redesign/v3/fxkit/pages/crew/onecrew-robot.js -> onecrew-robot.json (17 ok, 0 fails, 0 errors), shots/onecrew-1..12 and shots/onecrew-contact.png. check.js: fails [], 0 errors. Backups crew.js.bak-307, index.html.bak-307.
Weak: a new game's deck shows two empty star rows (0 stars); PUT ON DECK with a full deck replaces BEHIND, so getting a rolled mate IN FRONT takes two taps (PUT ON DECK, GO IN FRONT).


## Brief 289 (2026-12-17, P3 page side, the one game): read this first
persist:true; the MOCK tag shows only with ?dev=1; ROLL FOR IT goes to the ROLLS page's CREW tab. check.js: fails [], 0 errors.
Backups: *.bak-289. The game walk for all eight pages: node docs/redesign/v3/fxkit/game/p3-pages-walk.js.
His words: "Crew is good for a page." (275); "really get creative on the crew : why will people want them?" (276). The bar: the LEADERBOARDS page (280).
Open: http://127.0.0.1:8765/fxkit/pages/crew/index.html  switches: ?sel=<mate> ?big=<mate> ?deck=a,b (first = in front) ?fast=1 (robots: no idle motion). Not published.
Files: index.html, crew.js (the page; window.PAGE_CREW), art/ (pix.js, busts.js, rigs.js, mates.js, deck-plate.png: copied from lab/c276, then WREN and SORREL portraits, move icons and the text were added), check.js, shots/. Reads only: shared/state.js, shell.js (page id crew), people.js. lab/c276 is untouched.

## ALL DATA IS MOCK
Who you own, stars, bond numbers, every move number, the odds, "SEA 5", the game pass slot, AVENGE and the star rewards. WREN and SORREL's moves are the fight's own (FULL BROADSIDE 5 x 60%, LAST BOTTLE 18%); their AVENGE and star lines are invented. The 8 mates are the lab/c276 set (its NOTES.md has the full sheets).

## What is on the page
- LEFT, THE DECK (the fight's own deck, pushed in): slot 4 (GAME PASS, locked), slot 3 (SEA 5, locked), the mate BEHIND, the mate IN FRONT, then YOU. Each mate has stars over the head, a name plate in the rarity colour and a slot plate. BISCUIT on deck brings its tentacles into the sea behind the rail.
- BOTTOM, THE ROSTER: all 10 mates as the heads of the same deck figures; star pips; FRONT / DECK tags; a mate you do not have is a shadow with "?" and ROLL.
- RIGHT, THE MATE YOU TAPPED: the card (portrait, rarity frame, stars), BOND (hits taken for you), DAMAGE, RECHARGE, REACH, HELPS, the CREW card move and AVENGE (a picture + one line each), and three buttons.
- TAP A MATE TO SEE THEM BIG: a pop-up with the portrait and the figure at double size, the shout, the move in two lines, AVENGE in two lines, what 3 and 5 stars add, the bond.

## What every tap does (no dead taps; check.js proves each one)
- a roster face: selects; a second tap opens BIG. A deck mate: the same.
- the card, the move plate, the AVENGE plate, BIG: open BIG. X, a tap outside, Escape: close.
- PUT ON DECK (takes the empty slot, else the place BEHIND) / REST (leaves an EMPTY slot) / ROLL FOR IT (a mate you lack; answers with a sign, the ROLLS page is not wired).
- GO IN FRONT swaps the two; IN FRONT answers with a sign when it cannot.
- an EMPTY slot takes the selected mate. Locked slots, YOU, the counter, BOND and the stat tiles answer with a one-line sign.

## One pixel size
Deck, figures, roster faces, cards, icons, stars, locks: all 3 screen px per art px, on one grid (positions are multiples of 3). The pop-up covers the page and shows the same art at 6. The figures were 2 in the lab; at 3 the faces read.
tools/pixelgrid.py (2026-12-17): deck area 98% on the 3-px grid; the card portrait 88%; the roster 86%; pop-up portrait 100% and pop-up figure 93% on the 6-px grid (all PASS). The whole body measures 66%: the rest is canvas text and the shell, which are smooth by nature.

## Checks
node docs/redesign/v3/fxkit/pages/crew/check.js : real mouse clicks on every hit box, then 150 random clicks, then the live page for 2 s. Last run: fails [], dead [], 188 clicks, 0 page errors, 0 console errors, 0 failed requests, 62 fps.
Stills (1280x720) in shots/: main, sel_knox, sel_biscuit, sel_not_found, deck_knox_behind, deck_knox_front, deck_empty_slot, deck_barnaby_nettle, deck_knox_vesper, slot_pass_sign, live, big_<mate> x10.

## Invented (not decided by him)
- "IN FRONT" = the mate next to you, the first to be hit; the fight today draws the crew behind the captain, so which side "front" is must be settled with the fight.
- Slots 3 and 4, a slot for a game pass, bond as a plain counter with no reward, resting a mate, an empty slot.

## Weak (blunt)
- No motion beyond the idle and the tentacle sway: the CREW card move and AVENGE are an icon and words, not a clip. This is the biggest gap to "why would I want him".
- The same icon stands for the move and for AVENGE.
- Stars change nothing you can see except KUROSHIO's gold hat cord at 3 stars.
- WREN's and SORREL's portraits are quick; WREN's ponytail reads as a blade.
- The roster faces of FATHOM, MARROW and BARNABY are cut tight; a shadow face tells little.
- BIG is a lot of text for one screen (about 45 words).
- Text is canvas text (smooth) over pixel art, like the ranks page.
- ROLL FOR IT and the dock do not lead anywhere; nothing is saved between visits.
- Not checked: judges, any other window size, the page next to the real fight.

## Brief 316-P2 (2026-12-17 08:45 UTC, Opus 5.5 helper): page-gate fixes
Backups *.bak-316. Stills before/after: docs/reviews/2026-12-17-pagegate-run1/fixes-p2/<page>-<state>-before|after.jpg; measured-after.json there. check.js fails [] after.
- Stars: each deck mate's 5 stars now sit UNDER him (small 7-art-px stars on a plate under the slot plate; the deck row moved up 30 px, FY 384 -> 354). The old row over the heads read as one bar of 10.
- One NEXT: a mate already IN FRONT now gets a gold MORE CREW (mates still missing) or MORE STARS (fewer than 5 stars) that goes to the ROLLS crew tab; otherwise the old IN FRONT (off).
- Gate after: 1 primary in NEW/MID/RICH, eye top 3 holds the NEXT, 0 low-contrast text. RICH bench faces are still small (not changed).
