# Brief 118: CREW SIGNATURES IN THE REAL FIGHT, two far-apart variants on a switch (experiment E8; backlog B11). Written 2026-12-16 15:21 UTC by Opus 5.5 (owner entry 167, mission: gameplay + presentation).
GOAL (what he will SEE): each of the two crew mates in the fight (WREN the gunner, SORREL the healer) has ONE signature moment a player can name after one wave, so the crew visibly MATTERS; today they fire tiny tracers every 1.5 s that nobody notices.
THE FIRST THING HIS EYE SHOULD SEE: a crew mate stepping forward and doing something only she does, with a number in her colour.

## His words (verbatim)
- "I don't really understand what the crew does or how I use them" (70)
- "Our crew can be somewhat bigger size" (106)
- "Remember crew dies before us if it ever happens." (103)

## Research behind it (facts, sources in docs/reports/Roblox reference games and market.md and Brain and behaviour for game design.md)
Auto-battlers make allies matter with ONE signature move per ally with its own silhouette, short reactions on key events, and numbers that show who did what (developer notes, community complaints about unskippable ultimates); being moved comes from moments that bring the crew closer; one moving thing per beat keeps a fight readable.

## Read first (only these)
1. `docs/briefs/HIS-TASTE.md`, `docs/briefs/ART-DIRECTION.md` (R0-R26 included), `docs/briefs/COMMON.md` rules 0-11.
2. `docs/redesign/v3/fxkit/pages/fight/lab/parts/p12-crew/NOTES.md` (18 crew-combat items already built as a lab: their rules and ids) and `docs/redesign/v3/fxkit/pages/fight/lab/swarm/m5-crew/NOTES.md` (18 crew job clips).
3. `docs/redesign/v3/fxkit/pages/fight/lab/slice2/slice.js`: the crew code (search crewHp, crewShot, reviveCrew, tryGuard, S.crew) and the action token (takeTok, relTok, mainGap); `slice2/NOTES.md` "READ THIS FIRST".
Do not explore beyond these; reuse code and art from p12/m5 (copy into your new file), never redraw the mates.

## Files you own (and ONLY these)
NEW `slice2/crewsig.js` (a plug-in on window.EXT, like cast2.js/deaths.js: read slice2/NOTES.md for the EXT contract) + NEW `slice2/NOTES-crewsig.md` + PNG/JSON outputs `slice2/crewsig-*`. In `slice2/index.html` you may add ONE script tag for crewsig.js; in `slice2/slice.js` you may add ONLY the minimal hooks the plug-in needs (each marked "brief 118"), and NOTHING else changes there. Backup first: copy slice.js and index.html to /tmp/claude-0/s/856526756403/scratchpad/pre118/.
The default page must behave EXACTLY as today: the variants switch on only with `?crew=a` or `?crew=b`.

## The two variants (far apart; numbers are the spec)
- A "JOBS ON A TRIGGER" (p12-style): SORREL = a heal that TRAVELS (a spinning vial or a tossed fish arcs to the captain when his HP drops under 60%; +120-170 in her green; cooldown 10 s); WREN = a gunner signature that fires WITH the captain's card (her shot joins the card hit: one gold number per enemy that counts up), at most once per card.
- B "ONE BIG MOMENT EACH" (m5/p12 showpiece style): once per wave each mate gets a 1.0-1.5 s signature beat when its condition first happens (Sorrel: the captain under 50% -> she steps in front and serves a meal: a big heal + a 300 ms reaction face; Wren: the last enemy of a wave -> she lines up a long shot, a 150 ms freeze, the kill is hers, her colour number). Between signatures they keep today's pot-shots.
- Both: the mate steps FORWARD for the beat (full size while acting, then back), a name plate pops only while she acts, her number in her colour, a signature takes the action token (never two big moves at once: one moving thing per beat), never during the Warden's held tell, and the crew still fall first (103).

## Measure (from /home/user/Ny mappe, server 8765; desk 1280x720; three 100 s AUTO runs per mode: default, a, b)
- Signatures per wave per mate (target: A 1-3, B exactly <= 1); the shortest gap between any two big moves (target >= 1.5 s); share of frames with more than one big effect on screen (default vs a vs b: must not rise by more than 5 points).
- Danger unchanged within +/- 10%: the lowest captain HP per wave and in the boss (tools/danger-probe.js or your own probe), defeats.
- A 16-frame strip at 50 ms of each signature (one PNG each) and one contact sheet `slice2/crewsig-sheet.png`. LOOK at them enlarged.
- 0 page errors, 0 console errors, 0 failed requests in all three modes; pixlint on any new overlay art.

## Do NOT
No new buttons, panels or words beyond the name plate (2 words max) and numbers; no sound; no phone; no boss art; no colour changes to the existing palette; nothing off the 2-px grid; no publishing; do not touch other files.

## COST RULES
Read only the files listed; one round + one fix round at most.

## Report (under 150 words, weakest first)
The measured numbers per mode, what reads worse, files changed (with the hook lines in slice.js), what you did NOT check.
