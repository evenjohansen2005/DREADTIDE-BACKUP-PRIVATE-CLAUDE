> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Fightcore 07: PROGRESSION, "we want to get lost in the game forever" (brainstorm, lens 07, written 2026-12-14 19:33 UTC)
Read before writing: charter 030, CONTEXT-FOR-RESEARCH, brainstorm 21, coreloop-3 (theory), coreloop-6 (Roblox time windows), `Data/StoryArcs.lua` (18 arcs, 6-ish stages each), `Data/Progression.lua` (old rebirth: costs double, gates by arc, resets beli and bounty).
The owner's complaint this answers: "I don't know what kind of progress there is, if theres floors / arcs or stages". So the first job is ONE structure a child can say out loud, the second is making it last 500 hours without updates.

## 0. The spine in one breath (my proposal)
**KILL -> STAGE -> ISLAND -> SEA -> VOYAGE, then the ENDLESS CURRENT under it all, and one number above it all: your BOUNTY.**
- STAGE = 25 kills, about 15-20 s, ends with a "captain" enemy (bigger sprite). A top strip fills one notch per stage.
- ISLAND = 10 stages + the island boss (about 3-4 minutes). The island has its own scene and its own enemy family (book page).
- SEA = 5 islands + the SEA BOSS = THE WALL (about 20-40 min of first-time play per sea, more later). Each sea CHANGES ONE RULE of the fight.
- VOYAGE = the whole chart of 12 seas. Ending a voyage early or late is optional and never costs anything (see the New Voyage ideas).
- ENDLESS CURRENT = numbered depth that never ends, opened after the first sea boss of Sea 6, with seeded rule mixes.
- BOUNTY = the only number that only ever goes up, shown on your poster on the main screen and above your head on every shared screen (raid, harbour list).
Screen label, always top-left, 4 words max: `SEA 3 · ISLE 2 · 7/10`. Below it the Bounty. That is the "where am I" the old fight never answered.
The 18 old arcs are not thrown away: they become the islands and seas (their names, bosses and drop tables are the content pile).

Tags: when it happens (SECOND / 20 S / MINUTES / 10 MIN / 30 MIN / SESSION / DAY / FOREVER) -> what it feeds. FIGHT = kill speed/power; BOOK = collection; BOUNTY; RAID; FISHING.

## 1. Ideas (63)

### A. The ladder you can see (visible progress every minute)
1. **The notch strip.** 10 notches across the top, one per stage, the island boss as a red skull at the end. Each notch fills with a gold "tock" sound only at the boss notch. [20 S -> FIGHT]
2. **Kill-to-captain count-down on the enemy itself.** The 25th enemy of a stage walks in bigger with a gold outline; you see him coming 3 kills early. [20 S -> FIGHT]
3. **Island stamp.** Clearing an island slams a pixel stamp on a sea-chart corner (1 s, no menu). 5 stamps = sea boss gate opens with the red light. [MINUTES -> FIGHT]
4. **"Next" chip.** One gold chip under the Bounty, always showing the single nearest thing: "ISLE BOSS 2 STAGES", "FRUIT BOOK 9/10", "BOUNTY TITLE 81%". Rotates to whichever is closest in time. [MINUTES -> everything]
5. **Per-minute guarantee rule (design law).** Every 60 s of play, at least one bar visibly moves a notch that it did not move the previous minute (stage, book, bounty title, mastery). The game logs it; if a minute passes with none, the next kill is forced to a book-new drop. [MINUTES -> BOOK]
6. **Bounty digits roll like an odometer**, faster the deeper the sea; at a new title the poster flips over with the new title printed. [SECOND -> BOUNTY]
7. **The sea chart as the only "map".** 12 seas drawn as one long scroll; your ship sits where you are; seas ahead are fog with the boss silhouette visible. No page of 18 places: one scroll, opened by swiping down. [SESSION -> FIGHT]
8. **Silhouettes, not question marks.** Every undiscovered enemy, fruit and boss is shown as a dark silhouette with its rarity colour rim. Children chase shapes. [FOREVER -> BOOK]
9. **"Since you last looked" ribbon** after a return or a page swap: "+3 stages · +2 book · +41K bounty" for 2 s. [SESSION -> FIGHT]

### B. Seas that change a RULE, not a number (launch: 12)
10. **Sea 1, Dawn Sea: the plain fight.** Teaches kill = cast. Only rule: none. Boss at ~20-25 min of a first session (inside the hit window of coreloop-6). [30 MIN -> FIGHT]
11. **Sea 2, Fog Sea: drops land as coloured fog;** the thing inside shows only when the NEXT kill lands next to it, or when you tap it. Tapping becomes valuable; idle still collects them at stage end. [SECOND -> BOOK]
12. **Sea 3, Storm Sea: lightning strikes a random enemy every few seconds;** a struck enemy drops at one rarity higher, and any skill firing during a strike gets a free reset. Weapon (cannon/blade) skills gain chain. [20 S -> FIGHT]
13. **Sea 4, Sand Sea: enemies come in packs of 30 behind a sandstorm wall** instead of a stream. Area skills become kings; single-target builds learn to swap. [MINUTES -> FIGHT build]
14. **Sea 5, Sky Sea: enemies fall from above;** kill one in the air and its drop falls twice (two rolls). Fruit skills (aerial) get first pick. [SECOND -> BOOK]
15. **Sea 6, Frozen Sea: every kill freezes the next enemy;** frozen chains shatter for a combo counter on screen (x2, x5, x20). The counter is a personal record per voyage. [20 S -> FIGHT, records]
16. **Sea 7, Ghost Sea: each enemy dies twice;** its ghost comes back violet and drops from the VARIANT ladder only. Night palette. The first place the violet variants appear. [SECOND -> BOOK variants]
17. **Sea 8, Deep Sea: stages are depths in metres, enemies are fish-men and sea beasts;** fishing bait you own is used up here as a power-up (the fishing page feeds this sea directly). [MINUTES -> FISHING -> FIGHT]
18. **Sea 9, Prison Sea: at every island your strongest slot is sealed** (chains over the icon). The other three must carry. It is the sea that makes the player care about all four slots. [10 MIN -> FIGHT build]
19. **Sea 10, Split Sea: left half of the screen is fire, right half is ice;** enemies alternate sides; skills of the matching element deal triple. [MINUTES -> FIGHT build]
20. **Sea 11, Candy Sea: enemies split into two smaller ones on death, three times.** 1 enemy = 15 kills = 15 casts. The drop-flood sea; the screen rains colour. [SECOND -> BOOK]
21. **Sea 12, Blade Sea: duels.** One enemy at a time, slow, huge, a "draw" tap window (tap when the blades cross = critical). Idle still wins, slower. The finale of the voyage, the swordsman captain's own sea. [20 S -> FIGHT, mastery]
22. **Sea rule shown as one icon and three words** on entry ("ENEMIES DIE TWICE"), never a paragraph. [MINUTES -> clarity]

### C. Bosses as walls that motivate and never punish
23. **The wall meter.** Before the sea boss: his portrait and one bar "YOU 73%". Under it two gold arrows: the two cheapest free ways to raise it (e.g. "FRUIT LV +6%", "FARM ISLE 5 +4%"). [30 MIN -> FIGHT]
24. **Scars.** Every attempt that fails leaves a visible scar on the boss portrait and takes 2% off his health forever (cap 30%). A failed try is progress you can see. Nothing is taken from you. [30 MIN -> FIGHT]
25. **Auto-challenge at 100%.** When the meter hits 100 the ship sails in by itself (one red flash, no prompt). Idle players are never stuck at a wall they already beat on paper. [30 MIN -> FIGHT]
26. **The rising tide at the wall.** While you farm before a wall, drop luck rises +1% per minute (cap +60%, shown as a rising water line). Being stuck is the luckiest time in the game. [MINUTES -> BOOK]
27. **Boss-attempt reel.** A failed fight ends with a 2 s replay of your BEST hit on him and "48% LEFT", then you are back farming. Never a "DEFEAT" screen. [30 MIN -> FIGHT]
28. **Boss grudge drop.** Every boss has a "grudge" item that only drops on a failed attempt (a scrap of his coat, a book page). Losing has its own collection. [30 MIN -> BOOK]
29. **Boss revenge forms.** After you beat a sea boss, later in the voyage he comes back once as a surprise "revenge" captain in another sea, with his own violet variant and a skill clip of his. [SESSION -> BOOK]
30. **Boss bounties.** Each sea boss carries a bounty that is added to yours on his first defeat, printed on his portrait. Beating walls is how your number jumps. [30 MIN -> BOUNTY]

### D. "Deeper" after 10, 100, 500 hours
31. **Hour 0-10: the voyage.** 12 seas, a first new voyage around hour 8-12. Measured target: about 10-15 hours of first-voyage content spread over 2-4 weeks (coreloop-6 section 7). [FOREVER -> FIGHT]
32. **Hour 10-100: the Endless Current.** Depth 1, 2, 3 ... forever, below the chart. Every 10 depths a boss; every 50 a named "abyss boss"; rule MIXES of two sea rules (Fog + Candy, Ghost + Storm), from a fixed seed table, so depth 137 is the same sea for everyone and can be compared. [FOREVER -> FIGHT, records]
33. **Hour 100-500: the Abyss rules.** Past depth 500 the current adds a third rule and a new KIND of drop: "abyss-touched" versions of everything (a fourth ladder colour, black with a star). Never seen before depth 500, shown as silhouettes in the book from day one. [FOREVER -> BOOK]
34. **The book percentage is the true long goal.** One number: "BOOK 63.4%" with decimals, because at hour 300 you still move the decimal. Every enemy x variant x abyss form is a line. [FOREVER -> BOOK]
35. **Skill clip evolution as depth.** Mastery stages per skill (5 stages, the last one only reachable past hour 100 for that skill) change the clip itself, not its damage. "Deeper" means your Tide Breaker looks different. [FOREVER -> FIGHT]
36. **Crew ranks by sea.** A crew-mate who has fought in all 12 seas earns a sea-star on their portrait; 12 stars changes their outfit. Uses breadth, not grind. [FOREVER -> FIGHT]

### E. New voyage (prestige) that never feels like losing
37. **"New Voyage" keeps everything you can see.** Books, fruits, skills, crew, titles, bounty, scars, records: all kept. What restarts is only your ship's position on the chart and the voyage's "tide" (run-only buffs). The game says it in three words: "KEEP EVERYTHING. SAIL AGAIN." [SESSION -> FIGHT]
38. **Salt.** On a new voyage, the deepest point reached converts to Salt (permanent multiplier), with the number shown before you press ("NEXT VOYAGE x3.4 SPEED"). Never a cost, never a gate of beli like the old rebirth. [SESSION -> FIGHT]
39. **The victory lap.** On a new voyage, Seas 1 to your best-minus-3 play at x10 fight speed with the kill-reveal still on: a flood of drops, ten bosses falling in a minute. The reset is the most dopamine-rich minute of the day. [MINUTES -> BOOK]
40. **Voyage flags (a rule change per voyage).** Each voyage you hoist one flag you have earned: "Ghost Flag: every sea is half Ghost Sea", "Glass Flag: you die in one hit, drops +200%", "Storm Flag". Flags are found as drops. Voyage 12 plays differently from voyage 11. [SESSION -> FIGHT build]
41. **Draft picks per voyage.** After each sea boss, pick 1 of 3 voyage-only boons (a crew trick, a cannon, a fruit passive), with synergies. The thing that resets IS the toy, so resetting gives a new toy. [30 MIN -> FIGHT]
42. **Your old ships stay on the chart.** Each finished voyage leaves a ghost ship parked at its deepest point, labelled "VOYAGE 7 · SEA 11". Your history is visible, never erased. [FOREVER -> records]
43. **Never forced.** A player can push one voyage forever and still progress (slowly) into the Endless Current. Prestige is an accelerator, never a door. [FOREVER -> FIGHT]

### F. Infinite modes (the launch game holds on its own)
44. **The Endless Current** (idea 32) is the main infinite mode. Same fight, same reveal, deeper numbers, mixed rules. [FOREVER]
45. **The Daily Sea.** One pre-built seed per day from a table of 365 (all built at launch): same rules for every player, a 10-minute run, the deepest stage reached is your score for the day. Built once, rotates forever without an update. [DAY -> FIGHT, records]
46. **The Weekly Wreck.** Every week (calendar-driven, pre-built rotation of 52) one old sea boss returns "awakened" with doubled rules; beating him drops his awakened skin. [DAY -> BOOK]
47. **Calendar seas.** Pre-built holiday seas switched on by the date (winter, summer, the game's birthday). Content made once, appears every year. The answer to "no planned updates" from coreloop-6 3d. [FOREVER -> BOOK]
48. **Sea weather.** Each server rolls a weather every 20 min (calm, storm, blood moon, golden tide). Weather pushes one rule of the sea up or down for everyone in the server. Presence + variety for free. [10 MIN -> FIGHT, RAID]

### G. Records, self-set goals, bounty, titles
49. **Pin anything.** Long-press any silhouette, boss, title or depth: it becomes your pinned goal, shown under the Bounty with a bar. The player writes their own quest without words. [FOREVER -> any]
50. **Logbook that writes itself.** One line per notable event, timestamped: "Day 3, 14:02 · first Mythic · Fog Sea isle 4". Scrolling it at hour 200 is the player's own story. [FOREVER -> records]
51. **Personal records shelf (6 slots):** deepest current, fastest Sea 1 on a new voyage, biggest hit, longest frozen chain, rarest drop (with its odds printed: "1 in 4,200,000"), most kills in one minute. Each record beaten flashes gold for 1 s. [SESSION -> FIGHT]
52. **Ghost race.** On a new voyage, your best previous voyage runs as a translucent ship on the strip: you see if you are ahead or behind. Beating your own ghost = a title. [SESSION -> FIGHT]
53. **Bounty titles every power of ten-ish:** 1K "Nuisance", 10K "Rookie", 100K "Wanted", 1M "Supernova", 10M "Warlord", 100M "Emperor-class", 1B "Calamity", 10B and beyond: titles keep coming from a table of 30. The title shows above your name in the raid. [FOREVER -> BOUNTY, RAID]
54. **Odd-feat titles** (hidden until earned, silhouettes in a title book): "Died 100 Times To One Boss", "Never Tapped (6 hours)", "Fog Walker", "Candy Flood 10K". Titles reward how you play, not only how far. [FOREVER -> records]
55. **Bounty poster evolves.** The poster's photo is your hero's current look; at every title tier the poster frame changes (paper, iron, gold, burnt, star-map). The poster is the trophy you screenshot. [FOREVER -> BOUNTY]
56. **Server bounty board.** In each server a short board of the 5 highest bounties present, with their posters. Your number matters because others see it. Server-only: no global moderation needed. [SESSION -> BOUNTY, RAID]

### H. Stupid dumb absurd (odds or scale beyond reason)
57. **The World's Strongest Grunt.** 1 in 50,000,000 kills in Sea 1, a plain grunt walks in with a golden headband and a health bar ten seas deep. If anyone ever beats him, their name is printed on every Sea 1 loading strip in every server, forever ("Grunt slain by X"). Cross-server name: to be tested. [SECOND -> BOUNTY]
58. **The Wrong Turn.** 1 in 5,000,000 stage starts: the ship takes a wrong turn and sails into the deepest sea anyone in your server has reached, for exactly 60 seconds. You probably cannot kill much; every kill you do land pays that sea's drops. Nothing is lost when it ends. The whole server sees "X TOOK A WRONG TURN". [SECOND -> BOOK]
59. **The map to a sea that does not exist.** 1 in 20,000,000 drop: a torn map. Using it opens the Phantom Sea (one hand-drawn sea with a unique rule: enemies are drawn backwards and drop things in reverse rarity order, mythic first) for every player in the server for 10 minutes, with the finder's name on the sky. [SECOND -> RAID, BOOK]
60. **The Horizon.** A boss with health so big it is written in a new word (about 10^18), shared by every player in every server: every kill anywhere chips it. A thin bar under the chart. When it finally falls (months? years?), a pre-built 13th sea unlocks for everyone, and the player who landed the last hit is named in that sea's sky forever. An update that was in the game from day one. Cross-server counting: to be tested; a per-server fallback (a server Horizon that falls in about 2 weeks of a full server) works without it. [FOREVER -> FIGHT]
61. **Depth 10,000.** The Endless Current has a real, hand-drawn bottom at depth 10,000: a tiny island, one chair, a note from the captain's mentor, a hat. Almost nobody will reach it; everybody will know it is there because the chart shows a tiny chair at the very end. [FOREVER -> records]
62. **The Old Captain.** Each new voyage the hero's look ages one notch (stubble at 10, scar at 25, grey at 100, white beard and a cane at 1,000 voyages) and his skill clips change voice. A visible timeline of your forever. [FOREVER -> FIGHT clips]
63. **The Billionth Kill.** A counter of every kill ever made in the game (or the server, if global counting fails tests). The player whose kill is the 1,000,000,000th gets a unique one-of-one title "THE BILLIONTH" that no one else can ever own, and a golden enemy statue in the book. Then the 10 billionth. [FOREVER -> BOUNTY]
64. **The Sleeping Sea King's tooth.** 1 in 100,000,000: the Sea King raid's beast drops a tooth onto ONE player's deck. Holding it makes every raid in that server start with the beast already at 90% (for that player's server sessions only, forever). The server cheers when the tooth-holder joins. [30 MIN -> RAID]
65. **Bounty overflow.** At a bounty no one is expected to reach (10^15), the poster burns and is replaced by one with "?" for the number: "BOUNTY: UNMEASURABLE". Titles past it are in a script nobody can read. [FOREVER -> BOUNTY]

## 2. The Roblox clocks, mapped onto the structure (coreloop-6)
| Window Roblox measures | What the structure gives there |
|---|---|
| < 60 s (bounce) | first kill drop inside 5 s, first stage notch at ~15 s, first stage captain at ~20 s |
| 61-180 s (bounce) | first island boss (Sea 1 isle 1 is short: 5 stages), first chest roll, first title "Nuisance" |
| first session 20-30 min | Sea 1 boss reached and beaten around 20-25 min (scripted to pass, NOT scripted to lose), Sea 2's rule shown |
| Day 1 | Seas 2-3, the wall meter learnt, first pinned goal |
| Days 2-7 | Seas 4-8, first voyage flag found, Daily Sea habit, first new voyage around day 5-7 for daily players |
| Days 8-28 | Seas 9-12, Endless Current opens, voyage drafts, weekly wreck, record shelf filling |
| Months | Current depth, abyss forms, odd titles, calendar seas, the Horizon bar |
| Any 20 min (AFK kick) | something always worth a tap within 15 min: a wall auto-challenge result, a weather turn, a fog drop |
Recommender counts at most 60 min a day, so the hour-1 experience of a returning player (victory lap, daily sea, wall attempt) matters more than hours 2-6 of AFK. AFK hours still pay (and fill raids), but the design does not rely on them for ranking.

## 3. TOP 8
**T1. The 5-level spine with the one-line label (spine + ideas 1, 3, 7).**
- Age 10: "I'm on Sea 4!" is something you can say to a friend. The owner's own question ("floors / arcs or stages?") is answered by a label.
- Hour 50: the label is still the frame for everything (Current depth, voyage number).
- Against: five levels are a lot for a child; maybe three (stage, island, sea) suffice and voyage/current are later reveals. I'd hide voyage and current until earned.
- Needs: strip UI, 12 sea scenes, ~60 island backdrops (the 18 arcs' worth), one chart scroll. Phone: yes, the label is 4 words, strip is one line.
- Robux: none.

**T2. Seas that change a rule (ideas 10-21).**
- Age 10: every sea looks AND plays different: "in the ghost sea they come back!"
- Hour 50: rules mix in the Current, so the knowledge keeps being used. Koster/Pecorella: change the KIND, not the size (coreloop-3 P4).
- Against: 12 rules is 12 systems to build and balance; some (duels, split screen) fight the "auto fight" spine. Mitigation: every rule must work idle.
- Needs: 12 rule modules reading knobs (never named items), 12 enemy families x ~8 sprites, rule icon set. Phone: yes if each rule is visual, not text.
- Robux: none on the rule; maybe a paid "sea weather" boost shown with its numbers (server-wide paid luck must show numbers).

**T3. Walls with scars, rising tide and auto-challenge (23-27).**
- Age 10: losing to the boss leaves a mark on HIM; waiting makes you luckier. Nothing bad ever happens.
- Hour 50: the wall is the place you plan builds; the meter tells you which.
- Against: a wall that always erodes makes walls meaningless; the 30% scar cap and tide cap keep it a wall. Also risk: players AFK at walls forever (fine: that is farming).
- Needs: meter calc from the fight sim, scar overlays per boss (cheap), water-line UI. Phone: yes.
- Robux: honestly next to the meter: one rainbow chip "+X% with [paid boost]" only if the proof is computed from the player's own numbers; the two free arrows always listed first.

**T4. New Voyage that keeps everything + victory lap + flags (37-41).**
- Age 10: "sail again and go ten times faster" with a flood of drops; nothing disappears.
- Hour 50: flags and drafts make voyage N different; Salt makes the deeper Current reachable.
- Against: if NOTHING meaningful resets, the reset is pointless; it relies on the draft boons and the victory lap being fun. Also the rule "the game never takes anything back" needs the owner's ruling on whether the voyage tide counts as "taken".
- Needs: run-state vs permanent-state split in the save, ~30 boons, ~10 flags, x10 speed mode. Phone: yes.
- Robux: none at the reset itself. (Never sell skipping a voyage.)

**T5. The Endless Current with fixed seeds (32, 45).**
- Age 10: "how deep can you go?" is the simplest goal in games.
- Hour 50-500: same depth = same sea for everyone, so depths compare and records mean something; the launch game holds without updates.
- Against: procedural mixes can feel samey after depth 300; needs the abyss forms (33) to add new kinds.
- Needs: seed table, rule-mixing that is safe for any pair, depth scaling. Phone: yes.
- Robux: none, or a cosmetic ship trail for depth milestones (earned, not bought) is better.

**T6. Bounty + titles + evolving poster (6, 53, 55, 56).**
- Age 10: a giant number that is yours and a WANTED poster with your face. The fantasy research names the bounty as a chase.
- Hour 50: titles every power of ten, odd titles, the poster frame shows rank in the raid.
- Against: bounty is just "total XP" in a costume; it needs to be seen by others (raid, server board) to matter.
- Needs: 30 titles, 6 poster frames, server board. Phone: the poster must be the main screen's corner art, not a page.
- Robux: none. A bought bounty kills it.

**T7. Pin anything + the per-minute guarantee (5, 49).**
- Age 10: tap a shadow, now that's your mission.
- Hour 50: self-set goals are what veterans of idle games actually play for.
- Against: the guarantee (forced book-new drop) is a hidden cheat on odds; must not change shown odds (Roblox odds rule) – so make it a "pity" that is SHOWN ("guaranteed new within 60 s").
- Needs: pin UI, progress source per thing. Phone: long-press is fine on touch.
- Robux: none.

**T8. The Horizon (60) as the launch game's built-in "update".**
- Age 10: everyone in the game is hitting the same giant; when it dies a new sea opens for everybody.
- Hour 50-500: it is the reason the world changes without the owner shipping anything.
- Against: cross-server counting is untested; if it falls too early or never, it disappoints. Per-server fallback.
- Needs: one shared counter (to be tested: cross-server messaging/data store limits), a hidden 13th sea built at launch, a sky name banner. Phone: one thin bar.
- Robux: none. Must not be paid-accelerated, or it becomes a whale race.

## 4. THREE COMBOS
1. **Wall + tide + grudge + pin (23, 26, 28, 49):** stuck at a wall, the water line rises, grudge items drop only from failed tries, and the player pins the boss. Being stuck becomes the richest, most goal-filled stretch of the game instead of the moment people quit (coreloop-3 boredom point 3).
2. **New Voyage + victory lap + ghost race + old ships (39, 42, 52, 62):** the reset is a 60-second flood of drops, racing your own previous ship, the old voyage parked on the chart, your hero visibly older. Prestige stops being "losing" and becomes the best minute of the day plus a visible life story.
3. **Fixed-seed Current + Daily Sea + server bounty board + records shelf (32, 45, 51, 56):** everyone plays the same depths and the same daily sea, so numbers compare inside a server without global moderation; your poster and title ride on that comparison into the raid.

## 5. WHAT I WOULD CUT
- **The old rebirth** (`Progression.RebirthRules`): cost doubles per rebirth, arc gates, resets beli and bounty. It takes things back and gates by money. Replace with New Voyage (37-41).
- **Bounty as a spendable or resettable currency** (old rebirth reset it, upgrades bought it up): bounty becomes score only, never spent, never reset.
- **Stage stat lines** (HP, Damage, Speed, RecommendedDamage visible to players): replaced by one meter "YOU 73%".
- **Arc intro paragraphs** (ArcIntro texts): replaced by a 3-word rule line and the scene itself. Keep the texts in the book for readers.
- **Separate progression pages** (training, jobs, upgrades list as places): progress is shown on the fight screen itself; upgrades fold into the hero drawer.
- **"Scripted loss" story bosses** from the old fight: never. A boss can be too strong; he never wins by script.
- **18 arcs as 18 separate destinations:** fold into 12 seas x 5 islands; 6 arcs become islands inside others.

## 6. OPEN QUESTIONS
1. Does "the game never takes anything back" allow ANY reset (the voyage tide)? If not, prestige must be a pure add-on (a second ship sailing from Sea 1 alongside the first), which is more complex. Owner's call.
2. Cross-server: can one counter (Horizon, billionth kill, Grunt-slayer name) be updated safely from thousands of servers? To be tested (official limits not checked here).
3. How long should Sea 1 be? I say the first wall at 20-25 min to land inside the first-session hit window; too short and the wall teaches nothing, too long and we miss it.
4. Should the 12 sea rules apply on top of each other on a new voyage (cumulative) or only one per voyage via flags? Cumulative is deeper, flags are clearer.
5. How many hours to the end of voyage 1? coreloop-6 says build 10-15 hours; idle players AFK for hours may blow through it in days. Should offline/AFK speed be lower than active by design (coreloop-3 P11)?
6. Do duels (Sea 12) and split-screen (Sea 10) survive the "fight runs by itself" rule? If a rule needs taps, it must still win idle, only slower.
7. Is the bounty shared with fishing (one wallet, one number) or fight-only? I would make fishing add to it, smaller.
