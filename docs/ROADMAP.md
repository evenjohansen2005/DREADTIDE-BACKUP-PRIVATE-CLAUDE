> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# SUPERSEDED IN PART (2026-12-14 07:03 UTC, owner entry 53): the page order is now docs/pages/ORDER.md (fishing first and finished, then Jobs ... Fight last). What follows is kept for its ratings and reasons.
> UPDATE 2026-12-13 23:55 UTC: FISHING WENT FIRST (not Rerolls): the Fishing page is rebuilt on the kit as a cut-through sea and shown to the owner
> (`docs/redesign/v3/fxkit/sea/README.md`). The table below is otherwise unchanged and still a proposal.

# ROADMAP, VERSION 2 (2026-12-13 night; he asked: "a better roadmap, that brings us results better. I want speed and results and rating put into it,
# aswell with difficulty", owner log entry 16). Told to him in chat. Status: PROPOSED, waiting for his word.

RULES OF THIS VERSION (from his stop, entry 17): every step ends in something REAL he can open: a page of the game, never a test bench or invented
gameplay. Before each step I say in one line what he will see. Ratings: RESULT = how much it moves players and money (5 = most); DIFFICULTY (5 = hardest);
SPEED = working sessions like one evening; RATING = my overall priority (A = do now, B = next, C = after launch).

| # | Step | What he sees at the end | Result | Difficulty | Speed | Rating |
|---|---|---|---|---|---|---|
| 1 | REROLLS on the kit | the real Rerolls page: same roll, rebuilt with only what Roblox can do (today it is a WebGL shader), big text, the reveal ladder from Common to Secret | 5 | 3 | 1 to 2 | A |
| 2 | That roll IN ROBLOX | the same roll running in Roblox Studio and on a phone. The biggest risk of the project gone, or found early | 5 | 5 | 2 to 3 | A (needs his computer) |
| 3 | THE INTRO and the first minute | a new player's first 60 seconds: intro, first fight or first roll, first reward | 5 | 4 | 3 to 4 | A |
| 4 | FIGHT page | the fight, playable in the demo: small fighters, enemies, a boss, auto and manual | 5 | 5 | 4 to 6 | A |
| 5 | HOME + the server on screen + big text | Home at the bar, other players visible (feed, friends boost), no small text | 4 | 3 | 2 to 3 | B |
| 6 | THE SHOP (Premium) redone | a shop that makes him WANT to buy (he rejected the current one) | 4 | 3 | 2 | B |
| 7 | Launch pages into Roblox + numbers + products | a playable Roblox game with the launch pages, prices and odds | 5 | 5 | 6 or more | B |
| 8 | Icon, thumbnails, name | the game's shop window on Roblox, tested against the top games | 5 | 2 | 2 | B |
| 9 | FISHING as a spectacle | the active fishing page | 3 | 4 | 3 | C (first update) |
| 10 | The other pages (Upgrades, Gear, Rankings, Skills, Pass, Daily, Crew, Rebirth, Jobs, Training) to the bar | each page, one by one | 2 each | 3 | 1 to 2 each | C (updates after launch) |
| 11 | More figures (five crew, the Sniper fix, bosses) | one figure at a time | 2 | 4 | 1 to 2 each | C |

WHY THIS ORDER: steps 1 to 4 are the four things a new player meets in the first three minutes, which is what Roblox measures. Steps 5 to 8 make it a
game that can launch SMALL (about seven pages). Steps 9 to 11 become the weekly updates the game needs anyway. Launching small and updating is the fastest
way to real players, real analytics and money; finishing all 15 pages first is the slowest.
THE KIT is not a step any more: it is plumbing (`docs/redesign/v3/fxkit/`), proven inside step 1.

---
# VERSION 1 (kept for the record; superseded)
# ROADMAP: all the work ahead (told to the owner in chat 2026-12-13 night; he asked "What is our work that we have ahead of us?", owner log entry 15)

Status: PROPOSED by me, not yet approved by him. Sizes are my guesses: S = one working session like an evening, M = 2 to 3, L = 4 or more.
Update this file when he approves, changes the order, or a stage is finished. `docs/NOW.md` says which stage is in work.

## The style question (asked by him the same night)
"Do we want to change from modeled 3D to pixelart instead?" MY ANSWER: NO. Keep the modelled figures and painted places. Reasons:
1. What made the pixel game work is not pixels: a fight on the first screen, big text, few buttons, a collection, the server visible. All of that moves
   into our style unchanged.
2. A pixel anime game arriving months after a 700,000-player pixel anime game is one of a hundred copies. Our look is the one thing nobody else has.
3. His bar (a movie, light, depth) is reachable with rendered 3D and paintings; pixel art cannot do camera moves through a model or real light.
4. I cannot make pixel art at that game's level cheaply. Good pixel art is drawn by hand, pixel by pixel. The automatic route from our renders was tested:
   `docs/reviews/2026-12-13-pixel-test-swordsman.png` (script beside it): muddy, worse than the render even at fighter size.
5. A switch throws away 15 painted pages, three accepted figures and the Blender rulebook.
WHAT WE TAKE FROM IT INSTEAD: figures are polished to the size they are SEEN at. A crew portrait gets swordsman-level polish; a fighter 150 px tall and
an enemy do not (faces, fingers and gaze cannot be seen at that size), so fight figures can be made several times faster than the crew.
HIS DECISION: pending.

## Stages
| # | Stage | What it is | Size | Needs from him |
|---|---|---|---|---|
| 0 | Decisions | style; intro concept; Fight up or last; 3D stage yes or no | - | his answers (my defaults below) |
| 1 | THE KIT | one shared set every page uses: text and button sizes (text 20 px and up, buttons 80 px and up), one master clock (freeze, slow motion), the effect library built ONLY from the Roblox recipe book (coins to counter, text slam, shake, glow, light rays, wipes, particles), sound hooks, ONE demo player with consistent numbers | M | nothing |
| 2 | THE INTRO and the first minute | storyboard, then the top moment, then the build; the new player lands in the first fight and the first roll within 60 seconds | L | concept pick; a reference video if he wants |
| 3 | FIGHT page (if it moves up) | designed from zero: small fighters, enemies, hits, a boss, auto and manual; the fight rules already exist in the old game | L | "Fight up" yes or no |
| 4 | REROLLS (the money page) | a place instead of a panel; the reveal ladder from common to Secret; the roll button always in sight | M | nothing |
| 5 | FISHING as a spectacle | timing, luck, upgrades; the active page he asked for | M to L | nothing |
| 6 | The other pages to the bar | Home; the pages with no place (Upgrades, Gear, Premium, Rankings); big text everywhere; every web-only trick replaced by its substitute | L | which pages launch needs (see open question) |
| 7 | The server on every page | player strip, rare-roll feed, friends panel, invite button, friend boost | M | nothing |
| R1 | ROBLOX: the test evening | the 13 untested items of the tech report, top 7 first | S | his computer attached, Studio open |
| R2 | ROBLOX: ONE page for real | the intro or the fight rebuilt in Roblox exactly, on a phone too. Proves the whole method. EARLY, in parallel with stage 2 to 3 | L | his computer attached |
| R3 | ROBLOX: all pages | every page rebuilt and wired to the game's existing server code | L, the largest | his computer attached |
| G | The game under the pictures | the numbers (with his old chat), new systems on the server (fishing upgrades, social, fight changes), products and prices, odds shown, country rules, saving, analytics events | L | his old maths chat |
| F | Figures | five remaining crew, the Sniper fix, enemies and bosses for Fight (cheap at fighter size) | M to L | one at a time, as before |
| L | Launch | icon and thumbnails against the top 50, name and search words, the new place, the rating form, a small test with real players, the under-16 gate, the update rhythm | M | his Roblox account work |

## Blunt notes (told to him)
- At the pace of the last days this is MONTHS, not weeks. The Roblox rebuild (R2, R3) is probably as much work as all the design together, and it is
  the part nothing has been proven for.
- The order that wastes least: stage 1, then stage 2 and R2 side by side, so the first thing finished in the web is also the first thing proven in Roblox.
  Redoing 15 pages in the web first and porting later is the expensive order.
- OPEN QUESTION for him: does launch need all 15 pages? The game he showed has 7 buttons. Fewer pages at launch, each at the bar, and the rest as updates
  (which the update rhythm needs anyway).

## My defaults for the open questions (used if he says "go" without answering them)
1 intro: my mix (the fruit inside the wanted poster; full for new players, three seconds for returning). 2 video references: he generates from my prompts.
3 the 3D stage: his to say; until then the intro is designed to work as pure interface, with the hero shot as an optional upgrade. 4 image-to-3D test:
only on his yes (costs credits). 5 extra active page: none now; Fight is the active page. 6 after the intro: Rerolls before Fishing. 7 Fight moves up, right
after the intro. 8 a recording of his first ten minutes of the pixel game: wanted, not blocking.
