# Brief 095: THUNDERSTRUCK: lightning strikes the chest slowly, then faster and faster, until it TURNS INTO a Lightning chest; three variants.
Written 2026-12-15 21:56 UTC by Opus 5.5 (brainstorm 59 section 4; his entry 157). Helper: Opus 5.5, medium effort. Other helpers work at the same time in the same folder (091 chain.*, 094 chests.*, 096 kraken.*): never touch their files.
GOAL (one sentence, what he will SEE differently): a page where a chest gets struck by lightning, slow then more and more, grows wilder with each strike, and ends as a stunning LIGHTNING CHEST, in three playable variants.

## His words (verbatim)
- "Perhaps like even a THUNDERSTRIKEN chest, where lighting keeps striking the chest like starting slow, then coming more, more, the chest gradually being more insane, then it like turns to a lightning chest or something that looks really cool." (157)
- "Thats how we'll get hte dopamine effects from all the different chest by really cool stuff happening and animations." (157)
- "the calamity one was absolutely DOG SHIT, like you tried to do somethign cool, but it was unreadable, not cool." (153)

## Read first (only these, in this order)
1. docs/briefs/HIS-TASTE.md (pasted in your prompt), docs/briefs/COMMON.md, docs/DISLIKES.md (the CALAMITY line-art row: thin white lines on black were rejected; a bolt must be a THICK glowing shape in colour, never a thin line on black).
2. docs/research/2026-12-15-brainstorm-59-chests-that-are-events.md section 4 (the beats and the flash rule) and section 5 (the LUCK counter).
3. docs/redesign/v3/fxkit/pages/fight/lab/chest/chest.js (the deck scene, the captain and the chest drawing to reuse: copy what you need into your own file; READ ONLY) and the sculpt kit notes art/seaking/NOTES-kit.md (READ ONLY) for the Lightning chest model.

## Files you own (and ONLY these)
- NEW in docs/redesign/v3/fxkit/pages/fight/lab/chest/: thunder.js, thunder.html, NOTES-thunder.md, baked PNGs thunder-*.png.
- thunder.js exposes window.THUNDER = { variants: ['climb','stack','tap'], play(ctx, opts, done) } with opts.strikes (2..7, rolled before the animation; the animation never shows a strike it will not land).
- Do NOT edit any other file.

## What to change (numbers are the spec)
1. The beats (variant B 'stack', the main one): 0.0 s a small storm cell forms over the CHEST only, rain streaks, the chest rattles; strike 1 after 1.2 s; strike 2 +0.9 s (iron bands glow blue-white, light leaks from cracks); strike 3 +0.6 s (the chest lifts and floats, static arcs to the mast); strikes 4-6 at +0.4, +0.3, +0.25 s (the chest grows ~8% per hit); FINAL: one giant bolt, a held 300 ms beat, then the LIGHTNING CHEST: storm-glass walls with a bolt trapped inside, a crackling ring, floating, ~1.6x the start size. A "LUCK x2 / x3 / x5 ..." pill counts up with each strike; the end tag "THUNDERSTRUCK x12".
2. Variant A 'climb': each strike changes the chest's TIER visibly (Regular -> Gold -> Diamond -> Ruby ...), the model swapping with a burst; ends as the Lightning chest.
3. Variant C 'tap': the player TAPS to call each bolt (a pulsing "TAP" over the cloud; after 1.5 s idle it strikes by itself); same end.
4. No sound exists: the thunder is FELT: screen shake 4-10 px rising with each strike, arriving 80-150 ms after the flash like real thunder.
5. FLASH SAFETY: never more than 3 full-screen flashes in any one second; the rapid strikes flash only a circle around the chest; only the FINAL bolt flashes the screen, once, in colour (blue-violet, not white).
6. Bolts: thick, branching, glowing, in colour (white-blue core, violet glow, 6-14 px wide at reveal size); the chest stays the brightest thing on screen at every moment after strike 1.
7. The Lightning chest is MODELLED (sculpt kit or careful pixel shading: one light, depth, a dark outline) and is the coolest object on the page; it gets an idle loop (arcs crawling, the trapped bolt flickering).

## Do NOT
No sound, no phone, no image generators or paid tools, no thin-line-on-black effects, no white full-screen strobes, no edits outside the owned files, no publish.

## Check (desk 1280x720; run your OWN server: cd "/home/user/Ny mappe/docs/redesign/v3" && python3 -m http.server 8772 --bind 127.0.0.1, in the background)
- thunder.html -> page errors, console errors, failed requests all 0, each variant.
- A strip per variant (16 frames spread over the run) to /tmp/claude-0/s/856526756403/scratchpad/b095/. LOOK at each enlarged and answer honestly: does it start slow and end insane? Is the last chest cool? Is anything thin line art?
- Print: duration per variant, full-screen flashes per second (max), the chest-vs-background luminance at strike 3 and at the end.

## Report (under 150 words, weakest first)
The weakest variant and why, the numbers, files changed, what you did NOT check. No praise. One round, then stop.
