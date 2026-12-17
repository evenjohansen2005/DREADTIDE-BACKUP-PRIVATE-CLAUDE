# R1 Snipe For Animals: what the luck counter, the reveal and the result look like (brief 125)

Written 2026-12-16 16:04 UTC by an Opus 5.5 helper. Images are for internal study only.
Read first: `docs/research_notes/Chest reveal pacing and climbs/egg_games.md` (the text facts). This file adds what the FRAMES show.

## How the frames were got (and what failed)
- YouTube search worked: `yt-dlp --flat-playlist --print "%(id)s|%(title)s|%(channel)s|%(duration)s|%(view_count)s" "ytsearch20:snipe for animals <words>"` (words: roblox, luck dice, ruby emperor, secret animal, shorts, insane luck, 1 in, ruby, glitch dice). About 75 distinct videos, ~55 relevant.
- **Storyboards failed.** Every per-video request (`yt-dlp --skip-download --write-info-json`) answered "Sign in to confirm you're not a bot", for 4 videos spaced 40 s apart and again 10 min later. No storyboard (`sb0`) was obtained. I stopped rather than work around the block. So there are **no timed frame sequences** and **no measured timings** in this study.
- What was used instead (all public image URLs):
  1. YouTube's own stills `https://i.ytimg.com/vi/<id>/maxres1.jpg`, `maxres2`, `maxres3` (auto-picked frames at roughly 25 / 50 / 75 % of the video; exact second unknown) and `maxresdefault.jpg` (the creator thumbnail), for 57 videos (262 images). By luck, ~20 of these stills land on the dice climb, the egg, the animal card or the banner.
  2. Captioned screenshots from four allthings.how guides (Dec 2026): `snipe-for-animals-guide-how-luck-rolls-and-range-training-work`, `...guide-rarities-sizes-and-mutations`, `...guns-and-dummies-guide-every-price-and-range-gain`, `...luck-and-mutations-how-dice-rolls-work`, `...starter-guide-savanna-to-desert` (images under `static.allthings.how/wp-content/uploads/2026/1x/`).
- Scripts (not in the project): scratchpad `snipe/sheet.py` (contact sheet), `snipe/board.py` + `b1..b4.json` (labelled boards).
- Most-viewed videos looked at: rCXwcQDtZM4 (3.0M views), 0eXSX4g-yBc (1.0M), EOvK1HPUZKg (0.92M), rQZUF7o1RVc (0.75M), QK9igZZ5kpk (0.56M), ZLiE1NroVxc (0.39M), mS_3nVTojcI (0.36M). Their stills were mostly facecam or walking around; the useful reveal frames came from smaller channels (C7KLUSwyBjg, NyGnPTFjzh0, OuO22GH6tBk, wcJk8T3kVq8, zrqHMkrJGwE, udpnbt5yj4k, HLMv5EOjbPw, 0-oagYzQzpM, GRZqICvSN4w, ozMAXGgbt1I, efH9sYEQHAM).

## Boards (2400 px wide, every tile labelled with source id + where in the video)
- `board1_luck_counter_values.png`: the counter at x1, x1, x48, x360, x11,520, x28,800, x86,400, per-die "x2 x6 x5" pops, plus thumbnails (x311,040; x1 vs x1,000,000; admin "100X LUCK"; glitch dice).
- `board2_reveal_sequence.png`: the whole moment in order, aim > dice > egg > animal card > YOU CAUGHT banner.
- `board3_egg_odds_sizes.png`: twelve egg frames from [1 in 32] to [1 in 10,394,090], with the size words.
- `board4_banner_tags_thumbnails.png`: 2x crops of the YOU CAUGHT banner with NICE LUCK! / INSANE LUCK!, plus "1 in N" thumbnails.
- `frames/`: the 17 key frames at full size (1280x720 or 1280x736).

## OBSERVED (each line names its frame)

### A. The luck counter
1. **Words and layout.** Top centre of the screen: a pixel-art four-leaf clover, the word **"Luck"**, the value **"x1"**, and a second clover. Below it, in the middle of the screen, one row of dice (allthings_luck_x1_dice, allthings_luck_x1_click_to_skip).
2. **At x1 it is small and plain.** Light-green fill, dark-green outline, rounded heavy sans (Fredoka-like) font. Cap height is about 7% of the game viewport (estimate from 1280x736: ~45 px of ~600 px). Clovers are green (allthings frames).
3. **At big values the number splits off and grows.** At x360 and above, "Luck" stays small at the top between the clovers, and the number becomes its own line underneath: **x360** about 15%, **x28,800** about 18-20%, **x86,400** about 25% of the viewport height (estimates). At x86,400 the number covers the top of the dice row (C7KLUSwyBjg_maxres2, zrqHMkrJGwE_maxres3, NyGnPTFjzh0_maxres2, wcJk8T3kVq8_maxres2).
4. **Colour at big values is a left-to-right rainbow gradient** inside each glyph: cyan > green > yellow > orange > pink/magenta > purple, with a thick near-black outline and a soft dark drop shadow. Seen at x360, x11,520, x28,800 and x86,400. In one frame at **x48** both "Luck" and the number are rainbow and the clovers are pixel purple/blue (C7KLUSwyBjg_maxres3), so rainbow is not only for huge values (see Interpreted).
5. **Clover colour changes**: green at x1, cyan/teal at x11,520-x86,400, purple-pink at x48/x360 (same video C7KLUSwyBjg). A creator thumbnail sets green clover + green "x1" against purple clover + purple "x1,000,000" (zrqHMkrJGwE_maxresdefault).
6. **Thousands separators are always shown** (x11,520, x28,800, x86,400, x311,040).
7. **Each die's value pops up above it as its own "xN"** when it lands, in a colour of its own (x2 green, x6 green-yellow, x5 purple-pink), each about as big as the counter. Several overlap the "Luck" line, as if flying up into it (OuO22GH6tBk_maxres3).

### B. The dice
8. Dice are flat pixel-art blocks with a 3D bevel: gold body, darker gold underside, brown square pips, a dark outline. A white diamond glint sits on some faces. **A die that has not rolled yet is dark grey with a white pip** (C7KLUSwyBjg_maxres2/3, allthings_luck_x1_click_to_skip).
9. **The die that is landing is drawn bigger and higher than the row** (about 1.5x), with a big dark-navy-and-white crescent "swoosh" slash across the screen behind it (allthings frames, zrqHMkrJGwE_maxres3).
10. **Dice count grows from 3-4 to 7-8, and the dice shrink to fit one row**: 3 dice are about 12% of screen width each, 8 dice about 5% (OuO22GH6tBk_maxres3 against zrqHMkrJGwE_maxres3).
11. **Dice tiers are visible as materials**: gold (Golden), a holographic rainbow gradient (Rainbow; 1 of 8 dice in zrqHMkrJGwE_maxres3, 5 of 8 in NyGnPTFjzh0_maxres2), and teal "Glitch" dice in thumbnails (pYu_B-ZYuig, 3CGB4ymz5JQ).
12. **Background effects during the climb**: the screen tints (purple wash in C7KLUSwyBjg_maxres3), a red radial impact burst and red speed lines behind the dice at x11,520 (wcJk8T3kVq8_maxres2), and small square confetti pixels around landed dice.
13. **"CLICK TO SKIP"** in small white caps at the bottom centre (allthings_luck_x1_click_to_skip, zrqHMkrJGwE_maxres3).

### C. Before the roll: the Lucky Snipe framing
14. In the scope: "SHOOT AN ANIMAL!" (white, dark outline) at the top, and under it a purple pill **"LUCKY SNIPE ON"** with a clover. At the right is a square purple button with a big clover, "N READY", "ON", and a "Q TURN OFF" key hint (3pD2CQwgy6s_maxres2, rFNJ-0lakHo_maxres2). On the HUD (top right), a clover + "LUCKY SNIPE" purple plate, a count, and a blue "DETAILS" button are always visible (all overworld frames).
15. Rarity of the TARGET is already shown in the scope as a small coloured word over the animal (EPIC purple, UNCOMMON) (allthings luck-and-mutations -15, -7).

### D. The egg
16. The egg fills about 35-50% of screen height, centred, with white radial light rays and sparkles behind it. In winter areas, snowflakes and white streaks blow across it (board3).
17. **Odds sit above the egg in square brackets: "[1 in 32]", "[1 in 500]", "[1 in 10,394,090]"**, in a heavy font with a dark outline. **The bracket text colour varies**: cyan/blue ([1 in 32]), purple-white ([1 in 500], [1 in 120]), yellow ([1 in 560], [1 in 144]). (OuO22GH6tBk_maxres2, 0-oagYzQzpM_maxres2, wcJk8T3kVq8_maxres1, udpnbt5yj4k_maxres3)
18. **Size is said twice**: a word under the egg ("BIG", "LARGE", "HUGE") and the same word shouted to the side, tilted, with "!" ("BIG!", "LARGE!", "HUGE!"). **Each size has a colour**: BIG green, LARGE light blue, HUGE purple, GIGANTIC red-pink, TITANIC rainbow-ish green (thumbnail). Common results ([1 in 35]) show no size word (zrqHMkrJGwE_maxres1).
19. The egg's pattern is not one generic egg: each frame shows a different pattern (lava cracks, brown-red bands, red with gold "glyph" bands, blue glyphs). It looks tied to the zone or the animal (Interpreted).
20. At the end the egg **bursts into a white flash** (allthings 5097215278-7: [1 in 210] egg breaking in a white explosion).

### E. The animal card and the banner
21. **Animal card** (full screen, still in the world): the animal at the centre with light rays and gold confetti; at the top, the NAME big in white with a dark outline ("CHICK EMPEROR"); under it, the rarity small ("Ethereal"); at the bottom, earnings "+$60T/s", the size word ("HUGE" in purple), and "CLICK TO CONTINUE" (HLMv5EOjbPw_maxres2). One frame shows "GIGANTIC" in red under a Ruby (pink-red) elephant (0-oagYzQzpM_maxres1).
22. **YOU CAUGHT banner** (back in the overworld, top centre, about 45% of screen width): a mint-to-cyan gradient plate with a thick dark outline, and a big glossy green clover overlapping its left edge. It has three centred lines: "YOU CAUGHT" (small, cream), the full name (mutation + size + animal, e.g. "SILVER MASSIVE WEREWOLF"), and "1 in 7,827". **The mutation word is drawn in its own material**: "SILVER" in silver-grey letters, "RAINBOW" in rainbow letters. A rainbow catch's banner has a purple top strip (crops in board4).
23. **The luck tag is a small tilted italic word on the banner's top-right corner**: "NICE LUCK!" or "INSANE LUCK!", in white with a teal outline, smaller than the name line. Seen: NICE LUCK! on 1 in 1,400, 1 in 1,550 and 1 in 7,827; INSANE LUCK! on 1 in 6,541 (rainbow) and 1 in 125,059. "AMAZING LUCK!" was not seen in any frame.
24. Placed animals carry stacked nameplates over their heads: mutation (rainbow letters) / name (rarity colour) / size / $ per second (ozMAXGgbt1I_maxres3).

### F. What creators sell (titles and thumbnails)
25. Thumbnails put **the luck number** ("Luck x311,040", "x1 > x1,000,000", "100X LUCK") or **the odds** ("1 in 61,800", "1 IN 11M!", "1 in 4,893,458", "1 in 9.000.000.000", "0.01%", "0.00001% CHANCE") in giant type. Titles: "LUCKY X311,040", "INSANE LUCK", "MAX LUCK", "ONLY GLITCH DICE", "I Got the SAME 1 in 23,306 RUBY MASSIVE Griffin TWICE". The two numbers the game shows (multiplier and 1-in-N) are exactly what players brag about.
26. **"RUBY EMPEROR!" cutscene: not found** in any frame or page. "Emperor" appears as part of animal names ("CHICK EMPEROR", "Peacock Emperor"), so the guide's line may describe an Emperor-named animal's reveal. Unverified.

## INTERPRETED (mine, not seen)
- The counter has two sizes of drama. At low values it is a small HUD label. Once the value is big it is promoted to a centre-screen headline. The headline is a bigger number, a rainbow fill, coloured clovers and impact effects behind it. Growth in **size** is the main signal; the rainbow fill shows up as early as x48, so it may depend on the dice tier or gun skin rather than the value (C7KLUSwyBjg had a purple screen tint, possibly a skin). Unresolved without video.
- The climb is readable because **each die says its own number out loud** (the xN pop) before it merges into the total. The player sees the multiplication happen, not just the result.
- **NICE/INSANE LUCK! does not track the final odds alone** (INSANE on 1 in 6,541 but NICE on 1 in 7,827). It may track the luck roll, the mutation, or odds relative to the zone. Needs video.
- Every quality axis has a **word + colour** of its own (size: BIG green, LARGE blue, HUGE purple, GIGANTIC red; mutation: SILVER silver, RAINBOW rainbow letters; rarity: small coloured word). The result is a stacked name ("SILVER MASSIVE WEREWOLF") that reads like a grade.
- The odds are shown three times (egg bracket, banner line, creator thumbnails). "1 in N" is the game's universal measure of how good a result is.

## Not obtained / next step
Timings (dice interval, egg shake length, card hold) need storyboards or video. Retry `yt-dlp ... -f sb0` on C7KLUSwyBjg, NyGnPTFjzh0, OuO22GH6tBk, zrqHMkrJGwE and wcJk8T3kVq8 when YouTube stops asking for sign-in. Those five have the climb on screen at 50-75%.
