# AUTO FISH, the five finalists (brief 027, seat toy-maker, 2026-12-14)
Open: http://127.0.0.1:8765/fxkit/pages/lab/buttons3/final/index.html . Switch 1..5 (keys 1-5), price button shape PRICE S / M / L (keys s m l), RESTART. Space or the gold CAST = fish by hand.
Code: `final.js` (all knobs in `KN` at the top). Figures from pages/shared/people.js (read only). Nothing outside this folder was touched. No sounds.

## The mock scene (shared by all five)
The player fishes by hand: CAST, the bite comes after 1.8 to 3.4 s, the fish flies into the counter. Under the counter, YOUR PACE = his own hand catches in his last minute of hand fishing (time on AUTO is left out), "CAST TO MEASURE" until he has cast. Nothing is lost if he does not tap (COMMON 5): an idle line just waits.
AUTO = the rod casts and reels by itself at `KN.AUTO_PER_MIN` (24, placeholder). In the checks the robot hand (casting the moment the line is free, 0.7 s reaction) measured 14 to 16 / min.

## What changed per finalist (each fault the judges named)
1. DECKHAND: walks up, says "AHOY! I FISH FOR YOU. FREE, 20 s. WATCH!" and fishes 20 s; every fish lands in YOUR counter, his crate fills. No pop-up: when his 20 s end he turns to you with a speech bubble ("I GOT YOU 8 FISH AND A GLIMMER KOI! KEEP ME FISHING?") next to the big price button (HIRE ME) and a NOT NOW; you can keep casting the whole time. NOT NOW: he waves and walks off, his crate stops (checked: 8 -> 8), no guilt text; the price stays (CALL HIM BACK) and brings him back. Price on screen from the first second (KEEP HIM).
2. GHOST TWIN: "you, with AUTO" is now big (the hero at k=10, about 200 x 250 px plus his rod: a quarter of the scene), pale blue with a rainbow rim, holding the GOLD rod you would own. Two live counters top-left and top-right: YOU (your real catches) vs YOU WITH AUTO (24 / min since you opened the page), the gap written under it. Price (BE HIM) and TRY FREE on the sea in idle. Hover: he waves, "AUTO 24 / MIN, YOU 15". Buy: he slides into you.
3. SPLIT RACE: the YOU lane is your REAL measured pace (or "CAST A FEW TIMES"); the panel is smaller and sits on the sea only (y 424-596), the sky is free. The end line says "AUTO: 1.6x YOU" from your numbers (or "AUTO: YOUR PACE, ALL NIGHT" if you are faster). TRY FREE runs on your own pier (your rod goes AUTO), not in the panel.
4. TONIGHT (merged with "fish while you sleep"): a big moon button (236 x 132) in the sky, price and TRY FREE under it before any press; hover darkens the real sky ("SEE YOUR NIGHT"). The night starts from YOUR count and uses YOUR pace: "11,527 FISH, FROM YOUR 7", "= 14 HOURS OF YOUR CASTING", "ASLEEP WITHOUT AUTO: 7". Price button 76-145 px tall on screen (S-L at 1600x900), TRY FREE, an X top-right from the first frame; everything ends above the dock.
5. MEGA BUTTON (always on): the golden reel sits on its top, its gold rod fishes in the sea above it, a small ticking counter shows the rod's own catch (not yours: before you buy, its fish are its own). One line on the button: AUTO FISH + the price on a calm white chip. TRY FREE beside it.

## NEW in all five: OWNERSHIP
- TRY FREE: 20 s, once (the button disappears after), truly free. It always lands one RARE fish at 9 s: the rarity colour first (a short blue column, rare = blue in the game's ladder; no hold, holds are for epic and up), then the GLIMMER KOI jumps up big with a paper tag "AUTO" on its tail, its name plate with a RARE chip, then it flies into the BAG and stays there with the tag. Hover the bag: "GLIMMER KOI, RARE, CAUGHT BY AUTO". In take 1 the deckhand's free 20 s is the try, and his line brings the koi.
- After buying: the fisher's rod turns GOLD (thicker, with a slow rainbow glint every 3.6 s and a tip sparkle), the dock's ROD plate says GOLDEN, and a badge with the turning golden reel drops in beside the counter and stays. Take 1: the deckhand is the fisher: his rod turns gold and he wears a CREW plate; your own rod stays bamboo (a choice; say if the hero should get it too).
- Price "R$ 149" and the word "Robux" are on screen before any press in all five. No timers except the try's own real 20 s, no invented players, no "fish are waiting".

## The price button, three shapes (switch S / M / L)
S = a dark pill with a rainbow rim, just the price (280 x 56 stage px). M = a rainbow slab, the label on top, the price on a white chip (330 x 88). L = a chunky slab with a lip, a big Robux coin, the label and the white chip; hover: stars orbit (384 x 114). The mega button is the same shape at 1.2x and one line.

## Proof (strips/, run from "/home/user/Ny mappe")
- `node .../final/strip.js [S|M|L]` -> before.png (5 rows idle, +1 s, +2 s, hover, plus a row of the night), try.png (try starts, the rarity colour, the koi named, in the bag with the bag hovered), owned.png (press, thank-you, after, a 1.8x close look at the gold rod and badge). `_S` / `_M` files are the same for the other two price shapes. Seeked frames with a robot hand's casts.
- `node .../final/check.js` -> strips/check-result.json: real mouse clicks at 1600x900 and 1100x700, each with S, M and L (6 runs x 5 takes): real CAST clicks until a pace is measured, price + TRY FREE in idle, real hover, real TRY click, the koi in the bag, real buy, AUTO on, price gone; take 1 NOT NOW; take 4 moon, X, reopen, TRY FREE from the night.
  Result 2026-12-14 19:40 UTC: page errors 0, fails 0 in 30 take runs; pace measured 15 / min; smallest text 24 stage px = 28.5 px at 1600x900, 20.6 px at 1100x700; price button on screen (hit box, 8 px pad included) S 76 / M 114 / L 145 px tall at 1600x900, 55 / 83 / 105 at 1100x700 (mega x1.2); X 67 px (48 at 1100x700).
- `node .../final/phone.js` -> strips/phone.png: each finalist at 390 x 844.

## Found and fixed on the way
- Ghost twin read beige, not ghostly: the rainbow rim copies showed through the see-through body. The body is now solid pale blue, only the rim is rainbow.
- Mega: the label ran into the price chip; the label now shrinks to fit (never under 24 px). The reel was hidden behind the button; now in front.
- The gold rod was a 4-px line, invisible in a still; now 8 px with an outline and a light top edge.
- Phone: the canvas started 1280 px wide before fit(), so a phone browser zoomed the whole page out and the scene sat off screen. It now starts tiny.

## What breaks on a phone (strips/phone.png, 390 x 844 portrait)
The 16:9 scene is 390 x 219 px: smallest text 7.3 px, the price button 44 px tall at L (under that at S/M), TRY FREE 23 px tall, the switch bar is cut off. Hover does not exist on touch (ghost wave, moon preview, bag card). In landscape on a phone it would be about twice that; not checked.

## Hard to port to Roblox (COMMON 12)
Ghost twin: tint and rainbow rim are made at runtime by compositing (needs pre-made white/tinted sheets of the hero frames at the big size). The rainbow faces are one pre-made band sheet moved inside a clip (UIGradient or a clipped ImageLabel: fine). The gold rod is a drawn line (in Roblox: a rod sprite swapped for a gold one, the glint a small moving image). Canvas text with outline = TextLabel + UIStroke.

## Not checked
Sound (none), a real phone or touch, a real Roblox purchase prompt, judges (none run by me: I do not rank my own), how it feels after an hour, real 60 fps on a weak PC (headless only), whether "once" for the try should be once per player for good (here: once per take, RESTART gives it back).

## BRIEF 028 (2026-12-14 19:50 UTC, seat page-builder): bigger, in the LAB as "BUY AUTO?" (second toy)
- Order now 1 GHOST TWIN, 2 TONIGHT, 3 DECKHAND, 4 SPLIT RACE, 5 MEGA BUTTON (`ORDER` in final.js); it opens on GHOST TWIN. Take logic reads the take's id, not its number.
- Price L is the default and 616 x 164 + 22 lip (old 384 x 100 + 14: 1.6x); "R$ 149" on the white chip is 60 px (the label 40 px), the biggest text on it; a slow shimmer (5.2 s, 40 px band) and a breathing pulse (2.8 s, +-2.5 %).
- One OFFER ROW in every take (`offerRow`): the price button on the sea, bottom at 590, TRY FREE beside it at the same height (232 wide); in DECKHAND NOT NOW takes TRY's place at the ask (before it, his free 20 s is the try).
  To keep every bobber visible above that row the horizon went up (SURF 104 -> 92, deck 95 -> 83, hero at x 240). GHOST TWIN's counters moved beside yours (top middle); SPLIT RACE's panel now sits just above the horizon, right (the sea is the offer row); the night's numbers moved up.
- DECKHAND: he, his rod and his crate of fish are drawn 2x (k 8); the crate stands left of him, his speech bubble top right.
- MEGA BUTTON: 640 px wide (half the 1280 scene) at every shape, reel on top (r 52).
- index.html now mounts the game shell (dock, top off): the scene shown at 960 x 540 (3 px per art px), the five takes as 296 x 100 touch buttons (number + name) right, PRICE BUTTON S / M / L and RESTART under the scene. Keys 1-5, s m l, Space still work. "YOUR PACE: CAST FIRST" (was CAST TO MEASURE, it ran into the label).
- Proof: pages/lab/check.js (bundle, real clicks, 1600x900 and 1100x700) and docs/buy-auto-in-lab.png. check.js / strip.js / phone.js in this folder were NOT re-run after this change (they were written for the old page; the strips/ show the OLD sizes).
