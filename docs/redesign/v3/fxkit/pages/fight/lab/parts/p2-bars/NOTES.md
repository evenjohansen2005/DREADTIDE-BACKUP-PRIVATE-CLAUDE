# P2 BARS (parts lane, brief 063, 2026-12-15)

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p2-bars/index.html (starts on ALL = every item 12 s; `?item=<id>` opens one; `&clean=1` hides the lab buttons; tap the fight = next item).
Each item is a LIVE fight (not a timeline clip): the real captain (PEOPLE avatar), real enemies (dojo cast + the m1 swarm cast: m1_tin, m1_puffer, m1_brawler, m1_kelp, m1_grunt, m1_quarter, m1_captain, m1_chief, m1_hatch), Brasswick as the boss, on the dojo deck palette with a low warm sun. Enemies wind up (red "!"), lunge or throw, and take real HP off the captain; he basic-attacks every 0.6 s and fires a card every 4.5 s.
Files: `kit.js` (live fight + renderer, uses `../../dojo/engine.js` sprites, nothing edited), `items.js` (bar painters + 20 items), `page.js` (switcher, `window.P2BARS` = `window.P2`), `shoot.js` (strips, sheets, check). Pictures: `sheet.png` (20 cells, 1280x720 each frame), `sheet_phone.png` (20 cells at 844x390), `strips/<id>.png` (16 frames, one per second).
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p2-bars/shoot.js --strips --sheet --phone --check`.
API: `P2BARS = { ready, items(), play(id), state(), seek(id, ms), best(id), log(), errors() }`. The fight is deterministic (seeded, fixed 60 Hz), so seek gives the same frame every time; each item's sheet frame is found by its own `when(F)` rule (the moment the idea shows).

## Starting numbers used (brainstorm 31, knobs in kit.js TIERS)
Hero 1,000 HP; basic 40-60 / 0.6 s, crit x2 at 15%; card 380-600 (single) or 250-330 to all; fodder 60 HP / 8 dmg / 1.4 s / wind 0.35 s; regular 220 / 25 / 1.6 s / 0.5 s; elite 900 + 300 guard / 60 / 2.6 s / 0.8 s; boss 6,000 in 4 segments / 40 / 2 s + SLAM 250 after a 1.5 s ground-mark wind-up every 9 s. FINISH at 25% (regular, elite); boss: crossing a segment opens a 2 s window. Heal 15% between waves. SECOND WIND at 15% -> 60%.

## Items (idea / cost to put on a fight page)
| # | id | item | idea | cost |
|---|---|---|---|---|
| 1 | pips | FODDER PIPS | small foes show hits-left pips (60 HP = 2), each hit knocks one off onto the deck | low: 1-6 squares per foe |
| 2 | ladder | TIER LADDER | bar size says danger: fodder thin line, regular framed bar, elite long violet-framed bar + grey guard row + skull + "ELITE" | low: 3 frames |
| 3 | ghost | GHOST TRAIL | fresh chunk flashes white, stays yellow, drains 0.55 s after the LAST hit: a combo reads as one chunk | low: 2 stacked bars |
| 4 | chunks | CHUNK BREAK (wild) | the lost piece breaks into red bricks that fall to the deck and bounce | medium: ~20 pooled bricks per hit |
| 5 | guard | GUARD SHELL | elite wears 4 steel plates; hits on plates are grey "clang" numbers, 15% gets through; last plate = BREAK! 3 s, x2 orange; plates bolt back after 7 s | medium: plate images + state frame |
| 6 | bossseg | BOSS SEGMENTS | face + NAME + 4-segment bar under the plate; crossing a notch = stagger 2 s and the notch blinks GOLD "FINISH": a card inside = +800 finisher | low |
| 7 | layers | STACKED LAYERS | boss bar as 4 colour layers with "x3" beside it; a layer peels off with a puff (their raid-boss style) | low |
| 8 | stagger | STAGGER METER | yellow break meter under the boss bar fills from hits (4 / 9 crit / 26 card), drains if you stop; full = STAGGER!, boss kneels 3 s, x2 | low |
| 9 | shield | SHIELD LAYER | blue segmented row ON the bar (hatch bearers carry 150), blue numbers, shatters "SHIELD BROKEN"; every 2nd card gives the captain the same row | low |
| 10 | finish | FINISH MARK | at 25% the bar turns gold with moving stripes, gold arrow bobs, foe kneels; the card WAITS for it; finisher = gold number + 3x coins | low (kill clip = p5/p6) |
| 11 | caphead | CAPTAIN: OVER HEAD | green bar over his head, tick every 100 HP, his number, red trail, green heal fill | low |
| 12 | capcards | CAPTAIN: BY THE CARDS | big bar + heart + "871 / 1000" left of the 4 cards at the bottom; shakes and frames red on a hit; nothing over his head | low, needs the card row layout |
| 13 | capplate | CAPTAIN: ON THE PLATE | top-left portrait plate (face, LV, bar, number); the face jolts red when hit | low |
| 14 | lowhp | LOW HP, CALM | under 30%: bar frame beats once per 1.3 s, a breath puff, a thin dark-red edge on HIS side only; no flashing text; SECOND WIND gold sweep | low |
| 15 | wavebar | WAVE BAR (wild) | one bar for the whole wave under the plate + a skull per foe (struck out on death); over heads only a 1 px sliver once hurt | low |
| 16 | focus | TARGET FOCUS (wild) | only the current target gets the big bar, number and gold corner brackets that SLIDE to the next target; others a grey sliver | low |
| 17 | floor | FLOOR BAR (wild) | HP drawn on the deck under the feet instead of a shadow; heads and skills never covered | low |
| 18 | inbar | NUMBER IN THE BAR | fat bar with the HP number inside that ROLLS down (kids read numbers) | low |
| 19 | hitsleft | HITS LEFT BADGE (wild) | a violet badge with ONE number: basic hits still needed; turns gold at 1 | low |
| 20 | fade | BARS ONLY WHEN HURT (wild) | no bar until first hit, fades 2 s after the last; elites always show one, so a bar itself means danger | low (alpha tween) |

## My top 3 (the conductor's judges decide; these are my reasons)
1. GUARD SHELL (5): gives the elite a readable puzzle (plates -> BREAK -> x2 window) and gives cards a job; the BREAK frame is the best still on the sheet.
2. BOSS SEGMENTS (6): turns the boss bar into a timetable of finisher moments (4 gold windows per boss), the hook manual mode needs; links straight to p5.
3. CAPTAIN BY THE CARDS (12): his HP sits where the eye is when choosing a card; the red frame on a hit is seen without looking up.
## My worst 3
1. CHUNK BREAK (4): bricks are 2 px, at 844x390 they read as dirt at the feet; with 3+ foes it is noise.
2. TARGET FOCUS (16): the grey slivers on other foes are unreadable on a phone and hide that they are hurt; brackets overlap the bar.
3. FLOOR BAR (17): bars under the feet are hidden by legs and by the second row, read as a red shadow, and are far from the damage numbers.

## How to plug a bar into a fight page
Give each fighter the fields `{ hp, max, trail, trailFrom, lastHitT, shield, shieldMax, guard, guardMax, stun, stunMax, stagUntil, finish, tier, segs, seg, segFinish }` and update `trail` (hold 450 ms after the last hit, then drain 0.7 x max / s), then call, in world px of a 256 x 144 stage:
- `P2ITEMS.hbar(F, ctx, centreX, y, w, h, fighter, { pal: P2ITEMS.RED | P2ITEMS.GRN, frame, ticks, noTrail, white })` (F only needs `.now` in ms)
- an item's own painter: `P2ITEMS.list[i].foeBar(F, ctx, fighter, x, y)` / `.heroBar(F, ctx, pose)` / `.over(F, ctx)` (boss bars, plates, card row); `P2ITEMS.bossTop(F, ctx, boss, { x0, w, y, h })`, `P2ITEMS.shieldRow(F, ctx, x, y, w, fighter)`.
- the whole small fight (for a page that has none yet): `P2K.start(item)`, `P2K.tick()` 60x a second, `P2K.draw()`; `F.hitFoe(f, amount, 'basic'|'crit'|'card'|'finish')`, `F.hitHero(amount)`, `F.healHero(amount)`; event log `F.log` in the 062 format (kill, hit, card, hurt, wave, special: break, stagger, segment, finish_open, finisher, second_wind, slam).

## Run (shoot.js --check, 2026-12-15): every item played live 6 s at 1280x720 and 2.5 s at 844x390, plus all strips and both sheets
pageerror 0, console-error 0, failed-request 0, PEOPLE errors 0. fps 52 (1280x720), 61.5 (844x390), headless on a shared machine.
Per 6 s live (1280): kills 1-8, hits 8-18, every item at least one card; captain hurt 1-5 times.
90 s simulations (same code, stepped): ordinary waves end with the captain at 82-98% HP (target 70-90: a bit calm); regular TTK 3.4-4.1 s, elite 5.3-9.8 s (5.3 with GUARD SHELL's x2 break); boss 32.8 s (target 30-45) BUT the captain ends the boss at 15% and drops to 1 HP after SECOND WIND: 40 dmg / 2 s + a 250 slam / 9 s is about 48 dps against 1,000 HP. The brainstorm's boss numbers are cruel; p11 should cut the slam to ~150 or the basic to ~25. With enemy damage x2.4 (items 11-13) the captain falls to 35% by wave 8 (danger is felt).

## What I could not make work / not checked
- Kill clips: finishers here are a ring + gold number + launch death, not the swarm skill clips (p5/p6's job). Cards are two plain effects (slash ring, wave), not swarm skills.
- Small text at 844x390: "FINISH" over a foe, "871 / 1000", "LV 12" and the in-bar digits are ~13-16 px on the phone, under the 15-unit rule in places.
- Fodder crowds of 8 overlap (sprites are ~45 px wide), so their pips/bars overlap too; WAVE BAR is my answer to that.
- Dead enemies tumble without a motion arc (rule 30). The hit flash was removed (the white tint read as a ghost in stills); hits show by the hit pose, knockback and number only.
- Not checked: sound, a real phone, Roblox port (all bars are rects + images: easy; CHUNK BREAK needs a pool of ~20 frames), the seat notebook (brief: touch only this folder).
