# RESEARCH: 3D-to-pixel characters (direction "threed", 2026-12-14)

Searches used neutral words only (no project name, no person, no key). What each source says is marked SEEN (read in a search result) or
KNOWN (from my own memory of the source, not re-read today; check before quoting).

## Sources and what I take
1. **Dead Cells: 3D models rendered to sprites.** SEEN in search summaries: the team builds the hero and monsters as 3D models and renders them to
   2D sprites with a home-made tool; one artist did models and animation; the reason given was to change an animation or an outfit without
   redrawing every frame. KNOWN: the export is tiny, has no anti-aliasing, and also writes a normal map so the game can light the sprite.
   - https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-dead-cells (archive index: https://gamedeveloper.com/program/gama-archive)
   - https://80.lv/articles/case-study-dead-cells-character-art-pipeline
   - https://80.lv/articles/interview-with-the-developers-of-dead-cells
   TAKE: skeleton + keyframes + render at the final size with one sample per pixel. One animation serves every outfit, enemy and boss.
   NOT TAKEN: their lean 6-head body. At our size a face needs a big head (see `styles.png`).
2. **Edges from depth and normals, toon bands instead of palette snapping.** SEEN: a developer blog finds edges by comparing depth and normals of
   neighbouring pixels, and reports that snapping every pixel to the nearest palette colour is hard to control, so cel bands per material are better.
   - https://thecodecofficial.github.io/Blog/PixelArt/
   - https://forums.unrealengine.com/t/theory-behind-a-2d-pixel-art-look-in-a-3d-game/1293735 (SEEN: "a generic toon outline plus pixelization looks super messy")
   TAKE: four fixed tones per material from a hand-tuned ramp; an outline that is exactly one pixel and sits OUTSIDE the shape; inner lines only where
   two different parts meet with a depth gap, drawn in the darker part's own dark tone (not black).
3. **Slice Back devlog** (a small team copying the Dead Cells method). SEEN in results: https://atomic-kraken.itch.io/slice-back/devlog/94965/behind-the-scenes-pixel-art-in-unreal-engine-4
   TAKE: the method is repeatable by a small team; the hard part is the look, not the maths.
4. **Guilty Gear Xrd (3D that reads as drawn).** KNOWN, not re-read: animation on held key poses instead of smooth in-betweens, per-frame hand corrections,
   faces and shadows steered by hand. TAKE: snappy keys (hold, then jump), faces never left to the light: ours are stamped pixels.
5. **Paper-doll pixel systems** (LPC / Universal sprite generator, Stardew's layered farmer, Terraria armour). KNOWN: every item is redrawn for every
   frame and direction, and each item is split into "behind body" and "in front of body" pieces to fake overlaps. TAKE: that split is the fallback for
   Roblox layers (see NOTES, Roblox plan). It is exactly the cost this direction avoids at authoring time.
6. **Roblox limits.** SEEN: EditableImage must be switched on per experience, uses a lot of memory (a developer hit the budget at 5 or 6 images of
   1024x1024), and only loads assets the experience owner owns.
   - https://create.roblox.com/docs/reference/engine/classes/EditableImage
   - https://devforum.roblox.com/t/failed-to-create-empty-editableimage-that-was-requested-due-to-reaching-memory-budget-limits-error/3490799
   NOT FOUND today: the upload size cap. I assume 1024x1024 per image (KNOWN, check before building).
7. **The reference game** (`docs/research/2026-12-14-anime-pixel-legends-art.md`, read; two sprites looked at). 60-pixel chibis, 2.2 to 2.5 heads,
   black outline, three tones, one still pose. TAKE: the chunky chibi read, a big head, a big weapon. BEAT: motion, worn gear, body types, enemies
   that are not recolours. See `vs_reference.png` and the honest verdict in NOTES.
8. **Owned-feeling characters in gacha and idle RPGs.** KNOWN: the worn piece changes the silhouette, the top tiers add an effect that leaves the
   body, an "awakened" form is a bigger outline. This matches the design document's ladder (trim, silhouette, motion, loop, living part), which
   `rarity.png` follows.

## What the research changed in the build
- Stamped faces, emblems and teeth came from points 2 and 4: light must never decide a face.
- The control picture "X raw 3D" in `styles.png` exists because source 2 warned that plain toon + pixelate looks messy. It does.
- The Roblox plan has two routes because of point 6: sheets are safe, EditableImage is exact but depends on a setting and a memory budget.
