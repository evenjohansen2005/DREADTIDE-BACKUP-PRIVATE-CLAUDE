# Roblox limits for a rigged figure shown in UI: the research report, kept as it came (2026-12-13)

Made by a research agent from Roblox's own documentation ([D..] = docs) and developer-forum threads ([F..]; staff answers are marked). It is the source
for `07-animation-and-roblox.md`. Nothing here was tested by us in Roblox Studio. Re-check anything marked UNVERIFIED before relying on it.

ROBLOX FACTS FOR A BLENDER CHARACTER IN A 2D-UI GAME (researched 2026-12-13)

Nothing was written to disk. Official text was read from the docs' source repo (Roblox/creator-docs, which create.roblox.com/docs is built from); live pages were spot-checked for D1, D6, D10. "Staff" = DevForum post from a Roblox_Staff account. UNVERIFIED = not confirmed on an official docs page. Source keys are listed at the end.

1. MESH LIMITS
- 20,000 triangles per mesh: "Individual meshes can not exceed 20,000 triangles" [D1]. 10,000 is outdated, though one older official guide still says it [D5].
- Vertices: no cap documented for imported MeshParts. EditableMesh is 60,000 vertices / 20,000 triangles [D3]. UNVERIFIED that 60k applies to imports.
- Above the limit the mesh is decimated, not rejected. Staff: the importer "will simplify any mesh above this count automatically" [F1]; "anything above that's going to be decimated" (Apr 2026) [F2]. UNVERIFIED on docs.
- No per-model total: "no total limit on polygons for the model" [F1, staff]. Objects merged into one mesh count as one mesh [F24, community].
- Size: part dimension max 2048 studs [D23]; the older guide says 2000 units per axis [D5].

2. SKINNING
- Max 4 influences per vertex; bones scale 1,1,1 and rotation 0,0,0; root bone at 0,0,0 with no weights [D1].
- Max bone count: no number documented anywhere. UNVERIFIED.
- Naming: bone names unique; a mesh must not share a name with a bone; bones without weights are dropped unless "Keep Zero Influence Bones" is enabled [D5][D2]. Avoid suffixes such as _joint, _jnt, _bone, _bind, _loc [F3, staff 2020].
- One mesh with all bones ("R1") is supported, including for humanoid NPCs [D4]. Several MeshParts on one skeleton also work: meshes in one Model join when they share joint names [F3, staff]. Import with Rig Type "Custom" [D2].
- Blender export: disable Add Leaf Bones, Apply Scalings = FBX Unit Scale [D22]; don't animate the Armature object, set Simplify to 0 [F3].
- ViewportFrame: parent the rig to a WorldModel (parts "can be animated" but are not simulated) [D11]. Non-Humanoid rigs use an AnimationController with a child Animator [D12]. Play from a LocalScript [F5, community]. The "skinned animation doesn't redraw the viewport" bug was marked resolved May 2021 [F4, staff].
- Delete WorldModels when not shown [D11].

3. TEXTURES
- Docs say "up to 4096×4096", but the same page still says "up to 1024×1024" for UV maps [D6]. Staff, Jan 2026: 4K is live via texture streaming for MeshPart (skinned included), SurfaceAppearance, Decal, Texture; originals stored up to 8K; weaker devices get lower mips [F6].
- Docs recommend 1024×1024 for humanoid characters [D6].
- TextureID is one colour map. SurfaceAppearance overrides it and adds Normal, Roughness, Metalness, Emissive mask [D8][D7]. AlphaMode: Overlay (default), Transparency, TintMask, Opaque (beta) [D7]. One material and one UV set per mesh, UVs in 0-1 [D6].
- Vertex colours import from FBX/glTF ("Ignore Vertex Colors" is off by default) [D2]. Display inside ViewportFrames is UNVERIFIED: one 2026 report says some don't show [F20], and vertex alpha below 1 punches holes [F21]. Bake them into the texture.

4. VIEWPORTFRAME RENDERING
- Lighting is only Ambient (default 200,200,200), LightColor (140,140,140), LightDirection (-1,-1,-1) [D9][D10].
- "No shadows or post-processing effects"; Neon and Glass render "at the lowest quality"; no environment lighting unless a Sky child is added, so metalness looks different [D9]. Colour and normal maps do render [F11, staff].
- ImageColor3 tints and ImageTransparency fades the whole rendered image [D9].
- Transparency: with BackgroundTransparency 1, BackgroundColor3 still bleeds into edges and transparent parts. Closed as "working as intended" Oct 2025 [F13, staff]. Set BackgroundColor3 to your edge colour.
- Redraw: the image "doesn't get re-rendered unless it needs to be"; 128×128 costs about 64 KB as a viewport versus about 20 KB as an image on mobile [F8, Roblox engineer]. Changing children forces a geometry update and redraw; 20 updating at once "will definitely hurt performance" [F9, Roblox engineer]. Low graphics settings may lower viewport frame rate by design [F10, staff]. All UNVERIFIED on docs.
- Render resolution: nothing official. A 2019 community post claims a 1024 px cap per axis [F22]. UNVERIFIED.
- Fog-like brightening with camera distance is "expected behavior" [F12, staff]. Keep the camera close.

5. UNLIT LOOK
- No unlit mode is documented. LightColor 0,0,0 plus Ambient as a flat colour is the community trick, shown for silhouettes [F14]. Ambient white for a textured mesh follows from it, but exact authored colours are UNVERIFIED. Test with a colour chart.
- Don't add a Sky child; it turns on environment lighting [D9].
- Alternatives: SurfaceAppearance emissive mask [D7] (behaviour in ViewportFrames UNVERIFIED), or pre-rendered sprites.

6. ANIMATION
- Animation Editor: ⋯ > Import > From FBX Animation [D24]. Use the same rig, one clip per FBX, at least 30 FPS [D5][D1].
- Keyframes "are interpolated between… without needing to define every frame" [D14], and key times are kept whatever the editor FPS [F16, staff]. A 12-key idle plays smoothly; "at display frame rate" is implied, not stated (UNVERIFIED wording).
- Looping does not blend last to first key; duplicate the first pose at the end [D13]. Looped and Priority (7 levels) can be overridden on the AnimationTrack [D15].
- Must be published to play; a saved KeyframeSequence is local only. Pick the group as Creator for group games [D13]. Since Aug 2025 animations are in the asset-permission system, so another owner's animation works once the experience is granted permission [F15, staff][D16].

7. UI IMAGES AND SPRITE SHEETS
- Upload must be under 8000×8000 [D27]. Before mid-2024, uploads over 1k were downsized [F7, staff]. The 4K rendering list covers 3D instance types, not GUI [F6][D21]. Maximum displayed size for ImageLabel is UNVERIFIED; assume 1024. EditableImage max is 1024×1024 [D26].
- ImageRectOffset / ImageRectSize sprite sheets are officially recommended [D17][D18].
- Open bug: ImageRect sheets slice wrongly on physical Android, iOS and PS5. Staff triaged it; still reported Apr 2026 [F17][F23]. Test on real phones.
- Memory depends only on pixel count; most images need "at most 512x512" [D18]. A 1024² sheet is about 4 MB uncompressed RGBA (my arithmetic, not a Roblox figure).
- Cross-fading two ImageLabels between frames: no precedent found. UNVERIFIED.

8. OUTLINES
- Highlight docs don't mention ViewportFrames [D25]; community reports say Highlights don't render inside them [F18]. UNVERIFIED officially.
- Community workarounds: build the outline into the mesh in Blender, or put a darkened duplicate ViewportFrame behind [F19].
- Inverted hull is plausible because meshes are single-sided unless DoubleSided [D28][D2], and the hull must be skinned to the same bones. No thread confirms it in a ViewportFrame. UNVERIFIED.

9. TRIANGLE BUDGETS
- No official mobile budget for non-avatar characters. Marketplace avatar bodies total 10,742 triangles [D20].
- Docs say draw calls matter more than triangles; their example baseline is "below 1,000 draw calls and 1,000,000 triangles" for a whole scene [D18][D19].

WHAT THIS MEANS FOR A 12,000-TRIANGLE SINGLE-MESH SKINNED CHARACTER WITH ONE 1024 TEXTURE
1. 12k is under the 20k cap, so it imports as one MeshPart without decimation; keep 4 or fewer influences, an unweighted root at origin, and applied transforms.
2. One 1024 texture is inside every limit and is the documented size for humanoid characters; use TextureID and bake lighting and vertex colours into it.
3. In a ViewportFrame use WorldModel + AnimationController/Animator from a LocalScript, LightColor black + Ambient white (verify colours), a close camera, and BackgroundColor3 matched to the edge colour.
4. An animated viewport redraws every frame, so keep few on screen on mobile and destroy hidden WorldModels; for sprite sheets, keep them at 1024 or less and test ImageRect on real phones.
5. An inverted-hull outline doubles triangles (24k exceeds 20k), so make it a second MeshPart on the same skeleton or a lower-poly hull; publish one FBX clip per animation under the game's owner or group.

SOURCES
Official docs
D1 https://create.roblox.com/docs/art/modeling/specifications
D2 https://create.roblox.com/docs/studio/importer
D3 https://create.roblox.com/docs/reference/engine/classes/EditableMesh
D4 https://create.roblox.com/docs/art/modeling/rigging
D5 https://create.roblox.com/docs/resources/beyond-the-dark/custom-characters
D6 https://create.roblox.com/docs/art/modeling/texture-specifications
D7 https://create.roblox.com/docs/art/modeling/surface-appearance
D8 https://create.roblox.com/docs/parts/meshes
D9 https://create.roblox.com/docs/reference/engine/classes/ViewportFrame
D10 https://create.roblox.com/docs/ui/viewport-frames
D11 https://create.roblox.com/docs/reference/engine/classes/WorldModel
D12 https://create.roblox.com/docs/animation/using
D13 https://create.roblox.com/docs/animation/editor
D14 https://create.roblox.com/docs/reference/engine/classes/Keyframe
D15 https://create.roblox.com/docs/reference/engine/classes/AnimationTrack
D16 https://create.roblox.com/docs/projects/assets/privacy
D17 https://create.roblox.com/docs/reference/engine/classes/ImageLabel
D18 https://create.roblox.com/docs/performance-optimization/improve
D19 https://create.roblox.com/docs/performance-optimization/design
D20 https://create.roblox.com/docs/avatar/character-bodies/specifications
D21 https://create.roblox.com/docs/parts/textures-decals
D22 https://create.roblox.com/docs/art/modeling/export-requirements
D23 https://create.roblox.com/docs/reference/engine/classes/BasePart
D24 https://create.roblox.com/docs/art/characters/export-avatar-animations-from-maya
D25 https://create.roblox.com/docs/reference/engine/classes/Highlight
D26 https://create.roblox.com/docs/reference/engine/classes/EditableImage
D27 https://create.roblox.com/docs/cloud/guides/usage-assets
D28 https://create.roblox.com/docs/reference/engine/classes/MeshPart

DevForum
F1 https://devforum.roblox.com/t/3d-importer-full-release/2057539/49
F2 https://devforum.roblox.com/t/new-open-cloud-meshes-decimated-compared-to-ones-uploaded-with-legacy-api/4588202/2
F3 https://devforum.roblox.com/t/skinned-meshparts-are-live/831011
F4 https://devforum.roblox.com/t/skinned-mesh-rigs-do-not-trigger-viewportframe-re-renders-when-animated/934819
F5 https://devforum.roblox.com/t/unable-to-animate-skinned-mesh-in-a-viewportframe/2300826
F6 https://devforum.roblox.com/t/4k-texture-rendering/4316229
F7 https://devforum.roblox.com/t/retaining-high-fidelity-images/3042460
F8 https://devforum.roblox.com/t/viewportframe-release/206476/351
F9 https://devforum.roblox.com/t/can-multiple-updating-viewportframes-cause-performance-drops/387994
F10 https://devforum.roblox.com/t/viewportframes-lower-frame-rate-at-any-graphical-setting/1890028/7
F11 https://devforum.roblox.com/t/viewportframes-do-not-show-surfaceappearances-properly/1477371
F12 https://devforum.roblox.com/t/viewportframe-gets-brighter-as-the-camera-gets-further-away/1785139/23
F13 https://devforum.roblox.com/t/objects-inside-viewportframes-have-colored-borders-when-backgroundtransparency-is-1-causing-poor-visuals/1714449
F14 https://devforum.roblox.com/t/how-would-i-create-a-viewport-model-silhouette-procedurally/1204375
F15 https://devforum.roblox.com/t/sharing-animation-assets-with-connections-and-groups/3892540
F16 https://devforum.roblox.com/t/new-set-custom-framerate-in-animation-editor-beta/392218
F17 https://devforum.roblox.com/t/uirectsize-uirectoffset-does-not-work-properly-on-physical-ps5-or-android/3949642
F18 https://devforum.roblox.com/t/highlight-inside-a-viewport-frame/2754287
F19 https://devforum.roblox.com/t/adding-an-outline-to-a-viewportframe/2945924
F20 https://devforum.roblox.com/t/viewport-issues-with-vertex-color/4433191
F21 https://devforum.roblox.com/t/having-a-really-strange-issue-with-viewport-frames/3070658
F22 https://devforum.roblox.com/t/viewportframe-rendering-shouldnt-have-a-resolution-limit-should-not-have-a-white-outline/305898
F23 https://devforum.roblox.com/t/mobile-imagelabel-issue-with-imagerectsizeoffset/3935576
F24 https://devforum.roblox.com/t/importing-mesh-into-studio-breaks-textures-automatically-decimates-mesh/3927512
