# P7 ENEMY KINDS (parts lane, brief 063, 2026-12-15)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p7-enemy-kinds/index.html (`?item=<id>` opens one item live; with no item, PLAY ALL cycles all 20 items, 12 s each). AUTO/MANUAL button: in MANUAL the card waits for a tap on an enemy. A tap on any enemy = FOCUS (gold arrow; blows and the card go there).
Files: `p7cast.js` (size tiers of the m1 cast: fodder 0.8, elite 1.15, boiler 1.25; added to RIG.FOES at run time), `p7kit.js` (a small deterministic real-time fight: captain, enemies with HP bars + role icons + telegraphs, guard/BREAK, card, coins, numbers, HUD), `p7items.js` (20 items), `page.js`, `index.html`, `shoot.js`.
Built on: `../../dojo/engine.js` (sprites, digits, effect painters), `../../swarm/m1-enemies/m1_cast.js` (the enemies), the p3 lane's damage-size ladder (copied, not loaded). Nothing outside this folder is edited.
Repeat: `cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p7-enemy-kinds/shoot.js` (sheet, strips, phone sheet, live check). API: `window.P7_ENEMY_KINDS` (= `window.P7`) = `{ ready, items(), play(id), state(), seek(id, ms), best(id), all(), manual(bool), world(), errors() }`.
World 426 x 240 art px at 3x: the captain is 58 px = 24 % of the screen height (brief 062 default).

## Numbers (knobs in `P7K.KN`, brainstorm 31)
Captain 1,000 HP, basic 40-60 / 0.6 s, crit 15 % x2, card 300-500 every 4.5 s (auto). Fodder 60 HP / 8 / 1.2 s, size 0.8, 16 px bar. Regular 220 / 25 / 1.6 s (wind 0.5 s), 24 px bar. Elite 900 + guard 300 / 60 / 2.2 s (wind 0.8 s), 38 px bar in 4 segments with a steel guard row, violet floor light. Only the front 2 melee enemies swing; others queue. Wave clear heals 12 %; SECOND WIND at 12 % (losing is p9's). Measured over the first 16 s per item: captain lost 0-434 HP (most items 60-270).
EVERY enemy: HP bar with a ghost trail, a ROLE ICON at the bar's left (shield, bow, bomb, cross, crate, drum, sack, coin, bolt, lamp, gear, skull, ghost, split, flag, chest, rage), a red ! while winding up, its name word ONCE on first appearance.

## Items (idea / cost to put on a fight page)
1. RUNNER PACK (safe): 5-8 fodder sprint in, 1-2 hits each; streak x3..x8 over the captain. Cost: none (the default enemy).
2. SHIELD WALL (safe): hatch 3 planks on the bar; front hits 15 % + BLOCK, 2 blocks crack a plank, card SMASHES; archers shoot over him. Cost: low (board sprite 3 states).
3. ARCHERS AT THE BACK (safe): 380 HP out of reach, 0.95 s dotted sight line then 30; cards go back; captain DASHES when the front falls. Cost: low.
4. BOMBER (safe): fuse number + dashed path; stopped = drops the bomb that kills his own pack ("TOOK 3 WITH HIM"); arrives = BOOM 150 crush. Odd waves slow, even fast. Cost: low.
5. LANTERN HEALER (safe): +70 green thread every 2.4 s to the most hurt; bar flashes green. Cost: low.
6. CHARGER (safe): 1.5 s wind-up (3 puff sizes, red chevrons), 110 crush, then DIZZY 2 s OPEN x2; smart auto holds the card for the wind-up: STOPPED. Cost: low.
7. CRATE SUMMONER (safe): crates unfold into tin swabbers (pips on his bar); his death winds them all down: CHAIN xN. Cost: medium (crate drop).
8. COIN THIEF (wild): grabs coins lying on the deck into a growing sack; escapes = back next wave with it; killed = x2. Never touches the counter. Cost: medium.
9. GOLD RUNNER (wild): 380 HP runs past, 2 coins per hit, JACKPOT 24 if killed. Cost: low.
10. QUARTERMASTER GUARD + BREAK (safe): guard layer, CLANG, BREAK! 2.6 s stun x1.5, guard back at half, FINISH under 25 %. Cost: medium (shared with p5/p8).
11. SPLITTING SHAMBLER (wild): 240 -> 2x120 -> 4x50, overkill carries ("SPLIT -90"). Cost: low.
12. BOILER LIVING BOMB (wild): gauge fills per hit taken; full = shudder, captain steps back, BOOM 220 kills its escorts. Cost: low.
13. LAMP ANGLER (wild): deck dark, foes are eyes, basics MISS 35 %; kill = LIGHTS!. Cost: medium (dark image with holes).
14. WAR DRUMMER (wild): beats make allies FAST x1.8; live HURT / 10 s meter shows it; kill = SLOW. Cost: low.
15. PHASE WISP (wild): ghost every 1.4 s, blades PASS; auto shows WAIT and fires the card when solid. Cost: low.
16. BERSERK EEL (wild): lower HP = faster and harder (20 -> 60, x1 -> x3), RAGE at 66/33 %. Cost: low.
17. CAPTAIN'S ROUT (wild): kill the leader, the 5 deckhands flee and jump overboard paying a coin each. Cost: low.
18. DROWNED CAPTAIN FINISH HIM (wild): at 0 a puddle with a 2.2 s blue refill bar; only a card hits it: FINISHED x2 pay, else RISES at 50 %. Cost: medium.
19. MIMIC CHEST (wild): two chests after the wave; one breathes (tell), bites 45, fights; kill = x3 loot. Cost: low.
20. THE MIX (safe): shield + archer + healer + bomber + runners; a NEXT tile shows the role icon the card goes to (bomb > cross > bow > shield). Cost: low once kinds exist.

## MY TOP 3 (what each proves; the conductor's judges decide)
1. BOMBER (4): one enemy gives a race, a choice and a payoff in 4 s; the dropped bomb killing his own pack is the m1 judges' top idea turned into a rule.
2. CHARGER (6): the only item where the CARD'S TIMING visibly matters (STOPPED vs 110 crush); it gives MANUAL mode its reason.
3. ROLE ICONS + THE MIX (20): a picture per kind on every bar plus the NEXT tile teaches a stranger the kinds without a word; cheapest thing with the widest use.
## MY WORST 3
1. MIMIC CHEST (19): the tell (1 px lid breath, 2 px tongue) is unreadable at phone size; chests are 20 px.
2. DROWNED CAPTAIN (18): needs scripted card timing to show both outcomes; best frame comes at 20 s; ordinary auto play hides the rule.
3. CRATE SUMMONER (7): the chain only shows if minions survive; the captain kills tins as they land, so CHAIN appears late (14 s).
Also weak: Lamp Angler's dark veil uses a canvas alpha + hole (not pure sprites); numbers of several hits still overlap for ~200 ms.

## Plug into a fight page
Load `p7cast.js` + `p7kit.js` after the engine and m1 cast; `var w = new P7K.World(item, manual)`; each frame `w.step(P7K.STEP)` (fixed 60 Hz) and `P7K.render(w, ctx1280x720)`; taps -> `P7K.click(w, x, y)`. A kind = `w.spawn({ id, tier, row, hp, dmg, every, wind, icon, prio, word, think, onHit, onDeath, drawBack, drawFront, barExtra, cardOk })` (copy a spec from `p7items.js`). Enemy hit: `w.hurt(f, dmg, { src: 'basic'|'card'|'blast', crit })`; captain hit: `w.hitHero(dmg, f)`. The card picker: `prio` per kind (bomb 6, lamp 5, cross/crate/flag 4, sack 7, coin 9).

## Could not make work / not checked
Hand-drawn hatch, sack, chest, drum are canvas rects, not art. Elite light = floor pool + motes only (no rim). No sound. Not tested on a real phone; phone sheet at 844 x 390 reads, side panel is tight. Card timing in items 4, 8, 9, 18 is scripted per wave to show both outcomes. Port (COMMON 12): all sprites/moves except the angler's dark veil (one image with holes) and the 3 sprite scales (pre-made sizes).

## Check (filled by shoot.js, see below)
```
2026-12-15 07:30 UTC
sheet.png 20 items {"runners":5727,"shieldwall":4807,"archers":7767,"bomber":4020,"healer":5773,"charger":8690,"summoner":14393,"thief":4817,"goldrun":4680,"guardcap":4353,"splitter":2967,"boiler":7657,"angler":4577,"drummer":9733,"phase":4427,"berserk":4967,"rout":4110,"secondlife":21893,"mimic":5887,"mix":3317}
strips 20
sheet_phone.png
check: played 20 items live for 8 s each (every 4th in MANUAL, 3 taps on enemies each)
   runners | 2 | 6 | 1000 | 24 | card+streak
   shieldwall | 1 | 1 | 855 | 145 | card+break
   archers | 1 | 2 | 855 | 145 | card+dash
   bomber | 1 | 3 | 842 | 158 | bomb
   healer | 1 | 2 | 925 | 75 | card+heal
   charger | 1 | 2 | 890 | 110 | charge+card
   summoner | 1 | 5 | 944 | 56 | card
   thief | 2 | 4 | 1000 | 32 | grab+escape
   goldrun | 2 | 4 | 1000 | 8 | card+jackpot
   guardcap | 1 | 1 | 908 | 92 | card+break
   splitter | 2 | 7 | 1000 | 10 | card+split
   boiler | 2 | 4 | 1000 | 64 | blow
   angler | 1 | 4 | 935 | 65 | card+lights
   drummer | 1 | 2 | 750 | 250 | card
   phase | 1 | 0 | 895 | 105 | card+pass
   berserk | 1 | 0 | 796 | 204 | rage1
   rout | 2 | 6 | 1000 | 20 | card+rout
   secondlife | 1 | 0 | 950 | 50 | card+puddle
   mimic | 1 | 3 | 909 | 91 | card+mimic
   mix | 1 | 0 | 833 | 167 | break
errors: pageerror 0 console-error 0 failed-request 0 {"page":[],"console":[],"request":[]}
people errors []
```
Columns: item | wave | kills | captain HP | taken | events seen in 8 s live. Every 4th item ran in MANUAL with 3 taps (bomber in MANUAL: the bomb reached the captain, as designed).
