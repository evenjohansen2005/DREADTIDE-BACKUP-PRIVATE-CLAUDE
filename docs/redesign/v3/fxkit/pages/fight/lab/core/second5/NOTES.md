# SECOND FIVE: the first 60 seconds (brief 032, toy-maker, 2026-12-14; fix round 2026-12-14 ~20:45 UTC)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/core/second5/index.html (server: `cd "/home/user/Ny mappe/docs/redesign/v3" && python3 -m http.server 8765 --bind 127.0.0.1`).
Files: `index.html`, `toy.js` (all numbers in `KN`; the script knobs are marked SECOND FIVE), `strip.js`, `check.js`, `strips/` (main.png 12 beats at 1280x720, phone.png 6 beats at 844x390, big.png 1600x900 at 0:52).
Copied from `../../cast/deck/` (read-only) and changed.

## Belief it tests
A stranger who has never seen the game wants to keep playing at 0:60.

## History
- Round 1 (boss on 1 HP: TIDE BREAKER 99,999, then a mate's "1") failed with three fresh judges on clarity: who am I, what do I tap, the joke, what loot means, the King bar, cheap props.
- Round 2 takes the opening that won the openings round (`../openings/strips/o3.png`): tap a barrel, get a NAMED LEGENDARY fruit, it sits in your bar, you use it. The 99,999 and boss-on-1-HP beats are gone ("feels like a lie"). The ult slot stays locked in the minute, so there are no cut-in slabs.

## What it does now (one new thing at a time; untouched it plays itself)
- 0:00 the hero ALONE on the deck. A gold arrow with "YOU" over him and a ring at his feet stay on through the intro and the surround.
- 0:01 a glowing barrel on the deck (bottom left). The rest of the screen dims; a pixel hand and a pulsing "TAP" point at it. Untouched, it opens by itself at 0:04.5.
- The colour climbs above the barrel: white, green, blue, purple, GOLD, one ding a step. The lid blows, and a fruit rises labelled "LEGENDARY", then flies into the skill bar (right edge, 38 art px = 103 CSS px on the phone).
- 0:06 at the earliest (0.7 s after the fruit lands), four boarders leap in on BOTH sides of the hero: two left, two right, none on top of him. The hand and "TAP" now point at the fruit; the rest dims. Untouched, it fires 3 s after they land.
- STORM CALL: one bolt on each boarder (777 each). Each body bursts into coins that arc up and fly to the counter. The deck is clear; the normal lane fight starts.
- Elites now CARRY a glowing sack on their back, tied in the colour of the least they carry. It glows on the rail too. When an elite dies, the sack flies to the pile behind the captain.
- ~0:20 the mate kicks the pile. The columns stand RIGHT of the hero (never on him), and each climbs from the glow to the truth. Each opened item flies into the BAG (top left, which replaces the pip grid) with "+1" in its rarity colour, and the bag's count goes up.
- 0:46.5 a grey bar shape. At 0:50 the Sea King bar appears: bigger, with a monster EYE at its end, YOU / PLAYER 2 / PLAYER 3 under it, a huge shadow gliding through the sea with a rumble, and the two ships on the horizon. Kills fill the bar; at about 1:48 the deck's old raid plays.
- Cheap props fixed:
  - the tan plank is now a rolled sail with rope ties;
  - the striped moon moved right, away from the hit numbers;
  - the pip grid is gone;
  - the barrel sits inside the screen.
- No white silhouettes: PEOPLE's `defeated` frames 0-1 are full white and are skipped, kill flashes are a lit tint with a white rim, and inverted frames became a dithered light flash.

## Numbers (2026-12-14, `node docs/redesign/v3/fxkit/pages/fight/lab/core/second5/check.js`)
- **3-minute untouched run at 844x390:** 0 page errors, 0 engine errors. fps 41 and 49 in the first two 5 s windows (sprite warm-up), then 57 to 60. 210 kills, 1.17 a second.
- **Beat times, untouched:** barrel glows 1.0, opens 4.5, fruit in the bar 7.7, surround 8.4, storm 12.4, clear 14.2, first elite 14.5, first haul 20.4, bar 50.0, raid 108.4.
- **Beat times, tapped (strip):** barrel 1.5, fruit in the bar 4.6, surround 6.0, storm 7.8.
- **Words:** 6 distinct in the minute (YOU, TAP, LEGENDARY, STORM, CALL, PLAYER); at most 7 tokens in one frame.
- **Smallest text:** 16.8 CSS px at 844x390, 38.8 at 1600x900.
- **Real clicks:** 0 dead of 24. The fruit fires 263 ms after a tap.

## Weakest first
1. On the phone the two left boarders overlap each other, the mast and the barrel. The hero stays findable (ring, YOU), but the left side is a clump.
2. The four "777" numbers and the STORM CALL shout pile up at the top of the clear.
3. The King bar's shadow is mostly hidden behind the figures. The eye is 16 px.
4. The fps dip in the first 10 s (41) is the sprite warm-up landing on the opening, which is the moment that matters most.
5. Second lucks on later hauls (golden/shiny/giant) are never explained.
6. The ult slot is locked for the whole toy (the raid after the minute is fought with fruit and taps).

## Hard to port to Roblox
The colour columns, the cooldown sweep and the dithered flashes are per-pixel. The elite outline needs pre-made rim copies per frame and colour. The sea shadow is a dither (it would be one semi-transparent image). The hand, the bag, the eye, the sacks and the ships are small pixel maps (easy).

## Not checked
Sound by ear. A real phone. Fresh judges on round 2. The raid after the minute is the deck's old one and still has the crew cut-in panels (a "scene cut" by the judges' words).
