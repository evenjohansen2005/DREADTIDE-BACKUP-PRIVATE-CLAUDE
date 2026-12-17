# ROLLS: roll a DREADFRUIT or a CREW mate (pages/rolls, brief 280 JOB 3, 2026-12-17, Fable helper)

## Brief 307-B (2026-12-17, one crew, one fruit): read this first
In the game (state.js gives PLAYER.crew) the mock player M is a view of PLAYER (DATA-CONTRACT.md section 4): YOUR FRUIT = PLAYER.fruit (none: a "NO FRUIT YET" plate; the first roll's best fruit is yours at once, EAT IT is the only choice), storage = PLAYER.fruitStore, free rolls and the "for sure" counters = PLAYER.rollsFree / rollsPity (saved: a reload gives no new free roll). A crew roll adds to PLAYER.crew.owned when the roll STARTS (new mate 0 stars, a repeat +1 copy and +1 star), so leaving during the show loses nothing; the pier shows your deck (WREN, SORREL at first). Spending: items.roll_fruit / roll_crew first (the gold ROLL 1 then reads "CREW REROLL x2"; ROLL 10 "USES 10 REROLLS" with 10), then the free roll, then gems. Prices and odds unchanged.
The page now loads the crew page's art (../crew/art/*, which adds WREN and SORREL) instead of crew/lab/c276/*: the pool is filtered to the 8 rollable mates (CPCT). check.js: fails [], errors []. Backups rolls.js.bak-307, index.html.bak-307.
Weak: "YOUR CREW n / 8" counts only rollable mates (WREN and SORREL not counted); a fruit roll left mid-show by a player who HAS a fruit still loses the choice (EAT / STORE / KEEP is only made on the result); items.fruit_slot (sold in the store) does not open storage slots yet.

His words: "Dread Tree, to roll a fruit, sure but call it rolls page or something? Idk" (275); "Leaderboards is basically perfect, so easy to understand" (280); "learn like the color and animation of the buttons ... Do you see how it makes you want to possibly buy it?" (274); "I like the Tide the most as a look, if it fails it should go like 33% to the next version, then fall back down." (278)
Open: http://127.0.0.1:8765/fxkit/pages/rolls/index.html  switches: ?tab=fruit|crew ?fast=1 ?noshell=1 ?gems=N. Not published.
Files: index.html, rolls.js (everything; window.PAGE_ROLLS), check.js (robot + stills), shots/. Reads only: shared/state.js, shell.js (page id rerolls, title ROLLS), people.js, and crew/lab/c276/ pix.js, rigs.js, busts.js, crew.js.

## ALL DATA IS MOCK (every number is a knob at the top of rolls.js)
- Fruit odds: GULLS 60, SALT STATUES 27, UNDERTOW 10, LANTERN 2.7, MOONFALL 0.3 (adds to 100). Crew odds: KNOX 55, VESPER / NETTLE / FATHOM 12 each, KUROSHIO 4.5 (the rate-up, x3 of 1.5, taken from KNOX), MARROW 2, BARNABY 2, BISCUIT 0.5 (adds to 100).
- Prices: ROLL 1 = 40 gems, ROLL 10 = 360. One FREE ROLL per tab. The page gives the demo player 1,200 gems (state.js has 40).
- The "for sure" counter: MOONFALL within 300 rolls, BISCUIT within 200. It raises the real share of the top item above the printed base odds (20,000 test rolls: MOONFALL 0.52%, BISCUIT 0.79%): the printed number is the floor, never a promise that is too high.
- Your fruit (GULLS, 2 stars), your mates (KNOX 2, VESPER 1), the mates' stats and lines (from c276), the one line per fruit (SALT STATUES and MOONFALL lines are mine).
- "RATE-UP LASTS 24 H AFTER YOU BEAT HIM" is text only. NO clock is drawn, because a mock clock would be a fake timer.

## What is on the page
- Two picture tabs: FRUITS and CREW. One night sea behind both.
- FRUITS: the Dread Tree on its rock, ONE pod on the branch in front of the moon, the captain (people.js) beside it. Right: YOUR FRUIT, STORAGE (1 free slot, 2 locked ROBUX slots), FREE ROLL / ROLL 1 / ROLL 10, the "for sure" bar. Bottom: the five fruits with their odds = the value ladder.
- CREW: a pier, a signal lantern, a fog bank, your mates waiting. Right: the FEATURED banner (KUROSHIO's bust leaning out of its card), the same buttons. Bottom: the 8 mates as in-game heads with their odds.
- Everything answers a tap: fruit and mate tiles, your fruit, the banner, the mates on the pier (a card each), the storage slots, the tree, the lantern, the captain, the "for sure" bar.

## The roll (the same language as the chest and THE TIDE)
- The captain hits the trunk. The pod RIPENS: grey, green, then RARE blue, EPIC violet, LEGENDARY gold, MYTHICAL red, CALAMITY navy and teal. LUCK xN climbs at every step, and the ladder tile of the level lights.
- Before EVERY step the next colour rises 33% into the pod. Then it floods (a step up: the pod grows, bursts, the scene shakes) or it holds a beat and falls back (the roll stops there). The rise looks the same both times, so it never shows a level that is not coming (check.js measures it).
- Each higher step adds one thing: a longer held breath, a rarity halo on the moon, the whole scene going dark so the pod is the only light, orbiting sparks and a heartbeat shake.
- The pod drops into the captain's hand, cracks, and the fruit is held up. The name comes after the event. Bigger results get a bigger moment: EPIC rays and a coloured flash; LEGENDARY a gold sea and sparkle rain; MYTHICAL the moon turns red; CALAMITY (MOONFALL) the moon itself falls into the sea.
- CREW uses the same steps in the fog: the lantern flame takes the rarity colour, the next colour rises 33% into the fog. Then a black shape walks out of the fog, stands on the moon, and the colour comes: the mate, a shout, the stats. BISCUIT brings the tentacles.
- Length: RARE 5.6 s, LEGENDARY about 10 s, CALAMITY about 14 s. A tap after 1 s skips to the result.
- No buy button on the result (BUY-BUTTONS / REVEAL-BIBLE: a reveal is never a sales moment). Fruit: EAT IT (replaces), EAT IT AND STORE the old one (only with a free slot), KEEP the old one. The same fruit again = +1 star. Crew: WELCOME ABOARD; a mate you have = +1 star.
- ROLL 10 plays the show for the BEST of the ten, then shows all ten in a tray. Fruit: tap another to pick it. Crew: all ten join.

## Honesty (BUY-BUTTONS + COMMON 13)
The odds of every outcome are on screen before any button, in percent, adding to exactly 100. No timer, no struck-out price, no LIMITED label. The 10-roll price is a real 10% lower and says nothing about it. LUCK = (1 / the chance of reaching that level) to the power 1.5 (DECISIONS 20:13); the true "1 IN N" is printed beside it on the result.

## Art
ONE pixel size on the whole page: 3 screen px per art px (the shell's own size). The scene is drawn in a 427 x 195 art canvas and shown at 3x; rays, bursts, sparks, the pod and the splash are hard pixels in that canvas.
- New, drawn here: five fruits on one 32 x 32 grid (GULLS a blue fruit with a gull's face and wings; SALT STATUES a carved violet head crusted with salt cubes; UNDERTOW a gold fruit with a whirlpool; LANTERN a red paper lantern lit from inside on a lure hook; MOONFALL a dark moon with a foam crescent and falling streaks), the pod (one drawing for every size and colour), the tree, the rock, the pier, the lantern, the fog, the moon, the gem, the lock, two tab icons.
- Reused: the captain and his animations (people.js), the 8 mates on deck, their busts, card and stars (c276), the shell.
- tools/pixelgrid.py, grid 3, on the stills: fruit scene 100%, pod 91%, captain 98%, GULLS 100, SALT STATUES 100, UNDERTOW 99, LANTERN 97, MOONFALL 88, crew scene 100%, the 8 heads 100%, banner bust 97%, dark breath 90%, MYTHICAL result 96%, CALAMITY splash 96% (all PASS). Any crop that holds text FAILS (51% for the whole page): the letters are smooth canvas text, as on RANKS.

## Invented (not decided by him)
- Which fruit sits on which rarity. The brainstorm had LANTERN mythical, UNDERTOW legendary, GULLS rare; I put SALT STATUES on EPIC and MOONFALL on CALAMITY so each fruit has its own colour.
- Nothing below RARE can drop: grey and green are only the unripe start of the show.
- The FREE ROLL per day, the "for sure" counter, stars on fruits (RIPE), ROLL 10 = best of ten for fruits.
- Crew from a roll at all: his Q6 ("where do crew mates come from") is still OPEN. The pier and the fog are my vessel.
- KEEP = the new fruit is thrown back. That takes a rolled fruit away; he may want it to go somewhere.

## Weak (blunt)
- Text is smooth canvas text on pixel art.
- The fog bank is flat blobs; the rising colour in it reads worse than in the pod.
- The pod is one generic shape; the real fruit only appears at the end.
- The dead tree is dark on a dark sky; it reads as a silhouette only against the moon.
- ROLL 10 shows nine results without any show of their own.
- The result column is plain plates; the idle column is the better half.
- The captain's victory pose lifts his sword; the fruit floats over it, not in his hand.
- The dock tab is the shell's own ROLLS tab; the top strip shows gems but has no way to buy them here.

## Not checked
REVEAL-BIBLE.md was not read (only the rules quoted in ART-DIRECTION and COMMON). No judges. No motion review at 30 fps: stills only, plus 61 fps measured. Not placed beside the fight page. No seat notebook entry (outside my folder).

## Checks
node docs/redesign/v3/fxkit/pages/rolls/check.js (from /home/user/Ny mappe): real clicks on tabs, every tile, both roll buttons, the skip, every result button, storage, the banner, the mates; the gem prices; "not enough gems"; the honesty sweep (level never above the result, failed step peaks at 0.33); 20,000 rolls against the printed odds; 200-click fuzz; fps. Last run: fails [], errors [], 61 fps.
Stills (1280x720) in shots/: fruits_idle, fruit_card, captain_cheer, fruits_stored, fruit_1_shake, fruit_2_rise33, fruit_3_step_up, fruit_4_dark_breath, fruit_5_falls_back, fruit_6_drop, fruit_result_rare / epic / legendary / mythical / calamity_1 / calamity_2, fruit_10_result, crew_idle, mate_card, crew_1_rise33, crew_2_falls_back, crew_3_shape, crew_4_on_the_moon, crew_result_rare / epic / legendary / mythical, crew_10_result.
The stills of the show use a TEST hook that forces the result (test.roll(tab, n, id)); the buttons always roll by the printed odds.

## Brief 310-C (2026-12-17 07:58 UTC, Opus 5.5 helper): a new player's page tells the truth
Backups *.bak-310. Shots: fxkit/game/310c-before.png / 310c-after.png (?game=1, 1280x720).
- A fruit roll with a fruit in hand saves PLAYER.rollsPending {tab,ids,old}; leaving mid-show (another page, reload) reopens the same result at EAT IT / STORE / KEEP; cleared when the choice is made. test.state() has pending/resumed.

## Brief 316-P2 (2026-12-17 08:45 UTC, Opus 5.5 helper): page-gate fixes
Backups *.bak-316. Stills before/after: docs/reviews/2026-12-17-pagegate-run1/fixes-p2/<page>-<state>-before|after.jpg; measured-after.json there. check.js fails [] after.
- One NEXT: while ROLL 1 is gold (free roll or rerolls), it is wider (258) and ROLL 10 steps down to a smaller navy pill (USES 10 / gem price). With neither, the old big lime ROLL 10 stays. The open tab (FRUITS/CREW) is a navy plate with gold words, not a gold button. ROLL 1's second line is white with a dark outline.
- YOUR FRUIT: the fruit is drawn inside its plate (y + 12), no longer over the YOUR FRUIT label.
- Gate after: 1 primary; NEW eye passes; MID/RICH salience top 3 = the dock tab and two odds tiles (the NEXT is 4th): still a gate FAIL on those two states.
