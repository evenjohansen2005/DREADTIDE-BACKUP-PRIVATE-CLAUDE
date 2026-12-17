> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Game bible 8: how we change the game

Target (owner, `07-decisions.md`): **a One Piece fighting game where you sail an adventure, build your fighter, and idle systems make you stronger.** It stays a **UI game**, with advanced UI that feels 3D in places. **Fighting and gacha are the most advanced systems.** Later: 1v1 PvP, team fights, server-wide boss events.
Revised 2026-10-24: the "3D Stage behind the UI" idea was rejected by the owner and removed.

---

## 1. Approach: advanced UI that feels 3D

Everything happens in the UI. "3D feel" comes from these UI techniques:

| Technique | What it gives | Used for |
|---|---|---|
| **ViewportFrame + WorldModel** | Real 3D models and *animated* characters inside a UI panel (Humanoid animations play inside a WorldModel) | Your avatar and the enemy in the fight panel, the spinning fruit/weapon in a gacha reveal, the ship on the Sea Chart |
| **Flipbook VFX (sprite sheets)** | Fire, lightning, slashes, explosions as animated images. Made in Blender (3D effect rendered to frames), played in an ImageLabel | Skill effects, hits, status effects, rarity bursts. ViewportFrames can't show particles, so 2D flipbooks carry the effects |
| **UI motion** | Tweens, screen shake, zoom punches, hit-stop (a short freeze on big hits), parallax layers | Every hit, crit, roll and reward |
| **UI particles** | Many small images moving by script | Coins, sparks, rarity confetti |
| **Layered art** | Background, mid and front layers moving at different speeds | Island scenes, Sea Chart, reveal altar |

All of these work on phones if kept light, with a quality setting.

## 2. Journey and progression features
- **Sea Chart (approved):** a nautical map of the 18 islands replaces the stage list, inside the Fight tab. Beat a boss, the route lights up, the ship sails to the next island (short animated crossing on the chart, skippable), and an arrival card shows the island's intro (`ArcIntro` texts exist). Each island has its own art and music. The Home hero card becomes "Next island".
- **Wanted poster:** bounty as your identity, with your avatar headshot, bounty and title. On Home, the leaderboard and after bosses. Gives Bounty a purpose (flaw 15).
- **Devil Fruit Compendium:** every fruit, style, weapon and bloodline; undiscovered ones as silhouettes. Gives the "owned" lists a purpose and fits the spin-and-slots model.
- **Boss moments:** intro card (texts exist), visible rage bar, phase-change moment, a signature move with its own effect.
- **Later:** 1v1 PvP (same turn engine), server boss events, team fights, Elbaf (arc 19).

## 3. Fighting and gacha: the most advanced systems

### Fight panel (target)
- Your avatar and the enemy as animated 3D models in a ViewportFrame, facing each other.
- Skill cards with icons, cooldown dials and a clear role (basic / special / ultimate).
- Enemy intent ("Next: Raigo, heavy") and a rage bar.
- Every hit: attack animation, flipbook effect, damage number pop, hit-stop on crits, screen shake on finishers.
- Status icons with stack counters and timers.
- Auto-fight for cleared stages, with x2 speed.

### Gacha reveal (target)
- Build-up animation, then the item appears as a 3D model (fruit/weapon) in a ViewportFrame.
- 7 escalating rarity sequences (Common quick pop up to a Mythical/Secret full-screen cinematic with server announcement).
- Then "choose which slot to replace" (owner decision).

## 4. Order of work

**Content design comes before art** (owner decision): animations and effects are made for the final skill set.

| Step | What | Output |
|---|---|---|
| **A. Combat rules 2.0** | Turn flow, statuses and stacking, rage, dodge, auto-fight rules, skill slots and roles | One rules spec, owner-approved |
| **B. Content redesign** | Roster of fruits, styles, weapons, bloodlines: keep, merge, cut or add. A kit template (what every fruit/style/weapon must have). New names and effects where better | Roster + kits, owner-approved |
| **C. Pacing targets** | How long the first fight, first boss, arc 1, first rebirth take; daily return hooks | Targets table = simulator tests |
| **D. Numbers (Phase 2)** | Every value generated from curves, proven by the simulator | New data files |
| **E. Fight + gacha UI (Phase 3)** | The two advanced systems above, plus new onboarding | Playable in Studio |
| **F. Sea Chart, poster, theme (Phase 4)** | Navigation polish, new look | |
| **G. Art libraries (Phase 5)** | Animations per style family, flipbook effects per element, models per fruit/weapon, boss signatures | Made for the final roster from B |
| **H. Relaunch (Phase 6)** | Wipe, Season 2, analytics funnel | |

**One early pipeline test (any time):** one effect made in Blender, rendered to a flipbook, playing in a UI panel, plus an avatar animating in a ViewportFrame. It proves the technique, not the content.

## 5. Pipeline for art (from the research)
Reference image/video → Blender MCP (model, rig, animate, or render an effect to frames) → compare against the reference and fix → export (FBX for models, keyframes for animations, PNG sprite sheets for effects) → upload (needs a Roblox Open Cloud API key from the owner) → plays in the UI. No real One Piece character likenesses or names (the game already uses renamed characters).
