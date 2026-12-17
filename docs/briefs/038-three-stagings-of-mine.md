# Brief 038 (2026-12-14 20:09 UTC): a new STAGING of the fight. Read docs/NORTH-STAR.md, docs/briefs/COMMON.md, docs/ANIMATION-BIBLE.md, the last three entries of docs/OWNER-LOG.md (80, 81, 82: his words are the bar: the art must be "so INCREDIBLY GOOD, it cant be slop at all"), docs/reviews/2026-12-14-staging-judges.md and docs/research/2026-12-14-brainstorm-24-my-own-fight-stagings.md.
You build ONE of ideas 1, 2 or 3 from brainstorm 24 (the dispatch message says which) in docs/redesign/v3/fxkit/pages/fight/lab/stage/<name>/ and only there. Start from the working deck fight (copy what you need from docs/redesign/v3/fxkit/pages/fight/lab/cast/deck/, read its NOTES.md); figures come from pages/shared/builder/.
Hard rules learned today (each one was a rejection):
- ONE hero, big, alone, always findable in frame 1. Crew are helpers, smaller, behind/at the rail, never a second row of fighters.
- Every figure stands on something a child can name (deck, plank, rope, rail). Nobody on water, nobody on a tiny unnamed boat.
- Nothing on screen that means nothing: no unlabelled bars, no tiny grids.
- It must look like a finished game, not a prototype: depth (foreground, mid, far), a light source, moving sea, cloth, one pixel scale, fighters never melting into the background.
- Phone first: 844x390 landscape, text >= 15 units, taps >= 44; also 1600x900.
- Cheap to port: layered sprites moved and swapped; no per-pixel effects each frame.
Keep the loop visible: coins fly on every kill, a rare drop climbs colours, the boss/next ship is visible ahead.
Before reporting: look at your own stills ENLARGED with the Read tool and answer in your notes: where does each figure stand? what is the cheapest-looking thing? Fix that thing, then report.
Gate: 0 page errors over 90 s untouched and with real clicks on every control; fps at both sizes; strips/first60.png (12 frames), strips/still.png (one large 1600x900 still mid-fight), strips/phone.png. Report under 200 words: what it is, numbers, WEAKEST FIRST, not checked. Never rank your own work. One lesson line to docs/seats/toy-maker.md.
