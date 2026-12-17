> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# AUDIT: what in the lead's instructions pushes helpers' work away from what the owner wants (brief 126, owner entry 171). Written 2026-12-16 ~15:55 UTC by a fresh auditor (Opus 5.5) who did none of this work.
Read: OWNER-LOG 152-171; briefs/TEMPLATE, COMMON, HIS-TASTE, ART-DIRECTION; REVEAL-BIBLE; atlas/BRAIN-MAP-CHEST; NORTH-STAR; DOPAMINE; briefs 089-125 (in full: 111, 116, 121-125); atlas/EXPERIMENTS; atlas/audits/AUDIT-2026-12-16-reveal-v3; LESSONS rounds 150-180 and its READ FIRST digest. Line numbers are file:line in `docs/`.

## Verdict in one paragraph
The owner keeps saying the same few things: make it GOOD LOOKING (171), slow down (162, 165, 169: "INSANELY fast" three times), make the grade matter (155, 162, 165, 171), copy the feel of the egg/RNG games he names (153, 154, 171), and give him lots of variations (153, 156, 158, 163, 171). The helper-facing files turn those asks into roughly 190 numbered rules, most of them about floors, limits and metaphors the lead made up himself. The asks that are left get specified as milliseconds and lint thresholds. The look gets no specification at all. Helpers do exactly what they're told (LESSONS:379, "The helper built exactly what I specified"), so the work drifts in the direction the rules push.

## 1. Rules and phrases that PUSHED results away from what he wanted
1. **The in-world luck meters (171) came straight from the lead's rules. Helpers didn't invent them.** In order:
   - COMMON 14 (COMMON.md:16): "a place, not a panel". This is the lead's own summary. The phrase isn't in OWNER-LOG.
   - THE THEME LAW (ART-DIRECTION.md:19) lists "mast, sails, lanterns, rope, cannon, bell, compass". That is the exact menu that brief 123 drew its six meters from (capstan, compass, lantern, tide glass, rope bell, plank: 123:24-29).
   - EVENTS, NOT WORDS (ART-DIRECTION.md:21) and BRAIN-MAP-CHEST.md:10: "the meter must SHOW magnitude with a picture (size, height, light), not only a number".
   - Brief 116:22 put "LUCK x1" on a capstan. EXPERIMENTS.md:18 then told the next build to make the plate "part of the capstan (carved/painted wood, not a UI plate)".
   - Brief 123:20 made it law: "an OBJECT IN THE WORLD (not a UI panel)". Then 123:41 "No ... UI panels", and 123:30 banned "spinning digit columns". It cited REVEAL-BIBLE 10 for that ban, but that section never says it (it is only in the research report).
   - The convention he meant had been in the project since 15 Dec: research_notes/Chest reveal pacing and climbs/egg_games.md:24-27 ("Luck x1" multiplied by each die, then NICE/AMAZING/INSANE LUCK). Of briefs 089-124, only 091:15 ever pointed a helper there. Brief 123 didn't. LESSONS:381 admits this.
2. **The length and floor numbers made it "INSANELY fast".**
   - The REVEAL-BIBLE length ladder (REVEAL-BIBLE.md:33-40, labelled MINE) caps a top tier at "~6-10 s".
   - EXPERIMENTS.md:73 called the 10.8 s Gold animatic "too long", so brief 111:30 set the target to "8.0 s +/- 0.8".
   - The fix round trimmed it further (EXPERIMENTS.md:80: "total <= 8.0 s by trimming the build"). That was shipped, and he answered "INSANELY fast" (169).
   - Brief 111:38-41 asked for COMMON->RARE in 120 ms steps and F E D C B in "90 ms each, felt". The grade, his sorest point, got 0.5 s.
   - The ladder still sits in the paste-in checklist ("length within the ladder", REVEAL-BIBLE.md:87). DOPAMINE.md:31 still says "The half second to three seconds ... is where the player's heart is", and NORTH-STAR.md:52 says "Not long."
3. **The pixel rules made it choppy, and the fix took the camera away.**
   - ART R8/R22 (ART-DIRECTION.md:37, 39) and brief 111:49-52 only allow whole-step zooms (2x->4x->6x). That produced the hard cuts the v3 audit measured (AUDIT-reveal-v3:29; EXPERIMENTS.md:12: 9 hard cuts, all of which move or rescale the chest).
   - The correction went too far the other way. Briefs 121:23 and 123:20 say "ONE constant pixel size ... NO zoom changes, NO cuts. The camera may only SHAKE". 121:42 repeats "no zoom or cuts".
   - That contradicts ART 16 "USE THE CAMERA: push-in, tilt, follow" (ART-DIRECTION.md:22) and ART 22 / REVEAL-BIBLE §4 shot grammar. The brief that is meant to answer "not that cinematic" (169) bans cinema.
4. **"Numbers are the spec; no adjectives" (TEMPLATE.md:19) works against his top priority, GOOD LOOKING (171).**
   - Every check is a lint threshold: salience "density >= 2.0" (123:33, 124:34), motionlint, pixlint, "chest outline visible on >= 80% of its perimeter" (124:31).
   - TEMPLATE.md:31 also bans "quality adjectives" in reports.
   - The v3 audit already names the result: "Every one of MY checks passed" while 2 of his 12 asks were met (AUDIT-reveal-v3:23, 33).
5. **Metaphors the lead invented keep replacing the plain thing.**
   - The MAST OF LANTERNS and the sails (103:1, 103:23) were rejected in 165 ("im not sure about the \"sail\" part").
   - Then came THE TEST CUT, grade seals made of driftwood/iron/silver (DECISIONS.md:112), THE HAUL capstan (116), and six meter metaphors (123).
   - Each one meets the Theme Law. None of them is what he asked for.
6. **Cost rules from 159/163 were never removed after 167 lifted them.**
   - TEMPLATE.md:49-51 ("COST RULES ... judged from one contact sheet"), brief 111:57-58 ("Judge your own output from ONE contact sheet ... not more than two rounds") and 116:47-48 are still there.
   - In 167 he said "Do not optimize for speed, minimum token usage or low computational cost."
   - The result: 111 asked for ONE design per tier (AUDIT-reveal-v3:19), against COMMON 19 (COMMON.md:22) and his repeated "TONS of variations".
7. **Shipping with one round gets the owner's verdict too early.** TEMPLATE.md:31 says "One round, then stop", LESSONS.md:24 says "Never three rounds in private", and v3 shipped the same hour the fix round came back (EXPERIMENTS.md:77-81). In 170 he asked "dont give me on a REALLY early variation".

## 2. STALE material that helpers still read
- **NORTH-STAR.md** (CLAUDE.md says to read it before ANY visual work). It contains:
  - "Pirate Incremental" (:6).
  - Gate 11 "ROBLOX-POSSIBLE ... No shaders, no blend modes" (:47-48), which contradicts 113 and COMMON 12.
  - "sound tied to every beat" (:25) and "something sounds" (:42), which contradict 121.
  - "real 3D inside the interface" (:25), which contradicts ART 0.
  - Gate 12 compares against "the roll of ten, the rebirth eruption, the swordsman" (:49), all from the OLD game.
  - "Not long" (:52).
- **DOPAMINE.md**: the old game's "first roll ... guarantees Rare" and "One Beli a tap" (:36-38), and the 0.5-3 s peak (:31). Rule 6 says spectacle that "just plays" does not motivate (:41). A chest reveal mostly plays, so this rule pushes toward taps and shorter films.
- **COMMON.md**:
  - The header says "Updated 2026-12-14 17:57" (:1).
  - Rule 1 points to a digest that "stops at his 71st message" (:3).
  - Rule 3 still says "mostly AFK ... 76 px dock" (:5).
  - The relaxed, withdrawn and on-hold rules 12, 21, 22 and 24 are still in the text (:14, :26, :27, :30). That means helpers parse phone and Roblox rules they must then ignore.
  - Rules 13 and 16 (:15, :18) cover Robux, shops and "luck boosts with numbers" for "anything sold later". REVEAL-BIBLE §10 (:90) says NEVER sell randomness.
  - Phone limits remain in 28 and 30 (:34, :38).
- **TEMPLATE.md:49-51** COST RULES (see 1.6). TEMPLATE.md:46 sends helpers to modules (chain2, finale2, calamity.js) that belong to rejected shows. TEMPLATE.md:50 ("helpers build generators, never hand-make variants") is contradicted by every brief from 121 to 124.
- **ART-DIRECTION.md**: the main text still states rule 0 "particles may be smooth" (:4) and rule 8 "1.0 -> 2.2x" (:14). They are overridden 30 lines later (:34, :37), so the helper has to merge the two. Rule 9 "NEAR-MISS YES" (:15) is superseded by REVEAL-BIBLE.md:92 "NEVER STAGE A NEAR-MISS" but not marked.
- **HIS-TASTE.md**:
  - There is no row for 171: the luck meter verdict, "THE MOST IMPORTANT IS GOOD LOOKING", and the grade as the weapon's strength.
  - The LOVED list (:6-10) doesn't include the one reveal reference he has named three times (Snipe For Animals / egg games: 153, 154, 171).
  - His colour-blindness ORDER (168) is filed under "D. MY OWN RULES" (:37), which mislabels his words as the lead's.
- **REVEAL-BIBLE §8** says "add every new one" (:2) but stops at 165 (:79-84). 169 and 171 are missing.
- **LESSONS READ FIRST** rules 3 and 12 (LESSONS.md:6, :15) say systems (loot, rolls, boosts) only go in when he plans them. He is now asking for them himself (155, 170). The "Technical truths" line (LESSONS.md:28) asks for "fractional positions ... motion becomes smooth", which contradicts COMMON 7 "whole pixels" (COMMON.md:9) and REVEAL-BIBLE.md:8.
- **Rejected work still used as the base**: brief 116:27 ends "the reveal continues as reveal v3" (rejected in 169). EXPERIMENTS.md:18-19 still names THE HAUL capstan as the build to show him. HIS-TASTE C (:31) still sends helpers to the bible's "manga cut-in panels" and to section 2's ladder.

## 3. Files that CONTRADICT each other
| Topic | A | B |
|---|---|---|
| Hold length | ART 4: "300 ms + 100 ms per tier" (ART-DIRECTION.md:10) | ART 14: ">= 500 ms, 700-1,200 EPIC+" (:20); BIBLE §0.4: ">= 2x the floors" (REVEAL-BIBLE.md:10); brief 121:8: ">= 1,200 ms" |
| Total length | BIBLE §0.4: "as long as the moment deserves" (:10) | BIBLE §2 ladder 6-10 s and checklist "within the ladder" (:38, :87); BRAIN-MAP "common path <= 2 s" (BRAIN-MAP-CHEST.md:19); NORTH-STAR "Not long" (:52) |
| Camera | ART 16 / 22 and BIBLE §4: push-in, tilt, shot grammar, close-ups | briefs 121:23, 123:20: one pixel size, NO zoom, NO cuts, shake only |
| Smoothness | LESSONS.md:28: fractional positions for smooth motion | COMMON 7: "whole pixels" (COMMON.md:9); BIBLE §0.2 "whole pixels" (:8) |
| Particles | ART 0: "particles may be smooth" (:4) | ART R0: "particles ... SOLID pixels on the same grid" (:34) |
| Near-miss | ART 9: "NEAR-MISS YES" (:15); brief 103:1 "near-miss at S" | BIBLE §10: "NEVER STAGE A NEAR-MISS" (:92) |
| Chest growth | ART 8 / R8 and his 156, 170: the chest grows | brief 124:2, :18: "the chest model never changes" |
| Variants | TEMPLATE.md:50: generators only, never hand-made | briefs 121-124 hand-build 5 / 3 / 6 / 8 variants |
| Pixel size in parallel briefs | brief 122:22: reveal chest at the SAME 2-px pixel size (96-120 art px) | briefs 121:23, 123:20 at 4 screen px per art px. Launched within 6 minutes of each other, so the new chest art can't drop into the other prototypes without breaking R0 |
| Selling | COMMON 13 / 16: Robux rules for "anything sold later", luck boosts shown with numbers | BIBLE §10: never sell randomness |
| UI | COMMON 29 (COMMON.md:36): the goal is a NUMBER with a word, always on screen; scene-only goals were missed by every judge | brief 123: the luck number must be in the world, not a UI panel |
The UI row matters most: the project's own judged evidence (COMMON 29) supported a plain on-screen counter, and the luck brief ignored it.

## 4. What is MISSING from briefs that he keeps asking for
1. **Pictures of what good looks like.** No chest brief from 089 to 124 attaches or points to an image of a reference reveal. Brief 125 is the first, and the lead says so (LESSONS.md:381: "helpers never SEE the references"). The only image anchor is "next to the captain" (ART 0), which is a style check, not a quality bar. His loved Lantern Maw (owner-shots/19, 139) and the LAB toys (74) are never shown in a chest brief.
2. **His named references.** Snipe For Animals and the egg games (153, 154, 171) are missing from every brief after 091.
3. **What the grade DOES.** No brief says F vs S is a stated strength difference, or asks a helper to show it as power (171: "the same MYTHICAL weapon, but if they have F and you have S yours is considerably stronger"). The only place that says it is DECISIONS.md:137, which helpers aren't told to read. Briefs 121-124 have no grade at all.
4. **His priority order.** No file puts GOOD LOOKING first. The bars that exist are lint numbers.
5. **The final screen.** EQUIP NOW / COLLECT has been asked for since 156. Brief 093 built it, but 111 dropped it (AUDIT-reveal-v3:15), and none of 121-124 owns it.
6. **A quality target for the chest itself.** Brief 122 sets materials and sizes but gives no picture of a chest that the lead or the owner considers great.

## 5. Volume of rules
A visual helper on a chest brief is told to read:
- COMMON (35 numbered rules), the TEMPLATE extras (11), ART-DIRECTION (25 rules + 8 refinements), HIS-TASTE (~24 rows).
- REVEAL-BIBLE (~64 bullets and table rows + a 19-box checklist), BRAIN-MAP (13 rows, each with a test), DISLIKES (94 lines) and SHELF.
- The pixel research notes (4,787 words).

That comes to about 190 binding items and roughly 25,000 words of required reading before a 900-word brief (wc -w: COMMON 2,266; ART 1,574; HIS-TASTE 1,175; BIBLE 2,887; BRAIN-MAP 1,196; v3 audit 1,426; DISLIKES 2,786; pixel notes 4,787). Several of them contradict each other (section 3), and the overrides are layered rather than merged.

At medium effort, a helper will satisfy what it can measure (holds, lint, bans) and drop what it can't (looks good, cinematic). That is what the v3 audit found (AUDIT-reveal-v3:23). The volume is itself a cause.

The 10 that matter are listed in the pack below. Most of the rest are fight-page, shop, phone or ethics rules that belong in a reference file, not in every visual prompt.

## 6. Prompting: over-specified in the wrong places, under-specified in the right ones
**OVER-specified:**
- Millisecond tables written before anyone had seen motion (111:31-42, 12 rows).
- Economy numbers in a visual brief: luck x4 for Gold, x3 per strike, cap x30, Kraken x10,000 (123:20; 124:19-26; BRAIN-MAP-CHEST.md:5).
- Pixel sizes, salience densities and lint thresholds.
- Concept names the lead invented and handed over as the design: capstan, compass and so on in 123:24-29; the eight events in 124:19-26; the three chest families in 122:20.

The helper is never asked to come up with the idea. It is asked to draw the lead's idea, six times.

**UNDER-specified:**
- What the result should look like: no reference image, and no "it should feel like X in game Y".
- Which of his asks has priority.
- What the grade means in strength.
- What "good looking" means for this chest.
- Who judges it, and against what. TEMPLATE.md:33-34 makes the lead the judge, and LESSONS.md:22-23 admits "My eye and my judges have never predicted his verdict on appeal."

There is also no step where a helper studies a reference before designing. Research and making are always separate briefs, so the person drawing never sees what research saw. AUDIT-reveal-v3:35-42 lists findings that "were in the reports" but never reached the work.

## 7. LEAN BRIEFING PACK for chest/reveal work (replaces the paste-in of COMMON + ART-DIRECTION + REVEAL-BIBLE §9 + BRAIN-MAP for these briefs)

### A. His priorities, in his order (verbatim)
1. "THE MOST IMPORTANT IS GOOD LOOKING, chest needs to be good looking, animations need to be good looking, cinematic needs to be good looking" (171)
2. "what we need is great timing" (171); "its INSANELY fast I cant even process like okay gold, okay F or S or what did I get?" (169)
3. "you cannot rush F-S you need to make the grade feel important, because it is important for the weapon, its the reason for the weapons strength" (171)
4. "Its a luck meter, have you not seen luck in any roblox game like snipe for animals or all those egg games?" (171); "the egg reveal that like goes up and up and up" (153)
5. "why did it upgrade, it felt nothing like upgrading?" (169); THUNDERSTRUCK "starting slow, then coming more, more" (157)
6. "they dont get to see how strong their weapon is all that long, like it should be on the dance screen at the end or something where they can choose equip or collect" (169)
7. "It needs to get cooler and more cinematic the LONGER / RARER you get" (165); "how will I know if a golden chest is good, compared to like KRAKEN chest" (165)
8. "make sure the original chest looks good ... perhaps thunderstruck doesnt change the chest, but it gives it lightning aura" (170); "the chest look tiny" (164)
9. "dont give me on a REALLY early variation, and REMINDER to make variations so you can pick the best" (170)

### B. The 10 rules that matter
1. **LOOK FIRST.** Success means it looks great on the real deck beside the captain and next to the best things he loved (the Lantern Maw, the LAB toys). Lint numbers are a sanity check, never the bar.
2. **USE THE CONVENTION HE NAMES, MAKE IT BEAUTIFUL.** Luck is an on-screen "LUCK xN" counter like Snipe For Animals and the egg games. It multiplies on a visible cause, gets NICE/AMAZING/INSANE tags, and shows the honest "1 in N". Style the convention. Don't replace it with a metaphor.
3. **NEVER RUSH.** Every fact he must read (tier, rarity, grade, item) gets its own landing and a hold long enough to feel it, not just register it. There is no length cap on rare results. Common results stay short. When unsure, go slower and ask him.
4. **THE GRADE IS POWER.** The grade gets its own beat and its own close-up, and is shown as STRENGTH: the weapon's stat changing, F vs S side by side or as a number. It is not a seal spinning through letters.
5. **EVERY UPGRADE HAS A CAUSE** that you can see before the new colour.
6. **CONTINUOUS MOTION.** Use anticipation, action and follow-through. The camera may push, tilt and track as long as it moves smoothly. The chest keeps its screen spot. No jump cut ever moves or rescales the subject.
7. **IN THE GAME'S STYLE.** Objects use the 2-px grid, flat tones and a dark outline, seen from the side. One pixel size per object at any moment. Draw the chest BIG; it is the character.
8. **SAME CHEST, MORE ON IT.** Events add auras and effects to the same model and may grow it. Rarer means bigger, longer and more cinematic, one new layer per step.
9. **THE END SCREEN** is the hero pose holding the weapon (he liked it, 169), with its strength shown big and EQUIP NOW / COLLECT. It stays until the player chooses.
10. **SEA WORLD, HONEST, SAFE.** Everything belongs at sea. The celebration never lies about the result. Nothing random is sold. Flash limits apply (no white full-screen flash, at most 2-3 large flips a second).

### C. References to look at (attach the pictures, don't describe them)
- `docs/research/references/snipe|eggs|rng|grades/` boards (brief 125). The luck counter, tags, crack and result card.
- `docs/research_notes/Chest reveal pacing and climbs/egg_games.md` and `climbs_and_grades.md`.
- His loved bar: `docs/research/apl/owner-shots/19-lantern-maw-he-loves.png`; the LAB toys (Tide Breaker); the approved fishing page.
- The game-style anchors: the captain and the live SLAM chest (his pick, 152) on the real deck.
- The one ending he liked: reveal v3's final hero pose (169). Nothing else from v3.

### D. Never
Phone, sound, Roblox-porting talk. 3D-rendered or soft-shaded props. Molten/lava/ink CALAMITY. Wanted posters. Words instead of events. White-fill hit flashes. Luck shown as an in-world metaphor (capstan, compass, lantern and so on). Sails or lanterns as a rarity ladder. A grade shown only as letters. Shipping a single design or a first round to him.

### E. How to brief (process)
- The brief opens with section A and the asks it answers. It attaches 3-6 reference images.
- The helper proposes the look (several variants far apart) instead of drawing the lead's metaphor.
- Timings are set by watching, not by tables written in advance.
- Judging is done on motion against the references.
- He sees only a matured best variant with the alternatives beside it.

## Retire or rewrite
1. **NORTH-STAR.md**: rewrite. Keep the bar (:19-32) and gates 1-8. Drop or mark gate 11 Roblox, gate 12's old-game comparisons, sound, "real 3D" and "Not long".
2. **DOPAMINE.md**: mark the first-minute template and law 4's old-game lines as OLD GAME. Mark the 0.5-3 s peak and law 6 as not applying to chest reveals.
3. **COMMON.md**: split it. Keep a short "standing rules" file with rules 0, 2, 4, 5, 7, 9, 10, 11 and 33. Move 12, 13, 15, 16, 20-32 to a reference file for fight/shop work. Delete the withdrawn text. Fix the header date and rule 1's digest pointer.
4. **TEMPLATE.md**: delete COST RULES (:49-51) and "generators only" (:50). Replace "numbers are the spec; no adjectives" (:19) with "the LOOK first (references), numbers only for constraints". Replace "One round, then stop" with a stated number of rounds plus variants.
5. **ART-DIRECTION.md**: merge R0-R26 into the rules they override and delete the superseded wording (0's smooth particles, 8's 2.2x, 9's near-miss).
   - Rewrite 13 THE THEME LAW as a filter for CONTENT (what is in the scene), with the note: "conventions players know (LUCK xN, tags, 1 in N) are not exempt from looking good but are NOT to be replaced by sea metaphors".
   - Reconcile 16/22 (camera) with R22 (allow smooth pushes).
6. **REVEAL-BIBLE.md**: delete or mark the §2 LENGTH LADDER and its checklist box as superseded by §0.4. Add 169 and 171 to §8. Make §9's checklist start with his asks.
7. **BRAIN-MAP-CHEST.md**: rewrite the luck row (:10). Remove "magnitude with a picture" and log-size; point to the counter convention. Remove the invented luck economy numbers from visual briefs.
8. **HIS-TASTE.md**:
   - Add a 171 row: the in-world luck meters were rejected because they ignored the convention he named; STILL FINE: a styled LUCK xN counter.
   - Add a LOVED/REFERENCE line for Snipe and the egg games.
   - Move the colour-blindness order (:37) from "MY OWN RULES" to B, HIS HARD RULES.
   - Add "GOOD LOOKING first; grade = power".
9. **LESSONS READ FIRST** rules 3 and 12: mark them superseded for the chest chain (155, 170). Reconcile "fractional positions" (:28) with the whole-pixel rules.
10. **Briefs 116 and 123, and EXPERIMENTS E10's "make it part of the capstan"**: mark them REJECTED (171) so no later brief reuses THE HAUL capstan or any meter metaphor.
11. **Brief 111's beat table**: mark it as a counter-example. Keep only the hero-pose ending.
