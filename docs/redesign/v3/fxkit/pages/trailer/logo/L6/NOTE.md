# L6 THE ABYSS GLOW (brief 196, direction 6)

**What it is:** DREADTIDE in hand-built polygon pixel letters (no font). Each letter has a navy face, glowing CALAMITY-teal water filled about 2/3 of the way up inside it (with a foam line on top and a teal inner-glow line), a 2 px gold bevel rim and a 2 px ink outline, plus a 6 px stepped navy extrude. DREAD arches over TIDE. A gold TRIDENT rises behind the word as the symbol, with its shaft running down into the sea.

**Reveal (3.4 s):**
- 0.0-1.3 s: the lockup shoots up out of black water with a slight overshoot and a splash ring, and spray flies off it. The letters run with water as they clear the surface.
- 1.25-1.6 s: the teal tide floods up inside the letters.
- 1.35-1.9 s: the gold rim lights from left to right and ends on a glow flash.
- Idle: the tide inside the letters bobs, drips fall off the letters, a gold glint sweeps across every 3.4 s and the glow breathes.

**Art size:** 320x180 at x4 (1280x720). Vertical `?v=1` is 270x480 at x4 (1080x1920), with TIDE drawn 1.4x bigger. Nearest-neighbour; pixelgrid.py gives 100% on the 4 px grid. `?t=ms` freezes a frame, `?alpha=1` shows the logo only.

**Palette:**
- Light 1: teal #19D3C5 (hot #96FFF0, foam #E8FFF9)
- Light 2: gold #FFD23C (LEGENDARY), with a highlight and a shadow tone
- Dark: navy #0B1026 and ink

**Files:**
- Page: `index.html`
- Stills: `logo-16x9.png`, `logo-9x16.png`, `logo-alpha.png`
- Videos: `reveal-16x9.mp4`, `reveal-9x16.mp4`
- Frame sheet: `sheet.png`
- Scripts: `shoot.js` (`node shoot.js <dir> stills|film`) and `sheet.py`

**Proud of:** the logo reads in one second at phone-thumbnail size (270x480). The teal water sitting inside the letters is the CALAMITY palette doing real work, not decoration. The rise-and-drain reveal tells the direction's story with no explanation.

**Weak (honest):**
- The top third of each letter is still dark navy. It reads as "abyss", but it is less loud and candy-bright than a top Roblox logo.
- The trident is a plain symbol. It is not as memorable as a kraken eye or a moon.
- In 16:9 the first ~150 ms is almost empty, and while the letters rise the wet sheen and drips look a little grey and busy before the teal floods in.
- The vertical frame leaves the bottom 40% as empty sea.
