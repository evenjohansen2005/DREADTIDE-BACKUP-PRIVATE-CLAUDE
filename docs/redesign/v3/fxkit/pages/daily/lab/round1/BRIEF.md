# DAILY page: entry brief (written 2026-12-14 09:10 UTC, before and while building; method = docs/pages/BRIEF-COMMON.md)

## What the real page does today
`PageDaily.lua` only decides when to redraw; the drawing is `DailyView.lua` (board Daily.dc.html). Three things on one page:
1. THE STREAK (`ClaimDailyStreak`): one claim per 23 h; day N of a 7-day cycle gives N rolls of every kind and Beli = best job x (1, 2, 5, 8, 15, 25, 50),
   plus pass XP 100 + 25 x day. More than 48 h away: the first time the streak is kept ("Late, but your streak waited for you"), the second time it
   restarts at day 1. Shown as seven cells, today's ringed in gold, a CLAIM button.
2. FIVE CHALLENGES a day (same for everyone, 1 easy, 2 medium, 2 hard; 1 / 2 / 3 rolls of each kind), a GO button each.
3. PLAYTIME TIERS (15, 45, 90, 180 minutes online today).
The old demo page (Daily2) was a treasure hold with seven gifts and a right-hand panel: 83 texts, 54 under 14 px.

## What is weak
- It IS the grid of seven boxes with a CLAIM button. Nothing is uncertain: the prize is printed in the cell, so the claim gives no surprise (DOPAMINE law 1).
- The streak is a row of ticks, not a journey; day 7 looks like day 1 with a bigger number; there is no long goal after a week.
- The kind rule (a missed day waits once) is the best thing about it and it is one grey sentence.
- No decision at all.

## The player's one decision
ORDER.md warns: do not invent a punishing gamble here. So the base prize is NEVER at risk. The decision comes after it: the tide leaves three shells and the
player takes ONE: more Beli (known), more rolls (known), or the dark shell (unknown: usually small, sometimes a fortune). It is a real "what do I need now,
and do I feel lucky" choice; the other two shells are opened afterwards so the player sees what the dark one held. Second, honest decision kept from the
real page: which of today's challenges to go and do (GO calls api.go(page)).

## What similar games do (from memory of well known games; NO fresh web research was done for this page: say so to the owner)
- Calendar grids with a bigger 7th cell (most mobile games, most Roblox simulators): clear, dead, forgettable.
- "Streak freeze" / repairable streaks (language apps): keeping the streak through one miss holds players better than a hard reset; DOPAMINE law 9 says the same.
- Tap-to-open chests with a rarity light that climbs (card and gacha games): the WAIT is the product; a near miss is common but must not lie.
- Long ladders above the week (28 / 30 day calendars with a mascot or skin at the end): the far prize is shown from day 1.
- Pick-one-of-three after a win (roguelites): a cheap, loved decision.

## Five concepts (stills: concepts.png, made by lab/concepts.html)
1. THE TREASURE MAP: a parchment; each day digs up the next X; a dotted route to a skull island.
2. SEVEN CHESTS ON THE TIDE: a beach at dawn, a row of locked sea chests, one opens a day.
3. THE BOTTLE POST: one bottle washes up a day; its note unrolls into the prize; old bottles on a shelf.
4. THE LIGHTHOUSE: a window lit per day up the tower; day 7 the lamp turns.
5. THE PELICAN POST: a pelican courier drops a parcel on the pier; its route is a line of flags.

## Judged twice
As a hostile art director: 1 is a flat brown rectangle with marks on it (a dashboard in disguise, nothing can be alive on paper); 2 is the grid of seven
boxes again, only on sand; 3 has one good prop and an empty picture; 4 is tall and thin in a wide frame and the reward happens far from the player's tap;
5 needs a character that carries the page and the "route of flags" is decoration.
As an 11-year-old: "a map is homework"; "seven chests, I can see them all, boring after day 2"; the bottle is cool once; the lighthouse "does nothing when
I tap it"; the pelican is funny.
PICKED: 2 + 1 + 3 merged = THE DAWN COVE. From 2: the beach at dawn and the tide that brings the prize. From 3 and ORDER.md: not seven boxes but a
DIFFERENT absurd thing each day, opened its own way (bottle, barrel, clam, crate, sea chest, cannon). From 1: the dotted route, turned into seven sea
lanterns on rocks out to a far island, with a courier turtle that swims one rock further per claim. From 5: an animal carries the streak (the turtle).
4 lost entirely. The pelican survives as two gulls.

## The movie moment (named before building, NORTH-STAR gate 5)
DAY 7: "the sea goes flat, a shadow slides under the turtle, a whale breaches across the rising sun, time slows at the top, it crashes, water breaks over
the frame and a royal chest lands on the beach." DAY 30 adds: "night falls, the far island stands up: it was a giant turtle; it dives and its face rises
in the bay, right in front of you, and it sets a crowned chest on the sand."

## The ladder (each step ADDS one named thing)
COMMON the light / UNCOMMON + THE GULLS / RARE + THE SURGE / EPIC + THE STAR SKY / LEGENDARY + THE GOLD RAIN (hit-stop, sun rays, coins over the HUD) /
DAY 7 + THE WHALE (movie bars, slow motion, water over the frame) / DAY 30 + THE ISLAND WAKES (night, sea lights, the giant, the crown).
