# Game bible 7: owner decisions

Decisions the owner made; they override earlier proposals in `03-direction.md` and `06-combat-review.md`.

## 2026-10-24

### What the game is
- **A fighting game where idle makes you stronger.** The core is building the best skills and winning fights; jobs, fishing, training and crew feed your power while you're away.
- **Planned later:** 1v1 PvP, team fights, server-wide boss events. Combat changes should keep these possible (the engine is player vs enemy data today).

### Difficulty curve
- **Arc 1 is a learning area:** just fighting, no mechanics. But players **must lose some HP** in arc 1, so it never feels "too easy, I leave".
- **Mechanics and the need for skills ramp up gradually** after arc 1.
- **Real danger starts at arc 3.**

### Boss rage
- The hidden boss timer becomes a **visible rage bar**, so players know it's coming.
- Instead of jumps (x1.15, x1.35 ... x3.5), damage should **rise a little every turn**, smoothly. Exact curve: Phase 2 (simulator).

### The Light Admiral (scripted can't-win fight)
- Make it a survival challenge, and **make it obvious** to the player that it's a survival fight, not a normal one.

### Dodge
- The owner's real concern: **players must never dodge infinitely.**
- Direction: **dodge chance stays low** ("really low"). Exact cap: Phase 2 (today's cap is 55%, plus a penalty after 3 dodges in a row).

### Auto-fight
- Make it smarter: it should use defensive and utility skills sensibly (e.g., guard before big telegraphed hits).

### Rolling (gacha model)
- **Keep spin-and-replace** with the stash slots: today 2 slots plus 1 from the Battle Pass, so effectively 3 per category (for fruits: 3 devil fruits, 1 active). Players keep alternatives to test different techniques.
- **Improve the UX:** after a roll, the player **chooses which slot to replace** (active or a stash slot), and it's easy to understand.
- (Supersedes the "collect with duplicates" proposal in `03-direction.md`.)

### Gems
- Gems **stop buying Robux gamepasses.** Gems buy rerolls and cosmetics.

### Presentation (2026-10-24, later the same day)
- **Rejected:** a 3D world/"Stage" behind the UI.
- **The game stays UI-based,** but the UI gets advanced: 3D models, VFX and animations *inside* the UI so parts of it feel 3D.
- **Fighting and gacha are the most advanced systems in the game** (the main dopamine sources).
- **Sea Chart approved:** players should feel they're really travelling and progressing.

### Content is open to redesign
- This is a **year-old project**, not a polished one: fruits, styles, weapons, skills, names and effects can all be redesigned, replaced or cut. Nothing in the current skill set is sacred.
- So **content design comes before art:** animations and VFX are made for the final skill set, not the current one.

### Process
- Owner doesn't open markdown files: everything needed from the owner must be written out in chat.
- Rojo: test directly on the real place (no copy); scripts are fully backed up in git.

### Combat rules 2.0 approved (2026-10-24)
- The owner approved `09-combat-rules-2.md` as proposed, and delegated design approval: "If you like it, it's approved." The owner will test when the game is fully finished.
- Next focus chosen together: **visual design** (first impression: intro, tutorial, page looks, colors for eye strain/dopamine, placement, sizes, dead space), because it won't change through playtests. Research before acting.

### Redesign decisions (2026-10-25)
- **Name: "Pirate Incremental".** The logo image that says "Pirate Odyssey Incremental" gets redone; the intro uses the new name.
- **Achievements and Events: "Coming soon".** Shown in the More drawer as dimmed silhouette tiles with a SOON tag (not clickable), so players have something to look forward to. Server grants stay off until the pages are built.
- **Crew look like the real One Piece crew** (recognizable Straw Hats; role titles like "Swordsman" stay as names). Characters are described by their visual archetype only; designs blocked by Roblox moderation get moved further from the exact likeness, never prompt-engineered around the filter.
- **Bosses look like their One Piece counterparts** under the game's existing renamed titles (Captain Ironaxe, The Clown, ...), same rule as the crew.
- **Gacha reveal tiers:** Common/Uncommon get no cinematic (card pop); Rare to Legendary build up longer and brighter; Mythical and Secret get their own big cinematics.
- **Home and Sea Chart mockups loved as-is; Fight approved** (pending better character models). Polish happens after everything is imported into Roblox.
- **Generated people are not good enough (2026-10-25).** Owner: Roblox-generated characters look poor. Keep the crew and boss models we have for now; build characters ourselves later (Blender modeling/rigging). Roblox generation continues only for objects (fruits, weapons, gear, crests, icons), where it works well.

## 2026-12-06

### Combat should be "Pokemon-advanced"; direction delegated
- Owner: "I want the combat to be pokemon-advanced ... It's one piece inspired. Do what you feel is best." The owner does not want to make these calls; Claude decides and explains in chat.
- **What that means here** (builds on `09-combat-rules-2.md`, which already has turn order by Speed, one status rule set, roles, intents, an Ultimate):
  - **Element matchups:** every skill and every enemy has an element; a hit on a weakness is "super effective", a resisted hit is weak. The chart is designed in the combat session, after the 308 skills have been read.
  - **Team-building is the stash:** up to 3 fruits, styles and weapons per category; players swap before a boss to counter its element.
  - **Not taken:** a team of six that switches mid-fight, PP. One fighter, one build.
- **Build for change:** content (skills, fruits, bosses, names, effects) and combat rules may be replaced. Rules read `Shared/Economy.lua` knobs and rarity, never named content.

### Order of work (Claude's call, 2026-12-06; replaces "economy, then fight bug pass, then content review")
1. Finish task 5.2 (power). 5.2a is done on `p5-power`; 5.2b is next.
2. **Combat next, on paper first:** rules 2.0 plus elements, and the final skill set by role and element. It decides what art gets made, so it unblocks animations and effects.
3. Build the new fight engine as a slice on arcs 1-3 with its fight screen, so there is something new to play.
4. The economy tasks that do not touch fights (5.4 income, 5.5 rebirth and prices, 5.6 gacha) fit in whenever there is usage; they do not depend on combat.
5. The fight-dependent ones (5.3 enemies, 5.7 onboarding, 5.8 close-out) come after the new engine.
6. **Numbers are tuned last** (phase 6), after combat and content, so they are tuned once.
