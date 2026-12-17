# THE CHEST CHAIN (brief 091, Opus 5.5 helper, 2026-12-15)
Open: http://127.0.0.1:8765/fxkit/pages/fight/lab/chest/chain.html (desk 1280x720). `?ext=0` = without brief 092/093's files.

## Files
- `chain.html`, `chain.js` (everything: tables, six chest drawings, tentacle, timeline, words, controls, test hooks `window.CHAIN`), `chain-card.png` (picture for whatsnew card 8).
- Reused read-only: the CHEST lab's deck layers (`deck-*.png`), the captain + hand finder, ladder colours, m4 weapon pool, the SLAM drop, the rays (copied, chest.js untouched). Loads `../art/seaking/sculpt.js, kit.js` only because brief 092's calamity.js needs them for its kraken.
- Hooks: injects `calamity.js` and `finale.js` if served. `CALAMITY.play(V, {concept}, done)` at the CALAMITY rung (Kraken's -> kraken, Deep-Sea -> sea, else sky); `FINALE.play(V, item, {variant:'pose'}, done)` instead of the flight to the hand (not in OPEN 36, not for FAST below EPIC). The lab bar is hidden while they own the canvas.

## How it works (all numbers sample, from tools/chain-sim.py)
- FLOW: BOSS DEFEATED (0.6 s alone in FULL; rides over the drop in FAST) -> REWARD: CHEST -> chest lands -> name (GOLD+) -> rarity climb -> lid opens, weapon rises -> grade climb F..S -> weapon to the hand -> rarity, letter, tag, "1 in N" (EPIC+).
- STAGE 1: tier 62/25/9/3/0.9/0.1. Entrances: fall (Regular..Ruby), up from the sea over the rail (Deep-Sea), a tentacle lays it down (Kraken's). V1 upgrades: 0/1/2 with 55/33/12% (the shown tier is a floor). Chest A = flash in the air (the drop hangs), B = lands plain, glowing cracks of the next material, skin bursts off. V3: three taps 20/25/30%, auto-tap after 1.6 s (0.25 s in FAST).
- STAGE 2: RAR_BY_TIER per chest. Step = 100 ms x (1 + height), height = 1.5 T/5 + 2.5 n/6. One new element per rung: snap / colour / rays / hold / gold recolour / red sky + sea swells / CALAMITY (092's scene, else a gold pillar + "CALAMITY" 150 px). Chest grows 1.0..2.2x with a thump each step. Light A = lid gap + rays; B = bands and keyhole in the rarity colour, wedge bursts.
- STAGE 3: F..S 15/20/22/20/13/7.5/2.5. Per letter: <EPIC 16 ms, EPIC 150, LEGENDARY 300->500, MYTHICAL 500->800, CALAMITY 800->1200 (x 1+0.05 T); held breath before the last step 400/600/900; final hold 300/600/1000/1500. Grade A = stamped letter + F..S ladder; B = a slot drum.
- Flick rule: Regular+common (any pace) and FAST below EPIC are scaled to fit 0.6 s.
- Tags by 1 in N (EPIC+): >=200 FAIR WINDS, >=5,000 STORM LUCK, >=25,000 KRAKEN'S LUCK.
- Skip: tap after that rarity was seen; MYTHICAL+ skips only to the grade start (grade never skipped).

## Check (2026-12-15)
Repeat: scripts in the session scratchpad b091/ (shoot.js = 16-frame strips via `CHAIN.frame`, live.js = live timings + V3 + skip + buttons + OPEN 36 at 4x, livestrip.js = with 092/093).
- 0 page errors, 0 console errors, 0 failed requests: V1, V3, FAST, FULL, OPEN 36, real buttons, with and without 092/093 files.
- Measured fall-start -> weapon in hand (without 093's finale): a REGULAR+common 600 ms; b GOLD->DIAMOND EPIC B 4950; c RUBY LEGENDARY A 7533; d KRAKEN'S MYTHICAL A 12416; CALAMITY S (placeholder) 19466; FAST rare 600; Deep-Sea EPIC B 5266. Add 0.6 s for BOSS DEFEATED in FULL. With 093's finale and no click, +~9.7 s (6 s AFK collect).
- OPEN 36 (one run): chests 24/8/2/1/1/0, rarity 16/7/7/5/1/0/0, grades 7/4/5/9/6/3/2; ~61 s for 36 (EPIC+ ones take 3.5-5 s each).

## Weak (my eye)
- The Kraken's chest is a dark purple box at 1x; its beak reads as a white triangle.
- Handover to 092/093 is a cut: their scenes draw their own chest and drop my grown chest, the red sky and the KRAKEN'S LUCK tag.
- CALAMITY = ~19 s before the card; KRAKEN'S MYTHICAL 12.4 s. Long by design (the slow-down rule), not felt by a person yet.
- Grade B drum is a dark box; the F..S ladder under the stamp is small (30 px).
- No deck tilt for the Deep-Sea rise; the tentacle is ~3 captain heights, not the colossal scale of 092's kraken.
- Hard to port: per-pixel chest drawing, canvas wedges, composite tints.
