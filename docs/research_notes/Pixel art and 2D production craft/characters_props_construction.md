# C2: Character, creature and prop construction in small-sprite pixel art

Scope: characters 55-68 art px tall, enemies, bosses (~115 px), giant creatures (100-600 px), items and icons at 32/48/64 px, rarity on items. Every important finding uses the brief's 9-field form: (1) claim, (2) source, (3) date, (4) kind, (5) establishes, (6) does not establish, (7) limits, (8) confidence, (9) implication for our game.

Research quality, stated plainly: primary sources were found for Dead Cells (Motion Twin artist), Owlboy (art director quoted), Hyper Light Drifter (director interview, Japanese), loot-colour history (Diablo designer, via Game Informer), one small measured study on colour and shape perception in pixel characters, and Slynyrd's anatomy tutorial. I did **not** find primary sources for: Sakurai's silhouette episode, Sea of Stars or Eastward sprite construction, Pokemon icon rules, big-boss construction in Metal Slug or Blasphemous, or a primary paper-doll pixel tutorial. Those are listed under Gaps. Searches were capped at about 20 tool calls.

---

## 1. Proportions, head-to-body ratio, silhouette, shape language, faces, poses

### Takeaway
Practitioners tie the head count to sprite height. Small sprites get big heads (2-4 heads). At 48 px and up, 4-6 heads becomes possible, so 6 heads suits our 55-68 px figures, or 4-5 if faces must read. Readability comes first from silhouette and colour, and colour turned out stronger than shape in the one measured study found. Faces at this size are a 2x2 eye plus a 1-2 px mouth, and expressions change only the eyes, brows and mouth on one shared base face.

### Cited Findings

**F1.1 Head count by height (practitioner rule)**
- (1) Claim: head ratio should scale with canvas size: 16x16 → 2-3 heads; 24x24 → 2.5-3.5; 32x32 → 3-4; 48x48+ → 4-6 ("realistic ratio, fine details, emotion"). — [Pixnote, "How to Draw Pixel Art Characters"](https://pixnote.net/en/learn/character)
- (3) Date: page says updated Dec 2026; no author named. (4) Kind: practitioner rule (anonymous guide).
- (5) Establishes: a usable lookup table that matches common practice. (6) Does not: no evidence base, and nothing for 55-68 px specifically. (7) Limits: anonymous secondary source. (8) Confidence: medium.
- (9) Implication: at 55-68 px, use **5-6 heads** (head ≈ 10-12 px for adult crew) for "realistic" crew. Use **4 heads** (head ≈ 14-16 px) for a hero or child-friendly look, which gives room for a 2x2 or 3x3 eye and readable expressions. Pick ONE ratio per character class and store it as a constant.

**F1.2 Classic head models and face landmarks (practitioner rule)**
- (1) Claim: the 8-head model is the ideal adult male and "quite tall". The 6-head model gives "fairly realistic figures, a touch on the small cute side". Chibi/super-deformed sprites use big heads. Face landmarks: eyes at the midpoint between crown and chin; nose base halfway between eyes and chin; mouth width ≈ distance between pupils; neck width ½-⅔ of a head. Process: wireframe → rough shapes → final form; small sprites may skip straight to blocking. — [Raymond Schlitter (Slynyrd), Pixelblog 17: Human Anatomy](https://www.slynyrd.com/blog/2019/5/21/pixelblog-17-human-anatomy)
- (3) 2019-05-21. (4) Practitioner rule, from a well-known pixel artist. (5) Establishes: proportion anchors a generator can encode. (6) Does not: give pixel heights or silhouette rules. (7) Limits: built for illustration-size figures. (8) High for the anchors, medium for applying them at small size.
- (9) Implication: the generator places the eye row at headTop + 0.5×headH, the mouth row at about 0.8×headH, and the neck width at round(0.55×headW). Build each figure as a skeleton (wireframe) first, then fill shapes. That makes it simple to keep many bodies on one rig.

**F1.3 Silhouette and colour drive identification (shipped-game practitioner statements)**
- (1) Claim: Owlboy's art director: "I base everything on shapes and colors so you can easily identify characters". A recognisable surface trait is "essential" because games give little time for backstory. Each character gets one theme, and every visual feature and expression follows from it. — [Joel Couture, Game Developer, "Using graphics to express character and theme in Owlboy"](https://www.gamedeveloper.com/art/using-graphics-to-express-character-and-theme-in-i-owlboy-i-)
- (3) 2016-09-28. (4) Practitioner rule from a shipped game. (5) Establishes: shape plus colour is the primary ID channel in a celebrated hi-bit game. (6) Does not: give numbers. (7) Limits: an interview summary. (8) High.
- (9) Implication: each crew archetype gets **one dominant shape** (round, square or triangle) and **one signature colour block** that covers at least 25% of the sprite's area. Signature colours must be unique within any group on screen.

**F1.4 Hyper Light Drifter: colour and silhouette first, low-res visibility top priority (practitioner statement)**
- (1) Claim: the director said he cared most about colour and silhouette, and that visibility mattered most, because a low-resolution image must stay easy to read and comfortable to look at. — [Automaton interview (Japanese)](https://automaton-media.com/articles/interviewsjp/20170525-47328/)
- (3) 2017-05-25. (4) Practitioner statement, shipped game. (5)/(6) Establishes the priority but no technique. (7) Limits: I relied on a search summary (paraphrase of Japanese), not a full translation. (8) Medium.
- (9) Implication: the automated check order for every sprite is (a) black-fill silhouette test, (b) greyscale value test, then (c) detail.

**F1.5 Solid-black silhouette test, outline colour, colour count (practitioner rule)**
- (1) Claim: a character should be recognisable filled solid black and distinguishable from other characters, with weapons and signature items inside the silhouette. Outline in a very dark hued colour, not pure #000 (example #2d3436). Use 2-3 colours per part (base, shadow, highlight) and 6-12 colours per character. At 16 px, arms are 1 px wide because 2 px merges with the torso. Asymmetric hair or equipment adds personality. — [Pixnote](https://pixnote.net/en/learn/character)
- (3) 2026. (4) Practitioner rule. (5) Concrete, codeable numbers. (6) Not tested. (7) Anonymous. (8) Medium. Consistent with general silhouette guidance ([Rocketbrush on shape language](https://rocketbrush.com/blog/shape-language-in-game-character-design-how-to-make-characters-readable-and-consistent), which also says a character must read in greyscale).
- (9) Implication: our "2-3 tones per material + 1 highlight" sits inside this range. Cap a figure at **≤12 colours plus outline**. Set an automated "silhouette distinctness" check: compare the black masks of all crew sprites (IoU < ~0.85 between any two at the same pose; the threshold is my suggestion, not sourced). Make the signature prop (hat, weapon) stick out at least 3-4 px beyond the body outline.

**F1.6 Colour beats shape in perceived personality (measured study, small)**
- (1) Claim: 12 pixel characters (4 colours × 3 shapes). Participants picked traits. Colour influenced perception more than shape. Red read as danger or excitement, blue as calm or sad. Purple (secondary) gave ambiguous, inconsistent responses. A red triangle read more aggressive than a red circle, so shape and colour interact. 19 of 36 hypotheses were confirmed significant. — [Timur Shakirov, Game Developer, "Leveraging emotional design features to enhance character perception in pixel art"](https://www.gamedeveloper.com/art/leveraging-emotional-design-features-to-enhance-character-perception-in-pixel-art)
- (3) 2024-06-20. (4) Measured study (student or blog-scale). (5) Colour is the stronger lever, and red plus angular reads as hostile. (6) Does not test real characters, ages 9-17, or sprite sizes. (7) The sample is reported inconsistently (48 vs 68 participants), with mostly adult male players. (8) Low-medium.
- (9) Implication: hostile designs combine **red/warm-saturated main colour AND triangular silhouette**. Friendly crew use round shapes with blue or green. Do not rely on purple alone to signal a meaning. Note that this matters for EPIC #B060FF: purple works as a tier colour by convention (see section 4), not because it carries a meaning by itself.

**F1.7 Faces and expressions in few pixels (practitioner rule)**
- (1) Claim: eye size by scale: 1x1 (8-16 px sprites), 1x2/2x1 (16 px), 2x2 with a highlight dot (32 px), 3x3+ for pupil, iris and lid (48 px+). All expressions share one base face, and only the eyes, brows and mouth change. Angry = V brows plus smaller eyes; surprised = bigger eyes plus round mouth; happy = closed-line eyes plus upturned mouth; sad = raised inner brows plus downturned mouth. Moving one eye pixel visibly changes the impression. — [Pixnote](https://pixnote.net/en/learn/character)
- (4) Practitioner rule. (8) Medium.
- (9) Implication: at 55-68 px with a 10-16 px head, use **2x2 eyes** (2x3 for heroes) and a **1-3 px mouth**. Encode expressions as a small set of face overlays (neutral, angry, happy, hurt, surprised) drawn on one base face, so the whole crew shares one expression grammar.

### Inferences
- With 2x outlines (1 art px outline = 2 screen px) on a 55-68 px body, the readable "detail budget" sits at roughly 32-48 px sprite practice: hands as 2-3 px blobs, no fingers, and faces carried by eyes and brows.
- Shape language (round = friendly, square = sturdy, triangle = aggressive) appears everywhere as background lore. The only study I found cites it as prior psychology and finds colour more potent, so we should use both together.

### Gaps
- Sakurai's "Creating Games" silhouette or readability episode: I found no transcript or reliable write-up. The one secondary hit ([Gameranx](https://gameranx.com/updates/id/473354/article/masahiro-sakurai-breaks-down-how-he-unified-character-aesthetics-in-super-smash-bros/)) says he reduced detail and texture on some fighters and made others (e.g. Olimar) stand out more. That is consistent with "less detail, more read", but unverified.
- No primary source on readable POSES at this size (the line of action and the "single stroke for the spine" in Slynyrd 17 is the closest).
- Sea of Stars, Eastward and Hyper Light Drifter sprite heights and ratios: not found.

---

## 2. Model sheets, turnarounds, paper-doll equipment layering, consistent large casts

### Takeaway
The best-documented consistency method in a shipped pixel-look game is Dead Cells. It starts from ONE 2D pixel model sheet, builds a shared 3D rig, renders every frame at about 50 px with no anti-aliasing plus a toon shader, and attaches armour pieces and reused parts to existing bodies. That is the same idea as a code-drawn paper doll: one base body with shared frames, and equipment as layers that follow the base frame index.

### Cited Findings

**F2.1 Dead Cells: shared model, render to pixels, attachable armour, part reuse (practitioner postmortem)**
- (1) Claim: characters are about **50 px** tall in-game. They are modelled in 3ds Max *starting from a 2D pixel-art model sheet*, then rendered very small with **no anti-aliasing**, each frame exported as PNG plus a normal map, with a basic toon shader. Armour and pieces attach to existing models. Reusing components of old sprites to build new characters (mostly monsters) was called "the most useful trick". Animations are pose-to-pose keys with interpolation placed before or after keys. Lighting replaces hand-drawn shadows. Limits: flickering pixels were never cleaned up, and there is less detail than hand pixel art. — [Thomas Vasseur, Game Developer, "Art Design Deep Dive: Using a 3D pipeline for 2D animation in Dead Cells"](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-)
- (3) 2018-01-25. (4) Practitioner postmortem, shipped game. (5) Establishes: one rig plus a uniform pixelation step plus attachable parts keeps a big cast consistent with one artist. (6) Does not: say how they handled style drift across palettes. (7) Specific to 3D renders. (8) High.
- (9) Implication: we are already "procedural". Mirror it with ONE skeleton and ONE frame table per body class. All gear is drawn relative to named anchor points (head-top, brow, chest, hand-R, hand-L, hip, foot-L, foot-R) per frame. Render all layers at native art resolution, apply the single 1 px dark outline **after compositing** (not per layer), and never let a layer add anti-aliasing. Budget for "part reuse" monsters: new enemies built from existing limbs and heads with new palettes.

**F2.2 Paper-doll sync rule (community practitioner advice)**
- (1) Claim: every equipment layer must follow the base body's animation frames, showing the same frame index at the same moment. Weapon layers can sit behind or in front of the body as extra layers. One animation set with swapped equipment replaces a full set per outfit. — community answers on itch.io ([post](https://itch.io/post/10874725), [post](https://itch.io/post/10206171)), summarised via search. A general paper-doll engine tutorial exists at [AscensionGameDev](https://ascensiongamedev.com/topic/1041-paperdoll-tutorial).
- (4) Practitioner forum advice. (8) Medium (common practice, but not a primary studio source).
- (9) Implication: the layer order is a per-frame table, not a constant. For example, the back arm and a back-held weapon sit behind the torso on facing-right frames, and a coat sits over the torso but under the front arm. Store `zOrder[frame][slot]`. Hats key to head-top anchor plus a per-frame head bob. Boots replace foot pixels, so they must not just overlay, or the silhouette grows.

**F2.3 Model sheet as the source of truth (practitioner)**
- (1) Claim: Dead Cells starts every 3D model from a 2D pixel model sheet (F2.1). Slynyrd advises a colour-coded "crash test dummy" figure to check part-to-part proportions. — [Slynyrd Pixelblog 49](https://www.slynyrd.com/blog/2024/3/25/pixelblog-49-realistic-human-anatomy) (from search summary).
- (4) Practitioner. (8) Medium-high.
- (9) Implication: render a **model sheet image** for every body class: front, three-quarter and side in our side-view, with colour-coded parts and anchor markers. Diff it in CI whenever the generator changes, so drift shows immediately.

**F2.4 Enemy family consistency through value limits (practitioner, shipped 3D game but transferable)**
- (1) Claim: Tempest Tower keeps background textures within grey-value limits on a chart so they never compete with enemies. Enemies get sharp light bands while background gets soft, low-contrast transitions. Small enemies get bolder colour and contrast on their key feature. Newer enemies share an updated palette and the same visual language (mouths and tentacles emphasised) so players can "easily tell the difference between enemy types". — [Half Past Yellow on Unity blog](https://unity.com/blog/half-past-yellow-creating-enemy-visuals-tempest-tower)
- (3) 2025-04-21. (4) Practitioner rule. (8) Medium-high.
- (9) Implication: define value bands in code. For example, background luminance stays within L 15-55 at dusk, and characters' darkest outline and brightest highlight lie outside that band (exact numbers should come from C1/C3's palette work). Each enemy family shares one "feature emphasis" (e.g. sea-monster family = glowing eyes/lure; undead crew = bone-white jaw).

### Inferences
- What keeps HUNDREDS of assets consistent (as opposed to one good image): one skeleton per class, one anchor table, one outline pass after composition, one palette with fixed ramps, and a regenerated model sheet as a review artifact. All of this is codeable.
- Turnarounds matter less in a pure side-view game. The essential "views" are facing right (mirrored for left) plus any front-facing UI portrait. Mirroring breaks asymmetric gear (an eyepatch or sword hand), so decide per item whether it flips.

### Gaps
- No primary pixel-art studio source on paper-doll layering for side-view gear (e.g. Terraria, Maplestory-style) was retrieved. The community advice is consistent, but it is not authoritative.
- No public model sheets for Sea of Stars, Eastward or Owlboy were retrieved.

---

## 3. Enemies and bosses that read as dangerous; big creatures (100-600 px)

### Takeaway
Danger is read from colour (red or warm-saturated main colour), angular or asymmetric silhouettes, distinct silhouettes per enemy type, a clear and generous attack telegraph (growing larger, denser or brighter before striking), and an emphasised weak point. Size usually signals threat, but well-known games subvert it on purpose. I found no primary source on the actual construction of 100-600 px pixel creatures.

### Cited Findings

**F3.1 Monster readability rules across shipped 2D games (practitioner interviews)**
- (1) Claim: distinct silhouettes AND colours let players tell enemies apart in close combat (Guacamelee). Vary monster sizes for readability in crowds. "Conventional wisdom says that the bigger a monster is on screen, the more dangerous it is", which Darkest Dungeon subverts with a small but deadly enemy. Telegraph attacks clearly and generously, especially in groups (Sundered, Severed). Enemies can show an attack building by growing larger or denser. Make visuals match attacks so players remember them. Introduce enemies alone before mixing them. Movement style is part of identity ("the movement patterns were fundamental to the visual aspect"). Bosses escalate dread through reveals (the Darkest Dungeon Collector's cloak of heads). — [Diego Argüello, Game Developer, "Creating terrifying, memorable 2D monsters"](https://www.gamedeveloper.com/art/creating-terrifying-memorable-2d-monsters)
- (3) 2019-07-29. (4) Practitioner interviews, several shipped games. (5) A broad consensus checklist. (6) No pixel numbers. (7) Mixed styles (not all pixel art). (8) High for principles.
- (9) Implication: every enemy has (a) a unique silhouette mask, (b) a family colour, (c) a **telegraph** of at least 300 ms for kids aged 9-17 (the number is my suggestion; timing science is covered elsewhere) in which the creature swells 1-3 px, brightens a focal part (eye or lure) and/or flashes a rim, and (d) a visually distinct weak point in a contrasting colour.

**F3.2 Red plus angular = dangerous (measured, small)** — see F1.6. Implication: hostile pirates and monsters use red, orange or toxic-green accents with spikes, fins, teeth and jagged hems. Allies use round silhouettes.

**F3.3 Rounded/symmetric = harmless, angular/asymmetric = dangerous (practitioner, weak source)**
- (1) Claim: as stated. — [sprite-ai gallery text](https://www.sprite-ai.art/gallery/creatures) (vendor page). (4) Opinion or vendor. (8) Low by itself, but consistent with F1.6 and the background shape psychology cited there.

**F3.4 Big machinery: fluid motion of many parts (shipped game, statements)**
- (1) Claim: Metal Slug's designer cited "how the machinery moves fluidly" as a key strength. The artist Akio's long, elaborate pixel animations drew programmer complaints about performance, which he considered worth it. Boss shapes were deliberately made distinct from previous bosses. — [Automaton, Akio](https://automaton-media.com/en/news/metal-slug-artist-akio-says-his-elaborate-pixel-animations-made-his-programmers-want-to-rip-their-hair-out-but-it-was-so-worth-it/); [Metal Slug 2 developer interview, shmuplations](https://shmuplations.com/?p=19321)
- (3) 1998 and 2025. (4) Practitioner statements. (6) They do not describe how big bosses were split into parts. (8) Medium.
- (9) Implication: build big creatures (100-600 px) as a **hierarchy of separately drawn parts** (body, head or jaw, limbs, tentacles, lure) animated by code transforms and per-part frame swaps. This is my inference, consistent with Dead Cells' rig approach (F2.1). It keeps silhouette changes large and motion fluid without a frame set at 600 px.

**F3.5 Weak points and emphasised features on small or big enemies (practitioner)** — F2.4: small enemies get bolder colour and contrast on key features, and the weak-point sac is visually distinct. Implication: on a 300 px sea monster, put the ONE focal glow (the owner-praised lure) on the weak point or attack origin, so story light, focus and gameplay telegraph are the same pixel cluster.

### Inferences
- Scale rule for our sizes: crew 55-68 px, boss ~115 px (about 2x crew height), giant 300+ px. At 300+ px, keep the 1 px outline (it is the same art-px grid, so no mixels). Body interior detail should then stay at the same cluster size as on the crew (e.g. 2-4 px scales or plates), not tiny 1 px noise. Big creatures read as big because their detail is the same size as everything else's.
- A boss should read as dangerous in its black silhouette alone: spikes or teeth pointing toward the player, a lowered head or forward lean, and asymmetry.

### Gaps
- No primary source on Blasphemous, Owlboy or Sea of Stars giant-boss construction or sprite sizes was found ([Blasphemous: strict pixel art with no shaders or 3D](https://www.hollywoodreporter.com/heat-vision/blasphemous-designer-purist-approach-games-pixel-art-style-1238370) is the only related fact).
- No source on "glowing eyes" as a danger cue, though it is common in practice.

---

## 4. Items and icons at 32/48/64 px; showing rarity

### Takeaway
The white < green < blue < purple < gold(/orange) colour ladder is an industry convention started by Diablo and spread by World of Warcraft. Players learn it, so our COMMON → LEGENDARY colours match it. A shipped game (Terraria) shows rarity by name colour alone and its own wiki notes some adjacent colours are hard to tell apart. Practitioner guides warn that glow-only or heavy-frame rarity makes icons noisy. The recommended approach is colour plus a shape or material upgrade of the item itself, with frames kept subordinate.

### Cited Findings

**F4.1 Origin of colour-coded loot (practitioner, primary interview reported)**
- (1) Claim: the designer of Diablo, David Brevik, said the colours came "in a way" from Angband. Diablo popularised the colour tiers, and WoW "used our colors—and maybe added a few" and built the tier system. Colours first meant item type and later meant quality. — [Game Informer, "The Surprising Origins of Loot Rarity Colors"](https://www.gameinformer.com/2019/05/18/the-surprising-origins-of-loot-rarity-colors) (2019-05-18); [GameSpot, "How color-coded loot conquered gaming"](https://gamespot.com/articles/how-color-coded-loot-conquered-gaming/1100-6473027/)
- (4) Practitioner interview plus journalism. (5) Establishes the convention's lineage. (6) Gives no perceptual reason why each colour means "better". (8) High for history.
- (9) Implication: keep our ladder in the conventional order (grey-white, green, blue, purple, gold). MYTHICAL red and CALAMITY navy/teal are beyond-convention tiers, so they need a NON-colour marker too (see F4.3).

**F4.2 Colour-only rarity has limits (shipped game, documented)**
- (1) Claim: Terraria shows rarity only by the colour of the item name. Modifiers move an item up to 2 tiers, there are no official tier names, and the wiki flags hard-to-distinguish pairs (Green/Lime, Orange/Light Red). — [Terraria Wiki, Rarity](https://terraria.wiki.gg/Rarity)
- (4) Observed in a shipped game. (8) High.
- (9) Implication: avoid adjacent tiers with similar hue. Ours: UNCOMMON #5CE06A vs CALAMITY teal #19D3C5 are close-ish in hue, and LEGENDARY #FFD23C vs MYTHICAL #FF2E63 are distinct. Give each tier a second, non-hue cue so colour-blind players and small icons still work.

**F4.3 Glow and frames: use sparingly (practitioner and vendor guides, weak)**
- (1) Claim: one pixel-icon vendor builds tiers through material, form and craftsmanship, not glow, so icons read on any background ([Fab listing](https://www.fab.com/listings/cc12e99f-03e7-48db-95af-279bcd39bdb9)). Heavy glow or dramatic lighting makes icons noisy, and over-decorated frames compete with the subject. Test at final display size inside the real UI ([Pixune, "How to Design Game Icons"](https://pixune.com/blog/how-to-design-game-icons/)). Piling badges and indicators on small item boxes reduces clarity ([Diablo IV forum](https://us.forums.blizzard.com/en/d4/t/inventory-item-visual-clarity-is-a-growing-issue/177655)). Players ask for at-a-glance rarity via frames or outlines without hovering ([Path of Exile forum](https://pathofexile.com/forum/view-thread/3623978)).
- (4) Practitioner or opinion. (8) Low-medium individually; together they are consistent.
- (9) Implication, a rarity rule set for a code generator:
  - Tier colour lives in the **frame or background plate** (1-2 art px border plus a dark tinted plate), not in the item's own palette. The item stays in material colours.
  - **Shape and material upgrade per tier on the item itself**: COMMON = plain wood or iron; UNCOMMON = plus a coloured trim band; RARE = plus a gem socket or more ornament; EPIC = plus a silhouette change (extra fin, curved blade, ornate lid); LEGENDARY = gold material plus 1 sparkle; MYTHICAL = plus an animated glint or pulse; CALAMITY = its own navy/teal/foam treatment and a unique frame shape.
  - Glow only from EPIC up, and at most a 1-2 px halo, so it never swallows the outline.
  - Keep stack counts and numbers neutral (white with a dark outline), not tier-coloured ([StudyRaid guide](https://app.studyraid.com/en/read/100671/4507956/handling-item-rarity-and-visual-tiers), weak source).

**F4.4 Icon size and detail (practitioner)**
- (1) Claim: icon and character detail scales with size (F1.1 and F1.7 table). Common commercial pixel icon packs are 16x16 ([Manx Pixels](https://manxpixels.itch.io/basic-item-icons-for-fantasy-rpg), [RoleyMoth potions](https://roleymoth.itch.io/potion-icons/devlog/977615/pixel-potions-icons)).
- (8) Medium.
- (9) Implication: draw each item at ONE native art size and display it at integer scales only (e.g. 24 art px shown at 2x = 48 screen px). Do not freely resample to 32/48/64 screen px, which creates mixed pixel densities (covered in C1). The item fills about 70-80% of the icon cell (my suggestion) and keeps a 1 px dark outline.

### Inferences
- What makes ONE icon look good is a strong silhouette plus a clear material ramp. What keeps 200 icons consistent is a shared light direction (top-left is the usual convention, but unsourced here), one outline rule, one frame template per tier, and the same fill ratio.
- Chests specifically: the tier can be shown on the chest object through banding material (wood → iron bands → gold bands → gem lock → glowing seams). This matches the "material and form upgrade" rule and works in-world and as an icon.

### Gaps
- Pokemon sprite and icon design rules: no primary source retrieved.
- No measured study on which rarity cue (frame vs glow vs shape) children read fastest.
- Coins and gems as specific constructions (facets, sparkle frame counts) are not sourced here. They may be covered by C1 (materials) and C4 (sparkle VFX).
