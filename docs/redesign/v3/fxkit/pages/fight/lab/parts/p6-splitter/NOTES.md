# P6 SPLITTER (parts lane p6, brief 063, 2026-12-15 07:00 UTC)

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p6-splitter/index.html (`?item=keel&mode=kill&n=4`; HIT / KILL buttons; crowd x1 x3 x5 x8; PLAY ALL = 20 items x 2 modes).
Built on the dojo engine + all six skill lanes s1-s6 + the m1 enemy cast, loaded, never edited (all six lanes load together: 0 FXT/palette overwrites, measured in probe.html).
Files: `kit.js` (THE PART: window.SPLIT), `page.js` (20 items), `index.html`, `probe.html` (all lanes + kit, for analysis), `shoot.js`, `check.json`, `table.json`, `sheet.png` (HIT), `sheet_kill.png` (KILL), `sheet_phone.png` (844x390), `hitcheck.png` (ALL 146 clips as HIT, 600 ms after the old kill).
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p6-splitter/shoot.js` (or `--check | --sheet | --phone | --hitcheck`).

## How the kit splits a clip (no clip edited by hand)
1. Runs the clip's own builder fresh with `Clip.prototype.hit`, `BEATS.deathFx`, `DJ.foeH` wrapped for that one call: it learns every hit (foe, ms, shown damage, kill), every piece a death leaves, and swaps the foe sprite for the fight's enemy.
2. The clip's numbers become WEIGHTS (flattened dmg^0.6, a numberless contact gets 15% of the top weight): the card's `power` is shared over the hits and every number on screen is rewritten (count-ups count to the running total).
3. HIT: death, kill mark, shards/halves/coin pieces removed; after the old kill moment the foe falls to the deck if airborne, hit 200 ms, stagger, getup, stands. KILL: the bar holds a sliver until the clip's kill blow, then empties on it (OVERKILL +n; if the blow is too small it is raised to "execute").
4. Crowd: real engine foes (engine hit pose, white flash, knockback, death kinds); one word says how the card reaches them: single | cleave 50% | splash 40% (big blows, by distance) | pierce 70%^rank | chain 60% (cyan arc hops) | all 80% (ripple by distance). They die when HP runs out (death = the target's death kind, or `crowdDeath`). Crowd blows < 260 ms apart are ONE counting number.
5. Bars: every enemy (fodder 12 / regular 16 / elite 24 art px, elite segmented + violet pip), ghost trail, FINISH at <= 25% (target only word), HP number on the target; captain bar over his head + plate bar 330 px; HIT/KILL tag. Hidden during cut-ins.
6. Survivor hits back (`counter`): after a HIT the elite winds up 420 ms, lunges, the captain flinches, -60 red, his bar drops with a ghost.
7. `targetX` shift: the action layer moves onto a target that is not on the slot (the deck stays; the crowd is compensated).

## Plug into a fight page
```
var plan = SPLIT.play('s1/keelF', { mode: 'auto', power: 420, target: { id: 'm1_quarter', hp: 900, max: 900, tier: 'elite' },
  crowd: [{ id: 'm1_brawler', hp: 220, tier: 'regular' }, { id: 'm1_powder', hp: 60, tier: 'fodder', x: 200 }], spread: 'splash',
  hero: { hp: 820, max: 1000 }, counter: true });          // 'auto' = KILL if power >= target HP
SPLIT.after(plan)  -> [{ id, hp, max, dead }]   new HP for the page's own state;  plan.real = ms of the clip;  plan.overkill, plan.killed
SPLIT.hpAt(plan, i, g), SPLIT.layout(n), SPLIT.analyze(key), SPLIT.build(key, opt) (same, without playing)
```
Needs on the page: dojo engine + the lane files of the clips used + `M1CAST.install()` before `DJ.boot` for m1 enemies. Front target should stand at `SPLIT.SLOT` (= DJ.FX+6, art px 142); otherwise pass `targetX`.

## Items (idea / cost on a fight page)  -- every item has both modes and 1/3/5/8 enemies
| # | item | clip | spread | idea | cost |
|---|---|---|---|---|---|
| 1 | KEEL BREAKER | s1/keelF | splash | heavy slam, neighbours eat 40% | zero |
| 2 | LANTERN SNUFF | s1/lanternF | pierce | one line cuts the queue 70/49/34% | zero |
| 3 | MOONWELL | s1/moonwellF | all | moon halves land on everyone, ripple | zero |
| 4 | NEEDLEPOINT | s1/needleF | chain | each poke hops an arc to the next foe | zero (kit fx p6arc) |
| 5 | TIDE RIBBON: SEEKER | s1/ribbonF | single | the card picks the LOW foe in the back, scene shifts to him | targetX; hero is drawn shifted |
| 6 | SMOKE FAN | s2/smokefan_f | chain | six shots rotate through the queue | zero |
| 7 | DRUMROLL KNUCKLES | s2/drumroll_s | cleave | 14 punches = 14 bar ticks, nearest foe 50% (one counting number) | zero |
| 8 | BARREL BOWL | s2/barrelbowl_s | single | clip has 3 foes: the crowd is mapped onto them | zero |
| 9 | POWDER FIST | s2/powderfist_f | splash | each blast splashes | zero |
| 10 | FORGE FLOOR | s3/forgeF | all | the deck burns all 8 (two rows) | zero |
| 11 | LIGHTHOUSE | s3/lighthouseF | pierce | beam through the line | zero |
| 12 | LIVE WIRE | s3/wireF | chain | fuse jumps foe to foe | zero |
| 13 | WOLF PACK | s5/packF | chain | each bite sends one hop | zero |
| 14 | WHALE FALL | s5/whaleF | all | the landing wave reaches the line | zero |
| 15 | INK SQUID | s5/squidF | splash | ink bursts splash | zero |
| 16 | KRAKEN GRIP | s5/krakenF | cleave | carried off; as HIT dropped back on his spot | settle (he is off-spot at the kill) |
| 17 | LOADED PIP | s4/diceS | single | rolled hit count, one target | zero |
| 18 | BACKSPRING | s4/springS | single | time runs back: the bar REFILLS in the rewind | free; may confuse |
| 19 | CHIMERA SHIFT | s5/chimeraS | splash | each form splashes | zero |
| 20 | FULL DAY | s6/dayS | all | one blow for everyone | one blow; s6 HUD overlaps |

Numbers (brainstorm 31): card 420; elite 900 (HIT: 900 > 480; KILL: from FINISH 180 > 0, overkill ~240), regular 220, fodder 60; captain 820 (HIT, -60 counter) / 640 (KILL).

## My own look (not a ranking of winners; for the judges)
- Strongest to my eye: KEEL BREAKER (one big slam, survivors stagger, counter lands), FORGE FLOOR KILL x8 (eight bars empty in one blow), NEEDLEPOINT chain (the arcs make "it spreads" readable).
- Weakest: FULL DAY (s6 draws its own HUD over my plate area; one blow), BACKSPRING (refilling bar reads as a bug), LOADED PIP (crowd just stands; the die covers the queue).

## All 146 swarm clips: hit / kill table (from `table.json`, verdict checked on `hitcheck.png`)
Totals: works as HIT 54 yes, 35 yes* (skill draws the foe itself for a while; kit returns him; eye check), 43 yes-one-blow (the only blow is the kill: as HIT one stagger, best as finisher), 14 NO (finisher only: s6 wrap/tear/reel/bits/bash S+F, dayF, orbit S+F, comicF; they draw the foe and his end themselves, no Clip.hit on him). Works as KILL: 132 with their own death, 14 have none (kit adds a launch on the last blow).
| clip | name | ms | hits (before kill) | death | as HIT | as KILL | needs |
|---|---|---|---|---|---|---|---|
| s1/lanternS | LANTERN SNUFF | 1040 | 1 (0) | split | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s1/lanternF | LANTERN SNUFF | 1470 | 2 (1) | split | yes | yes |  |
| s1/scissorS | SCISSOR SNAP | 950 | 1 (0) | split | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s1/scissorF | SCISSOR SNAP | 1680 | 2 (1) | shatter | yes | yes |  |
| s1/keelS | KEEL BREAKER | 1260 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s1/keelF | KEEL BREAKER | 2700 | 2 (1) | star | yes | yes |  |
| s1/tetherS | GULL'S TETHER | 1224 | 4 (3) | star | yes | yes |  |
| s1/tetherF | GULL'S TETHER | 2164 | 4 (3) | shatter | yes | yes |  |
| s1/needleS | NEEDLEPOINT | 1835 | 8 (7) | shatter | yes | yes |  |
| s1/needleF | NEEDLEPOINT | 2665 | 9 (8) | shatter | yes | yes |  |
| s1/boomerangS | BOOMERANG GULLS | 1435 | 2 (1) | split | yes | yes |  |
| s1/boomerangF | BOOMERANG GULLS | 1805 | 3 (2) | shatter | yes | yes |  |
| s1/stillS | STILL WATER | 1430 | 1 (0) | split | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s1/stillF | STILL WATER | 2180 | 3 (2) | shatter | yes | yes |  |
| s1/moonwellS | MOONWELL | 1210 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s1/moonwellF | MOONWELL | 2700 | 2 (1) | shatter | yes | yes |  |
| s1/treasureS | TREASURE MARK | 910 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s1/treasureF | TREASURE MARK | 2120 | 2 (1) | star | yes | yes |  |
| s1/ribbonS | TIDE RIBBON | 1316 | 6 (5) | split | yes | yes |  |
| s1/ribbonF | TIDE RIBBON | 1916 | 7 (6) | shatter | yes | yes |  |
| s1/senderS | RETURN TO SENDER | 1500 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s1/senderF | RETURN TO SENDER | 2708 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s2/kegkick_s | KEG KICK | 900 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s2/kegkick_f | KEG KICK | 1790 | 2 (1) | star | yes | yes |  |
| s2/drumroll_s | DRUMROLL KNUCKLES | 1644 | 14 (13) | star | yes | yes |  |
| s2/drumroll_f | DRUMROLL KNUCKLES | 2444 | 15 (13) | launch | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s2/anchorheel_s | ANCHOR HEEL | 1550 | 2 (1) | star | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s2/anchorheel_f | ANCHOR HEEL | 2180 | 2 (1) | star | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye; foe path after the kill is frozen; checked by eye |
| s2/riptide_s | RIPTIDE THROW | 1520 | 2 (1) | star | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye; foe path after the kill is frozen; checked by eye; at the kill moment the foe is off his spot (x 50): settles back by kit |
| s2/riptide_f | RIPTIDE THROW | 2410 | 2 (1) | pop | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye; foe path after the kill is frozen; checked by eye |
| s2/mastkick_s | MAST RICOCHET | 1310 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s2/mastkick_f | MAST RICOCHET | 1995 | 3 (2) | split | yes | yes |  |
| s2/tollpalm_s | TOLLING PALM | 1240 | 2 (1) | star | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s2/tollpalm_f | TOLLING PALM | 1920 | 2 (1) | star | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s2/quickdraw_s | QUICKDRAW | 1057 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s2/quickdraw_f | QUICKDRAW | 1287 | 2 (1) | star | yes | yes |  |
| s2/deadeye_s | DEADEYE | 2039 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s2/deadeye_f | DEADEYE | 2879 | 2 (1) | shatter | yes | yes |  |
| s2/smokefan_s | SMOKE FAN | 1730 | 7 (6) | star | yes | yes |  |
| s2/smokefan_f | SMOKE FAN | 1730 | 7 (6) | star | yes | yes |  |
| s2/recoil_s | RECOIL ROCKET | 1600 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s2/recoil_f | RECOIL ROCKET | 2400 | 2 (1) | shatter | yes | yes | foe path after the kill is frozen; checked by eye |
| s2/harpoon_s | HARPOON REEL | 1400 | 2 (1) | star | yes | yes | foe path after the kill is frozen; checked by eye |
| s2/harpoon_f | HARPOON REEL | 2060 | 3 (2) | star | yes | yes | foe path after the kill is frozen; checked by eye |
| s2/bombjuggle_s | BOMB JUGGLE | 2360 | 3 (2) | star | yes | yes |  |
| s2/bombjuggle_f | BOMB JUGGLE | 3220 | 3 (2) | star | yes | yes |  |
| s2/powdertrail_s | POWDER TRAIL | 1740 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s2/powdertrail_f | POWDER TRAIL | 2380 | 2 (1) | star | yes | yes |  |
| s2/powderfist_s | POWDER FIST | 1460 | 3 (2) | star | yes | yes |  |
| s2/powderfist_f | POWDER FIST | 2460 | 4 (3) | shatter | yes | yes |  |
| s2/barrelbowl_s | BARREL BOWL | 1528 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher; 3 foes in the clip: maps to a crowd of 3 |
| s2/barrelbowl_f | BARREL BOWL | 2708 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher; 3 foes in the clip: maps to a crowd of 3 |
| s2/bola_s | CHAIN-SHOT BOLA | 1840 | 2 (1) | star | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s2/bola_f | CHAIN-SHOT BOLA | 2460 | 4 (3) | pop | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s2/skyfire_s | SKYFIRE SALUTE | 1970 | 2 (0) | launch | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s2/skyfire_f | SKYFIRE SALUTE | 4370 | 2 (0) | launch | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s3/wireS | LIVE WIRE | 1370 | 1 (0) | shatter | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s3/wireF | LIVE WIRE | 1980 | 2 (1) | shatter | yes | yes |  |
| s3/forgeS | FORGE FLOOR | 1510 | 1 (0) | sink | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s3/forgeF | FORGE FLOOR | 2460 | 2 (1) | shatter | yes | yes |  |
| s3/iceS | BLACK ICE | 1360 | 2 (1) | shatter | yes | yes |  |
| s3/iceF | BLACK ICE | 1950 | 2 (1) | shatter | yes | yes | foe path after the kill is frozen; checked by eye |
| s3/bilgeS | BILGE FLOOD | 1420 | 1 (0) | sink | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s3/bilgeF | BILGE FLOOD | 2020 | 2 (1) | star | yes | yes | foe path after the kill is frozen; checked by eye |
| s3/hourglassS | HOURGLASS | 1740 | 1 (0) | sink | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s3/hourglassF | HOURGLASS | 2530 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher; foe path after the kill is frozen; checked by eye |
| s3/smokeS | SMOKE DOUBLES | 1430 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s3/smokeF | SMOKE DOUBLES | 2010 | 2 (1) | star | yes | yes |  |
| s3/lighthouseS | LIGHTHOUSE | 1680 | 1 (0) | shatter | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s3/lighthouseF | LIGHTHOUSE | 2170 | 2 (1) | shatter | yes | yes |  |
| s3/quakeS | ROLLING DECK | 1650 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s3/quakeF | ROLLING DECK | 2240 | 2 (1) | star | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye; foe path after the kill is frozen; checked by eye; at the kill moment the foe is off his spot (x 267): settles back by kit |
| s3/pressureS | PRESSURE | 1090 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher; foe path after the kill is frozen; checked by eye |
| s3/pressureF | PRESSURE | 1480 | 2 (1) | shatter | yes | yes | foe path after the kill is frozen; checked by eye |
| s3/lodestoneS | LODESTONE | 1280 | 1 (0) | shatter | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s3/lodestoneF | LODESTONE | 1910 | 2 (1) | shatter | yes | yes |  |
| s4/bubbleS | BUBBLE BELL | 1520 | 2 (1) | star | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s4/bubbleF | BUBBLE BELL | 2280 | 2 (1) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s4/portholeS | PORTHOLE | 1480 | 3 (2) | star | yes | yes |  |
| s4/portholeF | PORTHOLE | 2430 | 4 (3) | shatter | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s4/inkwellS | INKWELL | 1480 | 1 (0) | split | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s4/inkwellF | INKWELL | 2180 | 4 (3) | star | yes | yes |  |
| s4/bottleS | SHIP IN A BOTTLE | 1470 | 2 (1) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s4/bottleF | SHIP IN A BOTTLE | 2570 | 2 (1) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s4/glassS | LOOKING GLASS | 1300 | 1 (0) | shatter | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s4/glassF | LOOKING GLASS | 2820 | 6 (5) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s4/riggerS | RIGGER'S HAND | 1440 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s4/riggerF | RIGGER'S HAND | 2400 | 2 (1) | shatter | yes | yes |  |
| s4/shadeS | LANTERN SHADE | 1430 | 1 (0) | split | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s4/shadeF | LANTERN SHADE | 2330 | 2 (1) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s4/weightS | DEADWEIGHT | 1700 | 4 (3) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s4/weightF | DEADWEIGHT | 2890 | 5 (4) | shatter | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s4/pageS | FOLDING PAGE | 1890 | 5 (3) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s4/pageF | FOLDING PAGE | 2780 | 5 (4) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s4/diceS | LOADED PIP | 1770 | 5 (4) | star | yes | yes |  |
| s4/diceF | LOADED PIP | 4080 | 6 (5) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s4/springS | BACKSPRING | 3450 | 4 (3) | shatter | yes | yes | time runs backwards (piecewise timeline): the bar refills in the rewind |
| s4/springF | BACKSPRING | 4490 | 5 (4) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye; time runs backwards (piecewise timeline): the bar refills in the rewind |
| s4/seamS | SEAM RIPPER | 2520 | 2 (1) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s4/seamF | SEAM RIPPER | 3280 | 2 (1) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s5/krakenS | KRAKEN GRIP | 2345 | 1 (0) | shatter | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher; foe path after the kill is frozen; checked by eye; at the kill moment the foe is off his spot (x 46): settles back by kit |
| s5/krakenF | KRAKEN GRIP | 3625 | 4 (3) | star | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye; foe path after the kill is frozen; checked by eye; at the kill moment the foe is off his spot (x 42): settles back by kit |
| s5/tbirdS | THUNDERBIRD | 2215 | 1 (0) | shatter | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s5/tbirdF | THUNDERBIRD | 3135 | 2 (1) | shatter | yes | yes | foe path after the kill is frozen; checked by eye |
| s5/crabS | CRAB GUARD | 2265 | 1 (0) | split | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher; foe path after the kill is frozen; checked by eye |
| s5/crabF | CRAB GUARD | 2775 | 2 (1) | lab | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye; foe path after the kill is frozen; checked by eye |
| s5/serpentS | SEA SERPENT | 2675 | 1 (0) | shatter | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s5/serpentF | SEA SERPENT | 3935 | 5 (4) | lab | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye; foe path after the kill is frozen; checked by eye |
| s5/packS | WOLF PACK | 2065 | 5 (4) | star | yes | yes |  |
| s5/packF | WOLF PACK | 3305 | 5 (4) | shatter | yes | yes |  |
| s5/whaleS | WHALE FALL | 2585 | 1 (0) | shatter | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s5/whaleF | WHALE FALL | 3235 | 2 (1) | star | yes | yes | foe path after the kill is frozen; checked by eye |
| s5/snapS | SNAP CLAW | 2110 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s5/snapF | SNAP CLAW | 2905 | 3 (2) | shatter | yes | yes | foe path after the kill is frozen; checked by eye |
| s5/pufferS | PUFFER BOUNCE | 2195 | 2 (1) | star | yes | yes |  |
| s5/pufferF | PUFFER BOUNCE | 2875 | 4 (3) | star | yes | yes |  |
| s5/anglerS | ANGLER LURE | 2735 | 1 (0) | lab | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher; foe path after the kill is frozen; checked by eye |
| s5/anglerF | ANGLER LURE | 2675 | 1 (0) | lab | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher; foe path after the kill is frozen; checked by eye |
| s5/sharkS | SHARK DECK | 2735 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s5/sharkF | SHARK DECK | 3065 | 2 (1) | shatter | yes | yes | foe path after the kill is frozen; checked by eye |
| s5/chimeraS | CHIMERA SHIFT | 3100 | 2 (1) | shatter | yes | yes | foe path after the kill is frozen; checked by eye |
| s5/chimeraF | CHIMERA SHIFT | 3895 | 3 (2) | lab | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye; foe path after the kill is frozen; checked by eye |
| s5/squidS | INK SQUID | 2382 | 4 (3) | shatter | yes | yes |  |
| s5/squidF | INK SQUID | 3262 | 5 (4) | shatter | yes | yes |  |
| s6/wideS | WIDESCREEN CRUSH | 2540 | 3 (2) | pop | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s6/wideF | WIDESCREEN CRUSH | 3120 | 4 (3) | pop | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s6/horizonS | HORIZON CUT | 2817 | 2 (1) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s6/horizonF | HORIZON CUT | 3634 | 2 (1) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s6/glassS | FOURTH WALL | 2630 | 2 (1) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s6/glassF | FOURTH WALL | 3330 | 2 (1) | sink | yes* | yes | the skill draws the foe itself for a while (T.own); kit returns him after the old kill: check by eye |
| s6/wrapS | WORLD WRAP | 2850 | 0 (0) | - | no | no | finisher only: the clip draws the foe and his end itself (no Clip.hit on him); no kill in the clip: the kit adds a launch death on the last hit |
| s6/wrapF | WORLD WRAP | 3220 | 0 (0) | - | no | no | finisher only: the clip draws the foe and his end itself (no Clip.hit on him); no kill in the clip: the kit adds a launch death on the last hit |
| s6/dayS | FULL DAY | 2990 | 1 (0) | star | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s6/dayF | FULL DAY | 3980 | 1 (1) | - | no | added | finisher only: the clip draws the foe and his end itself (no Clip.hit on him); no kill in the clip: the kit adds a launch death on the last hit |
| s6/tearS | TORN PAGE | 2700 | 0 (0) | - | no | no | finisher only: the clip draws the foe and his end itself (no Clip.hit on him); no kill in the clip: the kit adds a launch death on the last hit |
| s6/tearF | TORN PAGE | 3160 | 0 (0) | - | no | no | finisher only: the clip draws the foe and his end itself (no Clip.hit on him); no kill in the clip: the kit adds a launch death on the last hit |
| s6/orbitS | ORBIT | 2760 | 1 (1) | - | no | added | finisher only: the clip draws the foe and his end itself (no Clip.hit on him); no kill in the clip: the kit adds a launch death on the last hit |
| s6/orbitF | ORBIT | 3800 | 1 (1) | - | no | added | finisher only: the clip draws the foe and his end itself (no Clip.hit on him); no kill in the clip: the kit adds a launch death on the last hit |
| s6/reelS | LAST REEL | 3000 | 0 (0) | - | no | no | finisher only: the clip draws the foe and his end itself (no Clip.hit on him); no kill in the clip: the kit adds a launch death on the last hit |
| s6/reelF | LAST REEL | 3620 | 0 (0) | - | no | no | finisher only: the clip draws the foe and his end itself (no Clip.hit on him); no kill in the clip: the kit adds a launch death on the last hit |
| s6/bitsS | BIT CRUSH | 2720 | 0 (0) | - | no | no | finisher only: the clip draws the foe and his end itself (no Clip.hit on him); no kill in the clip: the kit adds a launch death on the last hit |
| s6/bitsF | BIT CRUSH | 2840 | 0 (0) | - | no | no | finisher only: the clip draws the foe and his end itself (no Clip.hit on him); no kill in the clip: the kit adds a launch death on the last hit |
| s6/comicS | SPLASH PAGE | 2750 | 1 (0) | split | yes (1 blow) | yes | one blow is the kill: as HIT it is one big stagger; good as a finisher |
| s6/comicF | SPLASH PAGE | 3270 | 1 (1) | - | no | added | finisher only: the clip draws the foe and his end itself (no Clip.hit on him); no kill in the clip: the kit adds a launch death on the last hit |
| s6/bashS | BUTTON BASH | 2940 | 0 (0) | - | no | no | finisher only: the clip draws the foe and his end itself (no Clip.hit on him); no kill in the clip: the kit adds a launch death on the last hit |
| s6/bashF | BUTTON BASH | 3720 | 0 (0) | - | no | no | finisher only: the clip draws the foe and his end itself (no Clip.hit on him); no kill in the clip: the kit adds a launch death on the last hit |
## Checked (shoot.js --check, 2026-12-15 ~06:58 UTC, 1280x720): all 20 items x HIT + KILL played live once (40 plays, 127 s)
pageerror 0, console error 0, failed request 0, PEOPLE errors 0, fps 61. hitcheck: 146 clips built and played as HIT, 0 errors; 133/146 targets stand on the deck after the old kill.

## Could not make work / not right yet
- s6 "own-drawn" clips (14): no split possible without editing them; they are finishers only.
- The clip choreography still runs the hero THROUGH the crowd (lantern, seeker): he overlaps queued enemies; needs a "crowd steps back" beat.
- Number stacks: pierce/all on 4+ enemies still overlap (one row of 3-digit numbers is wider than the 27 px spacing); p1's numbers should replace mine.
- HIT with power >= HP clamps at 1 HP (seeker HIT 220 > 1): use mode 'auto'.
- A few clips leave their own props in HIT (sender's ring, s2 barrels, s1 keel home-run); `own` foes may draw twice for a frame (eye-checked on the hitcheck sheet only at one frame).
- The shift is a setTransform patch: on full-black invert frames it drops for those frames. Hard to port to Roblox: the Clip.hit wrapping is JS-only; the model (weights, HP events by time, death removal) ports.
Not checked: sound; the real 12 fight pages; phone layout of the side panel beyond the 4 shots; judges.
