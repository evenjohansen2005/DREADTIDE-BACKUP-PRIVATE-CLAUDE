> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Brief 196-LOGO: the DREADTIDE logo, six directions (one helper per direction)

Written 2026-12-16 20:4x UTC by Opus 5.5 (owner entries 196-197). One helper builds ONE direction (the number you were given).

## His words (verbatim, entry 196)
"You can call the game DREADTIDE for now, make sure it looks insanely cool how you present the game name like really cool logo or whatnot."

## What the logo is for
- The last ~3 s of EVERY video (trailer, TikToks) and the game's title. Most viewers will see it on a PHONE, in a vertical TikTok frame.
- It must look like a REAL, top Roblox game's logo at a glance: chunky, confident, readable in 1 second. Not a web page heading. Not "a font with a glow".
- The game: DREADTIDE, a 2D pixel-art pirate game. Dark sea, dread, legend, huge sea monsters, chests that climb in rarity up to CALAMITY. Read `docs/GAME-REFERENCE.md` (first 60 lines) for what the game is.

## ADDED 20:4x UTC (his 198, about the videos: "its trying to be a movie ... This is a roblox game, it has to have a fun voice")
The same applies to the logo: it is a ROBLOX GAME logo, not a film title. Top Roblox game logos are CHUNKY, SATURATED, BOLD, a little playful, with thick outlines, depth/bevel and bright highlights; they pop on a busy TikTok feed. The sea can be dark, but the LETTERS must pop like a game logo. If yours looks like a moody movie title card, push it brighter, chunkier and more fun.

## Hard rules
1. CODE-DRAWN PIXEL ART ONLY. No image-generation AI, no downloaded art, no stock fonts from the web. You may use the game's own font file `docs/redesign/v3/fxkit/pages/shared/jersey25.woff2` (Jersey 25) as a SKELETON to trace, but the result must be hand-built pixel lettering (thick outline, shading, bevel), not plain text. Draw at a LOW art resolution (for example 320x180 art px, or 270x480 for vertical) and scale up by an integer with nearest-neighbour, so every pixel is crisp and matches the game's pixel style. Read the skill `.claude/skills/pirate-art-toolchain/SKILL.md` first.
2. READABLE ON A PHONE: in a 1080x1920 frame the word spans at least 80% of the width; every letter is clearly a letter; thick dark outline (2+ art px); at most TWO colours of light plus the dark outline/shadow. DREAD and TIDE may sit on two lines if that reads better vertically.
3. ONE SYMBOL people remember (your direction says which).
4. Game colours: rarity colours are fixed (COMMON #C8D0DC, UNCOMMON #5CE06A, RARE #4AA0FF, EPIC #B060FF, LEGENDARY #FFD23C, MYTHICAL #FF2E63; CALAMITY = navy #0B1026 + teal #19D3C5 + foam #E8FFF9). Use them on purpose or not at all.
5. Put everything ONLY in your folder: `docs/redesign/v3/fxkit/pages/trailer/logo/L<N>/`. Never touch `src/`, the slice2 page, other helpers' folders or any live artifact. No sound.
6. Read `docs/briefs/ART-DIRECTION.md` and `docs/briefs/HIS-TASTE.md` before drawing. He hates: tidy-but-boring, tiny text, mush, things that read only with explanation, slow dead seconds.

## The six directions (build ONLY yours)
1. **THE WAVE.** DREADTIDE written by a breaking wave: the tops of the letters curl like foam crests, spray flies off the last E. Reveal: the wave rises from the bottom and breaks INTO the letters.
2. **THE KRAKEN.** A tentacle wraps the D and pulls the word down at the end; the kraken's eye glows in the gap between DREAD and TIDE. Reveal: darkness, the eye opens, the tentacle drags the word up into view.
3. **THE ANCHOR-T.** The T of TIDE is an anchor-sword stabbed into the word, cracked teal light leaking from the cut. Reveal: the anchor-sword slams down, the word cracks out from the impact.
4. **THE BLACK MOON.** A black moon (the eclipse) sits between DREAD and TIDE with a thin crimson ring: the MYTHICAL picture becomes the brand. Reveal: the moon slides into place with a heartbeat pulse, the letters light from its ring.
5. **THE WOODBLOCK.** A carved crimson-and-bone print, like an old pirate WANTED poster / woodcut. Reveal: the print is stamped onto the screen with a slam, ink settling.
6. **THE ABYSS GLOW.** Navy letters with a teal inner glow and a gold rim, rising out of black water (the CALAMITY palette as the brand). Reveal: the letters rise out of the sea and drain water off their edges.

## What to deliver (in your folder)
- `index.html`: the logo on a canvas, code-drawn. `?v=1` shows the vertical 1080x1920 frame, default is 1280x720. `?t=<ms>` freezes the reveal at a time; it plays the reveal on load and then holds the final logo with a SUBTLE idle (a shimmer, a drip, a pulse, never busy).
- `logo-16x9.png` (1280x720) and `logo-9x16.png` (1080x1920): the final logo on its background (dark, so it can end any video).
- `logo-alpha.png`: the logo alone on a transparent background (for overlays).
- `reveal-16x9.mp4` and `reveal-9x16.mp4`: the reveal, 3.0-3.5 s, 30 fps, H.264 yuv420p. Film with Playwright (frame dumps, then `ffmpeg -framerate 30 -pattern_type glob -i 'f*.png' -vf format=yuv420p -c:v libx264 -crf 18`). Chromium and Playwright are pre-installed: `require('playwright')`, `chromium.launch()`.
- `sheet.png`: the reveal at every 250 ms with the time printed under each frame, so it can be judged without playing.
- `NOTE.md` (short): what you made, the art resolution and scale, the palette, what you are proud of, what is weak (be honest; he wants weak things called out).

## Check before you finish
- LOOK at `logo-9x16.png` scaled down to 270x480 (a phone thumbnail). Can you read DREADTIDE in one second? If not, fix it.
- Does it look like a real game logo or like a heading? If a heading, push it: bevel, depth, chunkier letters, an emblem, a slight arc or perspective.
- Pixel crispness: no blurry scaling, no anti-aliased edges in the art (the idle glow may be soft only if it stays outside the letters).

Report back in under 150 words: the paths, the art size, one line on the look, and the honest weakness.
