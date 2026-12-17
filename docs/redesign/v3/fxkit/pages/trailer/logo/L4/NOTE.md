# L4: THE BLACK MOON

**What it is:** DREADTIDE in chunky hand-built pixel letters with a black eclipse moon and a crimson corona between DREAD and TIDE. Horizontal it's one line (DREAD, moon, TIDE). Vertical it's two lines with the moon between them, and DREAD and TIDE each sit on a slight arc. Reveal (3.3 s): a blood moon fades up, the black moon slides over it, a diamond-ring flash fires, then TOTALITY gives a heartbeat (lub, a shockwave and a 2 px shake). On the dub, light runs out from the ring and lights the letters. The logo is held from 2.05 s. Idle: a slow double heartbeat in the corona, a glint sweep across the letters, and the bead twinkles.

**Art resolution and scale:** 320x180 x4 (1280x720) and 270x480 x4 (1080x1920). Every pixel is set per pixel in a buffer and scaled up by nearest neighbour. The letters are traced from Jersey 25 as a skeleton and then rebuilt as pixels: an emboldened stem, a 2 px dark outline (inner square ring plus outer cross ring), a 5-6 px extrusion and a bevel.

**Palette:** two lights, bone (#FFF8EC to #A68A6C) and MYTHICAL crimson (#FF2E63, plus #FF8FA8 highlight and #C0154A to #2A0514 shades). Darks are near-black navy and plum.

**Change in this pass (Roblox push, brief addendum 20:4x):** the letter faces were pale bone with a thin crimson rim, which read as a moody film title card. They are now Roblox two-tone: bone top half, hot crimson bottom half, a pink seam between them, light on the top and left edges, shade on the bottom and right edges, and a darker crimson extrusion so the face pops off its block. All outputs were re-rendered.

**Proud of:** the moon is the symbol and it works as a single glyph. At 270x480 DREAD and TIDE read instantly. The reveal has a real beat (the eclipse, then the heartbeat, then the light).

**Weak (honest):**
- The outline is 2 art px. Top Roblox logos use a fatter, rounder black outline plus a white or coloured outer stroke. This one is still a little thin and "pixel-game" rather than "Roblox thumbnail".
- The background is very dark, and on the bottom half the glow and corona share the letters' crimson. On a busy feed the moon's ring and the letter bottoms compete slightly.
- In the 9x16 frame the reflection on the water and the empty lower third are dead space.
- The letterforms are Jersey 25's square shapes. There is no custom swash, tilt or perspective, so it is bold but not very playful.

**Files:** index.html (`?v=1` vertical, `?t=<ms>` freeze, `?bg=0` alpha), logo-16x9.png, logo-9x16.png, logo-alpha.png, reveal-16x9.mp4 / reveal-9x16.mp4 (3.33 s, 30 fps, H.264 yuv420p), sheet.png (every 250 ms). Rebuild with `node shoot.js <tmp> stills`, `node shoot.js <tmp> film`, ffmpeg per the brief, then `python3 sheet.py <tmp> sheet.png`.
