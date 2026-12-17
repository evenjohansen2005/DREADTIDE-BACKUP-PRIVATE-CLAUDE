> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Pirate Incremental: page-by-page improvement notes

Written 2026-10-24 after playtesting through the Roblox Studio MCP. Screenshots are in `screenshots/step1/`.
"Seen" means I looked at the page in a playtest. "Not yet seen" pages only have notes from reading their code.

## Problems on every page (fix once, every page improves)

1. **Button text is washed out everywhere.** `UIComponents.makeButton` puts a UIGradient on the TextButton itself. Roblox gradients tint the button's own text, so the text takes on the button colour and 20–50% transparency. Affected: ENTER DUNGEON, CHALLENGE THE DRAGON EMPEROR, FREE ROLL, Start Working, STORE CURRENT, CLAIM, ASCEND and more. Fix it once in `makeButton` and every page benefits. Highest-value fix left.
2. **Text is too small.** Most body text renders at about 9–11px at a 1543px-wide window. Labels like "LIFETIME EARNINGS" and the drop-rate tables are barely readable on PC and worse on phone. A type scale already exists in `Theme.TYPE_SCALE`, but pages hardcode sizes. Every page should use it, with a 14px minimum.
3. **Everything is a dark card with a thin border.** Header, cards, sub-cards and rows all look the same, so nothing stands out. Use three levels at most: page art, then a frosted panel, then accent highlights for the one action that matters.
4. **No One Piece identity.** The theme is near-black navy with neon accents, which could be any game. Move to the sea palette (ocean blue, parchment, rope and wood brown, gold) plus pirate signature items: wanted-poster bounty, Log Pose progress, Jolly Roger crew flag.
5. **Navigation spread.** There are 6 bottom tabs plus a MORE drawer with about 12 more pages: 18 destinations in all, and the drawer mixes rewards, build and shop. Proposal: 5 tabs (Voyage, Fight, Crew, Gacha, Shop), with Train, Jobs and Fishing folded into one "Grind" hub. Notification dots stay. The 1–0/Q/E/F hotkeys are good; keep them and show them on hover.
6. **Numbers lie to the player.** One screenshot shows Beli 5.22Q, Bounty 350B, Damage 5.9K and HP 26.4K, while Odd Jobs pays +1.0K per 10s next to a contract worth +60M. These are symptoms of the progression maths (see the math section in the chat/plan). The UI can't fix this; the formulas must.

## Page notes

### Home / Voyage (seen)
- **Problem:** the hero card covers about 80% of the screen and hides the background art. The rest is a short list of "opportunities".
- **UX:** make the hero smaller and see-through, over a full-bleed island image for the current arc (Samurai Country = Wano-style art). Show a world-map strip of all arcs with the ship's position: the "voyage" fantasy made visible.
- **3D/VFX/anim:** worth it, cheaply. A 3D ship bobbing on water behind the UI (one model, sine-wave animation) plus the island art. That's the first thing players see.

### Fight (seen)
- **Problem:** the most important page is three columns of text and bars. Boss = a "TH" circle. Drops, build and stage list all fight for attention.
- **UX:** centre the fight. Player on the left and boss on the right, HP bars above them, damage numbers flying. The stage list collapses into a progress ribbon at the top. Build moves to a side drawer.
- **3D/VFX/anim:** the biggest win in the game. A 3D stage (arena per arc) behind the UI, two rigs with idle, attack, hit and death animations, and devil-fruit ability VFX (rings, slashes, beams in the jarvis/solodev style from the research). The combat maths already runs per tick, so the visuals only need hooking onto existing events.

### Jobs (seen)
- **Problem:** a spreadsheet. Odd Jobs, Deck Work and similar rows earn 1K–20K per 10s while one contract pays 60M, so the list is dead weight after the first hour.
- **UX:** combine with Train and Fishing into one "Grind" page of three idle activities. Show only jobs that matter at the current level; auto-hide outclassed ones.
- **3D/VFX/anim:** not worth it. A coin-burst particle and the new Coin sound on collect is enough.

### Rerolls / Gacha (seen)
- **Problem:** the drop-rate table and two "Safe Stash" panels take more room than the roll itself. The FREE ROLL button text is unreadable (global problem 1). Four tabs (Bloodline, Fruit, Style, Weapon) look identical.
- **UX:** the roll is the hero. One big altar, one big button, rates behind an "i" icon (they must remain accessible). Stash becomes a small slot bar.
- **3D/VFX/anim:** worth it. This is the Robux page. A spinning 3D Devil Fruit and weapon models in a ViewportFrame (static meshes are fine there), plus a rarity-coloured burst, screen shake and the new RareRoll sound. Mythic and Secret pulls get a full-screen cinematic; `RollReveal` already has the hook.

### Train (seen)
- **Problem:** one of the best-looking pages (the art shows through now), but the combat-stats grid underneath repeats what Fight shows.
- **UX:** fold into the Grind hub. Haki tabs (Physical/Armament/Observation/Conqueror) become four visual meters instead of pills.
- **3D/VFX/anim:** small. A looping training animation on the player rig (push-ups, sword swings) if the 3D stage from Fight exists. Otherwise skip.

### Dungeon (seen)
- **Problem:** the ENTER DUNGEON button is unreadable (global problem 1). Three columns with tiny drop-odds text.
- **UX:** a floor-tower visual (vertical stack, current floor glowing), reward preview, one button.
- **3D/VFX/anim:** reuse the Fight 3D stage with a darker dungeon lighting preset. No new systems.

### Crew (seen)
- **Problem:** four empty "EMPTY" slots and long roster rows that read like a table. Crew is the heart of One Piece and here it's a stat list.
- **UX:** a crew deck. Character cards with portrait art, a role icon and a clear "+10% DMG" badge. The mission timers move onto the cards.
- **3D/VFX/anim:** 2D portrait art is enough (generated art, consistent style). 3D isn't worth it here.

### Fishing (seen)
- **Problem:** a "Cast Line" bar and stat columns. There's no fishing feel at all.
- **UX:** a simple timing minigame (bobber dips, click in the window). Catch ladder shown as fish silhouettes that fill in as they're discovered.
- **3D/VFX/anim:** a 2D splash and bobber animation is enough. Not worth 3D.

### Upgrades (seen)
- **Problem:** a 3-column table of "+480% DMG" style text. Every row has the same weight, and maxed rows aren't visually done.
- **UX:** cards grouped by category, with maxed upgrades collapsed into a "6 MAXED" chip (already partly there). Buy-amount toggle (1x/5x/MAX) stays, but bigger. Show the next-tier preview.
- **3D/VFX/anim:** no. A level-up flash and the Success sound is enough.

### Not yet seen in playtest
Skills, Equipment (Gear), Shop, Rebirth, Robux store, Leaderboard, Daily, Battle Pass, Settings, Story, Hub/MORE drawer, Achievements, Events. I'll screenshot and add these the same way. From the code alone:
- **Rebirth** already has a cinematic (`RebirthCinematic`, 19KB). It's the best candidate for a 3D/VFX upgrade after Fight and Gacha.
- **Equipment** would benefit from weapon models in ViewportFrames, sharing the Gacha models.
- **Leaderboard, Settings, Daily, Battle Pass:** UI polish only.

## Where 3D/VFX/animation pays off (ranked)
1. **Fight stage:** player, boss, abilities.
2. **Gacha reveal:** fruits and weapons, rarity bursts.
3. **Rebirth cinematic.**
4. **Home ship:** ambient life on the first screen.

Everything else gets a 2D/UI polish only. Spreading 3D thin across 18 pages costs a lot and players won't notice.
