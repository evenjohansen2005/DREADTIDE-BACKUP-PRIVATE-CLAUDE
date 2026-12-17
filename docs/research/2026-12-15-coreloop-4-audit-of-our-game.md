# Core loop 4: a strict audit of OUR game as designed today (2026-12-15, written 2026-12-14 ~19:10 UTC)
Asked for by the owner: "We can have HUNDREDS of different things, but if the core-loop isnt good, we simply arent going to keep players ... THINK WHAT PAGES TO CUT, LIKE DO WE CUT GEAR SHOP AND SO ON. BE STRICT."
Rules I audited by: the player is a 10-year-old with 30 seconds of patience; every extra page dilutes the loop; a page that does not feed the loop must earn its place on its own or go. Nothing here is softened. These are verdicts to argue with. They are not decisions: only he decides.

## What was read (and how to repeat)
Read whole: `docs/OWNER-GUIDANCE-DIGEST.md`, `docs/DECISIONS.md`, `docs/BOARD.md`, `docs/NORTH-STAR.md`, `docs/DOPAMINE.md`, `docs/research/2026-12-14-brainstorm-14-*.md`, `-15-*.md`, `-17-*.md`, `-18-*.md`, `docs/reviews/2026-12-14-critic-seatoy.md`, `docs/redesign/v3/fxkit/pages/upgrades/NOTES.md` (round 3 part), `docs/redesign/v3/fxkit/pages/daily/NOTES.md` (rounds 2 and 3).
Read in part: `docs/pages/ORDER.md` (section 0), `docs/game/08-income.md` (8.1 to 8.3), `docs/game/01-overview.md` and `15-pages-now.md` (grep for page lists), `docs/redesign/v3/fxkit/sea/README.md` (grep for outputs), `docs/redesign/v3/fxkit/pages/shared/shell.js` (the PAGES list).
Skimmed: the header comment of all 23 files in `src/StarterPlayer/StarterPlayerScripts/Client/Pages/`, `src/ReplicatedStorage/Data/DataIndex.lua`, the field list of `DefaultState.lua`, the names in `Progression.lua` and `Monetization.lua`, the unlock table in `Client/Navigation.lua`.
NOT read: the fishing page code, the LAB toys themselves (I did not play anything), `StoryArcs.lua`, `Skills.lua`, `Pools.lua` line by line. Nothing was opened in a browser. Visit frequencies below are my estimates from the design text, not measurements.
To repeat: read the list above in that order, then `grep -nE "id: '" docs/redesign/v3/fxkit/pages/shared/shell.js` for the live page list, then `head -5` of every `src/.../Pages/*.lua`.

---

## 1. Every page and system, old and planned (one line each)
Columns: what the player DOES / what it PRODUCES / what it CONSUMES / how often he would visit. "Old" = in `src/` only. "Plan" = in the docs (brainstorms 15, 18, shell). "Built" = a pixel page or toy exists in `docs/redesign/v3/fxkit/`.

### Planned pages (shell list + brainstorm 18)
1. FIGHT (plan; toy SEA 1 in LAB; round 3 rejected). Watches an auto stage-pusher; taps skill icons (today dead clicks) and a gull. / Beli, bounty, stage progress, boss drops (reroll tokens, weapons, mates). / "Power" (an undefined sum of everything else). / Always on screen while AFK; actively, a few times a session.
2. REROLLS (plan; toy THE ROLL in LAB). Presses ROLL, watches the reveal. / A fruit, style or weapon = a new skill clip; a serial for top tiers. / Reroll tokens (bosses, daily, fishing crates, Robux). / Per session, in bursts when tokens pile up.
3. FISHING (built, the owner's favourite). Casts, times the hook, watches depth, reveal, second luck. / Fish (log), Beli, pearls, rare crates/chests/fruits = roll tokens. / Bait, pearls, rod upgrades (its OWN economy: bait shop, pearl shop, sky shop, tackle, rod rack, quests, inventory, secrets). / Per minute when active; auto-fish AFK.
4. UPGRADES (built round 3, shipyard). Taps a ship part, taps BUILD. / Permanent multipliers (33 parts: damage, HP, XP, Beli, fishing, crew, skill slots). / Beli. / Per session, several times.
5. TRAIN (plan). Leaves the hero training. / XP into one combined level. / Time. / Once to set, then never (it runs by itself).
6. JOBS (plan; old). Sends a job (mates in the plan). / Beli every 10 s, by itself. / Nothing. / Once; then forgotten.
7. CREW (plan; old). Picks three mates. / Assist strikes in fight. / Mates (from sea bosses). / Once per new mate (one per sea, so about once an hour).
8. GEAR (plan; queued H1). Equips hat/coat/boots/accessory/weapon. / Looks + numbers on the hero. / Gear (from shop, drops, rolls). / Once per new item.
9. GEAR SHOP (plan; old). Buys from a crate that restocks every 5 min. / Gear. / Beli (+ Robux restock). / Every 5 min if he cares; in practice rarely.
10. SKILLS (plan; toy K2 failed gate). Looks at four slots, plays clips, sees mastery. / Nothing (skills come automatically from what you rolled). / Nothing. / Once after a roll, out of curiosity.
11. DAILY (built round 3). Taps today's chest. / Beli + rerolls (+ gems on day 30). / A login. / Once a day.
12. DUNGEON (plan; toy K4 running). Dives floors, picks one of three boons. / Drops, gear, rolls. / Time and attention. / A few times a day.
13. HOME / HALL (plan; queued H2, after avatar and gear). Looks at other players, clicks their cards. / Status, social, harbour boss chest. / Nothing. / Every login (it is the landing page).
14. REBIRTH (plan; old). Resets the run for a permanent boost. / Permanent multipliers, a new ocean. / All run progress (Beli, sea, training). / Once every few days.
15. RANKINGS (plan; old). Reads boards. / Nothing. / Nothing. / Once a session at most.
16. BATTLE PASS (plan; old). Claims tiers. / Mixed rewards. / Pass XP from everything; Robux for premium. / Once a session.
17. TREASURY (plan; old Robux page). Buys passes and bundles. / Whatever is sold. / Robux. / Rarely; it should come to him, not he to it.
18. SETTINGS (plan as a pop-up; old). Sound, effects, codes. / Comfort. / Nothing. / Once, then when something annoys him.
19. BOOK (plan, brainstorm 18 / P3). Looks at rows of enemies, variants, fish, weapons, fusions. / Row prizes (unspecified). / Nothing. / Once a session at most.
20. LAB (toys; not the game). Not for players.
21. PLACES / HARBOUR NAVIGATION (plan S5). Moves between pages by camera moves over a ship/harbour. / Immersion. / A step between him and every verb. / Every page change.
22. SECOND-MONITOR / AFK MODE, RECAP FILM, COLOUR-AND-SOUND CODE, GULL (plan S1 to S3, COMMON 17). Systems, not pages. Recap = once per return; gull = every few minutes.
23. INTRO CINEMATIC + FIRST ROLL (plan; unbuilt). Once.
24. HARBOUR BOSS (plan, inside hall). Everyone hits one boss on a clock. / A chest for all, a damage board. / Power. / Hourly.
25. SKILL MASTERY + MASTER SKILL FUSION (plan, brainstorm 18). Uses skills; mastery evolves the clip; fruit + weapon mastered = a fused master skill. / Spectacle, identity. / Fight time. / Continuous, invisible.

### Old game only (`src/`, input not spec)
26. HUB (old, unreachable): a launcher of shortcut cards. Nobody ever saw it.
27. STORY (old, unreachable): arc and stage list. The Sea Chart inside Fight replaced it.
28. EVENTS (old, unreachable, "coming soon"): timed events. 29. ACHIEVEMENTS (old, unreachable, "coming soon"): lifetime counters with prizes.
30. HAKI: three extra training tracks (Armament, Observation, Conqueror) unlocked by Physical level. 31. BLOODLINE: a fourth roll type with its own 30-min free timer, stash and pity.
32. GEMS + gem shop; 33. REBIRTH CREDITS + rebirth shop (perks like Lucky Fisher, Auto Upgrade); 34. PARADISE REBIRTH (one-time, opens arcs 13 to 17).
35. CREW MISSIONS (mates sent away on timers). 36. PLAYTIME TIERS, DAILY CHALLENGES (five tasks), RETURN GIFT, PASSIVE BOUNTY (cap 50K a day).
37. STASH SLOTS, PITY, AUTO-SALVAGE of gear by rarity. 38. OFFLINE EARNINGS + WELCOME BACK. 39. TUTORIAL (4 steps) + INTRO SPLASH. 40. PROMO CODES. 41. GAMEPASSES (auto fish, 2x Beli, VIP, VIP+, crew slot, stash slot, fast bloodline timer).
Old currency count: Beli, Bounty, Gems, Rebirth Credits, four kinds of reroll, Battle Pass XP, XP, Haki XP x3. Planned currency count (from the new docs): Beli, Bounty, pearls, bait, gems (daily day 30), "bubble currency" (digest 50), reroll tokens (three or four kinds), combined level, mastery, Robux. That is too many for a 10-year-old.

---

## 2. What feeds what today (the map)

```
                        +---------------- Beli ----------------+
                        |                                      v
 JOBS --Beli--> (pile)  |   FIGHT --Beli/bounty/tokens/mates--> UPGRADES --power--+
 DAILY --Beli,tokens--> |     ^  \--bounty--> RANKINGS (dead end)                 |
 TRAIN --level--------------> FIGHT                                               |
 REROLLS <--tokens-- FIGHT, DAILY, FISHING(rare), TREASURY                         |
 REROLLS --fruit/style/weapon--> SKILLS (viewer) --> FIGHT                         |
 GEAR SHOP --gear--> GEAR --numbers--> FIGHT                                       |
 CREW (mates from FIGHT bosses) --assists--> FIGHT                                 |
 FIGHT <------------------------- "power" (one undefined number) <----------------+
 FISHING --pearls--> BAIT/PEARL SHOP/RODS --> FISHING   (closed loop)
 FISHING --Beli--> (pile)   FISHING --log--> BOOK (dead end) --> HALL trophy (unbuilt)
 DUNGEON --drops--> GEAR / REROLLS          REBIRTH --resets everything--> FIGHT sea 1
 HALL, RANKINGS, BATTLE PASS, TREASURY, SETTINGS: hang off the side, nothing flows back into the loop
```

What this is: ONE intended loop on paper (fight -> wall -> get stronger -> fight). In the docs it is a hub with NINE spokes all feeding one undefined number ("power"), plus one fully separate loop (fishing, with its own currency and five shops of its own), plus a pile of menus on the side. In what is BUILT today it is no loop at all: the three finished pages (Fishing, Upgrades, Daily) are side pages; the spine (Fight) is a toy in the LAB; the economy is placeholders by his order; and the built pages do not even share one player (Upgrades mounts the shell without `persist`, so Beli spent there is not seen on Daily; Daily NOTES round 3).
The only thing that connects the pages is ONE line in brainstorm 15: "at a wall the game points at one gold thing". That arrow is not designed, not built and not tested.

DEAD ENDS (output goes nowhere that matters to the loop):
- RANKINGS: produces nothing. - BOOK: "row prizes", never specified. - BOUNTY (the number): only feeds rankings; three other "show-off numbers" compete with it (sea/stage, combined level, Beli in the hall). - PEARLS: only buy more fishing. - THE FISH LOG: only fills itself. - JOBS: Beli into a pile that Fight already fills. - SKILLS page: produces nothing; skills are already decided by the rolls. - SETTINGS (fine, it is a utility). - BATTLE PASS (rewards, but a season plan, which he said not to plan now).
ORPHANS (nothing in the loop sends him there):
- GEAR SHOP (only its own 5-min timer), CREW (mates arrive by themselves), SKILLS, BOOK, DUNGEON (no wall points to it), RANKINGS, BATTLE PASS, TREASURY, JOBS, TRAIN after the first visit. FISHING is pointed to by the gold arrow only in words ("roll, train, upgrade, fish"), and its power contribution is just Beli, so the arrow will rarely choose it.
Power sources into fight: train level, ship upgrades, gear, gear shop, three roll slots, skill mastery, crew assists, dungeon drops, plus Beli from jobs/fishing/daily. That is nine knobs on one number. A child cannot tell which one moved it.

---

## 3. What he actually does, under the current design
- SECOND 1 TO 60: brainstorm 15 plans a 30-second cinematic, then the first roll, then fight "inside the first minute". That breaks our own rules: NORTH-STAR says "playing within about ten" seconds, DOPAMINE law 6 says the player must cause the spectacle. So: ~30 s of watching, ~10 s rolling (the one good thing: a guaranteed good reveal), ~20 s of a fight he does not control. In today's SEA 1 toy: 1.5 s blank loading bar, first "wow" at ~5 s (Flame Fist).
- MINUTE 1 TO 10: he watches kills (40 to 95 a minute), sea dots fill. He clicks the skill icons: nothing happens (critic: 10 of 12 click targets are dead; the ultimate fires 1.5 s earlier at most). The gull is the only thing that answers. At about minute 1 the first boss stalls at 30% and says NOT YET (scripted, the critic's "NOT FIXED"). Pages open one at a time, but the planned wall is at 10 to 20 minutes, so between the first stage and the first wall there is NO decision at all.
- FIRST BOREDOM POINT: about MINUTE 2 TO 4. The spine plays itself, the clicks are dead, and the first real choice (the wall) has not come yet. This is before any side page has opened. A 10-year-old leaves here. The fix is not another page; it is a verb inside fight, or starting him in fishing (which has a verb).
- HOUR 1: brainstorm 15 says a new sea at "an hour"; brainstorm 17's own retention correction says the first big change should land at about 20 minutes. Contradiction (section 6). Realistically: 3 to 6 walls, each "gold arrow -> upgrades or roll -> back". He has seen fight, rolls, upgrades, perhaps fishing. If fishing opens, it eats the session, and the spine stops moving (fine for fun, bad for the loop).
- HOUR 5: seas 4 to 8, the same farm -> wall -> upgrade cycle, now across 9 sources of power. The spectacle ladder (rarer skills own the screen) is the only thing that changes kind. Mastery evolutions arrive here, if the skills toy's gate failure (K2: "mastery levels look alike") is fixed.
- DAY 7: the docs have almost nothing for day 7. Daily day-7 chest (a page he found "REALLY hard to understand"), rebirth (late, no maths, and it contradicts "nothing is ever taken"), the hall and harbour boss (unbuilt, after avatar and gear), rankings. Brainstorm 15's whole plan for weeks is one line: "rebirth into a second world". Reason to come back on day 7 = UNDESIGNED.

---

## 4. Verdicts, page by page (CORE / MERGE INTO x / LATER / CUT), with what each cut throws away
Launch target: SIX pages + two pop-ups: FIGHT, REROLLS, FISHING, UPGRADES, HERO (gear + skills + crew), HOME; pop-ups SETTINGS and TREASURY. Everything else is merged, later or cut.

| Page / system | Verdict | Why | What the cut throws away |
|---|---|---|---|
| FIGHT | CORE | The spine and the AFK screen; without it there is no progress or wall. BUT it must get one real verb before anything else is built (live skill taps, a finisher, the gull). | - |
| REROLLS | CORE | The lottery, the identity (rolling = a new skill show), the thing we sell ("We sell re-rolls"). | - |
| FISHING | CORE | The best page we own and the only one with a hands-on verb. It is already the "one more page that is active" he asked for in entry 13. It must be WIRED in: fishing must drop roll tokens and skill-relevant things often enough to matter to fight. Its own sub-shops (bait, pearl shop, sky shop, tackle, rod rack) should collapse into ONE fishing upgrade panel. | Pearls as a separate currency if folded into Beli; a few of its shops. |
| UPGRADES | CORE | The one Beli sink; an incremental without a sink has meaningless money. Cut the invented FLAG trade-off and the long "A HELPER: PEARL..." sentence. | The ship-flag branch choice (invented, round 3). |
| TRAIN | MERGE INTO FIGHT | One verb "leave him training" is the same as "leave him fighting". Kills give XP to the ONE combined level he asked for (59); the training montage becomes the hero's idle animation on Home. | His named AFK "training" as its own place (13); a "second training spot" to sell; the old Haki tracks. |
| JOBS | CUT (offline Beli goes into the return recap) | Zero decisions; a 10-second job that pays by itself is a second idle income beside fight's. ORDER.md already doubted it. | "job offline" from his AFK list (13); a Beli trickle; a mate-slot product. |
| CREW | MERGE INTO HERO (no own page at launch) | He said "I don't really understand what the crew does" (70). Mates join from sea bosses and assist in fight; picking 3 of 3 is not a choice. A slot row on HERO is enough. | Missions, a crew roster screen, the 4th-slot gamepass for now. |
| GEAR | MERGE INTO HERO | Gear, skills and crew all answer one question: "what does my hero have?" The old game already merged Gear + Skills into "Loadout". | A separate cabin-mirror page (the mirror becomes HERO). |
| GEAR SHOP | CUT | A second lottery beside rerolls and a second Beli sink beside upgrades, on a 5-min timer nothing points to. Gear comes from boss drops and rolls. | A 5-minute return clock; a Beli sink; the "merchant ship ties up" moment (can return as a rotating daily event, later). |
| SKILLS | MERGE INTO HERO | Skills already come from the four slots; the page only displays. Keep the clips playing on HERO and mastery shown in fight. | A dedicated "training mat" screen; nothing functional. |
| DAILY | MERGE INTO HOME (a pop-up on login) | He found it "REALLY hard to understand" (61); round 3 answered with MORE text plates. One chest on login, one tap. | The 7-station beach, the 30-day bar, the streak rules text. |
| DUNGEON | LATER | Planned as "the active page" before fishing became deep; fishing now fills that role. A third combat mode before the first one works is dilution. | The roguelite boons, the "skill page" for players who want challenge; duels on the same engine. |
| HOME | CORE (as landing: hero, one gold arrow, recap, daily pop-up, a server feed) | Every session starts here; it is the "what next" screen. | - |
| HALL (walkable players) | LATER | Needs avatar, gear, live multiplayer presence and a social design; big build, unproven in Roblox UI. At launch: server announcements and a "who is online" strip on Home. | The in-person hall, player cards, chat bubbles, harbour boss (his entries 59, 67) until the loop is proven. |
| BOOK | LATER (fishing keeps its own Log) | No defined prizes; a dead end. The fish Log already does this job where it matters. | The enemy/variant/weapon/fusion collection rows. |
| PLACES / HARBOUR NAVIGATION | CUT as navigation (keep places as page backdrops) | A camera move between him and every verb costs time; he wants "the navigation thing at the bottom" (61). | The S5 immersion idea of a walkable ship menu. |
| SETTINGS | CORE, minimal pop-up | Sound volumes are a must (his "INSANELY loud", 66). Launch: music, effects, rare-alert volume, effects level, codes. | Streamer hide, AFK mode switch, PC/phone switch, help pictures (later). |
| TREASURY / SHOP (Robux) | CORE, as a pop-up | "We need to make robux to survive" (74). But offers live where the want is (the wall, the roll page, the fishing panel), not on a page he must visit. | A browsable 17th page. |
| REBIRTH | LATER | No maths exist; nobody reaches it in week 1; it contradicts "the game never takes anything". Design it with the economy pass. | The long-term reset loop at launch. |
| RANKINGS | MERGE INTO HOME (one board, plus his free-to-play ladder) | A board is cheap social proof; a whole page that produces nothing is not. | Multiple boards and tabs. |
| BATTLE PASS | CUT for launch | It is a season plan; he said do not plan updates now (74). Daily gives the daily reason. | A recurring Robux product, season XP everywhere. |
| LAB | CUT from the player build | Toys, not game. | - |
| Old: Hub, Story, Events, Achievements, Haki, Bloodline, Gems, Rebirth credits/shop, Paradise rebirth, crew missions, daily challenges, playtime tiers, passive bounty, auto-salvage | CUT | Each is another counter or menu; most were never reachable. BLOODLINE needs one explicit line from him: the new four slots silently dropped it. | Content he may remember from the old game. |
| Old systems to KEEP inside core pages | CORE | Offline earnings -> the recap film; pity and printed odds inside rolls; tutorial (but the first 60 s rebuilt); promo codes in settings; auto fish; 2x Beli. | - |
| Systems: gull, colour-and-sound code, mastery evolutions, master skill | CORE (gull, colour code); LATER (master skill fusion) | The gull is the only live click in fight today. The fusion is the long goal but needs mastery first, and mastery failed its gate. | The fusion at launch. |

Count: 18 pages + book + lab today -> 6 pages + 2 pop-ups at launch.

---

## 5. The three weakest links and the three strongest assets
WEAKEST
1. THE SPINE HAS NO VERB. Fight is an auto stage-pusher whose clicks are dead (10 of 12 in the critic test) and whose first boss is a scripted loss. The design makes the most important page the one where the player does least, and the first boredom lands at minute 2 to 4, before any wall or side page. Three fight rounds were rejected; the fourth is a toy without his verdict.
2. THE BEST PAGE IS NOT IN THE LOOP. Fishing has its own currency (pearls), its own five shops and its own collection; its only pipes into the spine are Beli (which fight also pays) and rare crates. The gold arrow at a wall will almost never point at fishing. His favourite page is a second game beside the first.
3. THE LOOP IS NOT SPECIFIED. Nine power sources feed one undefined number, there are about ten currencies, three idle earners do the same job (jobs, train, auto-fish), the economy is placeholders by order, the built pages do not share one player, and day 2 to day 7 has no designed reason to return (hall, harbour boss, rebirth all late). The arrow "wall -> gold thing -> come back stronger" is one sentence, unbuilt and untested.
STRONGEST
1. FISHING: one verb, visible depth, a reveal, a second luck, a log, nothing taken away. His words: "the biggest / most in depth, and immersive, dopamine filled page" (70). It is the proven recipe; copy its grammar, do not add pages beside it.
2. THE SKILL ANIMATIONS: the LAB and the dojo ("genuinely incredible", Tide Breaker most memorable, 74): 12 skills, 2 mythicals, a master skill, 2.2 kills a second at 62 fps. This is what makes a UI-only game screenshot-worthy.
3. THE ROLL -> SKILL LINK (brainstorm 18): rolling a fruit, style or weapon gives a new SHOW, and rarity decides how much screen the skill owns. It ties the thing we sell to the thing he loves (the animations) to the spine (fight). Untested: THE ROLL toy waits for his verdict.

---

## 6. Contradictions between documents
1. CREW SIZE: DECISIONS says "Crew is EIGHT" and, later the same day, "Crew stays at three"; brainstorm 15 adds a mate per sea boss (17 seas = up to 17). Three numbers in force at once.
2. FIRST MINUTE: brainstorm 15 plans a 30-second cinematic; NORTH-STAR says "playing within about ten" seconds and "an unskippable minute of cinema makes people leave"; DOPAMINE law 6 says the player must cause the spectacle.
3. LOSS AND CERTAINTY: brainstorms 14/15 say "never lose anything", auto always; DOPAMINE law 5 says "keep uncertain success alive ... a fight the player could lose"; DOPAMINE law 4 says the first fight is WON, while the SEA 1 toy scripts the first boss to fail.
4. "THE GAME NEVER TAKES ANYTHING" (14, 15, 17) vs REBIRTH, which by definition resets Beli, sea and training (old rebirth page: "STARTS OVER").
5. PASSIVE SPECTACLE: DOPAMINE law 6 ("spectacle that just plays does not motivate") vs fight "auto always" and second-monitor mode (17, S1).
6. NORTH-STAR is stale: it says "no world to walk in and no avatar to show off" (the hall and hero now are both), asks for "real 3D inside the interface" and compares to "the swordsman" and the old painted roll of ten (the 3D crew figures were dropped for pixel art on 2026-12-14).
7. FIRST BIG CHANGE: brainstorm 15 "an hour: a new sea" vs brainstorm 17's correction "the first session should reach its first big reset/sea change at about 20 minutes".
8. SEA SHAPE: brainstorm 14 "six dots ending in a skull" (from StoryArcs, ~6 stages) vs brainstorm 15 "ten short stages and a boss, a stage is about ten enemies".
9. THE SHOW-OFF NUMBER: Bounty (14: "Bounty is the show-off number") vs "SEA 3, STAGE 7 ... One number to show off" (15) vs his hall ("name, lvl + beli then story", 59).
10. A LABEL IS A BANDAGE (14: "if a mechanic needs a label it is the wrong mechanic"; 15: "a mechanic that needs a label is cut") vs Daily round 3 (more rule plates, "a lot of words for a small corner") and Upgrades round 3 (a three-line "A HELPER: PEARL ..." sentence for an invented trade-off).
11. ROLL TYPES: old data has four (Bloodline, Fruit, Style, Weapon); brainstorm 18's slots are style, weapon, fruit (+ultimate from fruit); Daily's plate says "DICE REROLL YOUR FRUIT OR WEAPON" (no style); Bloodline disappeared with no decision.
12. WEAPONS: brainstorm 18 "GEAR gives looks and numbers, not skills ... a weapon IS gear, the exception", rolled with serials; the gear shop also sells gear; the old fishing chest drops gear. Three sources for one item kind.
13. PAGE COUNT AND UNLOCKS: brainstorm 18 "three pages at the start (fight, rerolls, home)"; the shell shows five tabs (Home, Fight, Jobs, Rerolls, Train) always; the old `Navigation.lua` comment describes tier unlocks but the function body is empty ("All drawer items always visible"). Brainstorm 18 also says "eighteen pages too many? For the finished game no" while the owner now asks what to cut.
14. UPDATES: he said "Do not plan out updates" (74) vs DECISIONS "Update rhythm after launch must beat other incrementals" (13) and the plan's weekly season clock, battle pass and rotating events.
15. DEVICE: DECISIONS line says auto-detect (with a correction saying it is open); brainstorm 18 proposes a manual PC/phone switch.
16. THE ACTIVE PAGE: entry 13 asked for "one more page ... a bit more active"; brainstorm 15 names the DUNGEON for it; since then fishing (hook timing, depth) became that page, and nobody updated the answer.
17. BOARD header says "Updated 17:57 UTC" while rows run to 18:57 UTC (bookkeeping).

---

## Bottom line
Today the design is a hub with nine spokes, one separate fishing loop and a pile of menus, and the hub (fight) has no verb. Cut to six pages. Give fight a verb. Wire fishing into the spine through roll tokens. Then write the economy arrows down before another page is built.
