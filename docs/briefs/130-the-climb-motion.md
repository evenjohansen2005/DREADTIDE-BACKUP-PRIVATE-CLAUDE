# Brief 130: THE CLIMB in motion (experiment E17), the headline of the reveal, three variations. Written 2026-12-16 16:16 UTC by Opus 5.5 (owner entry 172).
WHY, his words: "the chest etc going from your weapon common - mythical or the level beyond is the most important part of the entire cinematic moment" (172); "the way it opened the chest INSTANTLY on epic, then STRAIGHT to legendary, like why did it upgrade, it felt nothing like upgrading?" (169); "make sure the original chest looks good, and some ideas on how to have the same chest look, but upgraded depending on what happens" (170).
THE DESIGN IS WRITTEN: docs/atlas/CLIMB.md. Read all of it; this brief builds it. Binding: docs/briefs/PACK-CHEST.md.

## What you already have (you made it in brief 121)
fight/lab/upgrade/: the big chest (CHESTBIG), the deck scene, five causes. My verdict (docs/atlas/EXPERIMENTS.md E11): the motion is right (0 still, 0 cuts); keep that craft. Faults to NOT repeat: the 1-frame SOLID WHITE fill of the chest at impact (use a white OUTLINE flash + light burst instead, never a fill); EPIC as a mere tint; the top tier turning into a different-looking chest (a grey cage, a gold box). In THE CLIMB the chest is THE SAME CHEST all the way; each rung ADDS to it (CLIMB.md section 5).
Roles from 121: your v2 BANDS BURST strain = the PULSE (the chest straining from inside as the light surges); your v5 CREW = the TAP made visible (variant 3); your v1 THUNDER = the event between pulses (variant 2).

## Files you own (and ONLY these)
NEW folder docs/redesign/v3/fxkit/pages/fight/lab/climb/: climb.html, climb.js, NOTES-climb.md, outputs climb-*, dumps climb/dump-<case>-v<N>/. You may COPY code from upgrade/ (do not edit upgrade/). ?v=1..3, ?case=zero|two|dream|calamity, window.CLIMB = { ready, t(), seek(ms), beats() }.

## The step (CLIMB.md section 4: every step has the same five parts; later steps longer and bigger)
CHARGE (the light gathers INTO the seams, the chest strains and trembles, the odds line "NEXT: <TIER> 1 in N" pulses) -> PULSE (impact 1-2 frames, hit-stop 60-120 ms) -> BURST (the new colour floods out of the seams, the aura grows, rays; the deck lit in the new colour) -> NAME (the rarity word, AFTER the colour, held) -> SETTLE (the chest breathes in its new colour; LUCK and the odds line update).
NO STEP: CHARGE, then the light sinks back gently (no "almost" flash) and that release becomes the LID OPENING (the weapon's light rises; stop there: the weapon and the grade are other briefs).

## The ladder (CLIMB.md section 5; cumulative; ms are starting values, judge by feeling)
COMMON (start) pale seam light -> UNCOMMON + a pop of sparks (charge 600, name 900) -> RARE + the lid rattles a crack, rays leak, 2 px shake (750 / 1000) -> EPIC + the chest LIFTS off the deck and hovers, rays turn, the deck darkens around it (950 / 1150) -> LEGENDARY + hit-stop before the burst, a coin geyser, letterbox bars slide in, the word bigger with a thick outline (1200 / 1300) -> MYTHICAL + the sea answers behind the rail (waves rise), lightning, the screen tints, the luck counter shakes (1500 / 1500) -> CALAMITY BREAKS the template (case "calamity": the climb stops, the light goes out, dark, silence held, then the sea itself opens in navy #0B1026 / teal #19D3C5 / foam #E8FFF9; build only its first 3 s).
Rarity colours exactly as ART-DIRECTION rule 3 (COMMON #C8D0DC, UNCOMMON #5CE06A, RARE #4AA0FF, EPIC #B060FF, LEGENDARY #FFD23C, MYTHICAL #FF2E63). On the SAME chest each rung adds visibly: the band glow takes the colour, the lock gem lights, rivets glint, the aura grows, the chest lifts higher. Sizing: the chest grows by lift + aura + the world darkening back; any real scale step only under a burst flash.

## LUCK and the odds (CLIMB.md sections 2, 3, 6)
A simple stand-in counter top-centre "LUCK x4" (brief 127 is making the real one; keep yours plain and replaceable) and the odds line under the chest. Use the real numbers: python3 tools/climb-sim.py (e.g. GOLD chest: COMMON->UNCOMMON 80%, ->RARE 56%, ->EPIC 1 in 3, ->LEGENDARY 1 in 5, ->MYTHICAL 1 in 11). Show a percentage as "4 in 5"-style or "1 in N" (never decimals).

## The three variations
1. LUCK FIRST (Snipe order): the luck causes happen while the chest lands (GOLD CHEST x4 pops in), then the pulses come on their own (auto).
2. STORM DURING: between pulses THUNDER strikes the chest (your v1 strike craft, fat bolts), each strike raising LUCK and visibly improving the next odds line before the next pulse ("1 in 5" -> "1 in 3").
3. TAP TO CLIMB (Starr Drop): each pulse waits for a tap ("TAP!" prompt on the chest; auto after 1.5 s): on the tap the crew heave the lid (your v5 crew, drawn bigger relative to the chest than in 121).
Cases (each variant): zero (REGULAR chest, COMMON, no step: the most common chest), two (GOLD: COMMON -> UNCOMMON -> RARE), dream (COMMON -> MYTHICAL, 5 steps), calamity (MYTHICAL -> the break, first 3 s).

## References
Look at docs/research/references/snipe/, eggs/, rng/ (boards + NOTES.md). docs/research/references/climbs/ (Brawl Stars Starr Drops, Clash Royale, gacha) is being made now by another helper: if NOTES.md is there when you start, read it; check again before your final round and apply what fits.

## Check (from /home/user/Ny mappe; server 8765)
- 0 page errors / console errors / failed requests for every variant x case.
- 30 fps dumps; python3 tools/motionlint.py on dump-dream-v<N> and dump-zero-v<N>: still runs only at planned holds; 0 hard cuts.
- climb-ladder-v<N>.png: ONE frame per rung at its NAME moment, side by side (COMMON ... MYTHICAL): is every rung visibly MORE than the one below? is it the SAME chest?
- climb-strip-v<N>.png: 36 CONSECUTIVE frames around the LEGENDARY impact of the dream case (labelled ms). LOOK at them.
- Lengths per case (s) in NOTES-climb.md; the zero case must feel like "here it comes", not "you lost".

## Do NOT
No sound, no phone, no publishing, no edits outside climb/, no rarity hue changes, no solid white fills, no weapon or grade beat (later briefs), nothing that costs money. Never read env files or keys. Times only from date -u.

## Report (under 150 words, weakest first)
Per variant: case lengths, still share, what reads worst; does every rung look like MORE of the same chest; your pick; what you did NOT check.
