# Brainstorm 13: cool art, everything I would want to know, and results per token (2026-12-14 14:06 UTC, owner entry 69)

## PART 1. "People like COOL stuff": what cool means here, concretely
Bland is what happens when everything follows the same safe recipe. The base of the game may be calm; the GOOD stuff must break the recipe on purpose.
A thing reads as cool when it has at least three of these:
1. A SILHOUETTE nobody else has (a sword that is an anchor, a bow strung with lightning, a hat that is a living octopus). If the black shape is ordinary, colour will not save it.
2. IT MOVES when nothing else does: a flame that licks, a chain that sways, an eye that follows, a blade that drips. One idle loop of 4 frames is enough.
3. IT BREAKS A RULE of the page: it is bigger than its slot, it glows onto its neighbours, its light changes the scene's colour, it leaves the frame.
4. A STORY IN ONE LINE ("the bell that sank the Tollwarden flagship"). Kids repeat the line.
5. A SOUND of its own.
6. A REACTION from the world: the cat hides, gulls scatter, the sea goes dark, other players get a banner.
7. CONTRAST with the common version: the common cutlass must be honestly plain so the mythical one lands.
THE RARITY LADDER IN ART (so top items cannot be bland by construction):
common: flat, one material. uncommon: a second material and a trim. rare: a glow accent and a shaped silhouette change. epic: an idle animation and particles. legendary: a unique silhouette, its own colour of light on the scene, a named story, an entrance. mythical: it transforms (two states), bends the page (weather, music dip, screen tint), and has a serial number.
WHERE COOL MUST LIVE FIRST (highest return): legendary and mythical weapons; bosses (every boss one unforgettable feature: Brasswick's bell); the hero's finisher; the reveal of a rare drop; the three top rods; the ship's top-tier parts; the server-wide announcement banner.
THEMES TO MINE BEYOND "PIRATE" (so it is not all rope and wood): deep-sea bioluminescence, storm and lightning, ghost ships and lantern light, coral and living weapons, clockwork and brass (the Tollwardens), volcano and obsidian, ice sea and aurora, star maps and the night sky, sea monsters, cursed gold.
GUARDS: cool is for the top; if everything glows nothing does. Readability first on the fight screen. Original designs only. No effect that needs twenty new frames per character.
TEST (added to the judging): the "would a kid screenshot this?" test for every legendary and above, judged from an enlarged still beside its common version.

## PART 2. What I would want to know: my own questions, with my best answer and how sure I am
ABOUT THE PLAYER
- Q: Who is the player really? A (guess): 9 to 16, plays in short bursts with the game left open, on phone as often as PC. Unknown until Roblox analytics exist. Design for a thumb and a glance.
- Q: What do they do in the first 60 seconds? A: must be a fight or a catch with a big reward inside 20 s, and one clear next thing. The intro exists as a wish (NORTH-STAR), not as a build. OPEN.
- Q: What do they tell a friend? A: one sentence with a number or a rare thing ("I got the #7 Storm Anchor"). So the game must mint such sentences: serials, firsts, bounty.
ABOUT THE CORE
- Q: What is the ONE loop under all pages? A (mine): earn (fight, fish, jobs) -> get stronger and cooler (rolls, gear, crew, upgrades) -> reach further (islands, depths) -> show it (hall, bounty, serials). Every page must name its place in that sentence or be cut.
- Q: Are 18 pages too many? A: probably. Candidates to merge: Shop into Gear; Skills into the fight loadout; Daily + Battle Pass + Events into one "Harbour board"; Leaderboard into the hall. To decide after the fight spec, since the fight defines what a "build" is. OPEN, his call in the end.
- Q: What is the prestige (rebirth) fantasy? A: a new SEA with new enemies and a visible mark on the hero, not a number reset. OPEN.
- Q: Idle time: what happens while away? A: the real game has offline earnings in data? NOT CHECKED. The fight design must say what an hour away gives.
ABOUT THE FIGHT (beyond stage 2)
- Q: How long should a boss be the hundredth time? A: under 10 s (farmable), with the first time long. The critic did not test repeats.
- Q: What is lost on defeat? A: nothing but time; a soft retreat with one honest next step.
- Q: Does speed x2/x3 exist and is it sold? A: speed as an earned unlock, never a paid skip of an annoyance (the research's top complaint about the reference game).
ABOUT ROBLOX REALITY
- Q: Can the pixel art run as Roblox UI at all at this quality? A: unknown. Nothing has been in Studio. Layer counts (10 to 12 labels a figure), image upload moderation time, memory with 150+ sprite sheets, and text rendering are all untested. THE BIGGEST UNKNOWN OF THE PROJECT. A one-page port (fishing) is the cheapest way to learn, and it needs his computer and Studio.
- Q: How are canvas effects (water, light, particles) done in Roblox UI? A: flipbook sprite sheets + UIGradient + a few ViewportFrames; anything per-pixel must be pre-rendered. Each web effect needs a "Roblox twin" note. Not written yet.
- Q: Sound in Roblox: uploads cost and are moderated; ElevenLabs output licence for Roblox use NOT CHECKED.
- Q: Data: serials, trading, world bosses need global state (MemoryStore / DataStore ordered maps). Fine in principle; cost and limits to read from official docs when built.
ABOUT ART PRODUCTION
- Q: Is rule-made art good enough for top rarities? A: no: the judge said designed pieces beat rule-made ones. Top tiers need hand-designed silhouettes; rules are for the commons.
- Q: Can a paid image model help with the cool top tier? A: only with his yes (costs credits) and only as reference to redraw in our pixel style; earlier model tournaments were mixed. OPEN.
- Q: One art lead? A: the character builder helper is in effect the art lead; its NOTES.md must hold the style rules so a new helper inherits them.
ABOUT ME AND THE PROCESS
- Q: What will I get wrong next? A: (1) shipping something into the game artifact that looks fine in my robot and breaks on claude.ai; (2) letting the judge's spec grow until the build is three rounds again; (3) forgetting a frozen page when a shared file (shell.js, people.js) changes under it. Guards: the artifact check on the real viewer when possible; a kill list in every spec; the bundle test covers every page each publish.
- Q: What do I not know about his taste? A: which of fishing's details he loves most (so I know what "good" is made of). I learn it from what he praises: the scene, the surprise wheel, the cat. He reacts to things he can open and to pictures; never to descriptions.
- Q: What is still unverified that he may assume is fine? A: sound by ear everywhere; any phone; Roblox; the stuck-pop-up test on the current fishing; fight has not been played by a human hand.
RANDOM QUESTIONS WORTH A NOTE
- What does the hero SAY? A voice of ten short lines (grunts, a laugh) would add more life than fifty effects. ElevenLabs could do it within "for sounds". Idea, not done.
- Does the cat follow the player to other pages? It is the cheapest mascot and already loved.
- Weather from fishing could be server-wide and affect fights (storm = lightning skills stronger): one system, many pages.
- The music: one track will tire in an hour. A calm and a tense layer of the SAME track (boss = add drums) keeps the trance and marks the moment. He liked take 1: variations should start from it.
- A photo mode / share card ("my hero, my weapon #312, my bounty") is free marketing if Roblox allows a screenshot prompt.
- Names: "Beli" confused the stranger test. The currency name is his to keep or change. OPEN.

## PART 3. His question: how do I maximise results and output per token without losing results?
What actually costs tokens, measured from today: (1) REWORK: Upgrades, Daily, the first bundle and three fight rounds each cost more than their first build. (2) My own context: every picture I open, every log I print, every 144-entry file list. (3) Helpers re-learning what a previous helper knew. (4) Polishing things whose core was wrong.
What I do about each:
1. THINK FIRST, BUILD ONCE (LOOP v3): questions -> research + a critic who plays -> three cheap competing designs with one small proof each -> a judge's spec with a kill list -> ONE build. A design on paper costs about a tenth of a build; a wrong build costs the build plus the redo plus his patience.
2. EVIDENCE BEFORE OPINION: a critic that plays and reports numbers replaces three rounds of my guessing.
3. HELPERS RETURN A FILE AND 200 WORDS. I read the report and the ONE picture that decides. I do not open ten pictures to feel thorough.
4. KNOWLEDGE LIVES IN FILES, so a new helper starts where the last ended (NOTES.md in each folder, briefs that start with a read list, one common brief for parallel helpers instead of three long prompts).
5. CONTINUE a helper for follow-ups instead of briefing a new one from zero.
6. NO LISTS OR LOGS IN MY CONTEXT: write to a file, grep the line. Publish in patch mode. Slow checks in the background.
7. FROZEN APPROVED PAGES: what he approved is not touched, so it is not paid for twice.
8. SPEND WHERE HE LOOKS: the top of the rarity ladder, the first screen, the fight minute, the things he can open. Not internal tidiness.
9. STOP RULES: a round ends when the measured test passes, not when I run out of ideas; a design that fails its proof is dropped, not rescued.
10. BATCH his attention: one artifact, results added when worth his look, each message with link, measured facts and the not-checked list, so he never has to ask twice.
What I will NOT cut to save tokens: the playing critic, the stranger test, the measured release gate, enlarged looks at characters and showpieces, and writing his words and the lessons down. Those are the things that, when skipped, caused every expensive redo so far.
