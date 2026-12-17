# Game bible 4: every piece on the board

What exists today, in what state, and what tools we have to build more. The roadmap (`05-roadmap.md`) is built from this list.

State: **Strong** = keep and build on. **Works** = fine, needs tuning. **Broken** = exists but harms the game. **Dead** = code with no effect.

## Systems we have

| Piece | State | Notes |
|---|---|---|
| Turn-based combat engine | **Strong** | Statuses (burn, bleed, poison, slow, exposed, guarded...), crits, dodge, defense, haki effects, around 20 passives, mercy rule. `ServerStorage/CombatResolver.lua` |
| 308 skills with combos | **Strong** | Every style, fruit and weapon gives a moveset; conditions like "+35% vs Slowed". Balance unknown. `data/skills.csv` |
| Boss mechanics | **Strong** | Phases, shadow steal, gas fields, execution timers, regen, miss chance, scripted no-win fight (Grove). `data/stages.csv` |
| 18 story arcs, 93 stages | **Works** | East Blue to Wano-style Samurai Country, intros and boss text written. Numbers broken. |
| Gacha (4 categories, 7 rarities) | **Works** | Luck meter, hard pity, multi-roll, stash slots, server-wide announcements. Replace model and permanent luck are design problems. |
| 130 build items + 169 gear | **Works** | Mostly stat lines; passives only at Mythical/Secret. `data/pools.csv` |
| Crew (10 members, 3 mission tiers) | **Works** | Story unlocks, passives, timed missions. Rewards don't scale; Cook boost is dead. |
| Training + 3 Haki | **Works** | Haki unlocks at Physical 10/20/25 are good milestones; +2 DMG per level is too weak to matter. |
| Jobs | **Broken** | One job matters at a time; fishing outearns jobs; three payout formulas. |
| Fishing | **Broken** | Strongest income by far (2^B), drives inflation. |
| Dungeons (6 reachable + 1 for a missing arc) | **Works** | Infinite floors, milestones, auto-fight, auto-salvage. Linear difficulty. |
| Upgrades (3 tiers, 30 upgrades) | **Broken** | Category exploit and duplicate level tracks. |
| Rebirth + Paradise Rebirth + rebirth shop | **Works** | Good bones (credits, perks, keeps rolls); costs double, rewards add a fixed step. |
| Equipment shop | **Works** | Arc-gated rarity; fixed prices die late game. |
| Daily (streak, playtime tiers, 5 tasks) | **Works** | Tasks rotate deterministically per day. |
| Battle Pass (30 tiers, premium) | **Works** | XP from fights, jobs, rolls, tasks. |
| Offline earnings + return gift | **Broken** | Don't scale; worthless late game. |
| Achievements (20) and Events (5) | **Dead (UI)** | Server grants rewards; no page shows them. |
| Analytics module (30 events, A/B tests) | **Dead** | Fully written, never connected. |
| Gem currency | **Broken** | Buys every Robux gamepass after hours of idling. |
| Robux: 8 gamepasses, 11 products | **Works** | Gamepass ownership verified properly on join; products lack purchase-ID records. |
| Leaderboard + seasons | **Works** | Season text stale. |
| Promo codes | **Works** | Public test codes are generous. |

## Player-facing layer we have

| Piece | State | Notes |
|---|---|---|
| Navigation: Home + 4 primary tabs + More drawer (12 pages, 4 groups) | **Works** | Sound pattern. Primary choice (Jobs, Train) doesn't match where value is. |
| Home hub: hero goal, up to 3 reminders, stat pills | **Works** | Right idea. Hero card too big, only 3 reminders, one reminder likely dead. |
| Badges (Jobs done, Daily, Rerolls, More dot with pulse) | **Works** | Covers only 3 pages directly. |
| 4-step tutorial with nav locking, guide, nudges, page tips | **Broken** | Step 1 fight is lost about 75% of the time. |
| Hotkeys (1-0, Q/E/F/G/B/L/X/M/R/Esc) | **Strong** | Rare in Roblox games. |
| Cinematics: intro splash, arc cleared, haki unlock, rebirth, roll reveal, build reveal | **Works** | Exist in code (`RebirthCinematic`, `RollReveal`, `BuildReveal`); all 2D. |
| Toasts (265 call sites) | **Works** | Main feedback channel; text-heavy. |
| Theme / components | **Broken** | Washed-out button text, tiny type, no One Piece identity. |
| Background art per page (17 images) | **Works** | Visible since step 1. |
| Music (2 lofi One Piece tracks) and 12 sounds | **Works** | All sounds filled since step 1. |
| Phone support (`IS_PHONE`, safe areas) | **Unknown** | Code exists; not tested on a device. |

## Tools we have (our moves)

| Tool | Status | What it lets us do |
|---|---|---|
| Git repo with full baseline | Ready | Undo anything exactly |
| Studio MCP | Ready | Edit scripts, playtest, screenshot, click, type, run Luau |
| **Combat simulation in Studio** | **Proven today** | Runs the real combat code thousands of times in seconds (first-fight test) |
| Blender MCP | Connected | Models, rigs, animations for Studio import |
| Studio MCP generation tools | Available, untested | `generate_mesh`, `generate_texture`, `generate_material`, `generate_procedural_model`, `search_asset`, `insert_asset` |
| Data extraction (`tools/extract`) | Ready | Every table as verified CSV |
| Analytics module | Exists, needs wiring | Funnel and economy data after relaunch |
| Roblox Creator Dashboard | Yours | Old retention/engagement numbers |

## Tools we don't have yet

| Tool | Why we'd want it | Cost |
|---|---|---|
| Rojo | Files become the source of truth; instant sync instead of 6-minute exports | You install Rojo + plugin (~15 min) |
| Roblox Open Cloud API key | I can upload images, models, sounds and animations myself | You create a key with limited scope |
| Image generation | Island art, character portraits, icons, item art | An API (e.g. Flux) or you generate and hand me files |
| Economy simulator (full player bot) | Tune every number against pacing targets | Built from the combat sim above |
| Reference clips for VFX/animation | The workflow that works (research) | You or I pick references per ability |
