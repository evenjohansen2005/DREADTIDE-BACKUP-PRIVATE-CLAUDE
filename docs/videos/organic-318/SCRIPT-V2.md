# SCRIPT V2: "10 CHESTS. ONE OF THEM IS CALAMITY." (ranked 1st)
One-line idea: a pull session in the REAL fight: ten boss chests opened in a row with a counter, near misses (EPIC, LEGENDARY, MYTHICAL), a COMMON as the laugh, and CALAMITY on the last one.
Format: narrated pull session, 32-40 s body + outro; Jessica (eleven_v3), under 25 words in all; the counter and the odds carry the sound-off version. Music: library 13-calamity-synth (chest/loot, dark build), cut 0.3 s before the CALAMITY slam.
Footage: NEW real-fight films of the boss chest (`slice2/chest2/tools/film.js` on the frozen copy, port 8782): REGULAR>COMMON x2, REGULAR>UNCOMMON, GOLD>UNCOMMON, GOLD>RARE, GOLD>EPIC, DIAMOND>EPIC, DIAMOND>LEGENDARY, KRAKEN'S>MYTHICAL, KRAKEN'S>CALAMITY. Each result is a separate filmed chest (a separate seed or type), none reused. The results are set with the page's test hooks (a staged session); the odds on screen are the game's own ("1 in N chests" on its end card).

| s | picture | on screen | voice |
|---|---|---|---|
| 0.0 | FRAME 0 = POWER: the CALAMITY slam (teal, the jaws, the luck number), 3x, 0.7 s flash-forward | ONE OF THESE IS CALAMITY (top) | "Ten chests. One of them is Calamity." (0.1) |
| 0.8 | hard cut: chest 1 lands (REGULAR), COMMON | counter 1/10 (top), the result word is the game's own | |
| 2.6 | chest 2: COMMON again | 2/10 | "Common." (dry) |
| 4.4 | chest 3: UNCOMMON | 3/10 | |
| 6-12 | chests 4-6: UNCOMMON, RARE, EPIC (violet star) | 4/10 .. 6/10 | |
| 12-15 | chest 7: DIAMOND, EPIC again | 7/10 | "Come on..." |
| 15-19 | chest 8: LEGENDARY (gold flood, crew faces) | 8/10 | "Legendary!" |
| 19-23 | chest 9: KRAKEN'S, MYTHICAL, then the omen fails | 9/10 | "Not that one." |
| 23-33 | chest 10: KRAKEN'S: the climb fast, MYTHICAL roll WON, black breath (no sfx, the bed cut), CALAMITY slam, x36,366,193, THE GREAT WAVE | 10/10, then 1 IN 100,000 | "CALAMITY!" (on the slam) |
| 33-35 | the first blow with it: +1,625% | | |
| 35 | DREADTIDE outro (L2) | | |
Stake: the counter (n/10) and frame 0's promise ("one of these is CALAMITY"): the viewer waits for the 10th. Without English: the counter, the rarity colours, 1 IN 100,000.
Words: 6 + 1 + 2 + 1 + 3 + 1 = 14 (under 25).

## AS MADE (differs from the plan above)
The pulls are filmed on the 9:16 reveal page (fxkit/pages/trailer/reveal-vertical, the same chest/model code), not in the 16:9 fight: the fight's rarity words are ~670 px wide and cannot be cropped to 9:16 at a whole-number scale. Chest 9 is a RUBY chest (MYTHICAL, 1 in 3,333), chest 10 KRAKEN'S > CALAMITY, 1 in 80,000 (the fight's own kraken film said 1 in 100,000 with another seed). The end is the CALAMITY end card, not the first blow. Lines: "Ten chests. One of them is Calamity." / "Common... again." / "Epic!" / "Epic... again." / "Legendary!" / "Mythical?!" / "Last chest." / "CALAMITY!" / "One in eighty thousand." (22 words).
