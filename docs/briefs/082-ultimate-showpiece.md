# Brief 082: THE ULTIMATE AS A SHOWPIECE (written 2026-12-15 17:07 UTC by Opus 5.5; LAUNCHED 17:20 UTC after 081 was published; launch AFTER brief 081 is checked and published, never in parallel with it: same page)
GOAL (one sentence): when the ULTIMATE card fires, the page plays it as the big moment it is (its own face cut-in, a camera push-in on the contact, one ink frame on the last blow), while the other three cards stay as they are.
THE FIRST THING HE SEES: the ultimate's face band crossing the screen, then the fight pushed in close on the hit.

## His words (verbatim, checked with tools/quotes)
- "the Tidebreaker (nr 4) was the most memorable one" (74)
- "CINEMA is DEFINITIVELY the right approach for the FIRST FIGHT, then it goes back to like some regular kind of fight." (102): so the camera stays RARE: the ultimate only, never every card.
- "Its still a bit TOO FAST, like you can't really understand what is happening" (108): the push-in must make the hit easier to read, not busier.

## Read first (only these, in this order)
1. docs/DISLIKES.md, docs/LESSONS.md (READ FIRST digest), docs/briefs/COMMON.md rule 34 (no white fill silhouettes), this brief.
2. docs/ANIMATION-BIBLE.md, the part on Tide Breaker and the dojo rules on the camera and the ink frame (search "Tide Breaker", "ink").
3. slice2/slice.js: the card fire path (function fire, ~line 860-910), line 879 (it empties cl.cutins and sets cl.cam = null for EVERY card), the band (KN.band, line 22: ult 560 ms), the render (OX/OY/OX0, lines 66-107; the fight band is y 92-516).
4. fxkit/pages/fight/lab/core2/l/cinema.js: its camera (zoom, pan, the hero SAFE band SAFE_TOP/SAFE_BOT, kill punch-ins). Reuse its maths; do not load it whole.
5. The SPLIT kit probe result: clips ult/lab (TIDE BREAKER, 2.1 s), ult/e, ultshort/lab and skill/master play as a hit and as a kill with no repairs (LESSONS round 4).

## Files you own (and ONLY these)
- NEW slice2/ultshow.js (all new logic lives here), plus at most 6 lines of hooks in slice2/slice.js (where the ult fires, where line 879 strips, and one call after the stage render), plus ONE script tag in slice2/index.html.
- Do NOT edit world.js, deaths.js, cast2.js, cast3.js, hud.js, hud.css, warden.js, defeat.js, defeat.css. Do NOT publish.
- PRE-MORTEM (me, before launch): defeat.js/defeat.css in the source are lane J's unreviewed version; the publish guard tools/wb/guard-laneJ.py handles them; this brief must not touch them.

## What to change (numbers are the spec)
1. FACE BAND: for the ULTIMATE card only, keep the clip's own face cut-in (do not empty cl.cutins for it); the ordinary cards keep today's band. If the cut-in paints in the clip's 'hud' layer (which the page skips), draw it from ultshow.js instead, at the clip's timing.
2. PUSH-IN: from the clip's first contact, scale the fight band (y 92-516 only; the HUD never moves) from 1.00 to 1.25 over 150 ms (ease-out), hold through the flurry, ease back to 1.00 over 200 ms ending before the big number lands. Focus = the contact point, clamped so the captain stays fully inside the band (cinema.js's safe band idea). Whole-pixel steps, image smoothing off (pixel art).
3. INK FRAME: on the ultimate's LAST blow only, 2 frames (~33 ms) of the fight band in two tones, cream #F3EAD8 and near-black #141413, then back. Never on ordinary cards.
4. A SWITCH for him to compare (variations, he picks): ?ult=sky (today's SKYFIRE, default) and ?ult=tide (TIDE BREAKER, clip ult/lab; the short form ultshort/lab when it fires again within 12 s, like the band's "again" rule).
5. Nothing else: no new button, label or system (DO NOT INVENT).

## Check (desk 1280x720 only; from /home/user/Ny mappe; servers 8765 / 8767; Playwright pre-installed, never "playwright install")
- 0 page errors, 0 console errors, 0 failed requests over a 60 s run, with ?ult=sky and with ?ult=tide.
- A 16-frame strip of one ultimate (from the band to 300 ms after the big number), at 1280x720, fight band crop, for each of the two ults. LOOK at both enlarged before reporting.
- Print: the zoom value per frame, the time from first contact to full zoom, whether the captain ever leaves the band (pixels), the ink frame's frame numbers, and that WEAPON/STYLE/FRUIT cards show NO zoom and NO ink (one strip of an ordinary card).

## Report (under 150 words, weakest first)
The numbers above, the files changed (with line counts), what still looks wrong in the strips, what you did NOT check. No praise. One round, then stop.

## After the report (me)
Read ultshow.js, verify 2 numbers by my own run, look at both strips enlarged, run the crawl + tools/wb/guard-laneJ.py + the 8767 check, publish, then show him the two ults side by side.
