# DAILY: three new concepts (brief 274, the DAILY half). LAB ONLY, nothing published.
Written 2026-12-17 (UTC, from the machine). Owner (274): "Really get creative on the daily page (IT DOES NOT HAVE TO LOOK LIKE IT CURRENTLY DOES)".
The current daily page, shared/, slice2/ and src/ are untouched. Everything is in this folder.

## Open
- http://127.0.0.1:8765/fxkit/pages/daily/lab/c274/haul/index.html      A  THE DEEP HAUL
- http://127.0.0.1:8765/fxkit/pages/daily/lab/c274/chart/index.html     B  THE VOYAGE CHART
- http://127.0.0.1:8765/fxkit/pages/daily/lab/c274/shareout/index.html  C  THE SHARE-OUT
Switches: `?day=1..7` (default 3), `?total=n` (claims before today; 14 = the DEEP-SEA day, 29 = the KRAKEN'S day), `?claimed=1`, `?still=1`.
Sheet: `sheet.png` (3 columns: main, claim pay-off, day 7 pay-off, after). Stills: `<name>/shots/` (main, main_day1/4/7, claim_lead1/lead2/hang/hit/slam, ruby_lead/slam, luck_slam, kraken_slam, after).
Remake: `node docs/redesign/v3/fxkit/pages/daily/lab/c274/shots.js` then `python3 sheet.py` (in this folder). Robot: `node .../c274/check.js` (51/51, `check_last.txt`).

## The three ideas (each a different metaphor, layout and flow)
- A THE DEEP HAUL: a cut through the sea under our ship. Today's prize hangs on the winch chain in a shaft of light, tomorrow's waits deeper in the dark, the KRAKEN'S
  CHEST glows on the sea bed, the week is a sounding line on the right. Button HAUL IT UP!: the captain cranks, the chain pulls the prize through the surface
  (heavier prize = longer pull, bigger splash, the ship sits lower), then the pay-off. After: tomorrow's prize has moved up onto the hook.
- B THE VOYAGE CHART: the week is a sea chart on the captain's table: seven islands on a dotted course with the REAL prizes standing on them like pieces on a board,
  our ship parked where we are, the month's two far prizes in the deep corner, 30 pips on the table edge. Button SET SAIL!: the ship sails the leg, the dots turn gold,
  the island answers with rings in the prize's colour (more rings for a bigger prize), the chest hops off the chart, then the pay-off. After: a flag on the island.
- C THE SHARE-OUT: the shop lesson (BUY-BUTTONS.md) turned on the daily: candy cards in each prize's own two colours, today's is the big one with the chest breaking out
  of its frame, specks, shine sweep, orbiting sparkles, turned stickers, ONE fat lime CLAIM! pill with a FREE! sticker. On the tap the card shakes, the chest hops with
  light under its lid, leaps out and the whole hold floods with the card's colours. After: the big card becomes tomorrow's with the come-back time.

## Shared (kit.js)
- THE BUTTON (BUY-BUTTONS rules): lime pill on the 4-px step grid, dark outline, darker lip under it, lighter gloss band on the top half, one highlight row, a shine sweep
  every 3.2 s, a small hop every 1.6 s, goes DOWN when pressed. After the claim it is the same pill in dull navy with the come-back time (nothing to press).
- THE PAY-OFF (K.finale), same grammar in all three, sized by the prize's tier (0 REGULAR .. 5 KRAKEN'S): jump to the middle, hang with light cracking under the lid,
  SLAM (squash, dust, rings, shake, one flash in the prize's colour), turning wedges of light, the name lands at 84 px, the certain rarity inside (DIAMOND UNCOMMON,
  RUBY RARE, DEEP-SEA EPIC, KRAKEN'S LEGENDARY: the live page's MODEL4 floors), "+coins +dice", then it flies to the FIGHT tab (badge). Tier grows: 2 px/art px for
  REGULAR, GOLD, DIAMOND; 3 for RUBY, DEEP-SEA, KRAKEN'S; hang 240 + 110 ms per tier; hold 1900 + 320 ms per tier; more rays, more shake; a rain of gold from RUBY up.
  Measured film lengths (GOLD / RUBY / KRAKEN'S): haul 5.9 / 7.3 / 8.7 s, chart 5.8 / 7.2 / 8.6 s, share-out 4.5 / 5.6 / 6.8 s.
- LUCK days: a golden horseshoe with "LUCK x1.5!" as the big number and "FOR YOUR NEXT 20 CHESTS" (never written as odds).
- Real art reused, not copied: the shell (top and bottom bar), CHEST4 (fight/lab/reveal4v2/chest.js) for every chest, the captain (shared/people.js) on the haul's deck.
- Paid at the tap (nothing is lost if the page closes mid-film).

## MOCK (not real data)
- The player (shared/state.js demo player), PLAYER.chests / luckBoost / dice written by the kit, the come-back time "23H 00M" (a fixed text, no running clock),
  the streak number (= day - 1). The reward list itself is the real one of daily round 4 (copied numbers: K.DAYS in kit.js).

## Weak points (looked at every still at full size)
1. B on a LUCK day: today's prize is a small horseshoe, smaller than the chests around it (main_day4.png). The hero is not the biggest thing that day.
2. B is the busiest: 9 prizes at the same size on one chart; the course dots are half hidden by the chests; the ship hides behind the island on arrival.
3. A, day 7: the RUBY chest at 2x covers tomorrow's chest, and on the way up its top leaves the page under the top bar (ruby_lead.png).
4. The big chests (3x) fill the page so the "+coins +dice" line sits on a dark caption band over the chest's foot.
5. C on day 7: six claimed cards make a grey wall on the right (main_day7.png). C's lead-in is the shortest and plainest of the three (a shaking card).
6. The pay-off is one shared film: the three differ in the lead-in (haul / sail / card), not in the ending.
7. The KRAKEN'S day has no own event (no tentacles pulling back, no slow motion as in round 4): only the biggest version of the shared film.
8. A's after state: the horseshoe hanging in the dark is dim; sticker text is DOM text turned a few degrees (smooth edges, not pixel).
NOT checked: sound (none added), any size but 1280 x 720, a missed day ("streak saved once" is only a line of text in C), the first-ever visit hand, frame rate.
Hard to port (background knowledge only): the per-pixel ray canvas, clip-path step corners, text stroke.

## Near a rejected idea?
- Luck is NOT a metaphor here (his 171): it is the LUCK xN number with the horseshoe the live page already uses.
- No sales offer anywhere; FREE! is true; no LIMITED, no struck price, no restarting countdown.
