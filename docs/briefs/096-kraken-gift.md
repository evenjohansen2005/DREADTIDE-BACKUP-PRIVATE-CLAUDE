# Brief 096: THE KRAKEN'S GIFT: a colossal kraken rises and GIVES you the Kraken's chest, a modelled one-of-a-kind chest; two variants.
Written 2026-12-15 21:56 UTC by Opus 5.5 (brainstorm 59 sections 2-3; his entries 157, 155). Helper: Opus 5.5, medium effort. Other helpers work at the same time in the same folder (091 chain.*, 094 chests.*, 095 thunder.*): never touch their files.
GOAL (one sentence, what he will SEE differently): the rarest chest arrives as a GIFT: the sea goes still, a kraken rises, holds up a stunning chest, sets it before the captain, bows and sinks, and the chest is the coolest object in the game.

## His words (verbatim)
- "Reminder to model like different chest types, like make a kraken / underwater chest look really cool and unique, like if that chest being dropped up by the kraken the chest should look cool, the kraken animation coming up should look really cool, it should feel like a gift is coming, LIKE WHEN YOU GET REALLY GOOD STUFF, IT SHOULD FEEL REALLY GOOD." (157)
- "stuff that people remember like OMG i want to get that kraken chest" (155)
- About the image he loves most (the Lantern Maw): "its genuinely the most cool looking thing I've ever seen on this game so far" (139)

## Read first (only these, in this order)
1. docs/briefs/HIS-TASTE.md (pasted in your prompt), docs/briefs/COMMON.md, docs/DISLIKES.md.
2. docs/research/2026-12-15-brainstorm-59-chests-that-are-events.md sections 0-3 (the KRAKEN'S model row and the GIFT beats are your spec).
3. The previous attempt: docs/redesign/v3/fxkit/pages/fight/lab/chest/calamity.js, the 'kraken' concept (READ ONLY; copy what you need into your own file), and my verdict on it: the kraken itself was good (fills the frame, one focal glow, the sky shifting to teal night); FAULTS: the chest was the small regular box off to the side so the eye beat the chest, the laying tentacle was a clumsy hook, and the kraken never left.
4. The sculpt kit: .claude/skills/pirate-art-toolchain/SKILL.md, art/seaking/NOTES-kit.md, kit.js, recipes.js (READ ONLY): tentacle, eye, shell (barnacles), w.poly / w.ell / w.tube.

## Files you own (and ONLY these)
- NEW in docs/redesign/v3/fxkit/pages/fight/lab/chest/: kraken.js, kraken.html, NOTES-kraken.md, baked PNGs kraken-*.png.
- kraken.js exposes window.KRAKENGIFT = { variants: ['cradle','offering'], play(ctx, opts, done), drawChest(ctx, x, y, scale, t, state) }.
- Do NOT edit any other file (calamity.js included).

## What to change (numbers are the spec)
1. THE KRAKEN'S CHEST, modelled (sculpt kit): black pearl-shell body; the BANDS ARE TENTACLES with glowing teal suckers; the LOCK IS A BEAK; a coral crown on the lid; one huge glowing PEARL on the front (its ONE focal glow). About 1.3x the regular chest's footprint at the same scale; a dark outline; readable at fight size (~90 px wide) and stunning at reveal size (~260 px wide). Closed and open states (open: the tentacle-bands uncurl, the beak unlocks, light pours up).
2. Variant 'cradle' (the beats, ~7 s): 0.0 s the wind stops, the sea goes flat and dark, the rigging stops swaying, the flag drops; 0.6 s bubbles rise in a ring, a huge shadow slides under the hull; 1.4 s the ship lifts on a swell, tentacles rise AROUND the ship curving inward (a cradle, not a strike); 2.4 s the head rises behind the ship, the eye opens and looks at the captain, the pupil WIDENS (gentle); 3.2 s one tentacle rises from the sea HOLDING THE CHEST HIGH in a curl, water pouring off it, held 600 ms; 4.4 s it lowers the chest slowly and sets it IN FRONT OF THE CAPTAIN, centred, then uncurls; 5.2 s the kraken bows (head dips) and SINKS, the sea closes, the wind returns; 6.0 s the chest alone, the pearl pulses, "THE KRAKEN'S GIFT" title, "LUCK x60" pill.
3. Variant 'offering': the head never shows; tentacles rise in a ring and pass the chest from one to the next toward the captain (a procession), the last one sets it down; same ending.
4. The chest is the brightest thing on screen from the moment it is held up (3.2 s) to the end; the eye's glow is dimmer than the pearl then. The captain reacts (steps back at 1.4 s, looks up at 2.4 s).
5. Colour: deep teal-night sea, the kraken's own story light (bioluminescent suckers or the eye), the chest's pearl warm white-gold against it.

## Do NOT
No sound, no phone, no image generators or paid tools, no thin line art, the kraken never attacks or threatens, no edits outside the owned files, no publish.

## Check (desk 1280x720; run your OWN server: cd "/home/user/Ny mappe/docs/redesign/v3" && python3 -m http.server 8773 --bind 127.0.0.1, in the background)
- kraken.html -> page errors, console errors, failed requests all 0, both variants.
- A strip per variant (16 frames over the run) + one still of the chest alone at reveal size, to /tmp/claude-0/s/856526756403/scratchpad/b096/. LOOK at each enlarged and answer honestly: does it feel like a GIFT (stillness, presented, set down, the giver leaves)? Is the chest the coolest object? Is anything clumsy?
- Print: duration, the chest-vs-eye luminance from 3.2 s on.

## Report (under 150 words, weakest first)
The weakest moment and why, the numbers, files changed, what you did NOT check. No praise. One round, then stop.
