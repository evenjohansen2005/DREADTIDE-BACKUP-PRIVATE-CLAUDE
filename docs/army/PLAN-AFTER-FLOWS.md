# THE PLAN AFTER THE FLOWS (written 2026-12-16 19:58 UTC by Opus 5.5, his 192)

## What f1-f3 taught (in depth; sources: army/f1, f2, f3 LEARNINGS.md + my own look at every storyboard)
1. THE REAL GAME IS THE BEST STAGE. Capturing it 1:1 and letting its OWN victory play (the boss plate splits, the WAVE CLEARED ribbon, coins into the purse) beat everything drawn on top (f1, f3). So the reward belongs INSIDE the real fight page, not beside it.
2. THE CLAIM TAP IS THE DOOR. The HUD stays through the kill and the victory (it is still the game), leaves when the player taps CLAIM, returns on EQUIP NOW; the WEAPON card leaves last and comes back first, changed (f1, f3); the end card shrinks INTO the WEAPON slot (f2): the UI itself tells what was won.
3. THE BREATH (his 189). Kill 2-2.5 s (freeze hit, slow fall, BOSS DEFEATED holds) -> victory stamp + gold/XP tick -> REWARD! -> the sealed chest + CLAIM. f1 and f3 have it and read clearly; f2 (without it) was the one he called too fast.
4. THE REWARD SHOWS UP IN THE GAME. f1/f2 hooked the real game so the captain fights with the new weapon and the WEAPON card shows it. In the real page this is simply equipping it: the return is part of the reward.
5. LENGTH IS THE ENEMY OF THE EVERYDAY CHEST. Fall to end card: f1 26 s, f2 55 s, f3 83 s. Every good beat added seconds, and borrowed pieces keep their stand-alone setups. Budgets are needed per result, and beats must merge (f1: the chest's arrival luck pop can merge with the CLAIM).
6. SEAMS. Mixing pieces shows seams: the chest shrinks across a cut (f2 19.4 s: b11 at 6 px, b10 at 4 px), the GOLD chest body reads as LEGENDARY (f1), different worlds and light per piece. One art direction and one chest scale across the whole reveal.
7. NEVER A DEAD FRAME. f1's gold world held still ~3 s; f3's victory stands on a frozen frame. In live code the world keeps living (sea, crew idle, particles); in mockups this was a capture limit.
8. BIG CENTRE LUCK IS THE BEST DOPAMINE BEAT (his 188). With his rule (190) everyday numbers are small and honest (x4 -> x5 -> x9) and still feel big because the digits are big; the cause tag with its 1/p multiplier slams in, the reels lock on the true number.
9. CLIMAX FIRST, REACTION SECOND. Give each landing >= 1 s on screen before any reaction cut (f2 v1 cut to the comic page 240 ms after the crown landed). Enter borrowed pieces at their first strong frame (that fixed b02's and b03's weak openings for free).
10. LIGHT THAT TOUCHES THINGS (f1's facing-edge rule) finally makes RARE read as light, not a blue floor patch. Reusable for every light tier.
11. MID-RUN NOTES WORK. All three applied his 188/189/190 mid-build; messaging running builders is cheap and effective.
12. MOCKUPS CANNOT SHIP. 40-190 MB of captured frames and hidden iframes each. The real thing must be code on one canvas, playing live.

## How I judge f4 before sending (and every flow from now on)
- Look at STORYBOARD.png AND watch.png AND consecutive frames (strip) at its claimed best and worst moments; verify one claimed number myself (an honesty boundary or a size).
- Score it on the same twelve points as f1-f3 (the list above); say which flow is best on each point.
- Send f4 (video + storyboard) WITH the full four-flow account he asked for (187): what each did well and badly, and what goes into the real build. Write the scorecard into this file.

## The build (after f4)
- WHAT FIRST: THE EVERYDAY CHEST, for real, inside the real fight page (slice2, behind a flag until he says so). REGULAR and GOLD are 87% of chests and COMMON-RARE are 88% of results: it is what players see ~30 times an hour, and it is what can reach his page soonest. Then ONE tier at a time as modules: EPIC (b10) -> LEGENDARY -> MYTHICAL -> the break + CALAMITY; each goes on the page only when it is as good as the flows.
- HOW MANY HELPERS: the exploring is done; this is building. ONE builder owns the real integration (one codebase, one owner, no conflicts): the honest roll (reveal4's model.js + chain-sim odds), his luck rules (stage bonus 191, chest rarity, 1/p per step, 190), the breath + CLAIM (189), the HUD exit/return (f1/f2/f3), the everyday climb (b11 seals, b12 counter, f1's light rule), the weapon set (w1/w2) equipped in the real fight. LATER, 2-3 helpers polish one tier set piece each, in their own folders, against a fixed module contract the builder owns. I check every step with my own probes; nothing reaches him until it is good.
- TIME BUDGETS (fall to end card, including the breath): REGULAR -> COMMON <= 12 s; GOLD -> RARE <= 18 s; EPIC <= 25 s; LEGENDARY <= 35 s; MYTHICAL <= 50 s; CALAMITY may take 75-90 s (once in ~9 days of play).
- WHAT REACHES HIS PAGE: only the real, playable thing (his 192), first the everyday chest end to end in the real game.

## f4 judged (my own look: storyboard, watch, my own frames at 12.4-14.9 s and 41-58.5 s; luck numbers re-computed x11 -> x13 -> x24 -> x90 = correct; honesty.txt 5 of 5 seals PASS)
- NEW and good: the stage plate is the announcer (skulls crack off -> BOSS DEFEATED -> SEA 1 CLEARED -> REWARD! -> the chest's name); the FIGHT tab turns into CLAIM (the door is a real button); the LV portrait becomes the reaction close-up; the skill cards return as the crew's panels.
- Faults: the giant LUCK number sits ON the chest and hides it (13.2-14.4 s): the number must stand above the chest, never over it. DMG/S is turned into LUCK: it steals a real stat's place; LUCK needs its own chip. The weapon stretch (40.5-55.7 s) is slow and set on a bright noon deck: a different world from the dusk fight. 50 s from the kill to the card (guide 30-40).

## SCORECARD (best on each point)
- Real game as the stage: f1 (the HUD stays through the game's own victory), f4 (the plate announces).
- The CLAIM door: f4 (the FIGHT tab becomes CLAIM), f1 (the HUD leaves on CLAIM).
- The breath: f1, f3, f4 (f2 had none: his 189).
- The return: f2 (the card shrinks into the WEAPON slot); all four show NEW + the captain holding it.
- Length (fall to card): f1 26 s, f4 50 s, f2 55 s, f3 83 s: ALL over; the everyday one is still too long.
- Seams: f3 fewest; f2 chest shrink; f1 gold body reads LEGENDARY; f4 noon deck.
- Big luck: f3 (three real rises), f4 (chip to centre, but covers the chest).
- Light on things: f1 only. Honesty: all four pass.

## FOR THE REAL BUILD (brief 141): take f1's structure (the HUD stays until CLAIM), f4's plate-as-announcer and FIGHT -> CLAIM, f2's card-into-slot return, f3's big-luck rises, f1's light rule; a LUCK chip of its own; the big number above the chest; one world (the dusk deck) for the whole reveal including the weapon; everyday budgets REGULAR->COMMON <= 12 s, GOLD->RARE <= 18 s.


## CHANGED 20:13 UTC (his 193 + the judge panel, docs/army/JUDGES-193.md)
The Fable reveal (reveal4) won 12 of 12 judges; the flows were a step back. NEW PLAN: v2 is built ON THE FABLE REVEAL by its own director (the one Fable helper he chose in 176), with the panel's pacing rules, the big luck scale (DECISIONS 20:13), the mixed weapon set and only the PEAK moments of the army pieces (each <= 2-3 s). Then the same judge panel re-judges v2 before he sees it. Brief 141 (the real-page integration) waits until v2 wins the panel.
