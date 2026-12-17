# Parked ideas (the owner said "keep it on the side, remind me later"). Bring these up when their moment comes; do not act on them unasked.

## 2026-12-13: a second model for visual work (GPT-6.3 Astra via Experiential Labs)
The owner's idea: Claude stays the main agent; visual work (UI, menus, shop, upgrade buttons, tweens, lighting, particles) is sent to "GPT-6.3 Astra" through a small
script, and Claude checks and integrates the result. Details he gave: gateway `https://api.experientiallabs.ai/v1` (OpenAI-style API), model id `gpt-6.3-astra:free`,
a free promo, the gateway logs traffic. NOT VERIFIED by Claude: that the company, the promo or the model are what they say.
Claude's answer (he read it and parked it): worth ONE blind comparison test, not adoption on faith.
- Could help: web demo pages, Roblox UI code. Not the Blender figures.
- Risks: code logged by a third party; no way to confirm which model answers; the promo ending (harmless if it only writes drafts); charges (pin the exact `:free`
  id, no card on the account, the script refuses any other id); its output is untrusted (Claude reads every line; it gets no tools).
- Never send: keys, the owner's email, monetization ids, the reference pictures.
- Setup when he says go: the key through the secure credential form in a cloud session (or an environment variable on his PC), NEVER in a project file; he approves
  the one network host; one small script that sends a brief + the files Claude picks, saves the reply outside `src/`, and logs exactly what was sent.
- First test: the buy feedback on one Upgrades button in the web demo (idle, affordable glow, press, purchase burst, number pop); same brief and one revision each;
  he judges the two results unlabelled.
WHEN TO REMIND HIM: when the crew figures are done and work returns to the demo pages or to Roblox UI.

### 2026-12-14: he asked to start; what was found (nothing of the project was sent)
- The owner saved his key as a network secret for `api.experientiallabs.ai` on the cloud environment "Pirate Incremental" (the proxy adds it; no file, no variable).
- The gateway answers and the key is accepted. BUT `gpt-6.3-astra:free` answered 403: "Free gpt-6.3-astra is offered to a selected audience that doesn't include
  your organization. Use gpt-6.3-astra, billed to your credits." THE FREE PROMO DOES NOT APPLY TO HIS ACCOUNT.
- The gateway's own listing: `gpt-6.3-astra` costs 8 USD per million tokens in and 40 out; "no training" yes; zero retention only "on request" (so traffic is kept).
  Free models that ARE listed for him include `gpt-6-luna:free` (a smaller model).
- Claude did NOT switch to the paid id: a charge is his decision. Rough cost of the planned test (one brief, one revision): well under 1 USD.
  "Going over everything in the game" would be several dollars a pass and sends the whole code base.
- WAITING ON HIM: pay for the one test with `gpt-6.3-astra`, try the free `gpt-6-luna:free` instead, or drop it.

## 2026-12-13: crew figures paused at three
The owner: "I think we're good with those 3 crew members as for now, and we rather move onto more pages". Parked, to bring up when crew work resumes:
- The Sniper's one fault: he looks away from the viewer. Fix: `figures/sniper/k4_pose.py`, head turn about Z from +11 to about -10 (toward the camera), re-check
  hat and slingshot clearances, then stages 4 to 7, sheets, `sheetmeta`, cabin test, page, republish. Small job.
- Remaining five: Cook (boss 4), Doctor (7), Archaeologist (8), Shipwright (10), Knight of the Sea (17). Cook and Archaeologist are cheap (the kit covers them);
  the other three need new bodies.
- Before more figures: ONE Roblox Studio test of the swordsman (needs his computer). Nothing has run in Roblox.
- The Navigator's Roblox model has small dark specks in the hair.
- The cabin changes (eight crew, owned + next, glow, new figures) are only in the test build `LOOK=crewsw`, not in the live demo: his call.

## 2026-12-13 (evening): THE FUTURE LIST (he said "save it for the future"; bring each up at its moment)
WHEN THE GAME IS FINISHED / BEFORE LAUNCH
- Icons and thumbnails: collect the top 50 of our genre, find what they share, make ours against them; test 2 to 5 thumbnails (Roblox has a tool; icons cannot
  be tested). He called this a GREAT plan.
- Search: what players type, the game's name and tags.
- Our analytics plan: ten funnel steps logged from day one. Then ads (about 0.008 USD a play in 2025; ad players do not count for ranking but get the game
  tested).
- Content rating questionnaire (fights + paid random items) and the under-16 gate (100 engaged plays in 60 days, 1,000 Robux refundable fee).
- Relaunch as a NEW game (his assumption, my agreement); check first in the Creator Hub whether the old place already passed the under-16 gate.
- Launch prices low, raise from analytics. Server luck below 199. A cheap starter pack (29 to 99), gift versions of products, a quick-roll pass, time skips,
  direct purchase of a specific fruit: from the monetization report, NOT yet discussed with him one by one.
- Roblox's odds rules for paid rolls: full odds before purchase, live odds under luck and pity, a non-random alternative in Australia, Belgium, the
  Netherlands, Brazil and for UK under 18.
- Prices read live from Roblox (never typed in), so Roblox's price testing and free pass trials work.
LATER FEATURES
- FREE-TO-PLAY LEADERBOARD tab on Rankings (his idea).
- Roblox notifications outside the game ("your crew is back").
- Translation as a setting.
- Duels and other social features once Fight exists.
- The old game's analytics: he will send an old local chat about analytics and maths once visuals are done.
- First-rebirth timing and all game maths: after visuals.
DROPPED
- Astra / a second model for visual work: he said No on 2026-12-13.

- (2026-12-14 14:00 UTC, owner entry 68) TRADING with a cap by progress (a player can only receive items up to the tier they have unlocked): economy work, far in the future. SERIAL NUMBERS on rolled weapons ("#312 in the world"): wanted; needs a global server counter; ideas and traps in docs/research/2026-12-14-brainstorm-12-show-off-items.md. Remind him when the economy or the gear page is started.

## Deep-zone TITAN fish (owner entry 72, 2026-12-14 17:57 UTC): wanted, not priority
Absurd, LARGE rares for the deep zones so a catch feels unique. Notes in research/2026-12-14-brainstorm-16 section G (shadow tease, screen-filling catch, numbered, server announcement, trophy in the hall, title). Start after the fight toy and reroll toy have his verdict, or when he says. Remind him then.

## Port spike must test: how AFK games keep a player connected for hours (he confirms it works, entry 74; copy their method); 60 fps with ~10 animated figures; whole-number pixel scaling. Needs his computer with Studio. Remind him.

## Sound list for HIS ear (2026-12-14 18:34 UTC, from research/2026-12-14-sound-hits-rolls-alerts.md; nothing was listened to)
1. The fight hit sound rings 1.15 s: at two kills a second it becomes a drone. Try the 55 ms s_hit.wav at volume 0.39 as the light hit.
2. The five reveal sounds are not a ladder (rare is louder than epic and legendary). Suggested volumes low to mythic: 0.47, 0.37, 0.66, 0.65, 0.57.
3. Two sets of rarity sounds exist (the reroll toy's and reveal_*): pick ONE per rarity colour (COMMON 17).
4. A rising sound (s_rise.mp3) cut off at the true rarity for rolls.
Remind him when the fight toy and reroll toy are in the LAB: these need his ear; sounds only go down or stay by rule.

## Parked 2026-12-15 08:04 UTC (owner entry 102, his words are in OWNER-LOG)
- **CINEMA as the first fight / intro**: gen-1 page L (fight/lab/core2/l) polished into the opening: best effects, the lighthouse boss with attacks that land ON the lighthouse, things that need not exist in the game; then a warp into the real game, a quick tutorial (auto, modes button, ROLL/equipment, fishing), a big reward at the end. Not now.
- **HORDE as its own game mode**: gen-1 page E; tons of tiny enemies, flintlock shooters at range, sometimes a boss. Not now.
- The other gen-1 pages (BOARDING, MARCH, FEVER, LOOT...) are possible modes later. Not now.
- (2026-12-15 14:05 UTC, entry 117) SOUND parked by owner: batch 1 (ElevenLabs text-to-sound one-shots, brief 079) judged 'mostly all bad' after a few seconds. When sound returns: do not repeat the same method blindly; ask him what was bad first, try fewer sounds, and let him pick from takes on a listening sheet before anything is wired in.

## Added 2026-12-15 16:04 UTC by Opus 5.5 (learning loop round 64): his ideas that were missing here, in his words
- F2P LEADERBOARD (entry 13): "On the leaderboard page you have a F2P page so you can see players who've never spent robux and how far they are, however put that on the side for now for the future."
- SEA KING SUMMONED BY FISHING (entry 79): "maybe fishing spawns the sea king raids at an INCREDIBLY STUPID DUMB LOW RATE, and the summoner of it has their name like shown for EVERYONE in the game to see? Just an example". (Brainstorm 22 built on it; nothing built.)
- THE ZOOM-OUT FOR A SEA MONSTER (entry 81): "its like a regular ship like the deck you see right now, and it zooms out when we spawn a sea monster, and the sea monster has to be insanely good looking aswell, like intimatiding boss." (Built as a toy: fight/lab/art/seaking, THE LANTERN MAW, judges 9/9/8; parked since FIGHT v4.)
- GAME MODES behind MODES (entry 108): "this is where they swap from infinite, storymode, or other cool shit in the future that we add." (The MODES panel shows ENDLESS lit and STORY, HORDE, BOSS RUSH as locked/SOON.)

## 2026-12-15 22:21 UTC: IN-GAME STAGING OF REVEALS (parked by his entry 159)
- What: when and how a reveal plays in the real game after a boss dies: IN-BAND / HOLD / CINEMA (does the fight pause, does the HUD slide off), timings per mode, chests queuing on AUTO, the boss corpse. Draft: research/2026-12-15-brainstorm-60-art-direction-three-reveals.md sections 2, 7, 8; tool: fight/lab/chest/stage.html (the real HUD from a screenshot).
- Why parked: it depends on story mode vs endless mode, which are not designed yet. His words: "Is it really the best idea to plan timings after boss deaths now, or only after the chest / item reveals and all that is finished? It might have different stuff depending on story mode, or endless mode and I don't know how you want to do that just yet." (159)
- Remind him: when the reveals are finished AND the modes are planned.
