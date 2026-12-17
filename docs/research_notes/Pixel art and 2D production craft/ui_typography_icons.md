> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# C5: UI, typography and icons (pixel/bitmap type, icons, frames, hierarchy, juicy UI, UI as identity)

Researcher notes for Brief 110, section C5. Written 2026-12-16. The game is UI-only, shown at 1280x720 with art drawn at 640x360 at 2x (1 art px = 2x2 screen px). Players are 9-17. Each important finding uses the brief's 9-field form: Claim / Source / Date / Kind / Establishes / Does not establish / Limits / Confidence / Implication (a rule for code).

Overall note on the evidence: the hard numbers that exist come from accessibility guidelines (Xbox XAG 101, the Game Accessibility Guidelines, and an EA accessibility talk). Designer statements about "UI as the style" (Persona 5, Hades, Balatro, Slay the Spire, Octopath) are mostly qualitative and reach us through press coverage. Several popular "breakdowns" (for example of Balatro's timings) are the bloggers' own re-creations and are **not** measurements of the real game; I flag them where they come up. Within my ~18-call budget I found no primary designer material on Vampire Survivors' UI, on 9-slice panel craft, or on pixel-icon construction for games.

## Pixel fonts: sizes, x-height, stroke, spacing, outlines/shadows, big number fonts, how many sizes

### Takeaway
The firmest number is a floor for text height: at 1080p, Xbox asks for a body height of at least 18 px on PC and 26 px on console, measured from descender to ascender. Other sources give 28 px at 1080p. Scaled to our 720p screen, that means at least ~12 px on PC and ~17-19 px for TV or couch play, which is about 6 and 9-10 art px at 2x. Pixel-font practice adds three things: an outline so text survives any background, proportional widths for wide letters, and fonts used only at whole multiples of their design size. I found no sourced rule for "how many type sizes".

### Cited Findings
- **F1. Minimum text size (Xbox XAG 101).**
  - Claim: minimum default text size is 26 px at 1080p and 52 px at 4K on console; 18 px at 1080p and 36 px at 4K on PC/VR; on mobile, 18 px at 100 DPI, 36 px at 200 DPI and 72 px at 400 DPI. Size is measured as "body height", the descender + x-height + ascender space. Outline pixels count toward the height only if they contrast with the background at more than 2:1.
  - Source: [Microsoft, Xbox Accessibility Guideline 101 (archived Learn page; live copy on docs.xbox.com)](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101)
  - Date: page metadata updated 2026-12-02 (the guideline itself dates from about 2020 onward).
  - Kind: practitioner rule (a platform standard).
  - Establishes: a defensible numeric floor that is tied to viewing distance.
  - Does not establish: an optimum size, or anything specific to children or to pixel fonts.
  - Limits: written for 1080p; a 720p game has to scale the figures itself. My scaling: 18 px × (720/1080) = 12 px, and 26 px × (720/1080) ≈ 17.3 px.
  - Confidence: high (primary source).
  - Implication: **body text ≥ 12 screen px (6 art px at 2x) of descender-to-ascender height is the absolute floor at 720p on PC. Aim for ≥ 16-18 screen px (8-9 art px) on any text a 9-year-old must read, because children and TV play push toward the console figure.**
- **F2. Spacing and scaling (same XAG 101 page).**
  - Claim: letter spacing should be ≥ 0.12 × font size, word spacing ≥ 0.16 × font size, line spacing ≥ 1.5, and paragraph spacing ≥ 2 × line spacing. Lines should be ≤ 80 characters. Text should scale to 200% without losing content, and headers must still stand out from body text when scaled. Use sentence case rather than all caps for lines of text (one- or two-word labels are exempt). Offer a sans-serif option, and a plain alternative to any stylised font. Text inside icons or button glyphs must also meet the minimum size.
  - Source: [XAG 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101)
  - Date: 2026 (archive page).
  - Kind: practitioner rule.
  - Establishes: ratios a code generator can apply directly.
  - Does not establish: whether ratios meant for vector fonts transfer to bitmap fonts.
  - Limits: ratios such as 0.12 × size round to whole pixels in a bitmap font.
  - Confidence: high.
  - Implication:
    - For a bitmap font with a 9-art-px body: letter gap 1 art px (0.12 × 9 ≈ 1.1), space glyph ≥ 2 art px, line pitch ≥ 14 art px.
    - Use ALL CAPS only for labels of 1-2 words.
    - Keep long text (item descriptions) in sentence case, ≤ 40-50 characters per line, so it fits card widths.
- **F3. Outlines keep in-world text readable.**
  - Claim: XAG 101 shows, as good practice, in-game text with a black outline "to increase visibility, regardless of the color of elements behind the text" (the Fenyx Immortals Rising example).
  - Source: [XAG 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101)
  - Date: 2026.
  - Kind: observed in a shipped game, endorsed by a guideline.
  - Establishes: that outlines are an accepted way to keep text legible over varied backgrounds.
  - Does not establish: outline thickness.
  - Limits: shown on vector text.
  - Confidence: high.
  - Implication: **every text drawn over art (not on a solid panel) gets a 1-art-px outline in the darkest UI colour (e.g. #0B1026), on all 8 neighbours.** Text drawn on a solid panel needs no outline.
- **F4. Pixel-font legibility tips.**
  - Claim: most pixel fonts are about 8×8, and very small fonts work at 3×5 glyphs. An outline keeps text legible over any background, and it adds no width if it overlaps the glyph spacing. Grey "hint" pixels round curves (o, W) like anti-aliasing. Proportional widths, giving W and M extra columns, beat a strict monospace grid.
  - Source: ["3 Tips for Super Legible Pixel Fonts", congusbongusgames (C-Dogs SDL developer)](https://cxong.github.io/2019/09/tips-for-legible-pixel-fonts)
  - Date: 2019-09-02.
  - Kind: practitioner rule.
  - Establishes: practical construction tricks.
  - Does not establish: x-height or stroke rules.
  - Limits: one developer, tiny fonts.
  - Confidence: medium.
  - Implication: use a **proportional** bitmap font, with M and W one column wider. Grey hint pixels are allowed only in fonts ≥ 7 art px tall, and never at 2x where they look blurry. This is an inference.
- **F5. Building a pixel font.**
  - Claim: fix the letter height and baseline on the grid first. Design a few key letters that set the style, then derive the rest from their strokes and spacing. Diagonals (A, K, V, X) are the hardest at small sizes and should use simple, regular steps.
  - Source: [Adobe, "Pixel art fonts"](https://www.adobe.com/uk/products/firefly/discover/pixel-art-fonts.html)
  - Date: undated (accessed 2026-12).
  - Kind: practitioner rule (vendor article).
  - Establishes: the construction order.
  - Does not establish: legibility data.
  - Limits: a marketing page; the content was seen only as a search snippet.
  - Confidence: low-medium.
  - Implication: a code-defined glyph table should share stroke primitives across letters. Diagonals step at 1:1 or 2:1, never at irregular ratios.
- **F6. Large x-height helps at small sizes, with a trade-off.**
  - Claim: type designers commonly hold that a large x-height improves legibility, but a Microsoft Research study found it comes with a trade-off.
  - Source: [Larson & Carter, "Sitka" (Microsoft Research, 2015)](https://www.microsoft.com/en-us/research/uploads/prod/2021/06/Larson-Carter-2015-Sitka.pdf)
  - Date: 2015.
  - Kind: measured study.
  - Establishes: a big x-height is a reasonable default for small text.
  - Does not establish: a pixel-grid ratio.
  - Limits: vector text; I saw only the summary, so the trade-off is not detailed here.
  - Confidence: medium.
  - Implication: in a 9-art-px body font, try an x-height of 5 (cap height 7, descender 2). This is an inference to test, not a sourced ratio.
- **F7. Alternative size figures.**
  - Claim: EA's accessibility lead Karen Stevens, at GDC Summer 2020, recommended game text ≥ 28 px tall, and noted that the TV industry standard is 80 px. The Game Accessibility Guidelines cite 28 px at 1080p from Amazon's 10-foot guidelines, call it "a floor, not a target", and put subtitles at ≥ 46 px at 1080p.
  - Sources: [Game Developer, Kris Graft, "Legible font (still) one of the biggest accessibility issues"](https://www.gamedeveloper.com/design/legible-font-still-one-of-the-biggest-accessibility-issues-in-games) and [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/?p=3285)
  - Date: 2020-08-05 and undated.
  - Kind: practitioner rule.
  - Establishes: TV-distance floors near 26-28 px at 1080p, i.e. about 19 px at 720p.
  - Does not establish: what 28 px measures (cap height or body height is unclear for these two sources).
  - Limits: I saw the GAG figures only as a search snippet. Secondary sites (abratabia) wrongly attribute "28 px" to Xbox, which conflicts with Microsoft's own table.
  - Confidence: medium.
  - Implication: on a phone or TV, **main readable text ≈ 19 screen px**, i.e. about a 10-art-px body at 2x.
- **F8. Hard-to-read stylised text is a real, documented failure.**
  - Persona 5: flashy menus can be "really hard to read", and Persona 5 had this problem until the team iterated on its text boxes. Hashino, via The Verge, as reported by Kotaku (the "hard to read" wording is Kotaku's, not a Hashino quote).
    - Source: [Kotaku, Ethan Gach](https://kotaku.com/-metaphor-refantazio-persona-5-menu-ui-hashino-1851667088)
    - Date: 2024-10-07.
    - Kind: observed in a shipped game.
    - Confidence: medium.
  - Octopath Traveler II: many players outside Japan said text was hard to read because the UI was laid out for Japanese. The developers said they would enlarge the text and make more room for it.
    - Source: Famitsu-based coverage, [Siliconera](https://www.siliconera.com/?p=683405)
    - Kind: observed in a shipped game.
    - Confidence: medium (I saw only a search summary; the page itself returned 403).
  - Implication: **lay out text boxes for the longest language and the largest size first; never fit the box to English at the minimum size.** Treat the stylised display font as headline-only.

### Inferences
- **Type-size count.**
  - No source gives a rule. As a starting point I suggest **3 bitmap sizes plus 1 number face**:
    - Small/body: 9 art px body (18 screen px).
    - Label/heading: the same font at 2× scale, or a 13-14 art px face.
    - Title: a display font, 20+ art px.
    - Counters: a separate chunky numeral set with tabular (equal) widths so values don't jitter while they tick.
  - Rendering every face at whole-number multiples keeps the 1-art-px grid consistent with the art (this is the brief's "mixels" concern from C1).
- **Big number fonts.**
  - Make digits wide and heavy, with strokes 2 art px or more at ≥ 14 px height.
  - Give the face a 1-art-px dark outline plus a 1-art-px drop shadow offset down (and right).
  - Keep all digits the same width.
  - This is an inference from F3/F4 and general practice; I did not find a source.
- **Shadow vs outline.**
  - A full outline is safer over busy art.
  - A one-direction drop shadow alone reads well only on fairly flat panels.

### Gaps
- I found no source with measured pixel-font x-height or stroke ratios, and no study of how many type sizes game UIs use.
- I found no sourced specification for counter/number fonts.
- The live docs.xbox.com page redirected, so I used the archived Learn copy (updated 2026-12-02), which says it is no longer updated. The figures may have changed.

## Icons at 16/24/32/48 px: what makes them readable

### Takeaway
Silhouette beats colour and detail. Small icons should be front-on, not in perspective, and simplified per size rather than shrunk. Any text or glyph inside an icon must itself meet the text minimum.

### Cited Findings
- **I1. Silhouette first.**
  - Claim: "A distinct silhouette is the most important feature of an icon, above color and all other properties." A user scanning a row should identify each icon without close inspection.
  - Source: John Marstall, quoted in [Medium/BPXL Craft, "10 Essential Design Tips for UI Icons"](https://medium.com/bpxl-craft/10-essential-tips-for-user-interface-icons-e7d04b5988a5)
  - Date: c. 2015-16.
  - Kind: practitioner rule.
  - Establishes: priority order (silhouette, then colour, then detail).
  - Does not establish: a pixel threshold.
  - Limits: app icons, not game items; seen as a search summary.
  - Confidence: medium.
  - Implication: **an item icon must be identifiable as a solid black fill at its smallest use size. A generator can test this by rendering the icon's alpha mask; if two icon types' masks overlap by more than ~80% IoU, change one shape.**
- **I2. Front-on and simplified at small sizes.**
  - Claim: at 16×16 and smaller, render icons straight-on (front-facing) rather than in perspective. The 16 and 32 px versions are simplified for readability, and drop shadows are lighter at small sizes.
  - Source: [Microsoft Windows "Icons" design basics](https://msdn.microsoft.com/de-de/windows/desktop/dn742485)
  - Date: c. 2014-2018.
  - Kind: practitioner rule.
  - Establishes: separate simplified sizes.
  - Does not establish: which game-specific details to drop.
  - Limits: OS icons.
  - Confidence: medium-high.
  - Implication: **draw a distinct icon per size tier (16, 24, 32, 48 art px), not a downscale.**
    - At 16 px: front view, 1 colour ramp of ≤ 3 tones, plus outline.
    - At 32-48 px: a three-quarter view and one highlight are allowed.
- **I3. Align to the grid; test small.**
  - Claim: eliminate unnecessary detail at small sizes and align strokes to pixels to avoid blur. 16×16 icons typically use 1 px lines. Use a "squint test": blur the icon and check that the basic shape is still identifiable.
  - Sources: [Icons8 blog, "Design of tiny icons"](https://blog.icons8.com/articles/design-of-tiny-icons/amp); [Wikipedia, Icon design](https://en.wikipedia.org/wiki/Icon_design); [DEV, "What makes a logo work at 16x16"](https://dev.to/alphashark/what-makes-a-logo-work-at-16x16-pixels-c4i)
  - Kind: practitioner rule.
  - Confidence: medium.
  - Implication: an automated check is to downsample each icon 4× (box filter) and compare against the other icons; confusable pairs get flagged.
- **I4. Text inside icons must meet the text minimum.**
  - Claim: text inside icons or glyphs must meet the minimum text size, icons should scale with text up to 200%, and the line height may need to grow so the glyph fits.
  - Source: [XAG 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101)
  - Kind: practitioner rule.
  - Confidence: high.
  - Implication: stack counts ("x12") and level numbers on icons must use the body font at its full size (≥ 6 art px; ≥ 8 preferred), with an outline. The icon itself must be big enough to hold them, which rules out 16-px icons for anything that carries a number.
- **I5. Icons with labels for young readers.**
  - Claim: kids' app guidance advises against text-only buttons and recommends pairing text with familiar icons for pre-readers or weak readers.
  - Source: [Google, "Designing engaging apps" (Building for kids)](https://developers.google.com/building-for-kids/designing-engaging-apps)
  - Kind: practitioner rule.
  - Confidence: medium (search summary).
  - Implication: every main button is **icon + short label**, and the icon alone should carry the meaning.

### Inferences
- **Size tiers for our 2x game (my proposal):**
  - 16 art px (32 screen px): status pips and currency inline with text.
  - 24 art px: buff/effect chips.
  - 32 art px: inventory items.
  - 48 art px: reward reveals and chest results.
- **Rarity on icons.**
  - Encode rarity with a frame and background colour plus a frame shape that changes per tier, not colour alone. This keeps it readable for colour-blind players.
  - This inference matches the "distinguish this from that" pattern XAG links to; C2 covers item rarity in depth.

### Gaps
- I found no game-specific pixel-icon tutorial from a named game artist within budget.
- I found no data on how icon recognition varies with age.

## UI frames, 9-slice panels, buttons, cards; density and hierarchy

### Takeaway
Primary sources here are thin. The best ones say:
- UI is an information container that should be neatly arranged (Sakurai).
- A distinctive UI may still be dense if it is consistent (Persona 5).
- Card text is a first-rank UI problem that must be previewed on the card before it ships (deck-builder designers).

### Cited Findings
- **H1. Sakurai on what UI is for.**
  - Claim: Sakurai says UIs serve different aims: "to expand the world, to add personality, to make it easier to play, or to put everything together elegantly". UIs are like containers that store, retrieve and display information. A cluttered UI slows players until they learn it, but "you can't simply say that being hard to use makes a UI bad". He praises Persona 5 (black and white with red accents, heavy use of portraits, "unconventionally cluttered") and Pokémon GO (plain, which suits a broad audience). Combining stats into one number (Pokémon GO's CP) aids reading. English needs more room per sentence.
  - Source: [Sakurai, Famitsu column vol. 515, translated by Source Gaming](https://sourcegaming.info/2016/11/24/the-aims-of-ui-sakurais-famitsu-column-vol-515/)
  - Date: 2016-11-24.
  - Kind: opinion from a veteran director.
  - Establishes: style and density are a choice, and a single summary number helps.
  - Does not establish: numbers.
  - Limits: a fan translation.
  - Confidence: medium-high.
  - Implication:
    - **Show ONE headline number per item card (e.g. Power), in the big number font, with details secondary and smaller.**
    - Because our players are young and the audience is broad, lean toward the "Pokémon GO" end for density, and spend the style budget on frames, colour and motion rather than on layout chaos.
- **H2. Persona 5's colour discipline and eye lines.**
  - Claim: a CEDEC 2017 talk on Persona 5's UI reported that the team avoided secondary colours except for HP and SP to protect the signature red. It also said central lines were used to guide the eye.
  - Source: Siliconera coverage of the CEDEC talk ([siliconera.com, "Atlus reveals design secrets behind Persona 5's distinctive UI"](https://www.siliconera.com/atlus-reveals-design-secrets-behind-persona-5s-distinctive-ui/)), seen as a search summary; the page returned 403.
  - Date: 2017.
  - Kind: practitioner rule from a shipped game.
  - Confidence: medium.
  - Implication:
    - Keep the UI to **one signature accent colour plus neutrals**, and reserve all other colours for meaning (rarity colours, HP).
    - In our case the rarity palette already uses up the hue space, so the chrome (frames, panels) should be neutral or dusk-navy with a single accent such as gold (#FFD23C) for actions. That keeps rarity colours meaningful.
- **H3. Card text as a first-rank problem.**
  - Claim: in deck-builders, detailed card information is "a first-rank UI problem", and text should be previewed on the card before it is added.
  - Source: [Gamasutra/Game Developer, "Designing for deck-building in video games"](https://gamasutra.com/design/designing-for-deck-building-in-video-games)
  - Kind: practitioner rule.
  - Confidence: medium (search summary).
- **H4. Slay the Spire's intent icons.**
  - Claim: Slay the Spire replaced an earlier "next turn" readout with intent icons above enemies that show their next action. Coverage says interface problems were worst with multiple enemies, and that the redesign was made for clarity, including for Twitch viewers. Colour-coded card types are credited with helping new players.
  - Sources: [NintyGamer](https://nintygamer.com/tag/slay-the-spire/); [Green Man Gaming blog](https://www.greenmangaming.com/blog/how-slay-the-spire-became-the-gold-standard-for-all-card-battler-games/)
  - Kind: observed in a shipped game, through secondary press.
  - Limits: the primary Ars Technica interview with the founders was not retrieved.
  - Confidence: medium-low.
  - Implication: **show threats and outcomes as icons plus numbers at the point of attention (over the enemy or card), not in a side log.** Card layouts are generated from a template that must survive the longest text string; a generator should check overflow and shrink or abbreviate text rather than clip it.

### Inferences
- **9-slice panels (no source found; craft inference).**
  - Build each frame from 3×3 tiles:
    - Corners: 6-8 art px, carrying the decoration (rope knot, brass rivet).
    - Edges: tile in 1-px-repeatable patterns.
    - Centre: a flat fill.
  - Keep the edge thickness constant across all panels.
  - Draw the frame in the same 1-art-px dark outline and 2-3-tone ramps as the world, so the UI looks drawn by the same hand.
- **Hierarchy recipe (synthesis of H1-H4, XAG):**
  - Size and weight first, colour second, motion third.
  - Use at most 1 animated or highlighted element per screen at rest.

### Gaps
- I found no primary craft source on 9-slice pixel frames or on button states in pixel UIs.
- I found no designer interview on Vampire Survivors' UI.

## Games whose interface IS the style: what designers said

### Takeaway
Primary statements are few but consistent:
- Persona and Metaphor build a unique design and program for every menu. This is expensive, and early builds were hard to read.
- Persona's UI lead moved from seeing UI as information layout to seeing it as "graphical entertainment".
- Balatro's creator constrained palette, resolution and UI standardisation to keep the look cohesive.

### Cited Findings
- **S1. Persona/Metaphor build every menu separately.**
  - Claim: Hashino said "we have unique designs that we make for each and every menu", that "there's a whole separate program running and a separate design that goes into making it", and that "This is actually really annoying to do… It takes a lot of time."
  - Source: [Kotaku, reporting The Verge's interview](https://kotaku.com/-metaphor-refantazio-persona-5-menu-ui-hashino-1851667088)
  - Date: 2024-10-07.
  - Kind: practitioner statement.
  - Establishes: a signature UI costs bespoke work per screen.
  - Does not establish: whether that cost is required to get the effect.
  - Limits: big-team AAA.
  - Confidence: high.
  - Implication: for a small code-driven team, choose **a few hero screens (chest reveal, level-up, boss defeat) that get bespoke layouts and motion**, and keep the rest templated.
- **S2. UI as entertainment, and its inspiration.**
  - Claim: Atlus UI lead Masayoshi Suto said he first saw UI as laying out information, but came to treat it as graphical entertainment. Persona 5's typography drew on ransom-note-style punk album covers. Programmers contributed their own creativity rather than following specs step by step.
  - Source: search-summary of [PC Gamer](https://www.pcgamer.com/games/rpg/persona-series-director-says-atluss-flashy-menus-are-actually-really-annoying-to-design) and the [DT Next](https://www.dtnext.in/amp/story/edit/exuberant-video-game-menus-designed-with-da-vinci-in-mind-807823) reprint of a press interview. I could not read the full text.
  - Kind: practitioner statement.
  - Confidence: medium-low.
  - Implication: one strong outside visual reference gives the UI its personality; for us, nautical charts, wanted posters, and brass and rope.
- **S3. Balatro's constraints.**
  - Claim: a 2024 interview reports that Balatro's art was constrained in colour palette, art resolution and UI standardisation, with strict card sets, to keep the visuals cohesive. Separately, LocalThunk called a demo moment "a huge teachable moment" and described the game's guidance as an "extended low-calorie tutorial".
  - Sources: [XboxEra interview](https://xboxera.com/2024/03/09/there-is-a-lot-more-design-to-explore-within-balatro) (search summary); [Game Developer, Justin Carter](https://www.gamedeveloper.com/design/balatro-creator-unveils-a-few-slick-signposting-strategies)
  - Date: 2024-03-09 and 2024-07-17.
  - Kind: practitioner statement.
  - Confidence: medium.
  - Implication: **write the UI constraints down as code constants** (palette indices, pixel scale, corner size, font sizes) and allow no per-screen exceptions. Teach through the UI itself rather than tutorial text, which also suits 9-17-year-olds.
- **S4. Hades.**
  - Claim: no primary Supergiant statement on UI typography was found. Fan and SEO sites agree the Hades font is unconfirmed (custom wordmark). An art feature credits a UI/FX artist role.
  - Source: [Kotaku, "The Art of Hades"](https://kotaku.com/the-art-of-hades-1845443438) (search summary)
  - Confidence: low.
  - Implication: none beyond the general point.

### Inferences
- What these games share:
  - One strong reference style.
  - A strict palette in which accent colour is reserved for meaning.
  - Bespoke motion on the few moments that matter.
  - Iteration specifically for readability after the style was locked.

### Gaps
- I did not retrieve the CEDEC 2017 Persona 5 UI slides, any Octopath UI-designer interview, Supergiant UI talks, Mega Crit's GDC talk or Ars Technica interview, or any Vampire Survivors UI interview. A follow-up with more budget should target GDC Vault and those talks.

## How UI enters, reacts and celebrates; readability for ages 9-17

### Takeaway
"Juice" comes from Jonasson and Purho's 2012 talk:
- Tween position, scale and rotation with easing.
- Add colour flashes, small random delays and screen shake.
- Tween numbers too, so a score counts up.

Keep shakes brief and proportional. Popular Balatro timing breakdowns are re-creations, not measurements. For young players, the guidance is larger text, icons with labels, and big targets.

### Cited Findings
- **J1. Juice techniques.**
  - Claim: "Juice It or Lose It" by Martin Jonasson and Petri Purho (about 15 min, 2012) turns a Breakout clone into a juicy game using only feedback. The techniques are colour, tweening/easing of position, rotation and scale, random delay, trails and screen shake.
  - Sources: [course notes, Quinnipiac](https://mywebspace.quinnipiac.edu/jbwarren/archive/2018-410/class-04.html); [Univ. Bayreuth slides](https://medienwissenschaft.uni-bayreuth.de/wp-content/uploads/GxD-10-Game-Feel.pdf)
  - Date: talk 2012.
  - Kind: practitioner rule.
  - Limits: secondary summaries; I did not watch the video.
  - Confidence: medium-high (widely corroborated).
- **J2. Easing for counters too.**
  - Claim: easing functions move fast at first and slow near the target, and can tween numbers such as a score.
  - Source: [Game Developer, "Squeezing more juice out of your game design"](https://gamedeveloper.com/design/squeezing-more-juice-out-of-your-game-design-)
  - Kind: practitioner rule.
  - Confidence: medium.
  - Implication: **counters count up with ease-out over 300-800 ms, scaled to the size of the change; the last digit lands with a 1-frame scale pop (1.0 → 1.2 → 1.0) and a flash.** The ms values are my inference.
- **J3. Shake limits.**
  - Claim: keep screen shake to 0.1-0.3 s, decaying, and proportional to the event; overuse risks motion sickness.
  - Source: [SlashSkill guide](https://www.slashskill.com/game-feel-and-juice-the-complete-guide-to-making-your-game-satisfying/)
  - Kind: opinion or practitioner rule (low-authority site).
  - Confidence: low-medium.
  - Implication: UI shake should be ≤ 300 ms with an amplitude of 1-4 art px (whole art pixels only, so the grid stays intact). Provide a reduce-motion toggle.
- **J4. Balatro "measurements" are re-creations, not data.**
  - Claim: a widely shared Balatro breakdown gives:
    - Hover lift: 12 px and ×1.05 over 0.15 s.
    - Select lift: 24 px and ×1.08.
    - Digit reels staggered 50 ms with an overshoot bezier (0.34, 1.56, 0.64, 1).
    - Score-scaled shake: 0.2/0.3/0.5 s.
    - Rising notes per scored card.
    - Colours: chips blue, mult red.
  - Source: [Blake Crosley guide](https://blakecrosley.com/guides/design/balatro)
  - Kind: opinion (the author's own CSS illustrations; the page itself does not attribute them to LocalThunk, and its worked example does not add up).
  - Establishes: a plausible, coherent recipe.
  - Does not establish: what Balatro actually does.
  - Confidence: low as fact, medium as a starting recipe.
  - Implication: usable as **starting values to tune**:
    - Hover lift 3-4 art px (≈ 6-8 screen px at 2x).
    - Select lift 6 art px.
    - Stagger sequential reveals by 50-120 ms.
    - Use overshoot easing for pops.
    - Map one fixed colour to each number type everywhere.
- **K1. Readability for young players.**
  - Claim: children and beginning readers need larger text than experienced readers. One kids' design guide suggests large text (about 18-19 px, web) and large tap targets (≥ 75×75 px). Line height should be ≥ 1.5 × font size. Pre-readers need icons paired with text. Apple's minimum touch target is 28×28 pt, with 44×44 pt as the default.
  - Sources: [UXmatters, children's typography](https://www.uxmatters.com/mt/archives/2011/06/effective-use-of-typography-in-applications-for-children-3.php); [Smashing Magazine, Practical guide to designing for children](https://www.smashingmagazine.com/2024/02/practical-guide-design-children/); [Google Building for Kids](https://developers.google.com/building-for-kids/designing-engaging-apps); [Apple HIG, designing for games](https://developer.apple.com/design/human-interface-guidelines/designing-for-games)
  - Date: 2011-2024.
  - Kind: practitioner rule.
  - Limits: aimed at younger children and apps; my search tool flagged the 18-19 px and 75 px figures as secondary.
  - Confidence: medium-low.
  - Implication:
    - **Clickable targets ≥ 44 screen px (22 art px) on the short side.**
    - Body text ≥ 18 screen px (9 art px).
    - Icon + label on every action.
    - No information conveyed by colour alone.

### Inferences
- **Choreography rule set** (synthesis of J1-J4 and S1; the values are my proposals):
  - **Enter:** panels slide or scale in over 150-250 ms with ease-out overshoot. Children of a panel stagger by 40-80 ms.
  - **React:** hover gives a 1-2 art px lift plus a brightened outline within 1 frame. Press gives a 1 art px down-shift.
  - **Celebrate:** reserve full-screen flash, shake and particle bursts for rarity ≥ EPIC. Scale intensity by rarity tier, so COMMON gets a pop only and MYTHICAL/CALAMITY get flash + shake + bespoke frame. This keeps celebration meaningful, in the same way as Persona's colour reservation (H2).
  - All motion snaps to whole art pixels.

### Gaps
- I found no measured study of UI motion timing for 9-17-year-olds.
- I could not confirm Balatro's real values.
- I found no primary source on Vampire Survivors' level-up/chest UI celebrations, though that game is the obvious model for escalating celebration.
