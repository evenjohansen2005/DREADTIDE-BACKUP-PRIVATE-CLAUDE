# P4 DEFENCE (parts lane, brief 063, 2026-12-15)

Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p4-defence/index.html (starts on ALL = every item 12 s; `?item=<id>` opens one; `&clean=1` hides the lab controls; tap the fight = next item).
Each item is a LIVE fight on the swarm deck: the real captain (PEOPLE avatar), dojo + m1 enemies (spitter/kiter as ranged), Brasswick as boss, crew mates Brakka/Oro/Hale. Every enemy has an HP bar; the captain has a small bar over his head and a plate top left.
Files: `kit.js` (live fight, the fight loop adapted from p2-bars' kit and COPIED here, + the defence pipeline), `items.js` (21 builds), `page.js` (switcher), `shoot.js` (sheet, phone sheet, check, sim). Nothing outside this folder edited.
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p4-defence/shoot.js --sheet --phone --check --sim`.
API: `window.P4DEFENCE` (= `window.P4`) `= { ready, items(), play(id), state(), seek(id, ms), best(id), log(), errors() }`. `state()` gives `saved`, `taken`, `procs` (count per proc word), `hero.withoutBuild`.

## The one shared idea under every item: PROOF ON THE PLATE
The plate (top left) shows his bar in three colours: GREEN = what he would have with no build, GOLD hatch = what the build saved, red trail = what he just lost. "SAVED 1,214" counts the fight. If the no-build ghost hits zero a small skull + "WITHOUT BUILD: DOWN" shows. Every proc word pops over his head in the SAME frame as the blow (a 90 ms pop at 1.3x), so each proc is seen and named in < 0.5 s; the same word within 0.5 s refreshes instead of stacking.

## Items (idea / cost to put on a fight page)
| # | id | item | idea | cost |
|---|---|---|---|---|
| 1 | sidestep | SIDE-STEP DODGE | 30% (cap 40): hop back, 2 cyan afterimages, whoosh where he stood, MISS on the attacker, DODGE on him | low |
| 2 | vanish | SHADOW STEP (wild) | 22% dodge that becomes a COUNTER: violet outline, he reappears behind the attacker, gold counter number, hops home | medium |
| 3 | block | BLADE BLOCK | 35%: brace, spark fan, CLANG; the full blow shown struck through in grey, the half he takes in red | low |
| 4 | parry | PARRY | 20% (lab rate; ship 10%): 130 ms hit-stop, gold star, PARRY!, attacker knocked back, staggered 1.2 s, takes x2 his own blow | medium (hit-stop) |
| 5 | armour | IRON PLATES | flat 14 per blow: a grey "-14" chip pings off his shoulder every blow; fodder go from 13 to 3 | low |
| 6 | lifesteal | BLOOD THREADS | 12% of damage dealt: green threads from each hit foe into his chest, summed into ONE green number per 0.8 s | low |
| 7 | bubble | TIDE BUBBLE | each card = 220 shield as a visible water bubble + blue row on the bar; ripple where blows land; pops | low |
| 8 | thorns | URCHIN COAT | melee blows return 40% + 10: violet spikes burst out, violet number, THORN KILL on fodder; plate counts RETURNED | low |
| 9 | secondwind | SECOND WIND | once a fight: killing blow stops at 1, 0.42 s freeze, gold pillar, +50%, 2.4 s untouchable (IMMUNE) | medium |
| 10 | crewsave | BRAKKA TAKES IT | 35% of blows 40+: Brakka jumps in front, his own bar and number; KNOCKED OUT 5 s at 0, BACK UP with half | medium |
| 11 | brace | CREW BRACE (wild) | boss slam only: on the tell three mates run in and brace; the slam splits into four numbers | medium |
| 12 | smoke | SMOKE BODY (wild) | fruit: 35% (shots 60%) pass THROUGH: body goes grey smoke, a hole opens where the blade went; smoke curls off him always | medium |
| 13 | water | WATER BODY (wild) | fruit: 60% of each blow becomes a puddle that drips in later, 40% of the puddle washes away; blue part on the bar | medium |
| 14 | fire | FLAME BODY (wild) | fruit: melee -25% and the attacker burns 4 x 14 (orange flicker, tick numbers) | low |
| 15 | iron | IRON SKIN STACKS (wild) | each blow +1 GRIT (-6%, max 8), he turns greyer, big "x5" beside him; flakes off when left alone | low |
| 16 | regen | TIDE REGEN | 18 HP/s as a green ring pulse under his feet once a second + small "+18" | low |
| 17 | cap | UNBREAKABLE | no blow over 90: the boss's 250-400 number cracks and falls apart, a grey "90" plate lands | low |
| 18 | cutshot | CUT THE SHOT (wild) | 45% of shots split mid-air by a swing, halves drop on the deck, CUT! | low |
| 19 | lucky | LUCKY DOUBLOON (wild) | 20%: a gold coin flips up and takes the blow, PING, LUCKY!, +3 coins fly to the counter | low |
| 20 | ledger | THE DAMAGE RECEIPT (wild) | full build (dodge, block, armour, shield, lifesteal) + a paper receipt per blow: 66 > BLOCK 33 > ARMOUR 23 > SHIELD 0 | medium |
| 21 | wall | BACK TO THE WALL (wild) | damage cut grows as HP falls (0% at 60% HP to 50% at 10%): gold aura grows behind him, "-38%" word, steel frame on the bar | low |

## My top 3 (reasons; the judges decide)
1. TIDE BUBBLE (7): the defence is an OBJECT on the screen before any blow, it comes from a card (gives cards a second job), and its pop is a clear event. Saved 1,256 of 2,892 in 60 s.
2. BRAKKA TAKES IT (10): makes the crew part of the build and gives a mate a bar, a KO and a comeback: drama without the captain dying. Plugs straight into p12.
3. SHADOW STEP (2): a dodge that ATTACKS: the proc is the most exciting frame in the lane and a fun stat to roll (dodge + counter).
Honourable: the PROOF PLATE (gold "saved" part of the bar + SAVED n) is under every item and is the piece I would put on every fight page whatever defence wins.

## My worst 3
1. TIDE REGEN (16): a pulse every second is wallpaper; after 5 s nobody looks at it, and the "+18" sits on top of damage numbers.
2. IRON PLATES (5): the grey "-14" chip on EVERY blow is right for the maths but adds a number per blow; in a horde it is noise (rate-limited word helps, chips do not).
3. THE DAMAGE RECEIPT (20): the most informative, but it is a text panel in the fight (rule 4: about ten words on screen); keep it for a STATS/DPS-dummy page, not the fight.
Also weak: WATER BODY reads only if you already know the rule (the puddle and the blue part of the bar are not self-explaining); PARRY at a true 10% may not appear in a 12 s look.

## Numbers (60 s, stepped, same code; `--sim`; see check.txt for the latest run)
Enemy damage here is the brainstorm's x1.6 (x2.0-2.4 in some items, x1.0-1.1 for boss items) so a build has something to save. Without any build, mixed waves take an unbuilt captain to roughly 0-250 HP in 60 s (the ghost column); with one build the captain ends 240-1,000. Saved share per build: parry ~6% (rare), block ~17%, dodge ~35%, smoke ~60%, bubble ~43%, full receipt build ~67%. These say the brainstorm caps (dodge 40%) are strong in stacks: p11 should cap the SUM of avoid chances.

## How to plug an item into a fight page
1. Route every blow on the hero through one function: `ev = { amt, raw: amt, out: amt, src: foe, kind: 'melee'|'shot'|'slam' }; item.defend(F, ev); apply ev.out` (see `Fight.prototype.hitHero` in kit.js, 25 lines).
2. The fight object needs: `F.now, F.rng(), F.proc(word, colour, {size}), F.act({anim, tick, dx, dy, ghost, mode, ms})` (a short hero pose), `F.after(ms, fn)`, `F.hitFoe(foe, amt, kind)`, `F.healHero(amt, {build:true})`, `F.burst/F.num/F.thread`, `F.fx.push({type:'draw', fn})`, `F.freezeUntil` (hit-stop), `F.mem` (per-item state).
3. Optional hooks per item: `onDamage(F, foe, dealt, kind)` (lifesteal), `onCard(F)` (shield), `update(F)` (regen, decay), `behind/mid/front/over/hud/heroDraw` (draw), `chips(F)` (the build words on the plate), `tally(F)`.
4. For the proof plate keep `hero.ghost` (subtract `ev.raw` on every blow, add non-build heals) and draw gold between ghost and hp.

## Run (shoot.js --check --sim)
Full output in check.txt (2026-12-15). Every item played live 6 s at 1280x720 and 2.5 s at 844x390, plus the sheet and phone-sheet runs: **pageerror 0, console-error 0, failed-request 0, PEOPLE errors 0**; fps 61 at both sizes.
First proc time in the 60 s sim: 2.1-3.2 s for 16 items; SHADOW STEP 9.4 s, SECOND WIND 15.7 s, CREW BRACE 15.5 s, UNBREAKABLE 15.6 s (they need a melee dodge, a near-death or the boss's slam): in the 6 s live check those four showed NO proc yet. ALL mode gives each item 12 s, so these four are under-shown there.
60 s saved share: thorns 0% (it returns damage, RETURNED counter instead), parry 15%, block 17%, lucky 19%, lifesteal 23%, water 24%, fire 25%, vanish 28%, crew save 31%, regen 32%, dodge 35%, wall 38%, iron 42%, cap 42%, bubble 43%, brace 46%, cut shot 47%, armour 56% (vs fodder), smoke 61%, full receipt build 67%.

## Could not make work / not checked
- No real hit-stop slow motion (only a full freeze of 130-420 ms); no screen-wide slow-mo for SECOND WIND.
- Brakka's "defeated" pose lies where he stood in front; he does not walk back while KO.
- Smoke/water/iron use the engine's tint mode on the hero sprite (a pre-made tinted copy per frame on Roblox: hard to port at 8 grit steps; use 3).
- Afterimages use the engine's 'edge' outline copies (needs outline sheets on Roblox).
- Enemy damage multipliers differ per item to make each proc show; the numbers are not balanced against each other (that is p11's job).
- Not checked: sound, a real phone, more than 7 enemies, the 76 px dock, the seat notebook (brief: touch only this folder).
