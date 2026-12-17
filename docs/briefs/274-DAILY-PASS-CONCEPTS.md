# Brief 274: DAILY and TIDE PASS, new concepts (several mockups each, fast)
Written 2026-12-17 02:34 UTC by Opus 5.5 (main session). GOAL: he sees 3 brand-new DAILY pages and 3 brand-new TIDE PASS pages, each a different idea, with buttons and claim moments that make you WANT to press them.

## His words (verbatim, OWNER-LOG)
- "Really get creative on the daily page (IT DOES NOT HAVE TO LOOK LIKE IT CURRENTLY DOES), also on the battlepass page same creativity is allowed. Im sure oyu can mock up several pages quickly no?" (274)
- "Im not saying copy, you can if you want theres nothing disallowing, but learn like the color and animation of the buttons on this tiktok at the start" (274)
- "Perhaps we upgrade the daily reward page" (266)
- "Perhaps we make like a battlepass page properly, so we can start thinking more about monetization of the game, MONETIZATION IS INCREDIBLY IMPORTANT." (266)
- "I want you to get really creative, and make it look good." (271)

## Read first (only these)
1. docs/briefs/BUY-BUTTONS.md: what made the shop in his TikTok make you want to buy, and our pixel version of it. Look at both reference pictures: docs/briefs/refs/274-shop-buttons.png and docs/briefs/refs/274-shop-motion.png. EVERY claim, buy and premium button you make follows it.
2. docs/briefs/COMMON.md (standing rules; a hard rule at the top), docs/briefs/HIS-TASTE.md, docs/DISLIKES.md, docs/briefs/ART-DIRECTION.md (2-px pixel grid, rarity colours, outlines).
3. What exists now, which you may throw away completely:
   - DAILY: docs/redesign/v3/fxkit/pages/daily/ (NOTES.md round 4 at the top; shots/r4_main.png). Its reward LIST stays as data: day 1 REGULAR chest, 2 LUCK x1.25, 3 GOLD chest, 4 LUCK x1.5, 5 DIAMOND chest, 6 LUCK x2, 7 RUBY chest; coins + dice each day; the 30-day road (DEEP-SEA chest at 15, KRAKEN'S CHEST at 30); miss one day and the streak is saved once.
   - PASS: docs/redesign/v3/fxkit/pages/pass/ (NOTES.md, shots/main.png) and docs/atlas/MONETIZATION-PLAN.md section 4 (the pass rules: free track has the gameplay rewards incl. the Ghost Fleet skill at the top; premium is LOOKS ONLY, 449 Robux; no tier skips for sale).
4. The shell and the real art to reuse: shared/SHELL-NOTES.md (the top bar and bottom bar), fight/lab/reveal4v2/chest.js (our real chests, CHEST4), shared/people.js (the captain and crew), the Ghost Fleet film/stills in pages/skills/ (films/fleet.mp4, pics/).

## Rules
- Desk 1280x720 only. No new sounds. No image-generation AI. Nothing published. Mock data marked mock in NOTES.
- Before you report: `python3 tools/briefs/banned.py` on your NOTES files must pass (rejected ideas never come back; there is a list).
- Odds/luck: LUCK xN is the big number; a true "1 in N" may be shown as a trophy (his 184); never write the LUCK number as odds.
- Money honesty (Roblox rules + ours): LIMITED only if it truly ends (real date), a struck-out price only for a real change, no countdown that restarts, never a sales offer right after a reveal; premium pass = looks only.
- Each concept must be a DIFFERENT IDEA (not three colourways of one layout). Give each a name and one sentence of what makes it different. The current pages are NOT the model: you may change the whole layout, the metaphor and the flow.
- LOOK at every still at full size before reporting. Weak points first.

## Deliverables
- 3 DAILY concepts: docs/redesign/v3/fxkit/pages/daily/lab/c274/<name>/index.html (+ js), each a real clickable page in the shell: the main screen, the CLAIM moment (the payoff of today's reward, bigger for bigger rewards), and tomorrow teased.
- 3 TIDE PASS concepts: docs/redesign/v3/fxkit/pages/pass/lab/c274/<name>/index.html (+ js): the main screen, a tier claim moment, the PREMIUM offer/button (BUY-BUTTONS rules), and the tier-30 Ghost Fleet prize as the hero.
- Stills per concept (main, claim, and premium for the pass) in each folder's shots/, plus ONE contact sheet per page type: pages/daily/lab/c274/sheet.png and pages/pass/lab/c274/sheet.png (the main still of each concept, named).
- A check.js per page type: 0 page errors, 0 console errors, real clicks on claim/buy.

## Report (under 200 words)
The 6 concepts in one line each (name + the idea), the sheets' paths, weak points first, what you invented.
