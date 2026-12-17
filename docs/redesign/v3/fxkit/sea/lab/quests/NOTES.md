> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# The quest board: variants, the pick, the quests (2026-12-14)

Owner: "A bounty / quest board. I like quest board. Make it so you have to open it atleast, so it doesnt cover alot of the page when not open."

Result: `../../quests.js` (`window.QUESTS`). Harness `real.html`, shots by `shot_real.js`, variants by `variants.html` + `shot_variants.js` (uses `art.js`, the same art as in quests.js).

## Six boards (`variants.png`, each drawn at 1280 x 720 with the real art)
Faults judged: (1) reads in two seconds, (2) looks like a list of chores, (3) is the reward the loudest thing, (4) room for 4 quests at 20 px text, (5) is the captain's order clearly a different thing.

| | Design | 2 s | Chore list | Reward loudest | Room | Order distinct | Verdict |
|-|-|-|-|-|-|-|-|
| A | three papers up, order as a scroll below, card as a column | ok | no | yes | tight: papers only 332 high, text lines collide with the bar | yes, but the eye goes to the scroll last | no: three reading directions (row, strip, column) |
| B | captain's order big in the middle, quick papers around | no: nothing says where to start | no | no: the order's empty middle is the loudest thing | fails: quick papers 268 high, text overlapped | yes | no |
| C | order as a poster, three strips, card strip | yes | YES: three rows with a bar each is a to-do list | yes | yes | yes | no: the named fault |
| D | four equal strips, 2 x 2 | no: text is cut by the reward box | yes | yes | fails at this width | no: the order is one of four | no |
| E | four tall papers in a row (the fourth is the order, wider, with a ribbon), the stamp card as a rail below | yes: left to right, one glance per paper | no: they are notices, not rows | yes: the dark band with the pearl and the number is the strongest contrast on each paper | yes: 26 to 52 px text everywhere, nothing collides | yes: ribbon, wider, wax seal | PICK |
| F | wanted posters: big picture, the reward as a huge number | yes for the picture | no | no: the dark number on paper is weaker than the picture box; "WANTED" x3 is noise | yes | weak | no, but its picture box is taken into E |

THE PICK: E, with F's framed picture at the top of every paper (the picture says the task before the words do).
Why: the only one that passes all five. A row of notices reads as a board; rows read as a list.

Changes after the pick: header buttons moved up so no pin sits on them; "GOLDEN · PAYS x3" under the picture; a swap is a mode (tap SWAP, then a paper) so the papers stay clean.

## The design
- 3 QUICK papers. Claimed: PAID stamp, the pearls fly to the purse, the paper falls off, a new one drops on its pin. No timers, nothing runs out.
- 1 CAPTAIN'S ORDER: longer, reward SEALED. "BREAK THE SEAL!": the wax shakes faster and faster (0.8 s), cracks in two, flash, the board quakes, the prize slams in.
  Under the wax (placeholder): 55% 150 to 250 pearls, 25% 300 to 450 ("A FAT PURSE!"), 13% bait + 100 pearls ("RARE BAIT!"), 7% 1000 pearls + Beli ("JACKPOT!", rays, the biggest show). All times the depth scale.
- STAMP CARD (the chain, instead of a day streak that breaks): every claim 1 stamp, an order 2, the first claim of a day doubled; 5 stamps = a chest
  (200 pearls x scale, 35% bait, +1 swap). A new card starts with 1 stamp. Extra stamps carry over. Staying away loses nothing (DOPAMINE law 9).
- SURPRISES: 1 quick claim in 6 is LUCKY x2 (never announced); 1 new paper in 8 is GOLDEN x3 (certain within 10).
- SWAP: 1 to start, +1 per chest, at most 3. A golden paper stays golden when swapped.
- A bar never starts empty: a quest that needs 5 or more starts with 1 (orders with 15%).
- Movie moment: the wax seal trembles, splits, light, and the number slams onto the order. Ladder: quick claim (stamp + thud) < lucky < golden (flash) <
  seal < chest < jackpot (rays over the whole screen).

## Thirty-eight quest ideas (K = kept)
1 catch N in zone Z (K, quick) · 2 catch N in the deepest zone (K, order) · 3 pop N bubbles (K) · 4 pop a gold bubble (K) · 5 pop a rainbow bubble (folded into 4)
· 6 clean sweep (K) · 7 N great hooks or better (K) · 8 one perfect (cut: 7 covers it) · 9 three perfects (K, order) · 10 perfects in a row (cut: punishes)
· 11 a mythical grade (cut: the fish escapes after it, a quest should not push that) · 12 dive N times (cut: a dive must stay a real choice) · 13 dive and hold on (K)
· 14 hold two dives in a row (cut: punishes) · 15 land one over X kg (K) · 16 land X kg in all (K, order) · 17 one under 1 kg (cut: needs weights I do not know)
· 18 N different kinds (K) · 19 the same kind twice in a row (cut: pure luck) · 20 a catch in 3 zones (K, order) · 21 the cook wants a boot: junk (K)
· 22 fish up a chest or crate (cut: I do not know how often they come) · 23 find a fruit (cut: same) · 24 catch a tier or better (K, quick, up to Rare)
· 25 catch 2 of a high tier (K, order, up to Legendary) · 26 a fish with a finish (K, order) · 27 a named finish (cut: too rare) · 28 N new kinds for the log (K, order; only offered while new kinds still come)
· 29 reach a new zone (K, order) · 30 meet a secret (cut: cannot be worked for) · 31 sell N fish (cut: a chore) · 32 sell for X Beli (cut: a chore)
· 33 sell 10 at once (cut) · 34 cast N times (cut: the purest chore) · 35 N casts without a late hook (cut: no event for it) · 36 N bubbles in one cast (cut: 6 is the better version)
· 37 a catch after a perfect (cut: hard to say in four words) · 38 one of every tier seen so far (cut: long and grindy).

## The 18 templates in quests.js
QUICK (pearls before the depth scale): fishZone 30 · pop 25 · goldb 40 · sweep 40 · great 30 · hold 40 · heavy 35 · kinds 35 · junk 30 · tier 35.
ORDER (sealed): deep · haul · newlog · finish · zones3 (needs 3 zones) · frontier (needs an unreached zone) · perfect3 · prize.
Depth scale = 1 + 0.25 x deepest zone reached. A zone or tier is never asked beyond what `reached` allows (tier at most reached + 1).

## Colours
Rarity colours are used only on the rarity word of a tier quest (on a dark chip, so white and grey read on paper). Zone names are plain ink (the zone
colours ARE the rarity colours). Claim buttons and bars are teal, stamps and wax brick red (darker than Mythical), gold only for the golden paper and the title.

## Checked (numbers from `node shot_real.js`)
- node --check passes. No page errors. Closed: the host has 0 children.
- No text under 20 px (smallest 24). No text wider than its paper in any shot or in the robot run.
- Robot: 300 claims from random events with `reached` growing 0 to 9: all 18 templates came up and were finished; rewards paid once each.
- A tap during a show ends it; the reward was already paid (paid before the first frame).

## Not checked
Sound by ear (names only). Motion judged from film strips, not live. A phone / touch. Inside the real page (not wired). How often junk, finishes, gold
bubbles and held dives really come: the needs may be too easy or too slow. Whether the host's bait id is 'lucky'.
