# Brief 108: VISUAL SWEEP (the art that exists, laid out so the lead can LOOK). Written 2026-12-16 14:40 UTC by Opus 5.5 (owner entry 167).
GOAL: contact sheets + a catalogue of the project's visual work with the owner's verdicts attached, so the lead can study what made the strong pieces work and what is weak. You do not judge taste; you collect, measure and lay out.

## Why (owner, entry 167, his words)
- "Look at the results rather than relying exclusively on previous descriptions." (167)
- "Understand which artistic decisions were intentional and which were accidental." (167)

## Where the visual work is (start here, then search with find for *.png/*.jpg, newest first)
- `docs/*.png` (swarm-best-of*.png, slice-round*, fight-*.png ...), `docs/research/*.png` (dated pictures), `docs/our-pages/` (every page at desk size + ALL.png), `docs/screenshots/`, `docs/reviews/`.
- The fight lab: `docs/redesign/v3/fxkit/pages/fight/lab/` (slice2 = the current fight page; art/seaking = the Lantern Maw, the owner's favourite image; art/deckart; slice2/seas; swarm = the clip library; chest = the chest-reveal lab; picks; boss1).
- Figures: the avatar maker `docs/redesign/v3/fxkit/pages/shared/` (people.js), `docs/redesign/v3/fxkit/pages/shared/builder/gearcheck/`.
- Old 3D/Blender era: `docs/blender/` (renders), `crew-trio.jpg` at the project root.
- Owner verdicts: `docs/briefs/HIS-TASTE.md` (loved / rejected with entry numbers), `docs/DISLIKES.md`, `docs/OWNER-LOG.md` (search the file name or the thing's name).

## Do
1. CATALOGUE: `docs/atlas/sweeps/visuals.md`: a table of the ~80 most important images: path, what it shows, era (3D / pixel / UI), date (mtime), owner verdict verbatim + entry number if any (else "no verdict").
2. CONTACT SHEETS in `docs/atlas/sweeps/visuals/` (PNG, each at most 2400 px wide, every tile labelled underneath with its short path in a legible 14 px+ font; use Playwright or Python PIL, whichever is installed):
   - `sheet-loved.png`: things the owner praised (with entry numbers in the label).
   - `sheet-rejected.png`: things he rejected.
   - `sheet-figures.png`: captain, crew, enemies, bosses at NATIVE size side by side on one neutral background (no rescaling except whole-number 2x for all), so their scale and style can be compared.
   - `sheet-places.png`: backdrops/environments (seas, decks, sky).
   - `sheet-ui.png`: HUD, cards, buttons, pages, typography (crops at native size).
   - `sheet-effects.png`: hits, skills, deaths, chest reveals (frames).
   - `sheet-eras.png`: one representative image per era in time order.
3. MEASURE on 8-12 key images (the captain, a crew mate, an enemy, the Warden boss, the Lantern Maw, a chest, a backdrop, a HUD card): the 8 most-used colours (hex + share), the dark outline colour if any, and the pixel-grid score with `python3 tools/pixelgrid.py <png> x0 y0 x1 y1` (run from `/home/user/Ny mappe`; it reports how much of a crop sits on the 2-screen-px grid; reference values: captain 90%, crates 100%, rejected sculpted chests 37%). Put the numbers in visuals.md.
4. Note facts only: repeated palette families, outline habits, sizes, where styles clash (e.g. two pixel densities in one frame). Label anything that is a judgement as INTERPRETATION.

## Do NOT
Make or edit any art or page. Do not move or delete files. No web. No secrets or env files. No anime-IP topic (owner order). No phone sizes. Servers: 8765 serves docs/redesign/v3 if you need to render a page (start it if down: `cd "/home/user/Ny mappe/docs/redesign/v3" && nohup python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &`).

## Report (under 200 words)
Where the sheets are, the measured numbers in one line each, the 3 strongest facts about the visual identity, what you could not find.
