# Brief 083: ENEMIES THAT DON'T STAND INSIDE EACH OTHER (Opus 5.5, written 2026-12-15 at machine time 17:22 UTC; LAUNCHED 17:52 UTC; launch AFTER brief 082 is checked and published: same file, slice.js)
GOAL (one sentence): on the live fight page no two standing enemies overlap more than a sliver, and a new wave never lands into the last body of the previous wave.
THE FIRST THING HE SEES: three enemies standing apart, each readable on its own.

## His words (verbatim, checked with tools/quotes)
- "Enemies are way too close, we can make everyone a bit smaller, even the captain, since its very big so its not able to have that distance just yet." (105)
- "A note is that sometimes it feels like the enemies are too close, like if they stand so close, why dont they attack is that kind of feeling." (102)

## The measured fault (brief 081's helper report, checked by me in its strip, 17:16 UTC)
- Standing enemies overlap up to 32% of the smaller body within 600 ms after landing: slice.js KN.slots3 = [272, 317, 362] art px (45 art px = 90 screen px apart at scale 2) while bodies are 64-120 screen px wide.
- The new wave lands into the previous wave's last enemy while its death still plays (strip: docs/research/2026-12-15-arrivals-after-081-strip.png, row 3).

## Read first (only these, in this order)
1. docs/DISLIKES.md, docs/LESSONS.md (READ FIRST), this brief.
2. slice2/slice.js: KN (lines 10-48, slots1/2/3, gaps, gapOff), slotsFor (line 132), spawnWave (~line 253-290) and where a wave waits for the last death.
3. slice2/world.js: the arrive part (brief 081 just changed it: landing spots, 200 ms between landings) and slice2/NOTES-world.md "Brief 081".
4. slice2/deaths.js header (how long each rare death runs).

## Files you own (and ONLY these)
slice2/slice.js (the KN slot values and the wave-spawn wait only; at most 20 changed lines) and slice2/world.js (the arrive landing target only). NOT defeat.js/defeat.css (lane J; the publish guard handles them), NOT ultshow.js (brief 082), NOT hud*, cast*, warden.js. Do NOT publish.

## What to change (numbers are the spec), as TWO variations he can compare with a URL switch
- VARIATION A (?space=wide, the new default): slots3 spread so neighbouring standing bodies overlap at most 10% of the smaller body at the MID gap (slots about 55-60 art px apart; keep the last slot left of x = 1100 on screen; slots2 and slots1 centred the same way). Every gap preset (NEAR/MID/FAR) keeps working.
- VARIATION B (?space=depth): keep today's spread, but put the middle slot one row BACK: 10 art px higher on the deck and drawn behind the other two, scale 0.92; the overlap that remains then reads as depth, not as bodies inside each other.
- BOTH: the next wave's first landing waits until every death of the previous wave has finished (+100 ms), or lands on a slot at least one body width from any body still dying. Never more than 600 ms extra wait.

## Check (desk 1280x720; from /home/user/Ny mappe; server 8765; Playwright pre-installed, never "playwright install")
- 0 page errors, 0 console errors, 0 failed requests over 90 s, for ?space=wide and ?space=depth.
- Print over 10 waves for each variation: the largest standing overlap (% of the smaller box) and the time between the last death's end and the next landing.
- One 16-frame strip per variation of a wave change (from the last kill to the new wave standing), fight band crop; LOOK at both enlarged before reporting.

## Report (under 150 words, weakest first)
The numbers above, files changed with line counts, what still looks wrong, what was NOT checked. One round, then stop.
