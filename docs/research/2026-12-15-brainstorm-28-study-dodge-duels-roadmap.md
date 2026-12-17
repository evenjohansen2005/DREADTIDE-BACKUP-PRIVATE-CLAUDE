# Brainstorm 28 (2026-12-15 05:34 UTC), after entries 86 and 87. Mine. Proposals carry their counter-argument; nothing here is decided.

## A. HOW TO STUDY THEIR GAME (Anime Pixel Legends). Everything I could think of, then what I chose.
What I can reach from this machine (tested): YouTube pages and thumbnails, Reddit, general web; ffmpeg installed. I cannot play Roblox here (no client, no account, and I must not log in anywhere).
1. Videos as film: download or screen-capture 25+ videos; cut frames every 2 s, and every 0.2 s through whole fights; read the frames like a storyboard. CHOSEN (brief 058).
2. Videos as words: auto-captions of guide-makers = the rules explained by people who play 50 hours. CHOSEN (058).
3. Storyboard thumbnails when downloads are refused; a headless browser playing the video and screenshotting as last resort. CHOSEN as fallbacks.
4. Measure the screen: every HUD element as % of the screen, hero height as % of screen height, how much of the picture is fight. CHOSEN (the v4 lesson: 30% filler in the main part).
5. Time the fight: seconds per action, per kill, per wave, victory-to-next-fight gap, hands needed per minute. CHOSEN.
6. The first three minutes of a new account, beat by beat. CHOSEN.
7. Text sources: Roblox page + update log, wiki, Trello, codes sites, Reddit, trackers, the botting dispute. CHOSEN (brief 059).
8. What players praise and hate, in their words. CHOSEN (058 + 059).
9. Its ancestors: this genre (team auto-battler with summons) is old on phones; Roblox cousins exist. Study two cousins for what is genre and what is this game's own. LATER, after 058/059, only if the first pass leaves holes.
10. The owner plays it: he has hands on the real thing. Three questions for him would be worth more than ten videos, but I do not ask (entry 41); if he volunteers, I use it.
11. Rebuild one of their fights as a paper storyboard next to one of ours, same scale, for him to compare. CHOSEN as the deliverable.
12. A second pass of analysts who did NOT build our game, reading only the frames, answering: "what would you copy first?". LATER.
What I will NOT claim: anything about how it FEELS to play; exact formulas unless a source shows them; the real player count.
Deliverable to him: contact sheets of their real frames with big captions (the fight screen, one fight in 12 frames, a skill, an ultimate, victory, first minute, menus around the fight, summon), then one page: THEIR FIGHT / OUR FIGHT TODAY / PROPOSAL.

## B. DODGE, MOVEMENT, DUELS (his idea in entry 87). Wide first.
His words: the dodge "makes room for even DUELS in the future thats fully interactive ... dodging, using skills etc instead of auto duels, but auto fighting should also work, but sometime the auto doesnt dodge, and we take DMG. Whether its like WASD movement, jumping, crouching".
The hard facts that shape it:
- Roblox UI-only: the fight is 2D pictures in a ScreenGui. No physics, no avatar. Movement is our own code. That is fine for one player; for duels the SERVER must own the truth, and two players are 50 to 200 ms apart.
- Most Roblox players are on phones: one or two thumbs, no keyboard. Anything must work with taps/swipes AND with WASD/space.
- Auto must stay a first-class way to play (idle game; his AFK hours are real).
Movement and dodge models:
 M1. REACTION DODGE, ONE ANSWER. An attack is telegraphed (shape + sound + slow-down), tap in the window = dodged. (What v4 had.) + trivial on phone, trivial for auto (a dodge chance), lag-tolerant. - shallow; a duel becomes a reflex test.
 M2. REACTION DODGE, THREE ANSWERS: JUMP (low sweeps), CROUCH (high shots), STEP BACK (lunges/bites). The attack's shape tells which. PC: W / S / A or space; phone: swipe up / down / back, or three thumb buttons. + reading, not only reflex; feints become possible ("looks high, goes low" on rare skills) = mind games = duels worth watching; our swarm attacks already differ in shape (tail sweep, bite, beam, falling anchor); auto = dodge chance per answer type, raised by upgrades, so "sometimes the auto doesn't dodge and we take damage" is exactly a stat; lag-tolerant if windows are 300+ ms and the server judges by timestamps. - still not "moving around"; needs every enemy attack tagged high/low/lunge and readable at a glance.
 M3. THREE SPOTS ON THE DECK (back / middle / front, or left / centre / right). Attacks mark spots; you step. Skills have reach ("hits front two spots"). + positioning matters, readable, phone-friendly (tap a spot), duels have spacing. - more rules to teach; a third thing to watch.
 M4. FREE MOVEMENT (WASD, jump, crouch, dash) on a 2D deck, platform-fighter style. + the most "real" duel; highest skill ceiling; what "WASD" literally says. - a different genre: needs virtual sticks on phones, hitboxes, air control, AI for auto that moves well, and for duels server-authoritative movement at 20+ Hz with prediction: the hardest thing one can build on Roblox UI; every skill animation (250 made) would need re-timing as a moving hitbox; idle players get nothing from it.
 M5. M2 + a light M3: three answers, and a step back/forward that changes which of your skills reach. Possible later growth of M2.
Fight frame (what the dodge sits inside):
 F1. TAKE-TURNS show (as I believe their game is): sides alternate; on THEIR turn you may dodge (M1/M2); on YOUR turn you pick or auto-fire a skill. + every swarm skill gets the full screen; auto is natural; duels are light on netcode (both act in rounds; live reaction only inside a window). - turn-based can feel slow; "fully interactive" may mean more than this to him.
 F2. REAL-TIME with cooldowns (as our fights have been): enemies attack on their own clocks, you fire skills when ready, dodge when telegraphed. + lively. - on screen at once: several enemies, several telegraphs: the crowding every judge punished; duels need tight sync.
 F3. ROUNDS OF EXCHANGES: short real-time bursts (3 to 5 s) separated by a beat; a duel is best-of-N exchanges. A middle road.
Duels:
 D1. Auto duel (my team build vs yours, async, like most such games): cheap, always available, no netcode. Baseline.
 D2. Live duel with reaction dodges (F1 + M2): both players online; attacker fires, defender answers jump/crouch/step in a window; perfect dodge = counter chance. Server judges. Spectators can watch: the "server visible" hook.
 D3. Live free-movement duel (M4): parked as far too costly now; say so plainly.
 "Auto sometimes fails": auto-dodge chance is a visible stat (e.g. 60% -> 85% with upgrades), manual play can reach 100%: a real reason to take the wheel on bosses and duels, while idle play still works. Counter-argument: if manual is always better, idle players feel punished; so manual gives a BONUS (counter-hit, extra loot), and auto never loses what idle already earns.
MY RECOMMENDATION (a proposal): M2 inside F1 or F3, duels as D1 first and D2 as the goal; M4 parked with reasons. But this is a FEEL question and nothing above is tested by hands: so the next thing to make, after the study and his yes, is three tiny toys on the swarm stage, same enemy, same skills: (a) one-answer, (b) three-answers, (c) free movement with WASD/space/S, so he can feel the difference in two minutes each instead of reading my opinion.
Strongest counter-argument to my recommendation: he may want the freedom of M4 precisely because nothing on Roblox UI has it (the bet against the platform); the toy (c) exists to find that out cheaply.

## C. "DID YOU FORGET THE OTHER PAGES?" The honest answer.
Partly yes. The pages exist: home, upgrades, rerolls, daily, fishing (sea), gear, skills, dungeon, line, plus the LAB. Brainstorm 26 proposed, knowingly, that "rooms are the pages" (gun room = ship upgrades, hold = inventory...). So putting upgrades on the fight screen was a choice, not an accident. But two things were wrong and are mine: (1) it was a PROPOSAL awaiting his verdict and I built eight rounds on it without his yes; (2) through the night I never opened the upgrades page or the others again: after each compaction I worked from fight notes only, so in practice they dropped out of my head. Fix: docs/OUR-PAGES.md with pictures (brief 060) becomes part of the first read after every compaction, and the rule: the fight page holds ONLY the fight; anything that has a page lives on its page.

## D. ROADMAP (proposal; he can reorder or cut)
0. NOW, no building: study their game (058 videos + frames, 059 systems), and map our own pages (060). Hours, not days.
1. SHOW HIM: their fight in pictures; "theirs / ours today / proposal" on one page; our pages map. Wait for his verdict on the fight's shape.
2. THREE DODGE TOYS on the swarm stage (one-answer, three-answers, free movement) for his hands. Small, days not weeks. His verdict picks the movement model.
3. THE NEW FIGHT PAGE on the swarm stage: fight fills the screen; the frame he picked; auto + manual; waves to a boss to a Sea King; swarm skills at full size. NOTHING else on that screen but the goal number and skill buttons. One round, then his eyes, before any system is hung on it.
4. CONNECT THE PAGES WE HAVE: coins go to the upgrades page; fruits/skills come from rerolls; weapons and looks need a home (gear?); crew needs a home; chest rewards land on those pages. Gaps from 060 decide if a new page is needed (crew? collection?).
5. THE LOOP ACROSS PAGES, tested with blind players only for confusion, and with HIM for appeal, early.
6. LATER: auto duels (async), then live duels with the dodge he chose. Roblox port spike before any of it is promised.
Standing lesson applied: his eyes on a rough version after ONE round; tests are floor checks, never proof of appeal.
