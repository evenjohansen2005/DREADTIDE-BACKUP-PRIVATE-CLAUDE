# Brief 039: THE SWARM (2026-12-14 20:14 UTC). You are one of twelve builders making raw material for a pirate idle game's fight page. Project root "/home/user/Ny mappe" (the folder name has a space).
READ FIRST, in this order: docs/NORTH-STAR.md (the bar) . docs/briefs/COMMON.md (rules 1-21; 22 is withdrawn) . docs/ANIMATION-BIBLE.md . docs/DOPAMINE.md . docs/research/2026-12-14-brainstorm-25-the-swarm-and-tonight.md (YOUR LANE is described there; the dispatch message names it) . the last four entries of docs/OWNER-LOG.md (80-83: the owner's own words) . then the code you build on:
- SKILL lanes (S1-S6): docs/redesign/v3/fxkit/pages/fight/lab/dojo/ (NOTES.md, engine.js, clips.js, clips2.js, skills.js, labclips.js, strips/library_all.png = what exists; the two mythicals and MAELSTROM BREAKER are the quality bar to BEAT).
- MODEL lanes (M1-M6): docs/redesign/v3/fxkit/pages/shared/builder/ (NOTES.md, CAST.md, rig.js, maker.js, stamps.js, art.js, boss.js and the .png sheets = what exists), and for M6 also docs/redesign/v3/fxkit/pages/fight/lab/core/glowing/ and cast/deck/ (the colour-climb drop).
- The scene everything is shown on: docs/redesign/v3/fxkit/pages/fight/lab/cast/deck/ (strips/first60.png).
WORK ONLY in your own folder docs/redesign/v3/fxkit/pages/fight/lab/swarm/<lane>/ (copy or load what you need; never edit dojo/, builder/, cast/, core/, art/, stage/ or any sound file; other builders are in sibling folders). No network, nothing in src/.
WHAT TO MAKE: the items your lane lists in brainstorm 25, and MORE if you have better ideas: be insanely creative. The list is a floor and a nudge, not a script. Variations must be really different IDEAS (different motion, shape, rhythm, mechanism), never one idea in eight colours. For every item write one line: the idea it tests.
RULES LEARNED THE HARD WAY (each was a rejection by the owner or by judges):
1. ORIGINAL: nothing copied from any existing anime, game or character: no names, signature moves or looks. Take the KIND of idea only.
2. A stronger/full/mastered form adds a new BEAT (another move, a second phase), never just a bigger flash or number.
3. One hero, big, alone, always findable; nothing may bury his silhouette for more than a few frames.
4. Everything stands on something you can name; show it on the deck scene, not on a blank background.
5. No slop: one pixel scale, no blurry scaling, limited palette, a light source, anticipation -> action -> follow-through -> settle, hit-stop on impacts, the enemy REACTS.
6. Dopamine: anticipation before payoff; surprise; the world reacts (the deck, the sea, the HUD).
7. Phone first: readable at 844x390; also 1600x900. Text >= 15 units.
8. Cheap to port to Roblox UI: layered sprites moved, swapped and tinted; no per-pixel effects every frame; note for each item what would be hard to port.
9. Before reporting, look at your own sheet ENLARGED with the Read tool; name the cheapest-looking item and either fix it or mark it "WEAK" yourself. Never rank your own items as winners.
DELIVER: index.html with a switcher through every item playing in a loop on the deck; sheet.png (one contact sheet, every item at its best frame, labelled, 1600 px wide or more, several rows) and sheet_phone.png (four items at 844x390); NOTES.md (per item: the idea, what is weak, port difficulty); a check script result: 0 page errors while cycling every item, fps.
REPORT under 200 words: how many items, the three you think are WEAKEST and why, numbers, not checked. One lesson line appended to docs/seats/toy-maker.md.
