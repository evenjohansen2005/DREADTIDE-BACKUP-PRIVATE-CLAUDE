# Brief 098: ONE SCENE from BOSS DEFEATED to the weapon in his hand: the modelled chest for each tier with its own arrival, a rare THUNDERSTRUCK storm, the named rarity climb with the chest growing, the grade climb, then the weapon reveal: ONE chest, NO hard cuts, tap to skip.
Written 2026-12-15 22:15 UTC by Opus 5.5 (my verdicts on 091-096; brainstorm 59; his entries 155-157). Helper: Opus 5.5, medium effort. At the same time: 097 builds finale2.*, 099a upgrades thunder.* + chests.*, 099b upgrades kraken.* + calamity.* (they ADD opts.host to their modules). You only READ their files.
GOAL (one sentence, what he will SEE differently): one continuous show where each chest type looks and arrives its own way, a storm can strike it, each rarity step shouts its name while the same chest grows, and the weapon reveal happens right there on the same deck.

## His words (verbatim)
- "Like it just kept FEEDING their dopamine even higher and higher and higher. And once they get higher stuff like the best chest, the rest of the thing should slow down a bit just to get that reaction feeling, like if they roll a calamity, the F-S should feel like I REALLY HOPE I GET SOMETHING GOOD!" (155)
- "Every reveral, even the chest-type, weapon rarity, and weapon grade must have PEAK animations, peak dopamine, peak feelings" (156)
- "Thats how we'll get hte dopamine effects from all the different chest by really cool stuff happening and animations." (157)

## Read first
1. docs/briefs/HIS-TASTE.md (pasted in your prompt), docs/briefs/COMMON.md, docs/DISLIKES.md.
2. docs/research/2026-12-15-brainstorm-59-chests-that-are-events.md (all; sections 2, 4, 5, 10 are the spec) and tools/chain-sim.py (the odds, LUCK, STRIKES; run it).
3. Your base: chest/chain.js, chain.html, NOTES-chain.md (brief 091; READ ONLY: copy it into chain2.js and change it). MY VERDICT on it: keep the order, the slow-down rule, the chest growing 1.0-2.2x, the big coloured grade letter climbing; FAULTS: every chest the same box; the rarity steps have NO NAME while they climb; the ending a weak text stack; HARD CUTS into the calamity/finale scenes (their own chest, the grown chest and red sky vanish); the F..S row 30 px; long runs with no skip.
4. The modules you call (READ ONLY): chests.js (window.CHESTS.draw, CHESTS.pick), thunder.js (window.THUNDER, variant 'stack'), kraken.js (window.KRAKENGIFT, 'cradle', drawChest), calamity.js (window.CALAMITY: 'sky' = the CALAMITY rung, 'sea' = the DEEP-SEA arrival), finale2.js (window.FINALE2, opts.drawBackdrop) and the HOST CONTRACT in docs/briefs/099-art-round2-and-host-hooks.md.

## Files you own (and ONLY these)
- NEW in chest/: chain2.js, chain2.html, NOTES-chain2.md, chain2-card.png. Do NOT edit any other file (not whatsnew either: I write the START HERE card).

## What to change (numbers are the spec)
1. ODDS + LUCK from tools/chain-sim.py (tiers 62/25/9/3/0.9/0.1; rarity by tier; grades; LUCK x1/x4/x20/x100/x1,000/x10,000; a storm 1 in 15 with STRIKES). A "LUCK x.." pill top-centre the whole time, updated by the tier and the storm; the tags FAIR WINDS / STORM LUCK / KRAKEN'S LUCK at thresholds you print.
2. ARRIVALS (each tier its own, the chest drawn with CHESTS.draw(type, CHESTS.pick[type]) or KRAKENGIFT.drawChest): REGULAR falls out of the sky with a quick bounce (~0.6 s); GOLD falls on a gold comet trail, a coin geyser on landing (~1.2 s); DIAMOND: frost runs across the deck in a ring, ice spikes grow into a shell, the shell cracks off (~1.6 s); RUBY: the sky reddens, a ruby beam falls like a spotlight and the chest descends in it (~1.8 s); DEEP-SEA: CALAMITY.play concept 'sea' with opts.host (your scene, your deep-sea chest; ~5 s); KRAKEN'S: KRAKENGIFT.play 'cradle' with opts.host (it sets its chest at your chestPos; then you draw KRAKENGIFT.drawChest from there on). The tier NAME appears as the chest lands (DECKHAND'S CHEST ... THE KRAKEN'S GIFT).
3. STORM (1 in 15, and a FORCE STORM control): THUNDER.play 'stack' with opts.host and opts.luck = the tier's luck; afterwards the chest is the Lightning chest (draw it via whatever thunder exposes, or keep THUNDER's last frame's chest; report what you used).
4. RARITY CLIMB: the SAME chest grows 1.0 -> 2.2x with a thump per rung; each rung SHOUTS ITS NAME in its colour as the colour lands (UNCOMMON! RARE! EPIC! LEGENDARY! MYTHICAL!), big (60-90 px), 300-700 ms, the slow-down rule from 091 kept. CALAMITY rung: CALAMITY.play concept 'sky' with opts.host (your grown chest).
5. GRADE CLIMB: keep 091's big letter climb (A STAMP); drop the 30 px F..S row (or make it a ladder at least 40 px tall).
6. WEAPON REVEAL: FINALE2.play(ctx, item, { variant: 'hero', drawBackdrop: your scene with the open grown chest }, done); if finale2.js is not there yet, fall back to finale.js (round 1) and say so. item from the m4 pool with rarity, grade, serial, oneIn (from the odds), mark 'thunderstruck' if the storm struck, dmg/equippedDmg sample numbers.
7. TAP OR CLICK TO SKIP after the first 1 s of any stage (it jumps to the end state of that stage); FAST pace keeps 091's flick rule (Regular + common = 0.6 s).
8. chain2.html controls: FORCE tier (6), FORCE storm, FORCE rarity (7), FORCE grade (7), FAST / FULL, OPEN 36 (the tally), REPLAY; the lab bar hidden while a stage runs.

## Do NOT
No sound, no phone, no image generators or paid tools, no thin line art, no full-screen white strobes (max 3 full-screen flashes per second), no new systems beyond this list, no edits outside the owned files, no publish.

## Check (desk 1280x720; your OWN server: cd "/home/user/Ny mappe/docs/redesign/v3" && python3 -m http.server 8777 --bind 127.0.0.1, in the background)
- 0 page / console / failed requests for: each forced tier; a storm; each rarity; OPEN 36.
- Strips (16 frames) to /tmp/claude-0/s/856526756403/scratchpad/b098/: REGULAR common (FAST), GOLD + storm -> LEGENDARY, DIAMOND -> EPIC, RUBY -> MYTHICAL, KRAKEN'S -> MYTHICAL A, any -> CALAMITY. LOOK at each enlarged: is there ANY hard cut (the chest or the sky changing abruptly)? Does each rung name show? Is the chest the brightest thing?
- Print: time from BOSS DEFEATED to the weapon's buttons for each strip; which modules honoured opts.host (they are being upgraded while you work: re-test at the end and report which still cut).

## Report (under 150 words, weakest first)
The weakest moment, hard cuts left, the numbers, files changed, what you did NOT check. No praise. One round, then stop.
