# FINAL (brief 284, 2026-12-17): THE DEEP HAUL. This part wins over everything below.

## Brief 289 (2026-12-17, P3 page side, the one game): read this first
NO WEAPONS (DECISIONS 287): every chest is a HOARD of fixed items from rewards-286.js (a copy of docs/atlas/economy/rewards-286.json): the week, day 15, day 30, gems by road week, the one streak save a week. 'OR BETTER INSIDE' and 'OPEN IT ON THE FIGHT PAGE' are gone; each hoard says what it holds; 'N HOURS OF AFK GAIN' pays N x PLAYER.afkPerHour (placeholder 50,000). Items go to PLAYER.items; no FIGHT badge. Weak: on day 30 the Kraken's haul REPLACES the week day's haul in the film (its items are still paid). check.js: 32/32.
Backups: *.bak-289. The game walk for all eight pages: node docs/redesign/v3/fxkit/game/p3-pages-walk.js.
Owner (274): "Really get creative on the daily page (IT DOES NOT HAVE TO LOOK LIKE IT CURRENTLY DOES)"; (284) "run a few runs of polishing, trying different stuff".
The round-4 page (the dawn cove) is backed up in `lab/round4/` (daily.js, index.html, check.js, NOTES.md). The three concepts of brief 274 are in `lab/c274/`.
Open: http://127.0.0.1:8765/fxkit/pages/daily/index.html  Switches: `?day=1..7 ?total=n` (14 = the DEEP-SEA day, 29 = the KRAKEN'S day) `?claimed=1 ?still=1 ?fresh=1 ?alt=1 ?dev=1`.
Stills (all looked at; the film frames at half size except the ones named in the report): `shots/f_*.png`; side by side: `shots/f_side_by_side.png` (f_main + f_alt).
Remake: `node docs/redesign/v3/fxkit/pages/daily/shots.js`. Robot: `node docs/redesign/v3/fxkit/pages/daily/check.js` (30/30, `check_last.txt`).

## Fix round after the planner's review (2026-12-17 04:0x UTC)
- LANDING: the ship sits 8 art px lower (deck y 82), the captain stands aft of the mast (x 190), every chest lands at x 296 between the mast and the crane:
  all six kinds are whole below the top bar and beside the captain (shots/f_*_slam.png; the KRAKEN'S coral top is at art y 3). The winch moved aft of the captain.
- SPLASH COLUMN: three tones of foam cut in 2 px rows with a moving edge, a foam head of blobs, drops thrown off it (RUBY, DEEP-SEA, KRAKEN'S).
- NO DICE: the daily pays GEMS (DECISIONS, THE ECONOMY CALLS). KNOB, placeholder: 10 / 10 / 15 / 15 / 20 / 20 / 30 a day = 120 of the week's 350 free gems.
  The shell's own gem flies to the gem counter. The coin stays the shell's coin.
- WEEK PLATE: the seven numbers are 5 x 7 pixel figures drawn on the art canvas. pixelgrid on the plate: 100% PASS (was 74%).
- MOTION: `shots/daily-reel.mp4` (24.8 s, 1280 x 720, real clicks: REGULAR, RUBY, KRAKEN'S) and `shots/daily-reel-sheet.png` (8 frames). Remake: `node .../daily/reel.js`.
- The Kraken's eye is no longer drawn as a thin line while it shuts.
Faults still there: the arms reach for the chest but do not wrap it; the water column is drawn in front of the chest as it breaks the surface; nobody stands AT the
winch (the captain is beside it); the reel is 24.8 s, not 20 (three real hauls, cut 2 to 3 s after each name lands).

## The page
A cut through the sea under our ship. The captain (the real fight figure, shared/people.js) stands at the winch. Today's prize hangs on the chain in a shaft of light.
Tomorrow's hangs under a marker buoy on the right (so nothing ever covers it: day 7's RUBY chest hangs clear of it). The month's two far prizes lie on the sea bed:
the DEEP-SEA CHEST (day 15) and the KRAKEN'S CHEST (day 30) straight under the hook. The week is a plate in the sky. One lime button: HAUL IT UP! (BUY-BUTTONS rules).
After the claim: tomorrow's prize has moved onto the hook, the buoy holds the day after, the button shows the real time to the next day (UTC midnight).
EVERYTHING CAN BE TAPPED (the bar: pages/ranks/): the prize itself claims; the 7 week cells, the buoy, the two far chests and the captain answer with one line.
A tap during the film (after 1 s) skips to the slam.

## ONE PIXEL SIZE
The whole picture is one 640 x 292 art canvas shown at 2x. No sprite is scaled: every chest is 2 screen px per art px, on the hook, on the sea bed and in the pay-off.
(The 274 concept drew today's chest at 4 px and the pay-off at 6 px.) The pay-off is therefore not a close-up: the prize is swung onto OUR DECK beside the captain,
slams there, and the name (88 px) lands under the ship. tools/pixelgrid.py on shots/f_main.png: the hung chest 100%, the ship 100%, the captain 100%, the buoy prize 100%,
the KRAKEN'S chest 89% and the DEEP-SEA chest 87% (their soft depth tint), the whole KRAKEN film frame 100%; the week plate 74% FAIL because its seven numbers are
font text (the shell's own words measure the same way).

## EVERY PRIZE ITS OWN HAUL (KIND table in daily.js; ms to the slam / in all)
- REGULAR 2400 / 4860: a quick clean pull.
- LUCK 2850 / 5810: a ring of golden fish swims the horseshoe up; on the deck the LUCK number climbs from x1.00 and stops on its true value.
- GOLD 2750 / 5510: it sheds coins all the way up; the splash is coins.
- DIAMOND 3100 / 6160: cold light, ice shards trail it, ice plates close the surface, it knocks, then breaks through in shards.
- RUBY 4050 / 7510: a red heartbeat in the deep (three rings), two heaves, the ship sits low, a column of water, gold rain.
- DEEP-SEA (second haul on day 15): the lights go out under water, it is dragged off the sea bed glowing teal with jellyfish beside it.
- KRAKEN'S 8250 / 13010, THE EVENT: the sky goes to storm, an eye opens in the dark, four arms rise, the chest is pulled up and PULLED BACK twice (the ship is dragged
  down, the captain staggers, filled lightning), it tears free, the tallest splash, an arm slaps the water after it, the longest hold and the most gold.

## The alternative take (`?alt=1`, main screen only)
The rest of the week heaped on the sea bed in day order (nearest day in front), the month as 30 pips in the sky; no buoy, no week plate, no far chests.
I would ship the FINAL: one thing to read (today), one thing teased (tomorrow), and the Kraken's chest in view every day as the month's goal. The alternative shows more
prizes at once but its stickers sit on the chests and on day 1 six chests overlap.

## Data and MOCK
The reward list is round 4's (K.DAYS = KNOB.prize of the backed-up daily.js). The save is the shell's one save (PLAYER.daily streak / total / last); paid at the tap.
MOCK: PLAYER.chests / luckBoost / dice are written but nothing reads them yet; "miss one day, streak saved once" is only the captain's line, not simulated;
the round-4 extras (five challenges, playtime hourglass, first-visit hand, crab coin) are NOT on this page.

## Weak points
1. The pay-off prize is small on the page (164 px wide) because of the one-pixel-size rule; the name and the light carry the moment, not the size of the chest.
2. On the deck the wide chests (KRAKEN'S, DIAMOND) overlap the captain and the davit, and the KRAKEN'S coral is cut by the top bar.
3. The Kraken is an eye and four arms, not a body; the water column of the big splashes is three plain white blocks.
4. Stickers and the tip line are DOM text turned a few degrees (smooth edges); the squash on the slam scales a sprite for 180 ms.
5. The DEEP-SEA haul's chain runs slanted through the water from the bow to the left sea bed.
NOT checked: sound (none), any size but 1280 x 720, frame rate, the page inside the one-game bundle.

# ROUND 4 (2026-12-17): PRIZES WORTH COMING BACK FOR. This part wins over everything below.
Owner (266): "Perhaps we upgrade the daily reward page". Brief: docs/briefs/266-ROUND.md. Backup of round 3: `lab/round3/` (daily.js, index.html, check.js).
Stills (real shell, 1280x720, looked at full size): `shots/r4_main.png` (day 3), `r4_day1.png` (first visit), `r4_day6.png` (day 14 of 30), `r4_gold_rise/_slam/_claim/_fly.png`,
`r4_luck_rise/_claim.png`, `r4_ruby_rise/_claim.png` (day 7, after the whale), `r4_kraken_rise/_claim.png` (day 30), `r4_deep_claim.png` (day 15 of 30: the day's REGULAR pop,
then the DEEP-SEA pop), `r4_after.png` (come back plate). Remake: `node docs/redesign/v3/fxkit/pages/daily/lab/round4/shots.js [main|gold|luck|ruby|kraken|deep|after]`.

## What changed
1. EVERY DAY HAS ONE THING WORTH WANTING, on top of the real coins and rerolls (KNOB.prize, KNOB.thing):
   DAY 1 REGULAR CHEST, DAY 2 LUCK x1.25, DAY 3 GOLD CHEST, DAY 4 LUCK x1.5, DAY 5 DIAMOND CHEST, DAY 6 LUCK x2, DAY 7 RUBY CHEST (week prize, still brought by the whale).
   The road to 30 (claims ever, never reset): DAY 15 of 30 adds a DEEP-SEA CHEST, DAY 30 is the KRAKEN'S CHEST (was "30 gems and a legendary haul").
2. OUR REAL CHESTS: the chests are the fight's own (`fight/lab/reveal4v2/chest.js`, CHEST4, loaded by index.html, not copied). They are drawn on a third canvas
   (`el.ch`, 1280x720, z 1) at 2 screen px per chest px on stations 1/3/5, 3 px for the week prize and the island's KRAKEN'S CHEST is 2 px (it sits on the island,
   top right, with its tentacles). On the art canvas a chest is a blank stand-in of the same size, so every placement rule (tags, hit box, gulls, rays) still works.
   Luck days keep the cove's own things (bottle day 2, clam day 4, cannon day 6) and their openings.
3. THE CLAIM POP (the pay-off, ROUND 4 block in daily.js): a chest rattles on its station with its lid cracking open in its own colour, jumps to the middle and grows to
   4 px per chest px (= the cove's pixel size), hangs, SLAMS (squash and spring, dust, shake, a flash in its colour), turning wedges of light behind it, the cove dims,
   the plaques fade to 30%, its name lands big (76 px) in its colour, "X OR BETTER INSIDE" when the chest has a certain floor (DIAMOND UNCOMMON, RUBY RARE, DEEP-SEA EPIC,
   KRAKEN'S LEGENDARY: MODEL4 step odds = 1, no stage bonus counted), then "ADDED TO YOUR CHESTS: OPEN IT ON THE FIGHT PAGE" and it flies into the FIGHT tab, which gets
   the shell's badge. Bigger chests hang longer and hit harder; the KRAKEN'S CHEST adds slow motion, a horn, 70 coins of gold rain, and comes out of the giant's mouth.
   LUCK days: the thing opens as before (the haul climb is kept), the coins fly, then a big horseshoe slams the same way: "LUCK x1.5! / FOR YOUR NEXT 20 CHESTS".
   A chest day has NO haul climb (the chest is the prize; its own climb happens when it is opened). Paid at the tap as before (PLAYER.chests[type]++, PLAYER.luckBoost).
4. PLAQUES: "DAY n" / coin + amount, dice + number / the prize (chest icon + its type in its colour, or horseshoe + "LUCK x1.5"). 24-26 px. The rule plate still names the dice.
5. TOMORROW TEASED: the come-back plate now says the prize: "COME BACK IN 23H 00M FOR / DAY 4: LUCK x1.5" (or "DAY 5: DIAMOND CHEST", "+ DEEP-SEA" on day 15).
6. MONTH GOAL: "DAY 3 OF 30 / DAY 15: DEEP-SEA CHEST / DAY 30: KRAKEN'S CHEST / LEGENDARY OR BETTER INSIDE", the pip bar marks day 15 (teal) and day 30 (pink) with a flag.
7. Hint "TAP TO OPEN" -> "TAP TO CLAIM" (a chest is not opened here). Claimed chest stations show the chest open, empty and dulled, with the tick.
8. The streak rule is UNCHANGED (round 3 wording; it already was the gentle honest rule: miss one day and the streak waits once; the road to 30 is never reset).

## Checks
`node docs/redesign/v3/fxkit/pages/daily/check.js` (updated: prize strings, a 30 s wait for the longer claim, new section 9 = the prizes are paid: gold -> chests.gold 1,
day 4 -> luckBoost x1.5 / 20 chests, day 15 of 30 -> regular + deepsea, day 30 -> kraken, day 7 -> ruby). Last run: `lab/round4/check_last.txt`: fails [], errors [].
Measured there (game time, this slow shared machine): tap to first coin 4.2 s on a chest day (was 1.5 s), whole loop 8.9 s with real clicks; day 7 about 19.7 s, day 30 about 31 s.
The shells wait: a chest day's welcome-back no longer has the "at least UNCOMMON haul" (a chest day has no haul); the check now accepts the chest instead.

## Rules invented in round 4 (for the economy plan; all KNOBs)
- Luck boost: multiplies the chance of every chest step like the endless stage bonus (DECISIONS 19:44) for the next 20 chests. Boosts do not stack: the bigger one is
  kept and the count is refilled to 20. NOT wired to the fight page (nothing reads PLAYER.luckBoost yet). Shown as "LUCK x1.5" in the same form as "STAGE 15 -> LUCK x1.15".
- Chests from the daily go to PLAYER.chests by type. NOTHING opens them yet: the fight page's reveal is a lab. "OPEN IT ON THE FIGHT PAGE" is a promise the game must keep.
- One KRAKEN'S CHEST every 30 claims: the chest is 1 in 1,000 from fights (MODEL4 share .001). This is generous on purpose (the monthly goal); say if it is too much.

## Weak now (blunt)
1. Two pixel sizes on one screen: the chests on the stations are 2 px (3 px for the week prize), the cove is 4 px. The pop itself is 4 px. It reads, but it is a mix.
2. The rays behind the pop are heavy: 14 wide wedges at 45-80% alpha over a dimmed cove. Good weight, a little loud for a REGULAR chest (all chests get the same rays).
3. The loop is longer (day 3 about 7 s of game time to the shells, was about 4 s). That is the point (his "felt SO quick"), but veterans can only skip by tapping (4x).
4. The horseshoe icon at 28 px can read as a magnet.
5. The KRAKEN'S CHEST on the island overlaps the right end of the pip bar a little and its tentacles touch "WEEK PRIZE".
6. Nothing opens the daily chests and nothing reads the luck boost: the page pays into fields no other page uses yet.
7. Still no sound check (no new sounds; existing names only), no fresh-eyes test, no phone (not asked).

---------------------------------------------------------------- ROUND 3 and older (kept for history) ----------------------------------------------------------------
# ROUND 3 (2026-12-14 17:08 UTC): the seven fixes from the fresh-eyes stranger test. This part wins over everything below.
Backup of round 2: `lab/round2/daily_r2.js`, `check_r2.js`. Stills (real shell, 1280x720, looked at full size): `shots/r3_main.png`, `shots/r3_after_claim.png`, `shots/r3_day1.png`.
1. DICE NAMED: every plaque now has two prize lines, "coin 250K" and "dice 3 REROLLS" (plaques 96 px tall, things stand 16 px higher). Said once, in
   the rule plate: "DICE REROLL YOUR FRUIT OR WEAPON." The come-back plate says "4 REROLLS" too.
2. HAND / TOMORROW: the hand now stands on the LEFT of today's thing (mirrored), away from the TOMORROW tag. On day 1 there is no room on the left, so it
   stays right; there it overlaps the barrel's lower half, not the tag.
3. RULE: a wooden plate under the streak line, 22 px text: "EACH DAY IN A ROW PAYS MORE. / MISS ONE DAY: STREAK IS SAVED ONCE." On a missed day the plate
   darkens and says "YOU MISSED A DAY: STREAK SAVED THIS ONCE. / MISS AGAIN: BACK TO DAY 1." (or "YOU MISSED AGAIN: STREAK BACK TO DAY 1. / THE ROAD TO DAY 30 IS KEPT.").
4. SIZES: the 30-day bar is 30 pips of 12 x 16 px (480 px long; was 8 x 12); plaque text is 24 px on every line.
5. FUTURE DAYS: icons keep full colour, text is light cream on a duller board (no more grey icons). Claimed days stay dulled (80%).
6. YOU pennant: REMOVED (no hero on this page to put it on). Today is marked by the pale frame, "TODAY: DAY 3", the outline and the rays.
7. ONE BELI NUMBER: the page never held its own number in round 2 (the strip is the shell's, it reads PLAYER). The mismatch was that pages did not share the
   player. Daily now mounts the shell with `persist:true` and reads PLAYER after the mount, so Beli, the streak and a claimed day carry between pages and
   reloads in one tab (checked: set 2.64M, claim, reload: 2.89M and "COME BACK" both times). `?fresh=1` gives robots the fresh demo player.
   NOT FIXED BY ME: Upgrades mounts the shell WITHOUT persist (pages/upgrades/index.html, not my folder), so what is earned there is still not saved. Until
   every page passes `persist:true` the numbers can differ again.
Also fixed (found by the fuzz): closing the page while the shell's coins flew let the old show continue in the reopened page (null error). Guarded.
Check: `node docs/redesign/v3/fxkit/pages/daily/check.js` -> `fails []`, `errors []` (lab/round2/check_last.txt).
Weak now: the top-left is a sign + a line + a three-line plate (a lot of words for a small corner); the big pip bar touches the island head; the plaque row
is denser (three lines each); day 1's hand overlaps the barrel; no new models; `out/` bundle not rebuilt by me; sheet.png / states.png are still round 2.

# DAILY page "THE DAWN COVE": ROUND 2 notes (2026-12-14 10:10 UTC). Round 1 notes are kept below; where they disagree, this part wins.

Why: owner entry 61: "The daily page, its also REALLY hard to understand whats happening", no navigation at the bottom, "better models/better clearance",
and "DONT BE TOO STRICT IN THE WAY THAT WE MIGHT BE LOCKED OUT OF WHAT WAS GOOD". Backup of round 1: `lab/round1/` (daily.js, index.html, check.js, pictures).
Open: http://127.0.0.1:8765/fxkit/pages/daily/index.html  (new switches: `?first=1` the hand, `?noshell=1` the stand-in strip and dock; old ones still work).

## What changed
- THE SHELL: index.html loads `../shared/shell.js`; daily.js calls `SHELL.mount({page:'daily', stage})`. The scene is drawn 10 art px higher (DY) and laid out
  in the middle 1280 x 584. The page draws no counters. Beli, gems and pearls fly with `SHELL.coins(.., {add:false})` (paid at the tap, counted when they
  land); `SHELL.badge('daily', 1)` while a claim waits. Without shell.js a plain stand-in strip and dock of the same heights appear (robots only).
- ONE PATH: seven stations in a row on the beach. Each has a plaque (DAY n, coin amount, dice amount) and that day's own thing standing on it.
  CLAIMED = opened, dulled, a teal tick, dark plaque "DAY 1 CLAIMED". TODAY = the only bright thing: white outline, rays, it rattles, a pale-framed plaque
  "TODAY: DAY 3", "TAP TO OPEN" over it, the YOU pennant planted on it. TOMORROW = whole and bright with a "TOMORROW" tag. LATER = dulled but readable.
  DAY 7 = the royal chest, never dulled, tagged "WEEK PRIZE".
- ONE METAPHOR PER MEANING, each labelled (top left): sign "DAILY REWARD"; "STREAK: 2 DAYS IN A ROW"; what it gives "EVERY DAY IN A ROW PAYS MORE.";
  the missed-day rule "MISS A DAY: FORGIVEN ONCE, THEN DAY 1." On a missed day these two lines turn into a dark box that says what happened.
  Month goal (top right): the crowned chest DRAWN on the island, "DAY 3 OF 30", "DAY 30 OPENS THE BIG CHEST: 30 GEMS AND A LEGENDARY HAUL", 30 pips.
- AFTER THE CLAIM: rewards fly to the shell's counters (dice fly to the REROLLS tab: the shell has no rolls counter), the tick is stamped on the station,
  the streak line counts up, and a wooden plate hangs over tomorrow's thing: "COME BACK IN 23H 00M FOR / DAY 4: 400K x4 ROLLS" (live timer).
  After day 7: "NEW WEEK, DAY 1: ...". The day before the 30th: "DAY 30: THE BIG CHEST".
- FIRST VISIT: a gloved hand points at today's thing until the first claim (`PLAYER.daily.seenHand`), never again in that session.
- `KNOB.nearMiss = 0` (no fake near misses). `KNOB.autoOpenMs = 0`: the page no longer claims by itself (a page that plays itself teaches nothing; the
  knob still works). `autoPickMs` 12 s (the bonus shell still takes itself so nothing can hang).
- Day 7: the royal chest stands on station 7 all week; the tap brings the whale, whose wave bursts over the chest (it used to be thrown from the sea).
  Day 30: today's station is empty, the hint says "DAY 30! TAP THE BIG CHEST", the island show is unchanged.

## CUT, and why (say if any of it should come back)
- The six rocks with green lanterns, the dotted route and the courier turtle: three metaphors for "which day", now said by the stations.
- The hourglass (playtime prizes) and the five shells on a log (today's five challenges): LEFT OUT of this page. They were two more unlabelled things
  on the claim screen. They need one labelled place each (a "TODAY'S TASKS" board), not built here. The code (task(), glass()) is still in the file, unused.
- The dark silhouette "tomorrow" offshore (tomorrow's thing now stands on its station), the palm in front (it covered station 1), the sign "DAY 3 OF 7".
- KEPT (the safety valve): the cove, sunrise that stands higher each day, all six things and how each opens, the light that climbs the rarity colours,
  gulls / surge / star sky / gold rain, the three bonus shells (now "BONUS! THE TIDE LEFT 3 SHELLS. PICK ONE."), the whale, the island that wakes,
  the crab's coin, all sounds. The whale's shadow still circles on day 7 (muted, unlabelled, on purpose: it is the lead-in to the surprise).

## Layout variations (lab/round2/variants.png; variant_A..D.png at full size; `node lab/round2/variants.js`)
A a row of seven on the beach, each day's thing on its plaque: PICKED. One line the eye walks left to right; today's thing and its number are the same object.
B stepping stones out to the island: LOST. Labels scatter over the sea, far days shrink, the clam is not on "DAY 3".
C a pier of seven planks with only today's thing on the beach: second. Clear, but a strip of cells under an empty beach, and the thing is not on its day.
D a calendar carved on a wreck: LOST. The clearest table and the death of the place: 45% of the screen is a brown board (the dashboard he disliked).

## THE FIVE-SECOND TEST (U1), done by me from final.png only. NOT done by a fresh helper: I have none; it still must be.
(a) what page: "DAILY REWARD" (sign) + DAILY in the strip: yes. (b) what to press: the glowing clam with the hand and "TAP TO OPEN": yes.
(c) what do I get: plaque "TODAY: DAY 3 / coin 250K / dice x3": yes for the coins; the DICE is a guess for a stranger ("x3 of what?"). The come-back plate
says "ROLLS" and the dice fly to the REROLLS tab, but before the first claim nothing names them. Honest fail of one third of (c).
(d) streak: "STREAK: 2 DAYS IN A ROW" + what it gives: yes. (e) tomorrow: the crate tagged TOMORROW over "DAY 4 400K x4": yes.
Likely wrong guesses: "the top-right chest and the bottom-right chest are the same thing" (same drawing, one has a crown); "the green lump by the island
is a rock" (it is the island's head: a secret, fine); "x3 is a multiplier".

## Checks
`node docs/redesign/v3/fxkit/pages/daily/check.js` from `/home/user/Ny mappe` (about 4 minutes; last output `lab/round2/check_last.txt`): 3 fresh loads with
real clicks and every label read back; 12 day cases (7 days, two 30ths, both missed kinds, streak 23); 49 ordered pairs; knobs; close mid-show; days
passing; 220-click fuzz over the whole stage with the dock; smallest text; nothing pressable in the dock's 8 px; the stand-in. Result: see the last line.
Measured: smallest text 24 px; loop 7 to 8 s (day 7 about 12 s, day 30 about 21 s).
`node docs/redesign/v3/fxkit/pages/daily/lab/round2/sheet.js` remakes final.png, lab/round2/states.png, sheet.png with the real shell on.

## Blunt: what is weak now
1. The row is CROWDED: seven things 22 to 60 art px wide fill all 320. It reads as a line, but there is no calm beach left and the sea is a thin band.
2. Dice = rolls is not named before the claim (above). A word does not fit on a 164 px plaque at 24 px.
3. The two chests (week, month) are the same model. Day 30 needs its own drawing.
4. No new models: "better models" was answered with outline, glow and dulling, not with redrawn things. The hand and the YOU pennant are quick drawings.
5. The top-left text is three outlined lines: readable at 24 px, heavy. The rule is correct but long.
6. Rolls have no counter in the shell; dice flying to a tab is my guess. My gem icon is a teal diamond, the shell's is pink.
7. After day 30 the month label is hidden until the next day (no "new month" words).
8. Still judged by its builder only; sound never heard; no phone test. Variations were made for layout only (4), not for plaque, tick or hand.
9. Dead code left in daily.js (flame, palm, task, glass, turtle art) to keep the diff small.

## Invented in round 2
The YOU pennant, the hand, "WEEK PRIZE", "forgiven once" wording, dice flying to REROLLS, `PLAYER.daily.seenHand`. Roblox: all new art is sprites
(tick 13x13, pennant 19x11, hand 26x24, dulled copies = ImageColor3 tint); plaques are Frames; the plate and labels are TextLabels; rays are 9 small Frames.

---------------------------------------------------------------- ROUND 1 (kept for history) ----------------------------------------------------------------
# DAILY page "THE DAWN COVE": notes (2026-12-14 09:10 UTC)

Open: http://127.0.0.1:8765/fxkit/pages/daily/index.html   (server root docs/redesign/v3). Address switches: ?day=1..7 ?streak=n ?total=n ?claimed=1
?missed=1|2 ?grade=0..4 ?near=0|1 ?mystery=0..3 ?seed=n ?mute=1 ?auto=ms. Examples: `?day=7` the whale, `?day=2&total=29` the island,
`?day=4&missed=1` the turtle kept your place, `?day=5&missed=2` welcome back, `?day=6&grade=4` cannon + legendary.

## What was built
- `daily.js` (one file, no dependencies, 103 KB): `window.PAGE_DAILY = { open(host, api), close(), test }`. One 320 x 180 canvas shown at 4x (every
  picture and every particle is on the 4 px grid, one pixel size), a second canvas over the HUD for bars, flying rewards and water over the frame, and
  a few DOM words in Jersey 25.
- The place: dawn sky in flat bands, a sun that stands higher each day of the week, drifting clouds, the far island, sea with moving glints and the
  sun's road, six rocks with lanterns + the island's lantern, the dotted route, the courier turtle, the tide line that breathes, beach, a crab, two
  gulls, a palm in front that sways. Pointer parallax in whole art pixels on five layers.
- Six things the tide brings (bottle, barrel, clam, crate, sea chest, cannon), each with closed / opening / open frames and its own opening effect
  (cork pops, staves burst, bubbles and a pearl, the lid flies, the padlock drops, the cannon fires). It arrives on a wave when the page opens,
  rattles and leaks light while it waits, and opens itself after 9 s (KNOB.autoOpenMs).
- The claim show: wind-up, open, a light column that climbs the rarity colours step by step, a near miss 40% of the time (the light strains toward the
  next colour and falls back), the result slammed in that colour, the lit lanterns turn that colour, the ladder extras, rewards fly to the counters.
- The decision: three shells (Beli / rolls / the dark one). The other two open afterwards ("IT HELD 5 PEARLS"). Takes itself after 6 s (the plain Beli).
- The journey: the turtle swims to the next rock, the lantern flares, the sign says DAY n DONE, tomorrow's thing surfaces offshore as a silhouette
  with a tag ("TOMORROW  THE CANNON · 6 ROLLS", "DAY 7: SOMETHING BIG", "THE ISLAND WAKES"), a NEXT TIDE timer.
- Day 7: the whale (13 poses drawn pixel by pixel from one design, so it turns through the breach). Day 30: the island rises, dives, and the giant's
  face comes up in the bay. Both skippable (any tap during a show runs it at 4x).
- Missed day, kindly: once = lanterns burn low, the turtle sleeps on its rock, "YOU WERE AWAY. THE TURTLE KEPT YOUR PLACE. NOTHING IS LOST.", the
  lanterns re-light in a chain at the claim. Twice = lanterns out (smoke), a new route from day 1, the first haul is at least UNCOMMON, and the
  road to 30 (total) is not reset.
- Today's five challenges = five shells on a driftwood log (dull = not done, bright and hopping = tap to claim, open = taken); a tap on an undone
  one shows the task and GO (api.go(page)). Playtime = an hourglass (tap to claim a reached tier, else it says when the next one is).
- A surprise nobody announced: the crab has a coin once a day.
- The result is decided and PAID at the tap; the show only tells it. close() mid-show loses nothing (an untaken shell pays its plain Beli).

## Test hooks (PAGE_DAILY.test)
state(), set({ day, streak, total, claimed, missed, playMin, tasksDone }) = jump to any day and any streak, force({ grade, near, mystery, seed, mute }),
skipDays(n) (time passes, same path as a player waiting), claim(), pick(i), freeze(on), speed(n), seek(ms) (async: steps game time for film strips),
rects() (centres of everything tappable, for real clicks), look({ sky, flame }) (the variation sheets), art(), KNOB.

## Checks and how to repeat them
`node check.js` (last output in lab/check_last.txt): 3 fresh loads played with real clicks; all 7 days + day 30 twice + both missed kinds + streak 23;
64 ordered pairs of tappable things (each then played to the end); auto-open and auto-pick; close mid-show and reopen; next day / kept / restart by
skipping days; a 240-action random-click fuzz with day skips and close/open; measures. Result: fails [] errors [].
Measured: chrome at rest 6.2% (ready), 8.4% (claimed), 11.7% (with the "kept" sentence up); smallest text 24 px (most 26 to 44); no text on text at
rest or at the shells; tap to first coin in the counter 1.5 s (common), 2.6 s (rare with a near miss), 2.9 s (legendary); the whole loop 8 to 9.5 s
with an instant shell pick (day 7 about 14 s, day 30 about 24 s of game time, both skippable); 1920 x 1080 = scale 1.5 = 6 screen px per art pixel.
`node lab/sheet.js` remakes final.png and sheet.png; `node lab/variants.js` the sky and lantern sheets; lab/sprites.html?only=cont|whale|small the
enlarged close-ups (lab/closeup_*.png).
Variation picks: SKY A (indigo to peach) of four: B's cream band washes out the sun, C reads pink like Mythical, D loses the palm. LANTERN A
(sea-glass aqua) of four: cream vanishes on the sun's road, pale blue is Rare, coral is Mythical. Redrawn after close-ups: the whale (first take was a
pencil with two balls), the rocks (tombstones), the clam (a brain), the island's head, the shells.

## INVENTED (the real game has none of this; list for the server work)
The haul's rarity and its Beli multiplier (x1 to x5) and gems for Epic / Legendary; the near miss; the three shells and the dark shell's table
(5 pearls / 3 gems / 5 rolls / x10 Beli); the 30-day ladder (`total`, never reset), its legendary haul, 30 gems and the title "ISLAND FRIEND";
day 7 at least Rare; the welcome-back minimum; the crab's coin; week flags on the island. Pass XP of the real claim is NOT shown. "Rolls" is shown as
one number (the real game has four kinds; all four get the same amount). beliBase stands in for "best job's pay". All in KNOB.

## Blunt: what is still weak
1. NOT JUDGED AS MOTION by anyone but me through film strips; sound was never heard (files are wired, names logged); no phone, no real GPU.
2. No separate critic played it; I judged my own work.
3. Variations are thinner than the method asks: four skies, four lantern lights, and redraws; the six containers and the HUD plates got ONE design each.
4. The shell choice is a guess, not a skill. It is a decision, but a light one.
5. The near miss flashes the next rarity's colour for a result that is lower: DOPAMINE law 3 says a rarity cue must never be faked. It was asked for;
   the owner should decide. KNOB.nearMiss = 0 turns it off.
6. Day 30, first half: the far island on its shell with the small head reads like a snake for a second. The giant's face reads a bit like a frog.
7. The open barrel frame and "tomorrow's" dark silhouette are the weakest drawings; the beach is still plain on the left.
8. Challenges and playtime are thin: no reveal show, no "CLAIM ALL" chain, the hourglass does not explain itself until tapped.
9. A legendary and an Epic both darken the sky; the ladder's top two steps look alike for half a second.
10. The page sits in a 16:9 stage; nothing was done for narrow phones. Jersey 25 comes from Google Fonts (one neutral web request).

## Roblox notes
- Sprites: every drawing is a small canvas; export as sheets (containers 3 frames, flame 3, turtle 3, crab 2, gull 2, whale 13 poses, giant 9 states).
- The whale and the giant are computed per pixel here; in Roblox they are just those pre-rendered frames.
- Sea glints and the sun's road: a few tiling ImageLabels scrolled at different speeds (not hundreds of 1 px Frames). The breathing tide line is drawn
  per column here; in Roblox use a wavy foam strip (2 or 3 frames) moved up and down over a sand Frame: the wobble will be simpler.
- Night: ImageColor3 on the sky, sea and sand images in four steps (it multiplies, which is what is needed). Sea lights: a 4-frame sprite.
- Light column: a Frame + two inner Frames, colour and width stepped. Flash: one Frame, transparency in three steps. Bars: two Frames; the HUD slides out.
- Slow motion and hit-stop: the page has ONE clock (step(dt)); in Roblox every motion reads the same clock value. No TweenService for the shows.
- Gold rain uses up to 80 coin images and the whale splash 110 particles: pool about 120 ImageLabels in the overlay ScreenGui, or cut the counts.
- Nothing uses blur, masks or blend modes. Flat alpha is used only for the flash and the dimmed unpicked shells.

## Brief 310-C (2026-12-17 07:58 UTC, Opus 5.5 helper): a new player's page tells the truth
Backups *.bak-310. Shots: fxkit/game/310c-before.png / 310c-after.png (?game=1, 1280x720).
- AFK: PLAYER.afkPerHour, else 2,900 (state.js new-game default, measured: 15% of ~19,300 doubloons per active hour at waves 1-5). Day 1 pays 2 h = 5,800. Item words show the amount; K.fmt is exact under 10,000. check.js amounts = hours x 2,900.
