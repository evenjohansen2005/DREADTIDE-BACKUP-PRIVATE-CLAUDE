# P1 NUMBERS: damage pop-ups (parts lane, brief 063, 2026-12-15)

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p1-numbers/index.html (`?item=<id>&n=10` opens one item with 10 foes; buttons 1 FOE / 10 FOES; PLAY ALL = 9 s per item).
Model: swarm/s1-blades (page layout, switcher, shoot script). Built on the dojo engine (`../../dojo/engine.js`: figures, sprite cache, FX painters) and the m1 swarm cast (`../../swarm/m1-enemies/m1_cast.js` adds the enemy recipes at run time). Nothing outside this folder is edited.
Files: `kit.js` (a LIVE two-way fight with HP + the pop-up engine + pixel font), `items.js` (22 items), `page.js`, `index.html`, `shoot.js` (check + sheets), `check.txt` (last run), `sheet.png` (1 foe), `sheet_10.png` (10 foes), `sheet_phone.png` (4 items at 844 x 390), `strips/`.
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p1-numbers/shoot.js` (all) or `--check` / `--sheet` / `--phone` / `--shots ladder,finish`.

## The fight under every item (not a diagram: a real fight)
Numbers from brainstorm 31: captain 1,000 HP, basic 40-60 every 0.6 s, crit x2 at 15%, card 250-600 every ~3 s; fodder 60 HP (8 dmg / 1.4 s, wind-up 0.3 s), regular 220 (25 / 1.6 s, 0.5 s), elite 900 (60 / 2.4 s, 0.8 s), boss Brasswick 6,000 (250 / 5.2 s, 1.5 s). Only the front 3 foes attack. Enemies have bars (white ghost trail, gold FINISH blink under 25%), the captain has a bar over his head AND a big one bottom left with the number. SECOND WIND at 15%. 10 FOES = 10 slots, figures drawn at half size (the dojo's own halving), basic cleaves 2, cards hit up to 6. Fixed step (60/s), seeded: `P1K.seek()` gives the same frame every time.

## Items (idea / what it would cost on a fight page)
| # | id | item | kind | the idea | cost to put on a fight page |
|---|---|---|---|---|---|
| 1 | plain | PLAIN LIKE THEM | safe | yardstick: all numbers one small size, white/yellow, overlapping (owner-shot 02) | nothing |
| 2 | ladder | SIZE LADDER | safe | size = importance: basic 1x white, crit 2x gold snap, card 3x skill colour on a plate, finisher 4x gold up high; AOE card = small numbers per foe + ONE big total xN | low: 5 styles |
| 3 | crit | CRIT SNAP | safe | non-crits go quiet grey; crit punches in 4x -> 3x, digits jolt, star behind, CRIT tag, 1 px shake | low |
| 4 | card | CARD SLAM | safe | the card number drops from above onto a plate in 120 ms, bounces, dust; AOE = one plate with the total | low: plate per element |
| 5 | finish | FINISH GOLD | safe | low foe wears a blinking FINISH tag; the finishing card prints a huge gold number that holds 1 s then flies into the coin counter (coins follow) | medium |
| 6 | overkill | OVERKILL SPLIT | wild | the kill number cracks: the part that killed stays white, the wasted part breaks off violet (+340 OVER), falls, becomes bonus coins | medium |
| 7 | counter | COUNT-UP | safe | a 8-12 hit flurry is ONE number counting up, bumping per hit, x9 tag, locks with a flash | low |
| 8 | column | STACK COLUMN | wild | each flurry hit stacks a row (a tower), then the tower falls together into a gold total | medium |
| 9 | hurt | CAPTAIN HURT | safe | his losses FALL with gravity on his left, red, sized by bite; chip damage merges into one number; big blows redden the screen edge | low |
| 10 | heal | HEAL THREADS | safe | lifesteal = green sparks travelling foe -> captain, piling into one rising green total; SECOND WIND big word | low |
| 11 | words | MISS DODGE BLOCK | safe | each defence has a word AND a motion: MISS droops grey, DODGE streaks left (+afterimage), BLOCK clangs with shield and 60>30 crossed, PARRY gold flash | low |
| 12 | element | ELEMENT INKS | wild | the number IS the element: fire flickers + embers, ice frost cap + shatters, bolt jitters, venom drips + 3 ticks, tide rolls; icon leads | medium: 5 painters |
| 13 | roll | BIG ROLL | wild | hour-ten numbers (x100): 6-digit card hit spins like a slot reel, digits lock left to right, then shrinks to 147K; basics print short (5.2K) | medium: reel per column |
| 14 | streak | STREAK CALLER | wild | kills within 2.6 s chain: x9 counter + draining bar on the right; DOUBLE / TRIPLE / RAMPAGE / FRENZY / UNSTOPPABLE slam in rarity colours | low |
| 15 | tally | WAVE TALLY | wild | each number flies as a spark into one DAMAGE total at the top that rolls up; wave end stamps it | medium |
| 16 | merge | ONE PER FOE | safe | clutter control: one number slot per foe over its bar, hits in 0.6 s add up and bump, slot takes its best hit's colour, two alternating heights | low (fits a 10-label pool) |
| 17 | pct | SIZE BY BITE | wild | size follows % of THAT foe's bar taken (50 on fodder huge, on elite tiny); kill +1 size | nothing |
| 18 | chip | BAR CHIPS | wild | the number rides the chunk of HP bar it knocked off; the chunk falls, bounces on the deck, fades | medium |
| 19 | toss | ARC TOSS | wild | numbers thrown out like loot: arc away, one bounce on the deck, blink out | low |
| 20 | comic | COMIC BURST | wild | crits/cards inside a jagged yellow-red burst, card shouts KRAK! FWOOM!; AOE = one burst with the total | low |
| 21 | shatter | PIXEL SHATTER | wild | numbers break into their own pixels that rain onto the deck | HIGH to port (~30 labels per number) |
| 22 | quiet | QUIET AFK | safe | basic hits print nothing; only hits >= 10% of a bar, crits, cards, and a kill (the foe's whole HP in gold) | nothing |

## MY TOP 3 (my own read of the enlarged sheets; the conductor's judges decide)
1. SIZE LADDER (2) with its AOE total: in the 10-foe still the one big "2,608 x6" is the only thing you read first, the small numbers are texture. The base for every fight page.
2. ONE PER FOE (16): the only item where 10 foes never make numbers pile up (max 11 pops on screen in a 60 s, 10-foe sim; overkill made 33). Combine with 2.
3. COUNT-UP (7) + FINISH GOLD (5): one number that grows is the clearest "multi-hit" read at phone size; the gold finisher number flying into the coins is cause -> reward.

## MY WORST 3
1. SIZE BY BITE (17) at 10 foes: fodder kills print 4x numbers on every kill, a wall of gold digits over the crowd (sheet_10 cell 17). Fine with 1 foe only.
2. PIXEL SHATTER (21): pixels on the deck read as dirt/glitch in a still; most expensive to port.
3. ELEMENT INKS (12) at 10 foes: ice shatter of 6 numbers = a cloud of white dots; the element idea works with 1 foe only (and the fire icon reads as "$").
Also weak: OVERKILL SPLIT's still is small (the split lasts 0.5 s); STACK COLUMN rows (1x) are 7 px apart: unreadable at phone size; STREAK words at 3x slightly overlap the moon.

## How to plug an item into a fight page
- Pixel text: `P1K.txt(X, str, centreX, topY, scale, col, shade, {ow, top, ink})` on a 256 x 144 art canvas; `P1K.width`, `P1K.fmt(12345)` -> 12,345, `P1K.short` -> 12.3K.
- An item is `{ on(ev, A) }`: call `item.on(ev, A)` from the page's damage code with `ev = { k:'hit', f:{x,yo,max,slot,dead,deadT,T:{elite,boss},tier}, dmg, crit, card, el, kill, over, before, fin, multi:{i,n,id}, group:{id,n,x}, x, y }` (or k: hurt / block / heal / miss / dodge / parry / kill / wave). `A` needs: pop(p), slot(key, make), later(fn, ms), jit, rnd, S() (t, pops, coins), fx, shake, headY(f). Easiest: copy `kit.js` API block (~15 lines) and the pops array draw loop (`p.draw(X, p, now - p.t0)`, sorted by p.z).
- Knobs per item in `params(n)`: crit, cardEvery, flurry, cleave, aoe, scale (x100 for hour ten), dodge/block/parry/miss, lifesteal, tiers, waitFinish (hold the card until a FINISH target exists, like MANUAL).

## Numbers (check.txt, 2026-12-15 06:20 UTC)
- Scripted run: every item played live 2.5 s with 1 foe and with 10 foes (44 runs), plus a 60 s simulated 10-foe fight per item, plus sheets and phone: **pageerror 0, console-error 0, failed requests 0, PEOPLE errors 0.** fps 58.3 (10 foes, 1600 x 900).
- 60 s, 10 foes, starting numbers: 141-221 kills, captain takes ~1,000-1,300 HP per minute (one SECOND WIND every run: min HP ~150); pops on screen at once max 10-15 (overkill 33).
- Size at phone (844 x 390, canvas ~694 px wide): 1x digits are ~13 px tall (below the 15-unit rule); 2x+ read fine. Basic numbers at 1x are the APL size and too small on a phone: a fight page should use 2x for basics on phones or item 22's rule.

## Could not make work / not checked
- Card AOE in COUNT-UP gives each foe its own x1 counter (flurry switches target on a kill). SIZE BY BITE needs a cap for crowds. Sheet stills are picked automatically (busiest frame 1.5-12 s); some cells (overkill, tally) are not the item's best moment.
- Not checked: sound, the real fight pages (core2), Roblox port (the reel and shatter are the hard ones: many labels), how numbers read under big card FX from the swarm clips (this lane uses simple dojo FX).
