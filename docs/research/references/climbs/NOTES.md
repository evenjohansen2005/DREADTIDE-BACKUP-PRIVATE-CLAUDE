# R5: The rarity climb, seen frame by frame (brief 129)

Written 2026-12-16 16:46 UTC by a research helper (Opus 5.5). Images are YouTube's public stills. They are for internal study only.

## Boards (all in this folder; each tile is labelled with the video id and the still's position)
- `board_STEP_BY_STEP.png`. Row A: one Starr Drop climbing, all from one 19 s video. Row B: one Lucky Chest climbing, all from one video. Row C: the full Starr Drop ladder from Rare to Ultra Legendary, put together from several videos.
- `board_brawlstars_starr_drops.png`: 20 tiles.
- `board_clashroyale_lucky_chests.png`: 15 tiles.
- `board_gacha_genshin_starrail.png`: 20 tiles.
- `board_roblox_summons.png`: 13 tiles, mostly Anime Vanguards.

## Method, and what changed
- I started with yt-dlp storyboards, using the method from brief 125. The first fetch got `HTTP 429 Too Many Requests`. The coordinator then reported that YouTube's bot check was blocking storyboards, so I stopped. I did not use cookies or switch player clients. yt-dlp's flat search also returned 403 after the first two queries.
- Route used instead: I found video ids with a web search restricted to youtube.com. For each id I downloaded only `i.ytimg.com/vi/<id>/maxresdefault.jpg` plus `maxres1/2/3.jpg` (hq1/2/3 as a fallback). Downloads ran one video at a time with at least 30 s between videos. Scripts are in `/tmp/claude-0/s/856526756403/scratchpad/r5climbs/`: `stills.sh` fetches, `board.py` builds the boards, and `spec_*.txt` lists what each board holds.
- **Timing caveat.** `maxres1/2/3` are YouTube's automatic stills at about 25, 50 and 75% of the video. `maxresdefault` is the uploader's own thumbnail, so it is often a composite or has been edited. Every time on the boards is an ESTIMATE. A time in seconds appears only where yt-dlp had already given the video's duration. Without storyboards there is **no frame-level timing**: I could not measure how long a step lasts.
- Portrait Shorts come letterboxed inside 1280x720. I cropped the centre 405x720 column. Sizes below are estimated from these crops, so treat them as rough.
- 63 videos were tried and 59 had stills (4 returned 404). 4 stills per video, about 236 images in total.

---

## 1. Brawl Stars Starr Drops (most important)
Videos: pw1kYMoHF6Y "From Rare to Legendary Starr Drop" (9 s), jgLbveuhd_Y "All Starr drops rare-legendary" (26 s), FWe7PK-OLA8 (35 s), _YQzN7nSThU (52 s), pjKabPIBgY4 "ALL Starr Drop Sound Effects!" (40 s, 417k views), I15d3hOBIhE "all rarity starr drops sounds" (31 s), Iom2KTr-8vY "I Got Kaze in Starr Drop Legendary" (19 s), v28096Ty2O4 "Crazy luck" (1.59M views), SZViuVpRHY4, NlbVHUF8Vwg, io83-XRPnIg, mNbCQPd4pPo, mT8b-NK8i5s, 9yR8568k-ow, GRNK-ZuCqII, 586PD8_c4CQ, 5VSYMNaVcMo, coEN8KAzkWE, lOp5-qQ0osc.

### OBSERVED (with frames)
- **The object stays the same object.** It is one six-pointed gold star with a smiley face, centred in the screen. Across Rare, Epic, Mythic and Legendary the star keeps its gold colour. **The whole screen changes colour instead**: Rare is green, Super Rare blue, Epic purple, Mythic red, Legendary yellow-gold, and Chromatic (an older top tier) a red, yellow and pink gradient (FWe7PK-OLA8 thumbnail). This confirms the colour list that our text notes had marked [unsourced]. Sources: jgLbveuhd_Y 25/75%, pjKabPIBgY4 25/50/75%, Iom2KTr-8vY 25/50%, _YQzN7nSThU thumbnail.
- **Background build.** Every tier has the same layers: a full-bleed colour flood, a faint tiled star pattern, a white glow behind the star that fades out to the edges, and small sparkle stars. Each step changes only the hue. The glow is brightest at Legendary: pw1kYMoHF6Y at 25% shows a white-blue starburst that hides most of the star.
- **Naming.** The rarity word sits top-centre in a heavy italic display font. It is white with a dark outline and a gradient fill tinted to the tier. Its height is about 8 to 10% of the screen (est.). It is the only text at the top. The word changes in place at each step.
- **Upgrade chances meter.** Under the star is the caption "UPGRADE CHANCES" with 4 small rainbow orbs below it. The next orb to be used is drawn larger with a "?" on it. Spent orbs turn dark grey or black (I15d3hOBIhE thumbnail: Rare with all 4 orbs live; Iom2KTr-8vY at 25%: Epic with 1 dark orb and the second orb enlarged with "?"). When the orbs run out, the row is replaced by "Tap to open!" (Iom2KTr-8vY at 50%, Legendary). So **the player always sees how many tries are left.**
- **The face changes expression with the tier.** In the frames we have: the Rare face is a plain smile. Super Rare is a grin (_YQzN7nSThU composite). Epic and Mythic show a wink in two frames. A **"wow" open-mouth face with closed happy eyes** appears at the Mythic hit (jgLbveuhd_Y at 75%), at Legendary (pw1kYMoHF6Y at 25%) and on the Ultra Legendary pearl star (mNbCQPd4pPo). The same tier can show different faces in different frames, so the face is probably animated during the step. That is an interpretation.
- **Later steps are bigger.** At the Mythic hit (jgLbveuhd_Y at 75%) the star fills about 90% of the screen height, against about 55% at rest (est.). Radial speed lines in white and blue burst outward, so the camera seems to punch in. At the Legendary hit (SZViuVpRHY4 thumbnail) the star **drains to white with a grey outline**, a wink face appears, and the background splits into a **rainbow sunburst** of rotating wedges in yellow, cyan and pink. No other tier shows a multi-colour background in our frames.
- **Above the top (Ultra Legendary, the newest tier).** Every pattern breaks here. In io83-XRPnIg the star itself stops being gold: **each facet is a different hue** (rainbow), the face is a glossy rainbow orb, the word "ULTRA LEGENDARY" has a rainbow gradient fill, and the background is radial rainbow spokes. In mNbCQPd4pPo it is a pearl or iridescent white star on a white-out. In mT8b-NK8i5s and NlbVHUF8Vwg a **white crystal star with a new face** (blue glowing eyes, fangs) appears under the word "ULTRA". Above the top, **the object itself changes material**, not just the background.
- **The tier's payoff card** (Iom2KTr-8vY at 75%) reads "NEW BRAWLER! KAZE" on a rainbow-to-purple gradient, with the subtitle "1/1 Ultra Legendary Brawlers".
- Seasonal skins replace the star with a dark, themed star but keep the colour flood. Examples: SUPER RARE as a dark-blue star with a demon face (GRNK-ZuCqII), and RARE as a dark-green star (9yR8568k-ow).
- **Not captured: a tap that does not upgrade.** No still shows the moment a tap fails. The only evidence is the spent orbs: a dark orb is all that is left of a used chance.

### INTERPRETED
- The colour is the message. A player knows the tier from a corner of the eye before reading the word.
- The orb row turns each tap into a small gamble with a visible budget. "?" means "this one might upgrade".
- The two highest steps get **new kinds** of effect, not just more of the same effect: zoom and speed lines at Mythic, a white-out and rainbow at Legendary, and a new material for the star at Ultra.

### Players
- 586PD8_c4CQ shows a Reddit post titled "We should also get Ultra Legendary Stardrops". Players asked for a tier above the top before it existed, and Supercell later added one (Ultra, seen in io83-XRPnIg and mT8b-NK8i5s).
- Video titles: "Crazy luck" (1.59M views), "I UNLOCKED THE SECRET ULTRA DROP... THIS WAS INSANE!", "MY RARE STARR DROP TURNED INTO A LEGENDARY STARR DROP". The words players use are about the **climb itself** ("turned into"), not about the item.
- Text sources (topuplist, sportsdunia, via search) say Legendary often pays a Star Power and players feel let down. TimeSaver says "most players tap through them on autopilot". These are opinion pieces and were not checked against frames.

---

## 2. Clash Royale Lucky Chests / Lucky Drops
Videos: KGWQIeCF6cA (seasonal Lucky Chest, Italian), 3GNKu18lM3Q "Evolution Shard from a 4* Lucky Drop", oszvfIVtKVo "I PACKED A 0.3% CHANCE 5 STAR CHEST", yErHSntLARk "I GOT A FULL EVO FROM A 5 STAR CHEST?!", Hg3_9fKzgG8 "I Opened The 5 Star Lucky Chest", AS1ss_S-fsE, eYIF8jvP5k8, RTyVj266q6w, Vd_MMH5CgR0 "OPENING EVERY RARITY OF LUCKY DROPS", E5lv5wjHdcc, plus four that held no usable frames.

### OBSERVED
- **No rarity word at all.** The tier is shown only as **gold stars added above the chest**: 1 star, then 3 in a row, then 4 in a diamond (1-2-1), then 5 in a 2+3 pyramid. Sources: KGWQIeCF6cA at 25% and thumbnail, oszvfIVtKVo at 75%, yErHSntLARk at 25%, Hg3_9fKzgG8 thumbnail. A child can read it by counting.
- **The background climbs:** 1 star is deep blue with a purple aura around the chest (KGWQIeCF6cA at 25%, 3GNKu18lM3Q at 25%). 3 stars is magenta (oszvfIVtKVo at 75%). 4 stars is a pastel rainbow running pink, yellow, green (KGWQIeCF6cA thumbnail, yErHSntLARk at 25%, 3GNKu18lM3Q thumbnail). 5 stars is **solid gold with gold light shafts rising from below** (Hg3_9fKzgG8). The floor is a checker of rhombus tiles at every tier.
- **Taps left are shown as gold "?" coins** under the chest: 4 on a Lucky Chest, 3 on a 2024 Lucky Drop (eYIF8jvP5k8, RTyVj266q6w). Spent coins become small dark dots (KGWQIeCF6cA thumbnail: 3 dots and 1 coin, at 4 stars). This is the same idea as the Brawl Stars orbs.
- **The upgrade hit:** a **pink-violet smoke puff** bursts around the chest, with sparkles (Hg3_9fKzgG8 thumbnail, at 5 stars). Separately, the chest is **blown out to a pure white silhouette** (oszvfIVtKVo at 75%), which looks like a flash on the tap.
- **The object grows a little.** The chest is about 1.2x wider at 4 stars than at 1 star in the same video (KGWQIeCF6cA, est.; camera framing may account for some of it). The chest model can change too: Hg3_9fKzgG8 at 5 stars shows a purple chest with a "?" lock, unlike the crowned 1-star chest. These may be different chest types, so this is not confirmed.
- **Payout cards** sit on the tier's background: Skeletons x5400 on gold at 5 stars (Hg3_9fKzgG8 at 75%), "Evolution Unlocked! P.E.K.K.A" on purple (yErHSntLARk), and Legendary Wild Card x5 on purple (eYIF8jvP5k8).

### Players
- Hg3_9fKzgG8 carries the creator caption "THANKS CLASH ROYALE... VERY COOL 👍💀" over a **5-star chest that paid Skeletons x5400**, a common card. Gold was later removed from 4 and 5 star chests (our text notes, section 1). The frame is the proof: **a top tier that pays common items is mocked.**
- The title "I PACKED A 0.3% CHANCE 5 STAR CHEST" shows that players quote the odds as part of the brag.

---

## 3. Gacha: Genshin wish and Honkai Star Rail warp
Videos: GAXOlsCYfEI "Wish Animation Difference", xoeIWihGNW0 "Genshin Wish Animations Comparison", Bo6eokTOgV0 "I won the 55/45 Capturing Radiance", QHXEVZkzJA4, YENJFNepz6U, JVBBbKLH9-c, dfdWtqV9Gl4, 4deD8jnuUBU, vH6Py-nxs-A; Star Rail: eiX5oaUgV4I "3 Star, 4 Star & 5 Star Summon Animation", DxkGcrEFYJA "WARP comparison - 5 Star Warp", GhBJyGfvyGI "How to DIFFERENCE 5 Star from 4 Star", KlqmQP-5NzA, ZXjFE44vBfo, Zgtc2011y7A, 1_svTqY8HOU, tp8oPNTY_1c.

### OBSERVED
- **Genshin meteor (GAXOlsCYfEI at 25%, a stacked comparison edit).** At 3 and 4 stars the comet is nearly identical: a small white-blue head with a thin trail, and at 4 stars a faint violet tint in the trail. At 5 stars it is a **large gold sun-flare with a rainbow arc (a halo) beside it**. A creator writes that "The line between 3 & 4 star animations are slightly different ... So far, only the 5 star one is obvious" (xoeIWihGNW0 at 75%). So in Genshin **the small steps barely announce themselves and only the top step is loud.**
- **Reveal burst colour** (xoeIWihGNW0 at 50%, GAXOlsCYfEI thumbnail): a 3-star reveal is a dark blue radial burst with a black item silhouette. A 4-star is a **purple** burst with a black character silhouette. A 5-star is an **orange-gold** burst with the silhouette.
- **Capturing Radiance (above the top).** GAXOlsCYfEI's "RC" row matches the 5-star at the meteor stage. At the next beat (thumbnail), RC shows **a gold column falling straight down** in place of the silhouette burst. Bo6eokTOgV0's thumbnail shows a **prismatic pink and white burst with rainbow rays**, which differs from the normal gold flare. QHXEVZkzJA4 at 50% shows a gold streak captioned "CAPTURING RADIANCE". Interpretation: RC copies the 5-star opening, so the player first thinks "gold", and then **breaks pattern at a later beat** with a different colour and motion.
- **10-pull result row** (Bo6eokTOgV0 at 75%): cards are sorted best first. The gold-framed 5-star card comes first and glows; then purple 4-stars, then blue 3-stars.
- **Star Rail warp.** The door frame behind the mascot is lit **blue (3), purple (4) or gold (5)**. The uploader composite on eiX5oaUgV4I shows all three; its 25%, 50% and 75% stills are blue, purple and gold doors with smoke and the mascot's arms. In DxkGcrEFYJA ("FIVE STAR?" with an arrow pointing at the door) the door is **blue at 0, 25 and 50% and gold at 75%**. This *could* be a mid-animation switch from blue to gold, but the video is a comparison edit. **Unconfirmed**: we need a continuous clip to say for sure. GhBJyGfvyGI subtitle: "The last difference is the music."

### INTERPRETED
- Gacha uses **colour as a pre-signal before the item**, as Hearthstone does. This is a "peek", not a multi-step climb. The only clear mid-animation change we saw is RC breaking away from gold. The Star Rail blue-to-gold switch is still open.

---

## 4. Roblox: Anime Vanguards summons (plus Anime Rangers X and Anime Adventures)
Videos: BN89Da7KMqc (Anime Vanguards Short), ODWmHd71XkQ "This Makes SECRETS TOO EASY...", 9TdpXhlUnAA "Alocard Summon Animation", 42lsnAsssUM "FINALLY GET ALUCARD SECRET", zsQ5zpiK370 "Summoning The 0.01% Shiny Secret", Yu9FKgazM6M "How to get SHINY MYTHICS", m-6PAdq8MT4 "Savior (Moonless) Summon Animation", oFFhF_E2LmI, 2KhV45pSopA (Anime Rangers X), YALKKZvt3nw (Anime Adventures).

### OBSERVED
- **The orb is the cue.** A large glowing sphere sits on the summon pad. In BN89Da7KMqc it is banded pink, yellow and violet, and its result at 75% is "Noruto", rarity "Rare", in small text under the name. ODWmHd71XkQ's thumbnail shows a **red orb** with the word "SECRET!". That thumbnail is edited, so the colour-to-rarity link is **likely but not confirmed** from gameplay stills.
- **The top tier gets its own cutscene with its own name.** Alucard (9TdpXhlUnAA, 42lsnAsssUM): a silhouette in white mist, then a slow push-in on the hat, then a **red magic circle** with the name in large red serif capitals ("ALUCARD") over a magenta-violet sky. The result card follows in a purple room with "(Click anywhere to continue)". m-6PAdq8MT4: a dark scene with a mask lit green.
- "Shiny" is shown as a small tag above the unit name on the result card (Yu9FKgazM6M at 75%). On YouTube it is sold as the tier above the top: "0.01% LUCK!" (zsQ5zpiK370 thumbnail), "SHINY ... MYTHICAL" (2KhV45pSopA).
- **I found no Roblox frame with a step-by-step climb.** No orb visibly changes colour across the stills of a single video. This is a gap.

---

## The pattern across the games (INTERPRETED, built from the observations above)
1. **Keep one object and change the world around it.** Starr Drops and Lucky Chests both keep the object and recolour the **whole screen** per tier. The object grows only a little (about 1.2x on CR) until the high steps.
2. **Show the budget.** Both Supercell games show the remaining tries as a row of "?" tokens that go dark when used: 4 orbs or 4 coins.
3. **Name the tier with one big word, or with a count.** Brawl Stars uses one heavy outlined word at the top at about 9% of screen height. Clash Royale uses only a star count. Neither shows any other text during the climb.
4. **Later steps add a new kind of effect.** Brawl Stars: Mythic adds zoom and speed lines, Legendary adds a white-out and rainbow burst, Ultra gives the object a new material. Genshin: 3 to 4 stars is nearly invisible and 5 stars is a gold flare with a rainbow arc.
5. **Above the top breaks the pattern at a later beat.** Genshin's Capturing Radiance copies gold first, then diverges. Brawl Stars' Ultra turns the gold star itself rainbow or crystal.
6. **The top tier must pay something top.** The frame showing Skeletons x5400 under "THANKS CLASH ROYALE... VERY COOL 💀" is what happens when it does not.

## Gaps (honest)
- No frame-level timings. Storyboards were blocked, and auto-stills land at 25/50/75% only.
- No frame of a **failed** upgrade tap in any game.
- Whether Star Rail's door turns from blue to gold mid-animation, and whether the Anime Vanguards orb climbs, are both unconfirmed.
- A later session could pull storyboards (`-f sb0`) for Iom2KTr-8vY, KGWQIeCF6cA, jgLbveuhd_Y and DxkGcrEFYJA once YouTube stops challenging. Those four would give step durations and the fail moment.
