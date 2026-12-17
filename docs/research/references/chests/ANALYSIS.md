# What makes a pixel chest feel like a REWARD: analysis (brief 133)

Written 2026-12-16 16:50 UTC by the brief-133 research helper (Opus 5.5). Corpus: 867 images from 191 pages (fandom wikis for Gungeon, Terraria, Isaac, Shovel Knight, Pixel Dungeon, FF, Zelda, Dead Cells, Stardew, Skul, Moonlighter; 200+ itch.io packs; OpenGameArt). Out of those, 127 chest tiles were cut out and placed on the boards. Sources: `sources.md`.

Boards (this folder; every tile is labelled with its source):
- `board-best-20.png`: his reference first, then my 20 strongest, all at the same height, nearest-neighbour.
- `board-tier-families.png`: one chest language across rarities, one row per family, lowest tier on the left. **The most important board for us.**
- `board-open-overflow.png`: open chests with treasure.
- `board-frontal-icons.png`: front-view reward icons like his (49 tiles).
- `board-big-detailed.png`: large chests of 48+ art px.
- `board-game-chests.png`: chests inside game scenes and UIs, with a character or HUD for scale.

## 1. His reference, measured
`owner-ref-173.png` (the left chest): about **32x32 art px** (115 screen px at about 3.6x, not an integer scale, so it was measured after a BOX downscale to 32 px). It has **about 29 significant colours**. **16% of its pixels are bright saturated gold**, and a lot more are ochre/brown gold. **Jewel hues: red, green, pink, plus white/ice-blue diamonds**, so 4 in practice. The outline is a dark warm brown (#693536 after the downscale; about 1 art px). It is **frontal and symmetric** (78% mirror match: the box is symmetric and the jewels are not). The treasure fills the gap between a raised lid and the base and rises about 25% of the box height above the base rim. The gap behind the treasure is dark brown, which makes the jewels pop. A red gem sits on the centre axis of the lid, and a gold keyhole plate sits on the same axis below.

Its composition is the thing to learn from. The lid is drawn **frontally, floating above the base**, not tilted back in perspective, so the treasure is seen **straight on, as a horizontal band of jewels**. Everything reads in one glance at 32 px.

## 2. Best 20, measured
"scale" is the screen px per art px in the source image. Bright gold = hue 38-62°, saturation > 0.55, value > 0.6 (ochre or dull "gold" does NOT count). Jewel hues = hue families that cover at least 0.6% of the pixels. The outline is the most common dark (lum < 75) edge colour; "dark edge %" = the share of silhouette edge pixels that are dark. Symmetry = the share of pixels that match their mirror. Rise = how far the treasure peak sits above the base rim, as % of the box height; it was **estimated by eye** from the board, while the other columns were computed by script (`measure.py` in the scratchpad).

| # | chest | art px | sig. colours | bright gold | jewel hues | outline | dark edge % | sym % | treasure rise | lid inside |
|---|---|---|---|---|---|---|---|---|---|---|
| REF | owner 173 | ~32x32 | 29 | 16% | red, green, pink (+white) | #693536 ~1px | low (JPEG) | 78 | ~25% | dark brown |
| 1 | tattuattor royal open, jewels | 26x29 | 43 | 5% | red, green, cyan, blue (+pearl white) | #22222a 1px | 38 | 80 | ~15% above, plus pearl strands **hanging 20% down the front** | dark red-black |
| 2 | tattuattor royal open, crown | 28x30 | 39 | 13% | red, cyan | #030102 1px | 100 | 80 | **~35%** (crown + sparkle) | dark |
| 3 | nirox123 HD open, jewels (watermarked, likely AI-assisted) | ~128x117 (HD) | n/a (painterly) | 9% | red, green, cyan, blue, purple, pink (6) | #1e1c1a | 23 | 17 (3/4 view) | ~35%, spills over all sides | dark |
| 4 | kibyra open gems | 22x19 | 21 | 12% | red, green, blue | #000000 | 12 | 69 | ~15% | dark |
| 5 | negraa large open | 32x29 | 71 | 20% | green, cyan, pink | #3b3417 | 8 | 26 | ~30%, spills out sideways | dark with white frame |
| 6 | runz-store gold open | 37x34 | 10 | **30%** | red (lock gem) | #333333 1px | 78 | 46 | ~0% (looks EMPTY) | brown |
| 7 | shawnyao open coins | 40x44 | 31 | 15% | none | #36190e 1px | 76 | 61 | ~25% coin mound | very dark |
| 8 | pixel32-assets gold open | 22x28 | 54 | 7% | red, green, pink | #5c2e24 1px | 27 | 38 | ~40% (loot flies up out of it, sparkles) | dark |
| 9 | russelldoss T3 gold open | 26x27 | 12 | 25% | red, cyan, pink | #16141e | 21 | 79 | ~10% | dark |
| 10 | bdragon1727 open gold | ~100x94 (painterly) | 25 | 13% | red, pink | #000000 1px | 88 | 14 (3/4) | ~30% | dark red |
| 11 | coffeeguy Pixel Loot big (closed) | 33x28 | 158 (texture) | 8% | red | #49392d 2px | 75 | 49 | closed | n/a |
| 12 | pixmint royal (closed) | 57x50 | 66 | 18% | red | #24030c 1px | 82 | 21 (3/4) | closed | n/a |
| 13 | Gungeon A red (closed) | 37x30 | 23 | 7% | red | #3d0100 | 42 | 99 | closed | n/a |
| 14 | Gungeon S black (closed) | 39x30 | 12 | 0% | none (horns + skull) | #0a090c 1px | 69 | 97 | closed | n/a |
| 15 | Shovel Knight king chest | ~36x31 (4x) | 14 | 18% | cyan, pink | #422424 thick | 100 | 92 | crown is the front | n/a |
| 16 | Terraria golden | 14x13 | 11 | **59%** | red, green, cyan, pink (inlaid) | #4d2d08 | 46 | 88 | closed | n/a |
| 17 | Isaac mega chest | 38x28 | 14 | 27% | red | #53352b | 30 | 96 | closed | n/a |
| 18 | mimicmart legendary | 26x24 | 8 | 13% | red | #841e26 | 22 | 100 | closed | n/a |
| 19 | bdragon1727 red-gold | ~91x80 | 17 | 16% | red | #000000 1px | 100 | 18 (3/4) | closed | n/a |
| 20 | tattuattor iron open, coins | 28x30 | 43 | 5% | green | #030102 1-2px | 80 | 80 | ~10% | dark |

Weak and low tiers, for contrast (same script): Gungeon D brown 0% bright gold and 0 jewel hues. Isaac wooden: 0% / 0. Terraria wood: 14x11, 0% / 0. mimicmart common: 8 colours, 0% / 0. russelldoss T1: 3% / 0. Pixel Dungeon chest: 14x12, 7 colours, **0% bright gold** (its "gold" is dull ochre). Terraria gold chest: **0% bright gold**, also dull ochre.

What the numbers say:
- **All the open winners have a dark interior.** Bright gold is moderate, about 13-25%. The chests with the most bright gold (Terraria golden 59%, runz 30%) read as flat yellow blocks, not as treasure.
- **Jewel variety separates "reward" from "container".** The low tiers have 0 jewel hues. Every open chest that wins has 3 or more.
- **Frontal symmetric chests measure 78-100% mirror.** The 3/4 painterly chests (nirox, bdragon, pixmint) measure 14-21%. They look rich, but they read less like a 2D icon and more like a render (see section 5).

## 3. The 10 rules (each backed by tiles on the boards)
1. **Gold is the FRAME, not the body.** Put bright saturated gold on the bands, corners, rim, lock and lid edge (about 13-25% of the pixels), over a deep body colour: dark red, walnut, purple or black. Boards: REF; best-20 #1, #2, #12, #13. Counter-examples: Terraria golden (#16) and runz (#6), where all-gold reads flat.
2. **The interior and the lid inside are near-black.** The treasure only pops against darkness. Every open chest on `board-open-overflow.png` does this (tattuattor, shawnyao, russelldoss, kibyra, REF).
3. **The treasure must break the silhouette.** Peaks should rise 25-40% of the box height above the rim, and the best chests also **drape over the front edge** (pearl strands, coins sliding down). Boards: best-20 #1, #2, #3, #5, #8. Counter-examples: runz #6 looks empty and russelldoss T1-T5 rise only about 10%.
4. **At least 3 jewel hues plus white.** Use red + green + blue/cyan (+ purple), with 1-px white glints, inside a gold or coin mass. REF has 4; tattuattor jewel 4 + pearls; nirox 6. Gems are hue islands of 2-4 px with a 1-px highlight, not flat dots.
5. **One hero element on the centre axis.** A lid gem, a gem lock, a crown or an emblem: REF's red lid gem, Shovel Knight king's cyan gem, pixmint royal's lock gem, Gungeon A's emblem, tattuattor's crown. It gives the eye a target and is where a tier upgrade lands.
6. **A chunky silhouette with a 1-px near-black (tinted) outline.** Make it about as wide as it is tall (w:h 1.0-1.3), with a domed or heavy lid, corner caps and little feet (coffeeguy big #11, Gungeon A/S, pixmint). Measured outlines: #030102, #22222a, #24030c, #3d0100. Tint the outline toward the body colour; avoid flat 50% grey.
7. **For the UI icon, draw it frontal and symmetric.** Draw the lid floating frontally above the base so the treasure is a readable horizontal band (REF, tattuattor, kibyra, russelldoss). The symmetric frontal chests measure 78-100% mirror. Save 3/4 view for a cinematic hero moment, if at all.
8. **Tiers keep the silhouette and ADD an element per step.** Palette is not enough. Example ladder: plain wood > iron bands > gold trim > gem lock > gems on the lid > crown/horns > glow and particles. Boards: Gungeon D>S (A grows a curled lid and emblem, S gets horns and a skull, rainbow gets a new material), Shovel Knight wood>fancy>red>big>king, tattuattor wood>iron>royal>jewel. Counter-examples: mimicmart common>legendary and russelldoss T1-T5 are pure palette swaps: the same box and the same coin mound in five colours, so legendary is not visibly *more*.
9. **Shine is drawn in.** Add 1-3 white sparkle crosses (+) or 1-px glints on the gold and gems: tattuattor royal, shawnyao, russelldoss, pixel32 gold. At 30 px this does more than any gradient, and it can twinkle in animation.
10. **Size and colour budget.** Draw the icon at 26-40 art px and show it at an integer scale (x4-x6). A hero/reveal chest can be 48-64 px, but only with clusters of 2 px or more (pixmint 57x50, coffeeguy 33x28 at 5x). Keep 25-60 significant colours, and 3-4 shading steps per material. More than that turns painterly: nirox/bdragon have thousands of colours and stop reading as pixel art.

## 4. What the weak ones do wrong
- **Dull "gold".** Ochre/olive yellow at low saturation (Terraria gold chest and Pixel Dungeon chest both measure 0% bright gold) reads as brass or wood, not treasure.
- **Palette-swap tiers.** mimicmart (8 colours per chest) and russelldoss change only the hue, so a higher tier is not visibly *more*.
- **Empty or flat open chests.** runz's open chest shows a brown interior and a thin coin line; negraa's middle frame is open and empty. An open chest without a mound above the rim reads as "nothing inside".
- **No outline or low contrast.** Isaac wooden and Terraria wood sit at 24-31% dark edge and melt into the background.
- **Too small or blurred.** Terraria's 14 px chests are fine in-world but too small for a reward icon. Several wiki images are smoothed upscales, which is the mushy look to avoid.
- **Painterly or 3/4 "HD" chests** (nirox, bdragon, foozle "elegant", FF renders) look rich in isolation. Against true pixel icons they read as semi-3D renders, not 2D pixel art.

## 5. Note for the "is it really 2D?" question (owner, after entry 173)
Every tile that reads as unmistakably **2D pixel art** shares four traits:
- flat frontal (or near-frontal) view;
- a 1-px tinted dark outline;
- hard-edged clusters with no gradients;
- 3-4 tones per material.

Rotated 3/4 boxes with smooth gradient shading (nirox, bdragon, pixmint's 3/4 lids) drift toward "painted render". Get the drama from rules 3, 4, 8 and 9 (spill, jewel variety, added elements, drawn sparkles), plus scale and animation, not from perspective or soft shading.

## 6. Three that beat his reference, and why
1. **tattuattor royal open, both versions** (crown, and jewels with pearls): the same frontal 1-px-outlined language as his, but with a crown that rises about 35% above the rim, pearl strands hanging **over the front of the box**, a dark red interior and white sparkle crosses. It reads as overflowing at 28 px.
2. **nirox123 HD open jewels**: the most abundant. It has 6 jewel hues, gold coins and chains spilling over every edge, and a dark interior. Caveats: it is 3/4 and painterly (not our 2D target), it is a watermarked sample and is likely AI-assisted. Take the **density of the spill** from it, not its rendering.
3. **pixel32-assets gold open (jackpot frame)**: the loot leaves the chest. Items and sparkles hover above the open lid, so the "reward" extends past the silhouette, which is ready-made for an animated reveal. Close behind it: shawnyao's coin mound framed by a near-black interior.

Provenance caution: several itch packs say they are AI-assisted or AI-generated, or look it: limitation "generated by AI", stationsupply "AI-assisted pixel art", and probably runz-store, kibyra and nirox123. They are study material for composition only.
