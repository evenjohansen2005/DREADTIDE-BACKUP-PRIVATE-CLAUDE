# 13. The client around the pages: shell, navigation, big moments, sounds

Part A is the ORIGINAL client (commit a089921), read through `digest.py` (texts, actions, structure) with targeted line reads: `UIMain.client.lua` (1,925 lines), `StateWatcher.lua` (2,242; its texts), `SFX.lua`, `GameHelpers.lua`, `Tutorial.lua`, `PageTips.lua`, `IntroSplash.lua`. Still to read in ORIG: `Navigation.lua` (1,040), `LiveUpdaters.lua` (1,081), `TickLoop.lua`, `UIComponents.lua` (1,267), `Animations.lua` (2,393), `RebirthCinematic.lua` (478), `Theme.lua`. Part B (NOW: `Chrome`, `Kit`, `MoreDrawer`, `WelcomeBack`, `SeaChart`, `CombatView` and the `*View` pages) is in `15-pages-now.md`.

## A.1 The shell (ORIG `UIMain.client.lua`)
- One ScreenGui (`PirateOdysseyUI`), built by `buildScreen`: header, page holder, bottom nav, toast layer, modal layer. Page modules are **loaded lazily on first visit** ("cuts initial load from ~26K lines to ~10K, preventing script timeout on live Roblox"); Home is pre-loaded.
- **Header pills**: Beli, Bounty + title, the Bloodline timer, R$ (PC only), Settings. On phones four pills (no R$). A thin **accent bar under the header changes colour per page**.
- **Bottom nav**: five primary tabs HOME, FIGHT, JOBS, REROLLS, TRAIN (hotkey digits shown on PC) and a MORE button; top and bottom stripes grow on the active tab; press-down and bounce feedback; badge dots breathe.
- **The More drawer** (a floating panel above the More button), grouped:
  - REWARDS: Daily ("Tasks & Streak Rewards"), Battle Pass ("Seasonal Tier Rewards")
  - YOUR BUILD: Upgrades ("Boost Your Power"), Gear ("Weapons & Equipment"), Skills ("Combat Abilities"), Crew ("Recruit & Missions")
  - ACTIVITIES: Dungeon ("Boss Raids"), Shop ("Buy & Sell Items"), Fishing ("Catch Loot & Fruit"), Rebirth ("Prestige for Power")
  - OTHER: Leaderboard ("Top Players"), Robux ("Premium Shop")
  A dot on the More button when any drawer page has something to collect.
- **Merged pages**: Equipment + Shop share a "Loadout" sub-tab strip; Daily + Battle Pass share a "Rewards" strip.
- **Settings is a modal** opened by the gear (not a page of its own).
- **Tutorial gate on navigation**: a locked tab answers with a toast: "Win your first fight!", "Start training first!", "Start a Job first!", "Roll your Bloodline first!", or "Locked  --  Finish the tutorial!". Leaving the Train page: "Training continues in the background!".
- **Toasts**: dark pills with a coloured left edge and white text, stacked and re-flowed so they never overlap. Colours by name (GOLD, RED, GREEN, TEAL, MUTED, BLUE, PURPLE, AMBER, LEGENDARY, MYTHICAL, SECRET).
- **Modal**: a centred confirmation (title, body, confirm, cancel) over a 75% dark scrim; tap outside to dismiss.
- **Hotkeys**: 1-5 the primary tabs (Home, Fight, Jobs, Rerolls, Train); 6, 7, 8, 9, 0 and Q, E, F, G, B, L, X the drawer pages; M toggles the drawer; **R jumps to Rerolls**; Esc closes settings, then a modal, then the drawer.
- **Music**: two tracks that alternate when one ends (`GameConstants.MUSIC_TRACKS`).
- `refs.ShakeCurrency(type)` shakes a header pill when a purchase cannot be afforded.

## A.2 Sounds (ORIG `SFX.lua`): 12 names, 7 with a real sound
Transition (page swap, 0.3), Click (0.4), Damage (taking damage / defeat, 0.5), Critical (critical event / level up / rare, 0.7), Purchase (0.6), Whoosh (0.25), Error (0.35), Fanfare (tutorial finish / arc finish / rebirth, 0.6). **Success, RareRoll, Coin and Equip pointed at asset 0 (silent)** in ORIG; four were filled in "step 1" on 2026-10-24. Small pitch variation per play.

## A.3 The big moments the client stages (ORIG `StateWatcher.lua`, from its texts)
`StateWatcher` receives every state update, compares it with the previous one and fires the celebrations:
- **Level up**: a banner "LEVEL UP", "Physical Lv.N", "+N DMG".
- **Milestone**: "MILESTONE!  ...". **New moves**: a toast "N skill(s) unlocked from <item>". **Achievement**: "ACHIEVEMENT UNLOCKED" with the name.
- **Boss phase**: a "PHASE 2" banner when a boss drops below half HP.
- **Win**: floating "+N Beli", "+N Bounty"; "Victory in N rounds!"; a button "NEXT STAGE  ->".
- **Loss ("FALLEN", "not DEFEATED")**: "You dealt N% of the enemy's HP  ---  this close.", "Train harder and try again. Every loss reveals the path forward.", a button "TRAIN NOW  ->"; "Defeated after N rounds."
- **The first win ever**: "FIRST VICTORY!", "Your journey across the seas has begun."
- **Tutorial complete**: "TUTORIAL COMPLETE", "Captain <name>, the seas are yours!", the reward list ("+150,000 Beli", "+5 Bloodline Rerolls", "+5 Fruit Rerolls", "+5 Style Rerolls", "+5 Weapon Rerolls"), "Keep fighting, keep exploring, keep growing!".
- **Arc cleared** (the `ArcCleared` remote): "ARC COMPLETE", "VICTORY" slides down, "<Boss>  ---  Defeated" / "BOSS DEFEATED", "BOUNTY EARNED" counting up to "+N BOUNTY", then **a newspaper "THE GRAND LINE GAZETTE": "Local Pirate Defeats <Boss>", "World Government Growing Concerned  ---  Bounty Raised"**, "<ARC> CLEARED", and 1.5 s later **"NEXT DESTINATION:  <next arc>"** or "NEW WATERS AWAIT"; "Beli + Rerolls awarded!".
- **Bounty**: "+N BOUNTY" floats up from the header; crossing a title step shows "BOUNTY MILESTONE: <title>".
- **Haki unlock** (the `HakiUnlock` remote): "You feel something awakening inside you...", then "ARMAMENT HAKI / OBSERVATION HAKI / CONQUEROR'S HAKI" + "UNLOCKED!".
- **The free roll**: a toast "Bloodline timer ready! Roll now for a new destiny!". **Daily**: "Daily reward ready! Visit Rewards to claim!".
- **Coming back**: a card "WHILE YOU WERE AWAY", "Gone for <time>", "+N Beli", XP; with a return gift "WELCOME BACK GIFT: N Beli  +N All Rerolls"; and a button **"2X EARNINGS --- 19 R$"** for a product that does not exist (a TODO in the code: "Create developer product '2x Offline Earnings' (19 R$)").
- A roll result triggers `RollReveal` (see `14-pages-original.md` 14.5); the first item triggers `BuildReveal`.
- Load failure: "Failed to load data --- rejoining...".
The fishing catches have their own rarity colours here (Old Boot, Small Fish, Reef Fish, Big Fish, Golden Fish, Treasure Chest, Devil Fruit).

## A.4 The rebirth cinematic (ORIG `RebirthCinematic.lua`, 478 lines)
"Full-screen cinematic celebration when the player rebirths. ~3.5 second sequence: blackout, title slam, counter, particles, motivational text, fade out." Phases: blackout (0.3 s); "REBIRTH" slams down from above with a screen shake and a pink flash ring; the counter ticks up from the old number to the new one (the first rebirth shows a dramatic "1"), flashing white then gold; pink and gold particles, some drifting up like embers; one **motivational line** picked from: "Your legend grows stronger...", "The seas remember your name...", "A new dawn breaks over the Grand Line...", "Power beyond measure awaits...", "The world trembles at your return...", "History is written by the bold...", "Even the storms bow before you...", "Your voyage has only just begun..."; a **milestone title** at certain counts ("PIRATE APPRENTICE", "GRAND LINE VETERAN", ... "PIRATE KING", "LEGEND OF THE SEA"; the full ladder is at lines 26-37). Players with 10 or more rebirths can skip it.

## A.5 The client's own clock (ORIG `TickLoop.lua`, 176 lines; `LiveUpdaters.lua`, 1,081; `Navigation.lua`, 1,040)
- **Every frame**: the header Beli and Bounty numbers count toward their real value (speed grows with the gap, at least 200 a second); training XP ticks up visually; the free-roll timer counts down from a reference time (toast "Free Bloodline Reroll ready!").
- **Every 5 s**: `TrainingSync` to the server (skipped during dungeon fights so it does not collide with their actions).
- **Every 0.1 s**: job and fishing bars. **Every 0.5 s**: the header and the open page's live parts (crew mission timers, the daily countdown) without rebuilding the page.
- **AFK**: after 18 minutes without input the client asks the server to teleport it back into the same server (`AFKRejoin`), before Roblox's 20-minute kick. So idling forever is intended.
- **Header feedback** (`Navigation`): a pill pops and flashes when its number grows, squeezes with a red tint when it shrinks, shakes when a purchase fails; coins fly from the bottom of the screen to the Beli pill; the timer pill shows "15:30" or "READY" and turns urgent near zero; hover lines "Beli  ·  +N/..." and "Bounty  ·  <title>".
- **Jobs live** (`updateJobLive`): "Ns remaining" / "Ready to collect!" / "Collecting next cycle..." / "Auto-collects in Ns"; when the bar fills the client sends a sync at once, the bar pops, particles and a floating "+N Beli" rise.
- **Fishing live**: while the line is out the status line tells a three-act story: "The line goes taut...", "Something stirs below...", "Waves ripple...", "A shadow passes...", "The water shimmers..." > "Something's approaching...", "The water darkens...", "A shape moves below...", "The line trembles..." > "Almost there...", "Get ready...", "Any moment now...", "Steady...". The catch is celebrated by rarity ("Common = anticlimactic, Mythical = full spectacle"): its name pops in at a random spot and rises.
- `Navigation.setNavActive` plays the Whoosh on a real page change and re-tints the header accent; `buildPageHeader` draws each page's title; `updateNavBadges` sets the dots.
Rebirth milestone titles in the cinematic (count: title): 5 PIRATE APPRENTICE, 10 GRAND LINE VETERAN, 25 SUPERNOVA, 50 WARLORD, 75 CONQUEROR, 100 YONKO, 150 LEGEND, 200 PIRATE KING, 500 LEGEND OF THE SEA. (These assume hundreds of rebirths; the arc gates and doubling costs make even ten a long road.)

## A.6 The original look and its toolkit (ORIG `Theme.lua`, `UIComponents.lua` 1,267 lines, `Animations.lua` 2,393 lines)
- **Colours** (`Theme.THEME`): background 8,9,14; shell 22,25,36; panel 32,38,52; card 50,58,76; border 78,96,126; text 230,238,250; sub 140,158,190; muted 120,138,168; GOLD 255,198,52; RED 235,62,68; GREEN 60,200,115; BLUE 66,146,255; PURPLE 158,82,255; TEAL 44,206,212; CYAN 80,170,255; AMBER 220,128,26; PINK 236,80,182; TAN 220,190,130; ORANGE 255,140,42.
- **Rarity colours (ORIG)**: Common 155,162,178; Uncommon 48,210,78; Rare 38,148,255; Epic 186,56,240; Legendary 255,185,30; Mythical 255,50,85; Secret 255,215,0 (gold; shown with a rainbow shimmer). (NOW values differ slightly, see the visual design doc.)
- **A colour per page** (`PAGE_ACCENT`): Home and Hub gold; Fight and Dungeon red; Train blue; Jobs amber; Upgrades cyan; Skills purple; Equipment, Loadout, Crew, Fishing teal; Rerolls purple; Story tan; Rebirth and Robux pink; Leaderboard orange; Daily and Rewards green; Settings blue; Shop amber; Achievements gold; Events amber; Battle Pass cyan. (About a dozen accents: the later visual pass cut this to three families because "no colour means anything".)
- **UIComponents**: makeFrame, makeCard, makeHeroCard, makeElevatedCard, makeLabel, makeButton, makePrimaryButton, makeHoldButton, makeIconCircle, makeSectionBreak, makeSkeleton, makeCompactRow, makeProgressBar, makeSubTabStrip, addCorner, addStroke, addDropShadow, addCardGlow, addBarEdgeGlow, applyRarityShimmer, applyPageWash, applyVignette, playEntranceAnimation, flashButton, setButtonPalette, refreshMusicState.
- **Animations** (the original game already had a large effects library, all 2D tweens): combat (attackLunge, turnIndicator, impactFlash, killEffect, showKillFlash, slashArc, fistImpact, speedLines, elementalGlow, showComboCounter, statusEffectPop, applyStatusOverlay, showPhase, showBossEntrance with its intro text, showScreenVignette), rewards (showEquipDropFlyIn, currencyFlyout, purchaseCelebration, showStepComplete, numberPop, statFloater, countTo, countUp, inlineToast), ambience (burstParticles, ambientSparkle, createFloatingWisps, createTwinkleStars, createDriftingParticles, createShootingStar, castRipple), and helpers (staggerEntrance, glowPulse, proceduralShake, springBounce, typewriterText, bezierArc, prismaticShimmer, affordabilityGlow).
- Every page in ORIG is drawn with these: dark cards, thin borders, small text (11-12 px in many places), Unicode symbols for icons, a background image per page behind a dark wash. The owner's verdict on that look (STATUS, "Theme / components: Broken"): washed-out button text, tiny type, no One Piece identity.
