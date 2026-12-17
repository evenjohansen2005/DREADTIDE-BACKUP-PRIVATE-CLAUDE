# AUTO FISH, family "SHOW IT WORKING FOR ME" (brief 025), 2026-12-14 19:05 UTC
Open: http://127.0.0.1:8765/fxkit/pages/lab/buttons3/show/index.html (switch 1..6 on the bar or keys 1-6; RESTART replays a take from 0).
Each take runs inside its own mock of the fishing scene (pier, sea, the base hero fishing by himself at 12 a minute, a fish counter, a mock deck with CAST).
Figures from pages/shared/people.js (read only). Nothing outside this folder was touched. No sounds.

## The six takes (what each is trying to prove, not a ranking)
1. DECKHAND (a figure + a third of the screen). A crewman walks up, says he will fish for you, and does it FREE for 20 s: every fish lands in YOUR counter, a pile grows by his crate. Then he holds out his hand with a Robux coin over it and a big offer: "KEEP ME FISHING? In 20 s I got you 13 fish", HIRE ME FOR GOOD R$ 149 ROBUX, NOT NOW. Price tag on his crate from the first second. Proves: a try that already happened is the strongest want.
2. GHOST TWIN (a figure in the world). A see-through copy of YOU, with a rainbow rim (the one shimmer), sits beside you fishing 40 a minute; his fish fly into a second counter "WITH AUTO" that pulls away from "YOU" ("+10 MORE"). Price plate over his head. Hover: he turns solid and waves, "3x FASTER, ALSO WHILE YOU SLEEP", TRY FREE 20 s. Buy: he slides into you.
3. SPLIT RACE (a third of the screen). Two live windows: "YOU, TAPPING" vs "AUTO" (you asleep, rod in a holder), one minute played 6x fast (said on screen), counters 12 vs 40, then "AUTO: 3.3x MORE". Hover the price: the AUTO window turns to night, "WHILE YOU SLEEP". Price + TRY FREE under it.
4. NEIGHBOUR (a plate on an object). On the next pier another player, BRINEJACK, sleeps in a hammock ("AWAY 3 h") while his rod in a holder fishes by itself; his crates stack up, his number climbs. A wooden sign hangs under his pier: "AUTO ROD: FISHES ALONE" with the price nailed to it. Your hero now and then thinks "MINE TOO?". Hover the sign: "your rod can do this while you sleep" + TRY FREE.
5. TONIGHT (whole screen, opened by the player). A small deck plate "AUTO TONIGHT" with a moon and the price; hovering it darkens the real sky ("SEE YOUR NIGHT"). Pressing it plays ONE NIGHT WITH AUTO in 9 s: movie bars, the clock runs 22:00 to 06:00, you sleep, the rod casts on, crates stack to the sky, the count runs to 19,200, sunrise, "BY MORNING 19,200 FISH, ALL YOURS". Price + TRY + X visible from the first frame of the moment.
6. YOUR ROD (a small deck button, the whole scene answers). The plate sits where AUTO sits now. Every 6 s a rainbow thread runs from it to YOUR rod, which casts by itself and throws up a ghost fish: "YOUR ROD, BY ITSELF!". Hover the plate: your own scene previews AUTO live (you lean back asleep, rod fishes, "WITH AUTO +n").
Press on any take: the button sinks, a flash, rings, "THANK YOU!" with a line that fits the take (about 2 s), then AUTO is on in the scene.

## Honesty (COMMON 16, 17)
Price "R$ 149" and the word ROBUX are on screen before every press. No countdowns except the free try's own real 20 s. The tries are truly free: the try fish really go into your counter. The race and the night are labelled as fast-forwarded projections from the two knobs (12 and 40 a minute; 8 h = 19,200). Rainbow = Robux only; gold = the free try. One shimmering thing per screen (the price sweep, or the ghost rim, or the neighbour's reel), except take 1's offer where the coin's sparks and the button sweep are both on.

## Knobs
show.js top: KN = { YOU_PER_MIN 12, AUTO_PER_MIN 40, PRICE 149, TRY_S 20, NIGHT_H 8, NEIGHBOUR_BASE 2140, THANKS_MS 2200 }.

## Proof
- strips/before.png: one row per take (idle, +1 s, +2 s, hover), plus a row for take 5 before it opens. strips/buy.png: just before, press, thank-you x2, after.
- strips/check-result.json (node docs/redesign/v3/fxkit/pages/lab/buttons3/show/check.js, 1600x900, real mouse): page errors 0, draw errors 0; every take: real hover registers, free try starts (2-6), real click on the price buys; NOT NOW (1), X and try from the night (5) work. 0 frames over 25 ms in about 3,400 frames (headless). Smallest text 24 stage px = 28.5 px at 1600x900.
- Repeat strips: node docs/redesign/v3/fxkit/pages/lab/buttons3/show/strip.js

## Found and fixed on the way
- Takes 2 and 4: the TRY button opened with the hover and vanished when the mouse left the ghost/sign to reach it (the check caught it). Now a hover lingers 1.6 s.
- Take 2: during the free try the ghost's fish were counted twice. Fixed.

## Hard to port to Roblox (COMMON 12)
The ghost twin's tint and rainbow rim are made at runtime (silhouette by compositing): Roblox needs pre-made white/tinted sheets of the hero's frames. The night's 48 crates and 3 flying fish are fine as a pool; the sky's night steps are flat colour swaps (fine). Canvas text with outline = TextLabel + UIStroke.

## Not checked
Sound (none), phone/touch (hover has no touch equal: the tap would have to open the hover state first), a real Roblox purchase prompt, judges, how it feels after an hour, a real 60 fps on a weak PC (only headless Chromium).
