# 1. The game on one page (corrected in the closing pass, 2026-12-08)

## What it is
A UI-only Roblox game (one ScreenGui, `PirateOdysseyUI`; no 3D world) that retells the One Piece story with the player as a young pirate captain. Old name "Pirate Odyssey", now "Pirate Incremental". HEAVILY One Piece inspired: every boss, island, crew member, fruit, style, weapon and bloodline is the series' own under a plain name (`17-glossary.md`). The owner's target: **a fighting game where you sail an adventure, build your fighter, and idle systems make you stronger**; UI only, but advanced UI that feels 3D; **fight and gacha are the most advanced systems**; about one week of content.

## The story spine: 18 arcs, 93 stages, one boss per arc (`03-story-bosses.md`)
East Blue Dawn (Captain Ironaxe) > Clown Harbor (The Clown) > Quiet Shore (The Black Cat) > Sea Restaurant (The Armored Pirate) > Fishman Fortress (Shark Captain) > Execution Port (The Smoke Marine) > Frozen Kingdom (The Tin King) > Desert Kingdom (The Sand Warlord) > Sky Island (The Thunder God) > Shipwright City (The Leopard Assassin) > Ghost Ship (The Shadow Warlord) > Grove Archipelago (The Light Admiral: cannot be won, survive ten rounds) > Great Prison / Navy HQ (The Magma Admiral) > [Paradise Rebirth] > Undersea Kingdom (The Steroid Shark) > Hazard Island (The Gas Scientist) > String Kingdom (The String Warlord) > Sweet Kingdom (The Soul Empress) > Samurai Country (The Dragon Emperor).
Each boss has his real gimmick as a fight mechanic (an Elemental body, heal denial, shadow theft, a gas field, a wire dome, steroid stacks, a dragon form).

## Everything hangs on the boss ladder
Beating a boss gives: a crew member (10 in all), the next job (17), a dungeon (6 reachable), his gear in the drop tables, first-clear Beli, Bounty and rolls (once per save). In the data only, it also adds his powers to the roll pools (`Earliest = "After <boss>"` on all 130 items); **no code reads that**: every item can drop from the first roll.

## The build (`04-rolls.md`, `05-skills.md`, `07-power-progression.md`)
One Bloodline (29, numbers only) + one Devil Fruit (42) + one Style (30) + one Weapon (29), each rolled, "spin and replace": a roll equips its result at once and destroys the old item unless it was stashed (one stash per type, a second from a game pass). Seven rarities: Common 53.9%, Uncommon 25, Rare 14, Epic 5, Legendary 1.5, Mythical 0.5, Secret 0.1; luck that only climbs; hard pity at 50 / 200 / 500. Each fruit, style and weapon brings 1 to 5 of the 308 moves; you equip 3 to 6. Plus 4 gear slots (169 pieces; only damage % and HP % are read), up to 4 crew, 36 upgrades in three tiers, Physical training and three Haki tracks.
Power is one additive pile: upgrades are worth about x36 damage, the whole rolled build about x2.2.

## The fight (`06-combat.md`)
Turn-based, one fighter against one enemy. You press a move; the enemy follows a pattern and shows its next move. Statuses (Exposed, Break, Weakened, Slow, Burn, Bleed, Poison, Stun; Guarded, Barrier, Focused, Tempo, Regeneration, DodgeUp), 24 working passives, boss phases, twelve boss mechanics, a hidden damage ramp from round 15. Almost every item plays the same loop: set a status, then press the big hit that asks for it. Auto-fight presses the biggest number and never a utility move. Losing costs nothing.

## The idle side (`08-income.md`, `10-crew.md`, `09-gear-dungeons.md`)
A job pays Beli every 10 seconds (x1.42 per boss beaten); training gives XP every second (Physical, then Armament at 10, Observation at 20, Conqueror's at 25; one track at a time); crew missions on 1, 3 and 8 hour timers; fishing (the only active income: a cast every 5 seconds, x2 per boss beaten); offline pay at 25% up to 4 / 8 / 12 hours. Dungeons are endless floors on the same engine with no mechanics.

## The long loop
Bounty and Beli gate **Rebirth** (each doubles the price and moves the arc gate; resets Beli, Bounty, story, training, upgrades; keeps the build, rolls, gear, crew; pays credits for a rebirth shop and permanent percentages). **Paradise Rebirth** once after arc 13 opens the last five arcs. After The Dragon Emperor there is no content: only rebirth counts, dungeon depth, three leaderboards.

## Return hooks (`08-income.md`, `11-shop-live.md`)
A 7-day streak (day N gives N rolls of every type), five daily challenges, playtime tiers, a 30-tier Battle Pass, a free Bloodline roll every 30 minutes online (15 with a pass), return gifts, 20 achievements (granted by the server, page hidden), five events (mostly never active). Money: 8 game passes, reroll and Beli products, three bundles, gems (1 a minute online; today they buy every pass).

## The client (`13`, `14`, `15`)
Five tabs: Home, Fight, Jobs, Rerolls, Train; a More sheet: Daily, Battle Pass, Upgrades, Gear, Skills, Crew, Dungeon, Gear Shop, Fishing, Rebirth, Leaderboard, Premium. Hotkeys 1-0, Q, E, F, G, B, L, X, M, R, Esc. Rebuilt in October 2026 from mockups: photo backdrops, a Sea Chart, a new fight screen, a tiered roll reveal. Still the original drawing: everything after a fight and most celebrations. Unreachable: Hub, Story, Events, Achievements pages.

## Words the game uses
Beli (money), Bounty (fame; titles Unknown, Wanted, Notorious, Supernova, Warlord, Emperor), Great Sea, Rookie Seas, Elemental body, Seven Warlords, Emperors, Haki (Armament, Observation, Conqueror's), Rebirth, Paradise Rebirth, Safe Stash, pity, luck, move = "skill".

## The owner's own save (screenshots docs/screenshots/step1, 2026-10-24)
5.22Q Beli, Bounty 350.31B ("Emperor"), Physical 85, Haki 17 / 20 / 27, at The Dragon Emperor, Rebirth #2 ready. Unspent rolls: Bloodline 735, Fruit 697, Style 729, Weapon 741. Active bloodline Sunborn (Mythical). It shows the far end of the current numbers: Beli thousands of times above any price and more rolls than anything to want from them.

## What is wrong, in five lines (`19-what-to-change.md` Part B)
1. Adventure, build and idle economy do not talk to each other; power comes from upgrades, so the build is decoration.
2. The One Piece identity lives in names: a fruit is a stat line and a move template; its element is a word.
3. Rolling has nothing to chase: everything drops from roll one, rolls arrive by the dozen, nothing records what you held.
4. The fight engine is richer than anything the player sees or decides.
5. Many things on screen promise what the code does not do.

## Versions (`18-branches-changes.md`)
ORIG = `a089921` (the owner's game of a year ago). NOW = branch `p5-power`: the client rebuilt, exploits and the save-wipe bug fixed, an economy overhaul in phase 5 (next task 5.2b: power = Build x Training x Legacy), combat rules 2.0 and elements decided and not built. The data tables (stages, moves, pools, prices) are almost the original's.
