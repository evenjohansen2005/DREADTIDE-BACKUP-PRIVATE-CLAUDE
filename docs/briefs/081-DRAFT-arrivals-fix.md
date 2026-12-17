# Brief 081 (LAUNCHED 17:01 UTC under entry 136's allowance; drafted 15:49 UTC). Opus 5.5 helper, medium effort.
GOAL (one sentence): make the new enemy arrivals read right on the fight page (no giants on the far ship, no two bodies inside each other) and hide
the test controls, so the wiring round can go live for him.

## His words (verbatim)
- "I want to see that new enemy entries on the page soon and the new deaths." (entry 124)
- "regular people look like theyre standing on water or idk what the 'tiny boats' are" (entry 81: things must stand on something real and look right)
- "I will share this to a friend for some feedback" (entry 111: the page must not show test controls)

## Read first (only these)
1. docs/LESSONS.md, docs/DISLIKES.md (what he rejected; section 1), this brief.
2. docs/HANDOVER-TECH.md section 5.2 (EXT.arrive contract: pick(info) -> {ms, kind, at(t01) -> {x, y, rot, pose, sx, sy}, extra}).
3. slice2/world.js lines 206-256 (KINDS, BASEMS, STAG; pick(): rx = clamp(1000 + i * 60, ...) on the far rail at y = shipRail.y; each kind's at()).
4. slice2/NOTES-world.md (its own known faults).

## Files you own
slice2/world.js (only the arrive part, lines 206-256), slice2/hud.css (one new rule at the end), slice2/index.html (one line: add class 'test' to <body> when the URL has ?test=1).
Do NOT edit slice.js, hud.js, deaths.js, cast2.js, warden.js, and NOT defeat.js/defeat.css (the source copy is an unreviewed version that must not be published). Do NOT publish.

## What to change (numbers are the spec)
1. DEPTH: while a body stands or moves on the FAR ship (y within 40 px of shipRail.y), at() returns sx = sy = 0.62; on the way across, scale grows with
   eio from 0.62 to 1.0, reaching 1.0 exactly at landing (keep the existing land() squash multiplied on top). Measure: on the rail a regular enemy is
   72-84 px tall (today about 120).
2. WAITING SPOTS: far-rail spots at least 70 px apart at the 0.62 scale (today 60 px apart at full size, so they stack). Index 0 nearest the gangway.
3. NO OVERLAP AT LANDING: arrivals of one wave land at least 180 ms apart AND on their own slots; between landing and 600 ms after, no two enemy body
   boxes overlap by more than 15% of the smaller box. If two slots are closer than one body width, the later arrival walks the rest after landing.
4. TEST CONTROLS: hide .h-gap and .d-hint (the "L = TEST DEFEAT" hint, made in defeat.js line 28) with ONE rule in hud.css: body:not(.test) .h-gap, body:not(.test) .d-hint { display: none }; index.html adds class 'test' to <body> when the URL has ?test=1. Keys 1/2/3 and L keep working without the flag.

## Check (desk 1280x720 only; one browser at a time; from /home/user/Ny mappe, server on 8765)
- node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run2.js wire -> 0 page errors, 0 console errors, 0 failed requests.
- A strip x-strip-arrive.png: 16 frames at 50 ms from the wave spawn, fight band crop, one PNG. LOOK at it enlarged before reporting.
- Print: the measured height of each waiting enemy on the rail; the largest box overlap in the 600 ms after each landing (over 10 waves); the gap
  between landings. Confirm the GAP buttons and the hint are absent without ?test=1 and present with it.

## Report (under 120 words, weakest first)
The numbers above, the files changed, what still looks wrong, what you did NOT check. No praise, no quality adjectives. One round, then stop.
