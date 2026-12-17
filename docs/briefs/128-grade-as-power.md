# Brief 128: THE GRADE, SHOWN AS POWER (F -> S), five MOTION variations. Written 2026-12-16 16:15 UTC by Opus 5.5 (owner entries 171, 172).
WHY, his words: "you cannot rush F-S you need to make the grade feel important, because it is important for the weapon, its the reason for the weapons strength, like someone can have the same MYTHICAL weapon, but if they have F and you have S yours is considerably stronger, and better" (171). AND: "the grade is not the HEADLINE moment" (172): the rarity climb is the headline (docs/atlas/CLIMB.md). So the grade gets its own unhurried beat AFTER the weapon is out, and it must SHOW what the letter does to the weapon's strength, but it must not be bigger or longer than the climb's top rung.

## Read first (only these)
1. docs/atlas/CLIMB.md (where the grade sits: section 9, beat 5) and docs/briefs/PACK-CHEST.md (binding).
2. The grade's visual language (docs/DECISIONS.md 2026-12-16 14:55): cream letter #F4ECD8 with a 4 px dark outline on a stamped SEAL; rank shown by the seal's MATERIAL, FRAME and SIZE, never by a rarity hue: F/E driftwood, D/C iron, B steel with rivets, A silver with a double ring, S white-hot silver with a double ring, 8 hard-edged rays and a larger letter. The grade gets its own close-up.
3. THE REFERENCES: docs/research/references/grades/NOTES.md + all 7 boards. Key observations: every game puts the stat bonus right next to the letter (Sailor Piece: E "+7%", C "+12%", Z "+37%"); Anime Pixel Legends shows the stat RANGE before the roll ("ATK 5-7") and the grade is where the roll landed in that range; Diablo IV ends on an equipped-vs-new comparison with green/red differences; nobody on Roblox stages the grade landing well (our chance to be better).
4. Odds: tools/chain-sim.py GRADE_P (F..S = 15, 20, 22, 20, 13, 7.5, 2.5 %).
5. Reuse (read-only): the captain (docs/redesign/v3/fxkit/pages/shared/people.js), a weapon from the finale2 page (chest/finale2.js: the Lighthouse Lance and its m4 weapon art), the seal drawing in chest/finale2.js, the deck backdrops chest/deck-*.png, the font 'Jersey 25' (shared/jersey25.woff2).

## Files you own (and ONLY these)
NEW folder docs/redesign/v3/fxkit/pages/fight/lab/grade/: grade.html, grade.js, NOTES-grade.md, outputs grade-*, dumps grade/dump-v<N>/. ?v=1..5, ?g=F..S, ?rar=legendary|mythical, window.GRADE = { ready, t(), seek(ms) }.

## The scene
1280x720 on the deck at dusk; the weapon is already out (the climb ended: it is a MYTHICAL here), the captain holds it. One pixel size per frame. Show the SAME weapon twice in the test set: at F and at S (so a viewer sees "same MYTHICAL, F vs S, S considerably stronger").

## The five variations (far apart)
1. THE RANGE BAR (Anime Pixel Legends): the weapon's power range for its rarity appears ("POWER 1,200 - 1,800"); a marker climbs from the F end through E D C B A S, slowing as it rises (never rushed: each letter it passes ticks and lights), and stops where the weapon landed; the seal stamps; the power number lands beside it with "+N% vs F".
2. THE TEST STRIKE: the captain strikes a target (a practice dummy, a barrel or the mast), the damage number counts up (as in finale2's "1,540"), and a bar beside it fills; where it stops is the grade; the seal stamps beside the number.
3. THE SHIP'S BELL (a strength tester): a puck rides up a mast-like column past F..S; S rings the ship's bell at the top; anything lower falls back and the letter stamps at its peak.
4. THE LETTER AND THE NUMBER (Sailor Piece + Diablo IV): the letters flick F, E, D... slowing down; the stop lands next to its bonus ("A  +30% DMG"); then the comparison: "the same MYTHICAL at F: 1,200 / yours: 1,650".
5. YOUR OWN, after studying the boards, far from 1-4.

## Timing (feeling first; these are starting values)
The grade beat is 2.5-4.5 s for F-C and 4-6 s for A-S, always SHORTER than the climb's top rung for the same chest (CLIMB.md section 5: the MYTHICAL rung is about 3.5 s of charge + burst + name); the letter is held >= 1,200 ms after it stamps; nothing flashes the whole screen; the power number is the biggest number on screen at the end.

## Check (from /home/user/Ny mappe; server 8765)
- 0 page errors / console errors / failed requests for v=1..5 at g=F, C, S.
- 30 fps dump per variant at g=S and g=F; python3 tools/motionlint.py grade/dump-v<N>: still stretches only at the planned holds; 0 hard cuts.
- grade-strip-v<N>.png: 36 CONSECUTIVE frames around the stop at g=A (every frame, labelled ms). LOOK: is every frame part of a motion? does the viewer see how strong the weapon is?
- grade-FvsS.png: the same MYTHICAL at F and at S, end frames side by side: is the difference in strength obvious in one second?
- One overview grade-sheet.png (6 frames per variant).

## Do NOT
No sound, no phone, no publishing, no edits outside your folder, no rarity hues on the grade, no new chest art, nothing that costs money. Never read env files or keys. Times only from date -u.

## Report (under 150 words, weakest first)
Per variant: lengths at F and S, still share, what reads worst; does F vs S read in one second; your pick; what you did NOT check.
