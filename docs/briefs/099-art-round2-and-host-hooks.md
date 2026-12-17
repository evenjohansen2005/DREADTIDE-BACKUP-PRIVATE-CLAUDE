# Brief 099 (two helpers: 099a THUNDER + CHESTS, 099b KRAKEN + CALAMITY): ART ROUND 2 on the judged pieces + HOST HOOKS so one scene can drive them.
Written 2026-12-15 22:15 UTC by Opus 5.5 (my verdicts on 092, 094, 095, 096; his entries 153, 157). Helpers: Opus 5.5, medium effort. At the same time: 097 builds finale2.*, 098 builds chain2.* (it READS your files and calls your APIs: never change an existing function's signature; only ADD).
GOAL (one sentence, what he will SEE differently): the Lightning chest is a real model you see being BORN, the Kraken's gift is held up big and gorgeous, the calamity sky breaks in thick colour, the weak chest models are fixed, and every module can play inside the host's scene with the host's chest (no hard cuts).

## His words (verbatim)
- "make a kraken / underwater chest look really cool and unique, like if that chest being dropped up by the kraken the chest should look cool, the kraken animation coming up should look really cool, it should feel like a gift is coming" (157)
- "the chest gradually being more insane, then it like turns to a lightning chest or something that looks really cool." (157)
- "the calamity one was absolutely DOG SHIT, like you tried to do somethign cool, but it was unreadable, not cool." (153)

## Read first
1. docs/briefs/HIS-TASTE.md (pasted in your prompt), docs/briefs/COMMON.md, docs/DISLIKES.md.
2. docs/research/2026-12-15-brainstorm-59-chests-that-are-events.md sections 2-5 and 10.
3. Your modules and their NOTES (below), and the sculpt kit (art/seaking/NOTES-kit.md, kit.js, sculpt.js; READ ONLY).

## THE HOST CONTRACT (both helpers; ADD it, keep every old call working)
opts.host (optional) = { backdrop(ctx, ms) draws the host's sky + sea + ship + deck (no captain, no chest); chest(ctx, x, y, scale, t, state) draws the host's CURRENT chest model; chestPos { x, y, scale } where the host's chest stands (its bottom-centre) when your module starts; captain(ctx, ms, pose) optional }.
With opts.host: draw host.backdrop instead of your own background (your mood changes, e.g. the kraken's teal night or the storm's darkness, become TINT OVERLAYS on top of it); start from host.chest at chestPos (thunder, calamity); end with the chest at chestPos (kraken: set it down THERE); call done({ chest: 'lightning' | 'kraken' | 'host', pos }). Without opts.host: exactly as today. Print a test that both modes run with 0 errors.

## 099a owns: thunder.js, thunder.html, NOTES-thunder.md, chests.js, chests.html, NOTES-chests.md (+ their PNGs). Backups of the four .js/.html files first to /tmp/claude-0/s/856526756403/scratchpad/pre099a/.
1. THUNDER variant B 'stack' (the keeper; A and C may stay as they are):
   - The LIGHTNING CHEST becomes a MODEL (sculpt kit or equal depth): storm-glass walls with thickness and reflections, dark iron frame, a REAL crackling bolt trapped inside (animated, branching, white-blue core, violet glow), a crackling ring, floating. No flat icon, no lightning-bolt sticker.
   - The TRANSFORMATION IS SEEN: at the final bolt the flash is at most 120 ms, then the wooden chest's planks and bands BURST OFF outward (8-14 pieces, spinning, falling to the deck) and the glass chest is revealed inside, already crackling; hold 300 ms on it before the title.
   - The CLOUD: a dark storm cell (deep blue-grey, layered), its UNDERSIDE lights up violet-white for ~150 ms with each strike.
   - Strike multipliers and counts must match tools/chain-sim.py STRIKES {2: x3, 3: x5, 4: x8, 5: x12, 6: x20, 7: x30}; the pill shows the chest's LUCK times the storm (opts.luck as the start, default 1).
2. CHESTS: add CHESTS.pick = { regular: 'A', gold: 'B', diamond: 'B', ruby: 'B', deepsea: 'A' } (my picks). RUBY: the eye-lock 2x bigger and GLOWING (its focal point; it must pass your squint test at fight size). DEEP-SEA: at fight size fewer, thicker veins (no speckle). Keep everything else.
3. Check: strips (16 frames) of THUNDER B at 4 and 7 strikes, standalone and hosted (a fake host that draws chests.js GOLD B on the CHEST lab deck); the chest sheets again. To /tmp/claude-0/s/856526756403/scratchpad/b099a/. Own server port 8775.

## 099b owns: kraken.js, kraken.html, NOTES-kraken.md, calamity.js, calamity.html, NOTES-calamity.md (+ their PNGs). Backups first to /tmp/claude-0/s/856526756403/scratchpad/pre099b/.
1. KRAKEN 'cradle' (the keeper; 'offering' may stay):
   - THE HELD-UP MOMENT (3.2-4.4 s): the chest held HIGHER and CENTRED above the deck, about 1.5x its current size, in a MOONBEAM from above, the tentacle's curl visible under it, water pouring; the kraken's eye must be dimmer AND visually smaller than the chest in these frames (move the head lower/back or half-close the eye).
   - The KRAKEN'S CHEST: the lock becomes ONE hooked beak (a single curved dark glossy shape) or is removed; the PEARL gets pearl shading (soft pink-teal iridescent rim, a sharp highlight, no flat white disc); the shell darker, true black-pearl with iridescent highlights.
   - "LUCK x60" becomes "LUCK x10,000" (tools/chain-sim.py).
   - The captain reacts bigger: steps back at 1.4 s, looks up at 2.4 s, shields his eyes at the set-down.
2. CALAMITY 'sky' becomes THE calamity (the kraken is now the Kraken's CHEST, the sea is the Deep-Sea ARRIVAL): the cracks are thick FILLED glowing fissures in colour (molten gold-orange core, deep red edge), never thin sticks or pale-rimmed shards; at the end the eye closes AND the hole seals cleanly (nothing left hanging); the coins fall around the chest, not on the captain; the chest (host's, grown) is the brightest thing on screen. 'sea' gets the host contract too (it becomes the Deep-Sea arrival: the pillar lifts the HOST's deep-sea chest).
3. Check: strips of KRAKEN cradle standalone and hosted, CALAMITY sky hosted (a fake host drawing chests.js RUBY B at 2x), and a 'sea' hosted with DEEP-SEA A. To /tmp/claude-0/s/856526756403/scratchpad/b099b/. Own server port 8776.

## Do NOT (both)
No sound, no phone, no image generators or paid tools, no thin line art, no white full-screen strobes (max 3 full-screen flashes per second), no change to an existing function signature, no edits outside your owned files, no publish.

## Report (each helper, under 150 words, weakest first)
The weakest moment and why, the numbers (durations, flashes per second, chest-vs-background brightness), host mode tested yes/no, files changed, what you did NOT check. No praise. One round, then stop.
