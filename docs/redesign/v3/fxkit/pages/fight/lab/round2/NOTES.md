# FIGHT PAGE, round two: NOTES (2026-12-14)

Open: http://127.0.0.1:8765/fxkit/pages/fight/index.html (`?taught` skips the first-visit hand; `?hud=A..D`, `?tell=A..D`, `?pay=A..D` show the losing variations).
Check: from inside `/home/user/Ny mappe`: `node docs/redesign/v3/fxkit/pages/fight/check.js` (about 2.5 minutes, 35 checks, ends `errors []`, rewrites `shots/final.png`, `five_second.png`, `phone.png`, `defeat.png`).
Sheets: `cd shots && node _sheet.js <hud_variants|tell_variants|payout_variants|moments|storm>`; film strips of any moment: `node _strip.js out.png "<setup js>" <frames> <seconds per frame> <cols> "<crop>"`.

## Measured (last run of check.js)
| what | number |
|---|---|
| seconds per kill on Auto, robot, 200 kills, island 1 | 3.44 (island 2: 3.67) |
| seconds per kill on Auto, real clock in the browser, 8 kills, no input | 3.24 in the last two runs (small sample; with earlier, slower numbers it read 3.9) |
| Auto / perfect tapper, Beli per second, 200 kills each | 0.745 (island 2: 0.761). Other dice gave 0.74 to 0.76 |
| blind masher (a tap every 0.28 s) / perfect | 0.745 = exactly Auto, never below |
| slow blind tapper (every 0.9 s) / perfect | 0.915 |
| boss 1 on Auto, first time (entrance to the last blow) | 32.9 s; the hero ends at 360 of 1,000 life |
| boss 1, a tap on every white | 20.5 s in the robot, 19.8 s with real clicks |
| boss 2 on Auto | LOSES after 26.8 s (this is the soft loss by design); a perfect tapper wins in 25 s |
| chrome at rest | 17.2% by rectangles (+2.6% if the poster counts) |
| phone 844x390 | big button 154x50 css px, SPEED 81x46; the whole scene is also a tap target |
| smallest text | 24 px (HP numbers 26, names 28, rule 28, button 44 / 60) |

## What exists
- `fight.js` (one file): LOGIC (no drawing; a fixed clock; `emit` to the view), VIEW (one 1280x644 canvas, every art pixel 4 screen px; 3 px in a boss fight; 5 px for the super's camera push: whole numbers only), HUD (DOM, frames from `SHELL.test.frame`), robots.
- The loop: the hero fights alone (a blow every 0.6 s). 40% of normal enemies wind up once: weapon pure white for 0.6 s, a white glint on it, a white outline round the enemy, the world dims, the big button turns white and says PARRY!. A tap = parry (white clang, 0.13 s hit-stop), a x2.5 counter and +20% bounty. Not tapping = the hero takes the hit. The super gauge fills in 8 blows; the button turns white and says SUPER!; a tap fires it at once at x3.2 with the eyes band and the camera push; untouched it fires by itself after 1.2 s at x2.6.
- "Never punished": a tap on nothing only rests the button for 0.45 s, and a tap while it rests restarts the rest. So mashing earns exactly Auto, never less (proved by the robot).
- Every enemy has a bounty poster on a post (portrait in the paper, the sum under it, BOUNTY on the beam). On the kill the body is knocked through the poster, it tears, the sum pops and coins fly to the shell's counter (`SHELL.coins`). 1 in 14 enemies is a rich one (gold paper, x5).
- The world scrolls 180 art px per kill with the next post and enemy fixed to the quay, so the hero "runs" to the next fight; the old torn poster passes behind him.
- Every 5th enemy: at half life a crew mate (rotating through the eight) drops in, finishes it, is named on a plate, leaves. 1 s.
- Stage plate: "ISLAND 1 · 7 / 10", ten pips and a skull, "BOSS IN 3" / "BOSS NEXT" / "BOSS FIGHT". In a boss fight it becomes one line under the hero's bar.
- Boss (Brasswick; the Leviathan on island 2): the light dies, a giant poster unrolls (BOSS, face, name, bounty), he drops through it with the heaviest shake, name band. First time 3.4 s, 1.1 s on a repeat. Wind-ups every 4.6 s in half speed; a hit costs 12.5% life, a parry is a x5 counter. At half life ONE card stop: TURNING POINT, the phase 2 card, he changes on screen (1.3 s on a repeat; a tap skips it), your super is handed to you full. At 14% life the RALLY: he throws an iron ball, it turns white on the way, tap to send it back x2, x4, x8; the third return is the finisher (ink and cream impact frame, "x8 FINISHER!"). Auto returns the first ball, eats the second and finishes with ordinary blows. Then the reward card (rows reveal one by one: Beli, new crew mate, next island) with SAIL ON; it also continues by itself after 7 s.
- Losing: the hero drops, "YOU RETREAT / X WAS TOO STRONG / NOTHING IS LOST. TRAIN OR UPGRADE, THEN TRY AGAIN." with ONE gold NEXT button (UPGRADE ATTACK -> `SHELL.go('upgrades')` when the player can pay, else GO TRAIN -> `train`) and a plain KEEP FARMING. Continues by itself after 10 s; the island's count restarts, nothing is taken.
- One NEXT hint: when `PLAYER.beli >= KNOB.upPrice` a gold "NEXT UPGRADE READY" plate appears bottom left, `SHELL.badge('upgrades', 1)` and `SHELL.next` are set. With the demo player this happens right after boss 1 pays, just before the island whose boss needs it.
- First visit: at the first wind-up time waits (6 s at most), a line says "HIS WEAPON IS WHITE: TAP NOW!" and a hand bobs over the white button. Once (localStorage `fight_taught`).
- Two places: BRASSGATE HARBOUR (quay, rope rail, lamp, crates, a moored ship, the toll town with its bell tower) and STORM REEF (dark sky, rain, far lightning, rock spires, a broken hull, coral shelf). Islands beyond 2 reuse the two with x1.7 numbers.
- Test hooks `PAGE_FIGHT.test`: `fast(x)`, `state()`, `kill()`, `boss(island?)`, `auto(n,o)`, `perfect(n,o)`, `blind(n,o)`, `robot(kind,n,{boss,island,seed,noBoss})`, `tap()`, `pause()`, `run(sec)`, `until(name,max)`, `tellNow()`, `gauge()`, `hurtBoss(frac)`, `lose()`, `island(n)`, `beli(n)`, `taught(bool)`, `fps()`.

## The three choices (sheets in `shots/`, judged at full size)
- HUD (`hud_variants.png`): **A picked** (bars in the top corners with the two faces and the tags YOU / ENEMY, stage in the middle). B (bars over the heads) hides the place and moves with every blow; C (one versus bar) loses the faces, which answer "who am I"; D (bars at the bottom) collides with the button and puts the numbers where a thumb is.
- White tell (`tell_variants.png`): **D picked** (white weapon + glint + white outline + the world dims + white button). A (people.js alone) is 20 white pixels on a thin blade: missed at phone size. B's "!" plate is a second symbol to learn. C is good; D adds the dimming, which makes white the only bright thing on screen. Cost: the scene dims for 0.6 s on 40% of enemies; it reads as a beat, not as noise, but watch it at x3.
- Payout (`payout_variants.png`): **C picked** (the body flies through the poster, it tears, coins fly). A is the same without the cause. B (PAID stamp) is red text over a face, slow, and reads as a shop. D (no poster) loses "what do I earn" from the rest frame.

## Three polish passes (what was ugliest, what was done)
1. The boss's raised white bell sat behind the top strip and the stage plate; the entrance and phase swap were driven from the draw call. Fixed: boss stands 36 art px lower (shins under the dock, on purpose), moved left into the gap between the bars, stage plate folds to one line; cinematics moved to the view clock.
2. people.js draws its swing trail and its hit frame in pure white, so the hero flashed white on every blow under a rule that says "tap when it is white". Fixed in my sprite cache: trail recoloured (teal for hero and crew, orange for enemies), white hit frames replaced by a hot-yellow tint. The YOU tag moved from the feet (hidden by the sword) to over the head. Old poster post stood between the fighters: scroll step 96 -> 180.
3. Parry counter was 129 beside a 100 blow (not a "big hit"): now x2.5 with 40% wind-ups instead of 60%, same ratio. Super's cast ring replayed after the super. Hand was drawn under the DOM rule line: now a DOM sprite. Rule line showed through the boss name band. Defeat card covered the stage line.

## What is weak (blunt)
- **No walk or run animation exists.** The next enemy slides in standing; the hero "runs" as an idle pose with a 2 px hop and dust. This is the cheapest-looking second of the loop and it happens every 3.4 s.
- **A perfect player taps 24 times a minute**, far above the judge's guard of 10. Two thirds of those are supers (the button is white every 5 s). It never is required, but it may feel like a chore; an honest fix is a longer gauge or making only every second super "white".
- The parry window of a normal enemy is 0.6 s of real time. I believe a child can hit it after the first few; nobody but a robot has tried. Not tested on a phone or by a hand.
- Mashing = Auto exactly. A masher sees the button go white under his thumb and gets nothing, with no words telling him why (the button only dims). Could confuse.
- The boss is "rule-made" smooth shapes beside the hand-drawn hero (the builder says so too); at 3 px it shows less, but the Turning Point card enlarges it. Phase 2's flail wind-up reaches into the top strip.
- The Turning Point is a card STOP, not a choice: the judge wanted three cards built from what you own. I cut it to keep one input language; the build (fruit, gear, crew) is therefore NOT seen in this fight except the crew flourish. Blows have no skill names or colours per equipped move.
- The Leviathan has no phase 2 art (the card shows the same picture), no entrance of its own (it also drops from the sky, wrong for a sea serpent) and stands on rock.
- Crew do not stand on deck (the judge asked for it). I left them out so that "who am I" has one answer; they only appear in the flourish and on the reward card. "NEW CREW MATE" on the reward card changes nothing afterwards.
- SHELL.coins fly across the enemy's name on their way to the counter.
- Sound is wired (hit, cut, ding, slam, horn, drum, coins, fanfare) but nobody has listened; headless has no ears.
- The real-clock figure rests on 8 kills only; the 200-kill figure is the robot's.
- Hero stats are read from `PLAYER.upgrades` (Combat Manual, Iron Will) but the upgrades page does not carry a purchase back (shell `persist` is off), so "upgrade, then try again" is not a closed loop yet.
- Roblox: everything is sprite frames, rect fills, stepped tweens. Needs care: the white outline (4 offset white copies of the frame = a white sheet per figure, the judge's risk 6), the tinted hit frame (ImageColor3 cannot whiten; hot-yellow needs a sheet too or a flat silhouette sprite), the scene dim (one black frame at 50% under the fighters), the poster tear (two pre-cut halves), camera cuts 4x/3x/5x (three canvas scales, not UIScale tweens).

## What I need from people.js (not forked; worked around in my sprite cache)
1. `walk` / `run` for the stage size (enemy entrance, hero run-in). Biggest visible gap.
2. White ONLY in the wind-up: the swing trail of `attack` ticks 4+ and tick 0 of `hit` / `defeated` are pure white. Either other colours or `draw(..., { noTrail, noFlash })`. I recolour by scanning pixels today (fragile: any pure white item detail would be recoloured too).
3. The frame's weapon tip position from `draw` (PEOPLE-NOTES promises `frame.info.hand`; `draw` returns `{hold, pose}` only). I find the tell by scanning for white pixels.
4. A bigger wind-up silhouette on thin blades, fists and the kick (the builder's own note): my glint and outline carry it now.
5. `state.js` still gives the player `gear.hat: 'straw'`: a straw hat on the captain is on the banned list. This page draws the hero without a hat (`Object.assign({}, gear, {hat: null})`); fix the data.
6. Boss: a phase 2 for the Leviathan, a boss `bust`, a boss entrance pose, and a cheaper first draw (Brasswick: about 70 ms a frame; I warm his frames behind the poster and the card).
7. A parry / guard pose for the hero and a "deflected" pose for enemies; a throw pose for the boss's rally.

## Invented (the real game has none of this)
The whole real-time duel (the real fight is turn-based and server-decided: `CombatResolver.lua`), the white tell, parry, counter, tap cooldown, super gauge, crew flourish, bounty posters, rich enemies, the rally, the Turning Point stop, island names and the 10-kills-then-boss stage (the real arcs have 5 or more named stages, the last one the boss: the shape maps, the count does not), SPEED x1 to x3, the upgrade price, all numbers (`KNOB`). The server must judge the taps (window against the enemy's known wind-up time) and cap what a grade is worth; the simulator's fitted fight lengths are thrown away by this design.
