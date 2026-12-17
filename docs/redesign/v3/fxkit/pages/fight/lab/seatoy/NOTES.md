# SEA TOY: notes (brief 002, seat toy-maker, 2026-12-14)

`index.html` + `toy.js`: 60 seconds of SEA 1 as feel. A 256 x 144 pixel world at 5x, plays by itself forever, nothing has to be tapped, nothing is lost. Original cast from PEOPLE (hero = avatar, mate = Brakka, sea 1 Toll Wardens + Commodore Brasswick, sea 2 Stormlanders + the Drowned Leviathan, sea 3 Clockwork Court).
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/seatoy/index.html
`window.TOY = { variant('A'|'B'|'C' or 0..2), speed(x), state(), pause(on), words(), knobs, test: { boss(), gull(), hitGull(), variantEnemy(), crew(), power() } }`

## What is on screen
- Top centre "SEA 1", a road of ten dots and a skull. The current dot fills from the bottom as kills come in (10 a stage) and pulses; at a stage clear the dot turns gold and the sea and islands scroll a step (the deck stays: we are on the ship).
- Farming: about 1 kill/s, the next enemy starts sliding in 10 ms after a kill; 3 coins a kill fly to one counter top right.
- Four icon buttons bottom centre (fruit, style, weapon, ultimate): pictures, cooldown sweep, gold border when ready, the next in order blinks. They fire by themselves in order with at least one light string between; a tap on a ready icon fires it next. Name only as a 0.85 s shout. Clips copied from animlab: FLAME FIST (fruit), GALE RUSH (style, a new two-jab rush + rising launcher built from the swing beats), TIDE CUT (sword dash-through), TIDE BREAKER (short in the farm, full with the cut-in on the boss).
- Crew: Brakka's bust at the left edge with an orange fill ring (13 kills). When full he drops from above the screen, hangs a beat weapon-up, falls with a smear, ONE downward hit (beam, enemy crushed flat for 100 ms, then popped up), leaps out up-left. The hero steps back 8 px: hero and foe ~60 px apart, the mate is stacked above the foe, not beside it.
- Second luck: one enemy in every 12 (a bag, not a dice roll) is gilded, storm-charged or ghost (tint + outline + sparkles / bolts / wisps, a ring and glint on arrival). Kill = 140 ms freeze, two rings, 26 sparks, screen flash, 15 coins (x5). First kill of each enemy+look flies a spark to the BOOK top left, which bumps and ticks "n / 9" (3 enemies x 3 looks per sea).
- Treasure gull: first at 14 s, then every 20-30 s, 7.5 s across the sky with a chest and a gold trail. Click = coin burst, "x2" shout, 15 s of double coins: a gold plate under the counter with a shrinking bar and "x2". Missed = it flies off.
- The wall: after stage 10 the boss (24 s timer, gold bar + hourglass, red HP bar). Attempt 1 cannot win (HP floor 30%): calm dim, "NOT YET", one gold arrow button "GET STRONGER"; press or 4 s -> 2 s power-up beat (gold gather, pillar, "+1" on the weapon icon) -> back to stage 10 farming 10 s -> retry by itself; under 28% HP the full TIDE BREAKER finishes him -> 9999, coin rain, the skull breaks on the road, "SEA 2" slides in, the new waters wipe in from the right (purple sky, green sea), new enemy set, road resets. Each sea repeats this (fail once, win the retry).
- Switch bottom right A / B / C (the only buttons that are words).

## Numbers (strip.js, 2026-12-14)
- Page errors: none. Engine errors: none.
- Kills/s over 30 s untouched: **A 1.00, B 1.60, C 0.70**.
- Untouched minute at A: 58 kills, stage 6 reached, 14 skills, 4 assists, 5 variants (4 new book entries), 2 gulls, 5 stage steps.
- Words on screen (max over the minute, sampled every 250 ms): **9** = SEA 1 / "0 / 9" / a two-word shout / A B C. With x2 active it can reach 11 (shout "x2" + badge "x2" for 0.85 s).
- Longest stretch with nothing new: 1.27 s (any event); 5.75 s if kills do not count (between a stage step and the next skill/variant).
- Boss run (speed 2 in the strip): boss 0.1 s -> fail 29.9 s (24 s game time + hit-stops + cut-in) -> power 33.9 -> farm 35.9 -> retry 48.1 -> win 62.4 -> skull 63.6 -> SEA 2 66.0 (real seconds at 1x: double these).

## Weakest first
1. **Bosses are halved rigs.** Brasswick/Leviathan are 190-230 px figures squeezed to 0.5 with a custom 2x2 downsample. Readable, but softer than the 1:1 figures beside them. A boss drawn for this world size would be better.
2. **Damage numbers and shouts still collide now and then** (e.g. FLAME FIST! next to a big 248; two light-hit numbers overlap into "1E"). Numbers are not words, but they are noise; a quieter number rule (only kills and skills) would help.
3. **The mate passes through the top HUD** on his way down (road, SEA text) for about 150 ms. It reads as "from the sky", but it is busy.
4. **B vs A is mostly the count**: B hits are shorter and lighter, but a single frame looks like A. C reads heavier (longer freeze, bigger shake). Speed is felt live, not in stills.
5. **The farm ultimate** (short, no cut-in) with its dithered after-images is a cyan blob in some stills; it reads fine in motion.
6. The crew portrait is Brakka's 28 px bust in a 24 px circle: a face, not obviously "your mate". The toy does not show a second mate or the "next one".
7. The fail beat: the boss's victory pose (arms up) is the engine's; calm, but reads a little like gloating.
8. Not reserved: the 76 px game dock. The icon row sits at 600-690 px, inside where the dock would be.

## Not checked
Sound (none). Real mouse clicks on icons and the gull (only the `hitGull()` hook and code paths; the click hit-boxes are untested by a robot). Long runs past SEA 3 (palettes cycle; not watched). Mobile / other screen sizes. Frame rate under load (not measured this round).

## How to repeat
```
cd "/home/user/Ny mappe/docs/redesign/v3" && (nohup python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &)
cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/seatoy/strip.js            # all: about 5 minutes
# or parts: ... strip.js minute | speed | boss | variants
```
Writes `strips/minute.png` (a frame every 5 s of an untouched minute at A), `strips/boss.png` (14 frames: arrive, skill, cut-in, NOT YET, +1, wall farm, retry, finisher, down, skull, SEA 2), `strips/variants.png` (A/B/C 6 frames each 150 ms apart, the three looks and their x5 kills, the gull, x2, the crew assist in slow motion). Every number above is a knob in `KN` at the top of `toy.js`.

## Round 023 (fix round after the critic, 2026-12-14). Backup of the previous toy: `before-023/`
- **Taps:** every skill icon, the mate portrait and the book answer. Ready skill = pushed in, fires next (measured 27-423 ms). Charging = a 2 px no-shake and a ring around the icon that traces the cooldown and pulses. Mate before the ring is full = the same no-shake, ring pulses. Book = it bumps, the pips light up.
- **Boss:** no HP floor, no scripted loss. Boss HP is in the same units as the numbers on screen (`KN.bossHp` = 11000 / 38000 / 30000), so a 9999 takes 9999 off. When the bar is within one ultimate the ultimate charges and finishes (`ultTotal`). An ultimate that would leave a sliver under 1500 waits (`KN.ultSave`). The empty bar stays on screen for 1.1 s after the finisher. Sea 1 is won on the first try in 9-14 s (A/B/C). Sea 2 is the wall: the first try runs out of time at about 40%, then NOT YET, +1 (x1.5 damage), and the retry wins (all three variants, measured at speed 4).
- **Looks:** the "ghost" variant is now solid violet (it used to be pale blue-white and looked see-through). The mate's held beat sits at y 57, so his head stays on screen (his pose is 53 px tall).
- **Feel:** variant B is the default. The ultimate uses C's freeze and shake in every variant (`KN.ultFeel`). A and C are otherwise unchanged and kept on the switch.
- **Progress:** "n / 9" is replaced by 9 pips next to the book (rows = the 3 enemies, columns = the 3 looks, lit in the look's colour; the spark flies to its own pip). The "+1" digits are gone: the sword icon's blade turns gold.
- Numbers (`check-023.js`): 0 dead clicks out of 144 mouse clicks (4 skills, mate, book, gull, A/B/C). Kills/min untouched: A 59, B 95, C 43. Page errors 0. Strip: `strips/fix-023.png`.
- Not checked: sound (none, nothing changed); a mate tap that fires (the mate fires by himself the moment his ring fills, so a tap only gets in during that same frame); light-hit digits are still about 14 px; the farm ultimate still has no cut-in; sea 3; runs past 3 minutes.
- Hard to port: the ring around the icon is drawn pixel by pixel (in Roblox it would be a sprite sheet of 16 frames); the cooldown sweep is a per-pixel mask.
