# Techniques to use (how characters like these are really built; researched 2026-12-13)

## Shading that reads as anime AND as 3D
- EEVEE: BSDF > Shader to RGB > a ramp gives exact control of the tones (EEVEE only). Cycles: the Toon BSDF (Size = how much is lit,
  Smooth = edge softness). Or our own: flat passes from Cycles and the toon shading done in `crew3/comp.py`, which also lets the page relight.
- FACES are the known weak point of toon shading: raw normals give ugly shadow shapes on noses and cheeks. Two cures used in
  production: (a) give the face the normals of a smooth ball (`data_transfer(data_type='CUSTOM_NORMAL')`), (b) a face shadow map
  (a texture that says where the shadow edge sits for each light angle, as in Genshin Impact).
- Outline: inverted hull = Solidify with flipped normals and a second, back-face-culled dark material; a vertex group varies the
  line weight (thin on the face, heavier on the silhouette). This is the one outline that also works in Roblox.
- Hair highlight: a band fixed to the view, not a physical highlight.

## Building form without a sculpting hand
- Start from the base meshes. Reshape with a proportion armature or a lattice.
- Add mass as clay: join shapes, voxel remesh into one surface, smooth, then QuadriFlow for clean quads. Remeshing throws away UVs
  and weights, so it happens BEFORE unwrapping and rigging.
- Clothing: duplicate the body's faces, Shrinkwrap with an offset, Solidify. Hanging cloth: cloth simulation over the body, then freeze.
- Hair: one curve per lock with a bevel profile and a taper; build the big mass first.
- After rigging: Corrective Smooth after the Armature modifier relaxes elbows and shoulders.

## What the official versions teach (principles, not designs to copy)
- Small figures (WCF, about 3 heads tall; Thousand Storm) keep ALL the identifying detail and compress the proportions.
- Pirate Warriors keeps the show's huge differences in body size literal. Odyssey draws manga-style lines into its textures.
- At small size a character survives on three things: one silhouette prop, one hair shape, one dominant colour; and on the crew's
  bodies being very different from each other.
