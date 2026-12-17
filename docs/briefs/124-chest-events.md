# Brief 124: CHEST EVENTS, the same chest upgraded by what happens to it (aura and effect layers, 8 events; experiment E14). Written 2026-12-16 15:47 UTC by Opus 5.5 (owner entry 170).
GOAL (what he will SEE): one good-looking chest model that stays itself, and eight EVENTS that can happen to it, each arriving with a visible cause and leaving a living AURA on it (THUNDERSTRUCK = a lightning aura, FESTIVE = lights and snow, and six new sea-born ones), each raising the luck; and what two events together look like.

## His words (verbatim)
- "A luck meter that goes up depending on what chest, if your chest gets an extra event like thunderstuck or anything else (Possible event mechanic upgrades on your chest like FESTIVE upgrade, or anything else, get creative, make sure the original chest looks good, and some ideas on how to have the same chest look, but upgraded depending on what happens, perhaps thunderstruck doesnt change the chest, but it gives it lightning aura / effects, and so on with other stuff)" (170)
- "Chest sizing (Is it big enough for our screen, does it get bigger by stuff that happens / by each new reveal)" (170)
- "why is that on the sea?" (161) -> every event must belong at sea.

## Read first (only these)
1. `docs/atlas/BRAIN-MAP-CHEST.md` (the rows for events: each adds ONE new element, a visible cause before the luck jump), `docs/atlas/audits/AUDIT-2026-12-16-reveal-v3.md`, `docs/REVEAL-BIBLE.md` sections 0, 4, 5, 10.
2. `docs/briefs/HIS-TASTE.md`, `docs/briefs/ART-DIRECTION.md` (0-24 + R0-R26; rule 13 THEME LAW; CALAMITY owns navy/teal/foam: no event may look like CALAMITY; nothing white-on-black ink: he rejected it, 153).
3. `docs/research_notes/Pixel art and 2D production craft/pixel_animation_and_vfx.md` and `environments_light_colour.md` (VFX stages, light pools, water and weather).
4. Art to reuse: `chest/chests.js` (the GOLD and REGULAR chests; `CHESTS` API), `chest/thunder.js` (lightning painters, read-only), deck PNGs in chest/. Another helper is redrawing the chest art (fight/lab/chestart/): write your aura layers to take ANY chest bitmap + its bounding box, so they can sit on the new art later.

## Files you own (and ONLY these)
NEW folder `docs/redesign/v3/fxkit/pages/fight/lab/chestevents/`: `chestevents.html`, `chestevents.js` (window.CHEV = { events, intro(ctx, ev, t, box), aura(ctx, ev, t, box), luckOf(ev) }), `NOTES-chestevents.md`, outputs `chestevents-*`, dumps.

## The eight events (each: CAUSE intro 1.5-3 s -> a looping AURA 1-2 s; the chest model never changes; a placeholder luck number shows its multiplier)
1. THUNDERSTRUCK (his): strikes start slow then faster; aura = crackling hard-edged arcs crawling over the bands, a blue-white rim. Luck x3 per strike (cap x30).
2. FESTIVE (his): a garland of warm lights drapes itself over the lid, snow starts falling only around the chest; aura = twinkling lights in a chase pattern, a snow cap on the lid. Luck x2.
3. MOONLIT: the clouds part, a full moon's beam finds the chest; aura = a silver sheen sweeping across the metal every 1.5 s, moths of light. Luck x2.
4. SUNKEN: the chest drops through the deck into the sea and rises again, dripping; aura = barnacles on the corners, bubbles rising, a wet gleam. Luck x3.
5. STORM-TOSSED: a wave breaks over the rail onto it; aura = spray flicking off, the chest rocking on a swell rhythm. Luck x2.
6. GOLDEN HOUR: the sun dips to the horizon behind it; aura = a long warm rim light and floating gold dust. Luck x2 (must not use LEGENDARY #FFD23C as a large area: ART R3).
7. GULLS' PRIZE (funny): gulls land on the lid and squabble over it; aura = two gulls perched, one occasionally pecking a coin. Luck x2.
8. KRAKEN-KISSED (rare): a tentacle tip curls over the chest and leaves suckers' glow marks; aura = faint sucker rings pulsing on the wood (not navy/teal: use the Kraken's own purple-pink). Luck x5.
Plus STACKING: show two pairs (THUNDERSTRUCK + FESTIVE, SUNKEN + MOONLIT) layered: both read, neither hides the chest.
SIZING (his question): measure the chest's share of frame height in each shot; propose a rule for GROWTH with events (each event re-bakes the chest one size larger at the same pixel size: say whether it reads better, with a strip).

## Visual tests (report every number)
- The chest silhouette must stay recognisable: the chest's own outline is visible on >= 80% of its perimeter in every aura frame.
- Readable at in-game size (the chest ~40 art px at 2x) AND at reveal size (4x scene): a sheet of both.
- motionlint on each intro (0 cuts; no still run > 400 ms); flips <= 2/s; pixlint on aura art; one pixel size per frame.
- salience at each intro's impact: the chest+aura region is the most salient (density >= 2.0).
- Sheets: `chestevents-sheet.png` (each event: intro key frames + 3 aura frames at both sizes), `chestevents-strip-<event>.png` (36 consecutive frames of each intro), `chestevents-stack.png`, `chestevents-growth.png`.

## Do NOT
No changes to the chest model (aura layers only), no CALAMITY look, no ink/white-on-black, no fire-in-the-sky or lava, no sound, no phone, no publishing, no edits outside your folder.

## Report (under 150 words, weakest first)
Per event: the numbers, what reads worst; the sizing answer; which 3 events you think are strongest (the lead decides); what you did NOT check.
