# P3 ENEMY ATTACKS (parts lane, brief 063, 2026-12-15)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p3-enemy-attacks/index.html (`?item=<id>` opens one item live; with no item, PLAY ALL cycles every item for 9 s each).
Files: `p3kit.js` (a small real-time fight: the captain, enemies with HP bars, wind-ups, projectiles, the feedback ladder, numbers, bars, plate), `p3items.js` (19 items), `page.js` (switcher + API), `index.html`, `shoot.js` (check, sheets).
Built on the dojo engine (`../../dojo/engine.js`: sprites, digits, deck palette) and the m1 swarm enemies (`../../swarm/m1-enemies/m1_cast.js`); neither file is edited. The deck picture is copied from the engine's bgCanvas, which is not exported.
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p3-enemy-attacks/shoot.js --check --sheet --phone`.
API: `window.P3` (also `window.P3_ENEMY_ATTACKS`) = `{ ready, items, play(id), state(), seek(id, ms), best(id), all(), errors() }`. The fight is deterministic (60 Hz steps and a seeded random), so `seek` always gives the same frame.

## The rule under every item: FEEDBACK BY DAMAGE SIZE (`hurtHero`, share of the captain's max HP)
| tier | share | number | body | screen |
|---|---|---|---|---|
| CHIP | < 2.5 % (≤ 24) | size 1, red | no flinch, 1 px nudge | nothing |
| LIGHT | < 5 % | size 2, red | flinch 180 ms, 2 px push | nothing |
| HEAVY | < 12 % | size 3 on a dark plate | stagger 320 ms, 6 px push | 2 px shake 160 ms, 40 ms stop, red edge bands 120 ms |
| CRUSH | ≥ 12 % | size 4 + "!" on a plate | knocked down: air, lie, get up (1.3 s) | 5 px shake, 120 ms stop, red edge + dark-red frame |
Also: a FLINCH BUDGET (one new flinch per 260 ms at most) so ten enemies do not make him vibrate; MERGE (hits inside a window add into ONE counting number with xN); the captain's numbers go LEFT of him in red, his own hits go over the enemy in white (crits gold). RECOVER: after any push he walks back to his spot. Wave end heals 12 %; SECOND WIND at 15 % refills to 60 % (losing is lane p9's).

## Items (idea / what it costs on a fight page). Every item: the captain auto-fights (40-60 every 0.6 s, crit 15 %), enemies have HP bars and die, waves refill.
1. CUTLASS SLASH (safe): 0.5 s wind-up with shiver + white glint 160 ms before, red crescent, LIGHT 25. Cost: low (glint, crescent sprites).
2. CLUB CRUSHER, ELITE (safe): 900 HP + guard layer (BREAK), 0.8 s, the club's shadow grows on his head, HEAVY 60 with dust. Cost: low.
3. KNIVES FROM THE BACK (safe): two throwers behind a blocker; the knife's shadow slides to his feet; 20 each. Cost: low.
4. SIGHTLINE SHOT (safe): 1.0 s red dotted line crawls to his chest, blinks faster; BANG 45; his hit during the aim STOPS it. Cost: low.
5. BULL CHARGE (safe): 1.2 s, backs off, paws dust, red chevrons on the deck; 80 + 26 px knockback, he slides and walks back; the charger is dizzy: OPEN. Cost: low.
6. FUSE BOMB (safe): rolls to his feet, fuse + 3-2-1; BOOM 120 to him AND enemies beside him (kills its own fodder); soot smudges + smoke. Cost: low.
7. NET AND DRAG (wild): GRABBED, he cannot swing, 4 x 12 count as one number, breaks out with FREE + a crit on the netter. Cost: medium.
8. BOSS SLAM (safe): Brasswick, 1.5 s red zone fills from the edges, dim, 250 CRUSH, cracks; a 40 swipe between. Segmented named bar. Cost: medium.
9. ARROW RAIN (wild): 12 red pips land around him one by one, then the rain; only pips on him hit (7 each), one merged number xN. Cost: medium.
10. THE FEEDBACK LADDER (safe): one brawler hits 8 / 25 / 60 / 250 in a cycle with the tier word: the spec of the table above. Cost: none (it is the rule).
11. TEN NIBBLERS (wild): 10 fodder, all CHIP; merge + flinch budget; danger by sum. Cost: low.
12. SWING TIMERS (wild): an orange fill-timer under each enemy bar, red ! on the next striker, the captain's blue timer: read the order of blows. Cost: low.
13. BEHIND YOU (wild): a thief vaults over him; red arrow + ! at the LEFT edge before; 35 from behind; he turns round, fights, turns back. Cost: low.
14. ANCHOR HOOK (wild): anchor + chain, 50, then a YANK 30 px forward into two brawlers who get free hits; he walks back. Cost: medium.
15. THEIR SHIP FIRES (wild): ship on the horizon flashes, red X on the deck, the ball grows; 150 to everyone in the blast, their boarders too. Cost: medium.
16. THREE-HIT STRING (safe): 12-12-30 at 150 ms, one counting number x3, only the last hit pushes. Cost: low.
17. EEL LASH (wild): sparks crawl up the whip for 0.9 s (a fuse you watch), yellow zig-zags, YELLOW number, stunned 0.6 s with stars. Cost: medium.
18. INTENT NUMBERS (wild): each enemy shows the damage it is winding up (25/60/45) and his bars blink the predicted loss. Cost: low.
19. RED WIND-UP, ENEMY CRIT (wild): 1 in 3 swings winds up 1.2 s with red motes and !!; 50 on a red plate + CRIT; a crit of his stops it. Cost: low.

## MY TOP 3 (what each proves; the conductor's judges decide)
1. THE FEEDBACK LADDER rule (item 10, used by all): one function decides number size, pose, shake, stop and edge from damage share; it is what makes 8 and 250 feel different. Plug it in first.
2. INTENT NUMBERS (18): danger becomes readable maths in a fully-auto fight (player sees "60 incoming" and his bar blinks), and it gives MANUAL mode a reason to fire a card now.
3. BOSS SLAM (8): the 1.5 s red zone + CRUSH knock-down is the only item where a hit feels like an event; it is the boss lane's big attack ready to use.
## MY WORST 3
1. TEN NIBBLERS (11): ten 30 px bodies on a 256 px deck overlap into one clump (the peek's fault again); the merge works, the picture does not.
2. THEIR SHIP FIRES (15): too cruel as tuned (438 taken per 10 s, 2 second winds in 30 s); the X on the deck is small and blinks off in some stills.
3. CUTLASS SLASH (1): correct but plain; the glint is 1 px lines and does not read at 844 x 390.

## How to plug into a fight page
`var w = new P3K.World(item)` holds everything; the parts that move to a page are functions on it:
- `w.hurtHero(dmg, { from: x, kb, tier, merge: ms, noFlinch, stun: ms, soot: ms, word, col, plate })`: the whole feedback ladder for one hit.
- `w.hurtFoe(foe, dmg, { crit, interrupt, pierce, col })`: enemy number, bar ghost, guard BREAK, wind-up STOPPED, death + coins.
- `w.addFoe({ id, x, hp, tier, guard, atk: { wind, lunge, strikeMs, hitAt, rec, cd, interruptible, strike(w, f), onWind, windTick, pick } })`: any attack in this lane is one `atk` object; factories `swordAtk(dmg, wind)` and `P3K.melee(dmg, o)`.
- Tells are item draw hooks (`drawOnFoe`, `drawBack`, `drawFront`, `drawFoeHud`, `drawHeroHud`): copy the hook of the item you want.
- Knobs: `P3K.KN` (hero HP, damage, tier thresholds, flinch budget, wave heal, second wind).

## Numbers (shoot.js --check, 2026-12-15, 1280 x 720)
Every item played live 6 s, and simulated 30 s each: **pageerror 0, console-error 0, failed-request 0, P3.errors 0**, fps 62.
Damage taken per 10 s (sim 30 s, with the 12 % wave heal): cutlass 75, club 140, thrown 97, shot 75, charge 147, bomb 200, grab 96, slam 470, volley 65, ladder 374, horde 208, atb 133, flank 92, anchor 142, cannon 438, string 122, shock 115, intent 187, redwind 92.
Reading: ordinary items (65-210 per 10 s against 1,000 HP, waves of 3-8 s) land in the brainstorm's target (wave ends at 70-90 %). The boss slam is too cruel at the brainstorm's numbers: 250 every ~3.5 s plus swipes = 470 per 10 s, while the captain needs ~72 s for 6,000 HP: he would need ~3 second winds. Either the slam every 6-8 s, or boss 6,000 needs ~3x the captain's basic damage (cards), or boss HP ~2,500.

## Hard to port (COMMON 12)
Everything is sprites moved/swapped. Harder: the dark-red frame tint (one translucent image), the dim during the boss wind-up, the anchor chain and eel whip (10-15 small labels each), the net overlay. The hit pose's tick 0 is a WHITE silhouette in the rig: I skip it (enemies from tick 2, captain from tick 1).

## Could not make work / not checked
- Enemies through their own swarm entrances and deaths (m1's rope swing, overboard, flop): mine walk in and fly off with a trail; the m1 kit's mobs are not exported in a reusable way.
- Foes standing in two rows (horde) still overlap; no depth sort beyond y.
- Sound none. Not tested inside a core2 fight page or with cards; no judges; the captain never fully loses (p9's lane).
