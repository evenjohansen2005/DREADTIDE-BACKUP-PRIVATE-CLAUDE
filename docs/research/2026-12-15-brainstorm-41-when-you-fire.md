# Brainstorm 41: WHEN you fire. The decision the fight page already has, hidden (Opus 5.5, 2026-12-15, learning loop round 108)
Not built, not briefed (learning phase, 127). Proposals only; anything that adds a rule needs his yes.

## Why this brainstorm
- Fable told him: "the player has almost nothing to decide (AUTO plays it), which is the real dopamine gap" (chat, 15 Dec ~14:45, logged under entry 121). Brainstorm 40 found the same gap in all three whole-game sketches.
- His own words set the only input the fight needs: "the manual mode is auto fight, but you choose when to use ults" (89); "a manual mode that lets them choose when to time their skills" (90). And on the boss: "atleast have like a timer to when its going to attack next so it doesnt feel dead boring" (112).
- So the question is not "what new thing can he do" (a new system: he rejects those until he plans, 110) but "does WHEN he fires already matter, and can he SEE it?"

## What the code already rewards (read in slice.js, 16:4x UTC; none of it is visible as a choice)
| hidden payoff | code | shown on screen? |
|---|---|---|
| THE OPEN WINDOW: after each boss move lands he is open until the move ends, damage x1.5 | line 305 `if (f.tier === 'boss' && f.open) d *= KN.openMul` (openMul 1.5, line 32) | NO. Nothing draws `f.open` (checked slice.js, warden.js, hud.js) |
| A CREW MATE GUARDS the captain (steps in front, takes a blow), 50% chance, 6 s cooldown | lines 502-509, KN guardP 0.5 | yes, as an event, but the player has no part in it |
| COUNTER: the captain counters 35% of the time (x1.5) | line 42 counterP 0.35, counterMul 1.5 | automatic |
| LAST STAND: when all crew are down the captain hits x1.5 ("LAST STAND" word) | line 525, KN lastStand 1.5 | yes |
| THE BOSS'S NEXT MOVE is planned as soon as the last ends; a timer exists (`SLICE.state().boss.next`, "the frame draws the timer") | line 575 planNext | yes (his 112 request) |
So: one real timing reward (the open window) exists for the ult and nobody can see it.

## Ideas (feel and clarity first; the ones that add a rule are marked RULE, his yes needed)
1. SHOW THE OPENING (clarity, no new rule): for the length of `f.open`, the Warden's guard visibly drops (shoulders sag, the anchor drags on the deck, a 1-2 px stagger), and a thin gold rim lights on him only then. A MANUAL player learns in one boss: fire into the sag = the biggest number. AUTO fires on its own timer and sometimes lands in it by luck. Risk: a rim is close to a "label"; keep it as body language first, rim only if the body alone does not read (his "Be smart about it", 106).
2. THE NUMBER TELLS THE STORY: a hit in the open window shows its number one size bigger and in gold (x1.5 already happens; only the size and colour change), so the reward is felt without words.
3. THE ULT IN THE OPENING GETS THE ZOOM: the showpiece camera (HANDOVER 5 item 2) plays fully only when the ultimate lands in the open window; outside it, the short form. The best moment gets the best show; the show teaches the timing. (Pairs with "the camera must stay rare", 102.)
4. THE BOSS'S TIMER AS A RHYTHM: his 112 timer already exists; draw the open window as the gap right after each tick on it, so the plate shows "attack ... OPEN ... attack". One glance tells when to fire. (Clarity on an existing element, not a new one.)
5. SAVE THE MATE (RULE): the boss declares targets at the tell (line 555, "every attack has a declared target"); his crew dies first (97). If the ult lands on the boss during a tell aimed at a crew mate, the blow is knocked off line and the mate lives. The red mark on the mate (108: "the red dots must be on the hero / below him") already shows who is in danger. A rule, so it is his call.
6. BREAK (RULE, Fable's proposal, still unanswered): a card that lands during the boss's held tell staggers him and the move fizzles. Overlaps with 5; offer ONE of them, not both.
7. THE LAST ENEMY (feel, uses his yes on rare deaths, 120): the rare death "last of wave" already exists as a cause; an ult on the last enemy of a wave makes that rarest death certain. Saving the ult for the last man becomes a small, readable choice with a show attached.
8. CLUSTER (feel): arrivals land together; an area card fired one beat after the landing catches all of them, and the multi-kill reads as one big beat. Nothing new in the rules; only whether the clip's area matches where they land.
9. CHARGE CARRIES (question, not an idea): does the ult charge carry from the last wave into the boss? If yes, "spend now or hold for the boss" is already a choice; if not, it is worth asking him.
10. AUTO STAYS GOOD: whatever comes of 1-9, AUTO must still look great and lose only a little (he plays AFK, 74). AUTO firing into the open window on its own some of the time keeps the show for AFK players.

## My first three (if he asks)
1 + 2 + 3: show the opening, size the number, give the zoom to the ult that lands in it. All three are clarity and feel on rules that already exist. No new button, no new system, and it turns his own "choose when to use ults" (89) into a choice a player can SEE.

## Strongest case against
- A visible "best moment" can turn the fight into a reaction test, and he plays AFK. Answer: the window is a bonus (x1.5), never a punishment; AUTO keeps most of the value.
- Body language may not read at 116 px (the captain is 16% of the height; the Warden ~32%). Only a strip at 1280x720 will tell; the rim is the fallback.
- Is the open window long enough to act on? MEASURED (16:4x UTC, WARDEN.durOf minus the last contact, geometry at the start of the boss): SWING 830 ms, THROW 840 ms, SLAM 1,060 ms, REACH 1,730 ms. All are long enough for a tap (a human reacts in ~250 ms). Script: tools/finish-open.js.

## SEEN (16:5x UTC): one SWING filmed through its open window (research/2026-12-15-swing-open-window-sheet.png; tools/finish-strip.js)
- 0-300 ms: he hurls the anchor on its chain and hops; 470 ms: contact; 620-1,200 ms (the OPEN window): he leans back and REELS THE CHAIN IN, the anchor flying back to his hand by ~1,000 ms.
- So his body during the open window reads as STILL ATTACKING (busy, pulling), the opposite of "open". A player has no reason to think this is the moment. Idea 1 is the fix: the recovery must read as exposed (the anchor drags or lands heavy, he is pulled off balance, his guard drops) instead of a strong reel-in.
- The plate shows "NEXT: SWING" with its timer from ~800 ms: the 112 timer works; it says when he attacks NEXT, not when he is open NOW.
- My eye has been wrong about looks before (LESSONS): this is a READABILITY observation (what the body signals), not a taste verdict.
- THE OTHER THREE MOVES (research/2026-12-15-three-moves-open-window-sheet.png; tools/finish-strip3.js): THROW (open 560-1,400 ms) and SLAM (open 1,140-2,200 ms) read the same as the swing: he hauls the chain back, an effortful, ACTIVE body. REACH (open 720-2,450 ms, the longest) reads as standing idle with the anchor down: "waiting", not "exposed". In none of the four does the body say "hit me now".
- Concrete knob for idea 1 (for a round he approves, not now): give each recovery a distinct exposed pose (after THROW/SWING the chain pulls him a step forward off balance; after SLAM the anchor sticks in the deck and he tugs at it; after REACH he bends to lift it), timed to the open window exactly, so body and rule say the same thing.

## MEASURED: what actually lands in the open window (16:49 UTC; tools/finish-openhits.js auto|manual; 45 s of boss each; 0 errors)
- How "open" is read: the Warden is in his attack and past his last contact (SLICE.test.warden() + WARDEN.contacts); SLICE.test.foes() returns copies WITHOUT the open flag, so my first probe (all "open: false") was invalid.
- AUTO: 10 open windows, 10.9 s open in total. The captain's ordinary hits land in them (18 hits while open, x1.5). Cards: 5 fired during the boss, 0 inside a window.
- MANUAL with all four cards tapped during every one of his attacks: 9 cards fired, 1 inside a window.
- WHY (slice.js 838-845, canFire): a card waits for a settled stage: the boss's token (released 200 ms after his last blow, line 603), nobody hurt in the last 520 ms, no shot in the air. His blow usually hurts someone at the contact, so the earliest card comes ~520 ms after it; on a SWING (830 ms window) or THROW (840 ms) that leaves ~300 ms.
- So: the rule rewards firing into the opening, the timing gates mostly block it, and nothing shows it. Idea 1 (show it) is only worth doing TOGETHER with letting a card fire in the window (e.g. the 520 ms settle not applying to a card aimed at an open boss). That is a rule change, so it is his call.
- On AUTO, the ULTIMATE did not fire at the boss in three runs (its rule, line 851: only at a break or while a big share of the segment remains, after 1.2 s).
