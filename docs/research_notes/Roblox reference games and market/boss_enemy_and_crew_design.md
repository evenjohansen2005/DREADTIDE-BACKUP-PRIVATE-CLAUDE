# Boss, enemy and party/crew design for auto-battle games

Scope: how auto-battlers, idle RPGs and action games make enemies feel dangerous, bosses dramatic and allies visibly matter when the player does not control movement. Applied to our fight: a 2D side-view pirate deck, captain plus 2 crew against waves of 3 boarders, a 3-stage boss every 5th wave (rage stages, slam, a 2 s break window after his blows), and 4 skill cards (weapon, style, fruit, ultimate) or AUTO.

Research budget note: 15 tool calls. Primary developer sources were found for telegraph timing (Dark Souls 3 analysis), enemy readability (Fatshark/Darktide), boss behaviour (Team Cherry via press, Studio MDHR), Slay the Spire intents (secondary only), Hades markers (wiki/guide), and party barks (Red Hook). **No primary source was found for boss design inside idle/gacha auto-battlers (AFK Arena, Idle Heroes, Cookie Run Kingdom, Summoners War, Epic Seven, Raid, Anime Pixel Legends, Roblox tower-defense).** Those parts are marked as gaps or inference.

Evidence-kind labels used: [DEV] developer statement, [ANALYSIS] designer/critic analysis of a shipped game, [SHIPPED] observed in a shipped game (via wiki/guide), [OPINION] opinion/community, [MEASURED] measured study (none found).

---

## 1. Telegraphs and "threat at rest": showing what an enemy WILL do, and how long wind-ups are

### Takeaway
The best-sourced timing figure is from a frame analysis of Dark Souls 3: attack signal plus attack should last at least ~340 ms, the end pose at least 170-240 ms, and the "return" phase is the longest and is the punish window. In a game where the player only fires cards (no dodging), telegraphs exist to create anticipation and a decision ("fire the card now?"), so they can and should be longer than action-game minima, and should be visible as a state (intent icon / glow) before the swing even starts.

### Cited Findings
- **Five-phase anatomy of an enemy attack** (Opening Pose, Attack Signal, Attack, End Pose, Return). Attack Signal + Attack should last "at least 340ms"; hitbox active only "2-4 frames"; End Pose "at least 240ms" when used as bait, "at least 170ms" when followed by Return; Return is usually the longest phase and is the player's window of opportunity. Reference human reaction ~100 ms perceive + ~70 ms think + ~70 ms act; DS3 input lag measured ~60-100 ms. Difficulty is raised by shortening timings, removing recovery windows, or making poses hard to tell apart; some early enemies use signals under 340 ms. — [Jerry Zhang, "Anatomy of an Enemy Attack in Dark Souls 3", Game Developer, 31 May 2022](https://www.gamedeveloper.com/game-platforms/anatomy-of-an-enemy-attack-in-dark-souls-3). Kind: [ANALYSIS] of a shipped game. Establishes: practical lower bounds for reactable telegraphs in a dodge game. Does not establish: optimal lengths for a watch-and-tap auto-battler, or for mobile/touch latency. Confidence: medium-high for the numbers as stated by the author.
  - Implication: our player reacts with a card tap, not a dodge, and also has to look from the fight to the card bar. Treat 340 ms as an absolute floor for anything the player can answer; aim for **600-900 ms** wind-ups on mob heavy attacks and **1.0-1.5 s** on the boss slam so a card can be fired in response. (Inference, not measured.)
  - Implication: the opening pose must read as a silhouette (raised cutlass, cocked pistol, lit fuse) and the "Return" phase is where our 2 s boss break window lives; it should look exhausted (stuck weapon, panting), not just idle.
- **Anticipation pose must tell how the attack resolves**; randomized timing needs especially clear animation; VFX/SFX should line up with the animation stages, not compete with them. — [Isaiah Everin Cooper (Signals and Light), "How does enemy attack timing work", 6 Apr 2024](https://signalsandlight.substack.com/p/how-does-enemy-attack-timing-work). Kind: [OPINION/ANALYSIS] from a designer newsletter. No numbers. Confidence: medium.
- **Enemies need a short delay before attacking so damage feels fair**; telegraphs can be animation (sword wind-up) or, for ranged attacks, animation + SFX + VO + VFX; they need not be exaggerated (gun-cock sound + voice line can suffice). — [Mike Stout, "Enemy Attacks and Telegraphing", Game Developer, 2 Sep 2015](https://gamedeveloper.com/design/enemy-attacks-and-telegraphing). Kind: [DEV] (Stout was a designer on Ratchet & Clank/Resistance; credential stated from general knowledge, not from the page). No numbers. Confidence: medium-high.
  - Implication: give each boarder an audio tell (pistol click, fuse hiss, war cry) layered on the wind-up. Sound is a cheap way to make mobs "feel like they attacked".
- **Worked example with frames**: a level-design write-up gives a grenadier cycle of ~160 frames (2.6 s) and suggests ~30 frames (~500 ms at 60 fps) for the telegraph state for early-game readability. — [Game Developer, "Enemy design in Death of a Wish" (search-snippet summary; not fetched in full)](https://www.gamedeveloper.com/design/enemy-design-in-death-of-a-wish). Kind: [DEV] of an indie title. Confidence: low-medium (from snippet; verify before quoting). Implication: a full mob attack cycle of ~2.5 s with ~0.5 s telegraph is a plausible baseline; for us each of 3 boarders should start a visible wind-up at least every 2-3 s so the deck never looks idle.
- **"Telegraph is decorative if the player can kill the enemy before the wind-up resolves."** — [search-snippet attributed to saschb2b game-mechanics wiki, "enemy intent telegraph"](https://saschb2b.github.io/game-mechanics/concepts/enemy-intent-telegraph). Kind: [OPINION], secondary. Confidence: low-medium. Implication: if our crew kills boarders before they ever swing, the owner's complaint ("mobs never attacked") follows directly. Mobs need enough HP or a faster first wind-up to land at least one visible attack per wave.
- **Slay the Spire intent icons**: the intent system replaced an earlier "Next Turn" display; icons show attack (with exact damage number), buff, debuff, defend, unknown; StS2 places multiple intents side by side and adds a summon icon. — [StS2 intent guide, untapped.gg](https://sts2.untapped.gg/guides/how-to-read-enemy-intent); [Wikipedia, Slay the Spire](https://wikipedia.com/wiki/Slay_the_Spire). Kind: [SHIPPED] via secondary guides. No primary Mega Crit talk was found. Confidence: medium for the icon set, low for design rationale.
  - Implication: a small intent icon over each boarder's head (sword = melee, crosshair = shot, bomb = AoE, shield = guard, skull = elite special) is the cheapest way to give "threat at rest". It also gives the skill cards a target: "he is about to bomb, fire the fruit card now".
- **Hades colour coding**: armored enemies are outlined in yellow with an extra yellow health bar and are immune to stun/knockback until it breaks; red ground regions telegraph AoEs; Polyphemus flashes white before his grab; elite foes get a skull by their health bar. — [Hades II wiki, gameplay mechanics](https://hades.fandom.com/wiki/Gameplay_mechanics/Hades_II); [PC Gamer, "8 things every Hades player should know"](https://www.pcgamer.com/hades-guide-tips-and-tricks); [Mobalytics Polyphemus guide](https://mobalytics.gg/hades-2/guides/how-to-beat-polyphemus). Kind: [SHIPPED]. Confidence: high for these specific conventions.
  - Implication: adopt one consistent code: **red ground / red glow = incoming hit zone, white flash = about to strike (last ~150-250 ms), yellow outline + extra bar = armored/shielded, skull = elite.** On a pixel deck, a red stripe across the planks under the slam zone is legible at small sizes.

### Inferences
- "Threat at rest" can be built from three layers that do not need player movement: (1) idle animation that is aggressive (pacing, weapon twirls, lit fuses), (2) a persistent intent icon, (3) a wind-up with sound. The owner's "mobs never felt like they attacked" most likely means attacks lack layers 2-3 or resolve before the wind-up is seen.
- A regular mob is "dangerous but not a wall" if its hits are big and readable but infrequent, and if it dies within a few seconds once it has shown its move. Concretely: each boarder gets 1 visible signature attack per ~3 s and dies in ~6-10 s of focused crew damage, so each wave shows ~2-3 enemy attacks per boarder (inference).

### Gaps
- No measured study of telegraph length for touch/tap auto-battlers was found. No primary Mega Crit statement on intents was retrieved (the Game Developer page on Casey Yano's GDC Twitch interview exists but was not read).

---

## 2. Boss design: phases, rage, patterns, punish windows, drama while the player watches

### Takeaway
Action-game sources agree on a rhythm of attack -> punish window -> recovery, at least two phases that change behaviour (not just numbers), and rising tempo. Team Cherry moved from reactive bosses (choose attacks by player position) to proactive ones that keep pressure on. For an auto-battle boss, "proactive" is the key lesson: the boss should always be doing or winding up something; idle time reads as broken. No primary sources on boss design in idle/gacha auto-battlers were found.

### Cited Findings
- **Hollow Knight bosses were reactive, Silksong bosses proactive.** William Pellen: Hollow Knight bosses chose their next attack from the player's position (ranged if far, melee if close); Silksong dropped that and made bosses proactive, "quite good at staying on top of you, as well as moving quickly into the correct attack distance." Ari Gibson: "even the base level enemy had to be more complicated, more intelligent." — ACMI guidebook interview, reported by [GamesRadar+](https://www.gamesradar.com/games/platformer/compared-to-hollow-knight-silksong-reworked-how-the-bosses-pick-their-attacks-and-suddenly-i-realize-why-i-got-crushed-so-often) and [Military.com](https://mst.military.com/off-duty/games/silksong-devs-explain-how-bosses-were-designed-differently-those-hollow-knight.html), 2025 (Silksong released Sept 2025). Kind: [DEV], secondhand quote. Confidence: medium-high.
  - Implication: our boss should never stand still between moves. Fill gaps with approach/stalk, taunts, a cheap filler swipe, or a visible charge-up. Target **no idle stretch longer than ~1 s** outside the deliberate 2 s break window (inference).
- **Hollow Knight bosses use wind-up + recovery cycles; recovery windows are the healing (Focus) opportunity.** — [saschb2b, Hollow Knight patterns](https://saschb2b.github.io/game-mechanics/games/hollow-knight/patterns). Kind: [ANALYSIS], secondary. Confidence: medium.
- **Good boss fights cycle attack, punish and recovery windows; every attack telegraphed; at least two phases where phase 2 subverts or expands phase 1; tempo rises like verse/chorus/bridge; Grimm cited for consistent attack speed and clear dodge windows; Isshin's 3 phases change weapon (sword -> spear -> lightning).** — [Choost Games, "What Makes a Good Boss Fight", 21 Apr 2026](https://choostgames.com/blog/what-makes-a-good-boss-fight/). Kind: [OPINION] from a small studio. No numbers. Confidence: medium (consensus view, low authority).
  - Implication: our 3 rage stages should each add a new *verb*, not just more damage. Example ladder: stage 1 = cutlass combo + slam; stage 2 = adds a ranged move (anchor throw / cannon shot) and summons 1-2 boarders; stage 3 = faster slam chain, deck on fire, break window shortened from 2.0 s to ~1.5 s. Each transition should be a short staged moment (roar, screen shake, palette shift).
- **Cuphead (Studio MDHR) phases change the play space and the "theme" of attacks**: Glumstone phase 1 swaps one giant goose for "a sudden storm of smaller geese"; phase 3 eliminates platforms, so players "have to learn to dodge and aim while reducing your play space." The article also notes the team tries to keep final phases neither the longest nor the hardest (author's paraphrase). — [Ben Bertoli, "How Studio MDHR Builds A Cuphead Boss", Game Informer, 27 Dec 2022](https://www.gameinformer.com/feature/2022/11/30/building-a-boss). Kind: [DEV]. Confidence: high for quotes; the final-phase note is a paraphrase.
  - Implication: on a single ship's deck, phase change can alter the deck itself (mast falls, a plank breaks, fire on one side, the boss's ship rams ours). Keep stage 3 short and punchy; it is the climax, not the grind.
- **Hades boss fights**: Greg Kasavin described the final boss as having "three freakin' phases"; Game Developer argues Hades brings roguelike modularity (randomized variants, player-chosen difficulty) into boss fights. — [Game Developer, "Boss fights will never be the same"](https://gamedeveloper.com/design/boss-fights-will-never-be-the-same) (search snippet). Kind: [DEV]/[ANALYSIS]. Confidence: low-medium (not fetched in full). Implication: a boss every 5th wave will be seen many times; small randomized variants (different second weapon, different summon) keep it fresh.
- **Auto-battle player control**: AFK Arena players asked in 2019 for a per-hero auto/manual toggle for ultimates so some heroes stay on auto. — [AFK Arena Wiki, Developer Feedback 20/12/2019](https://afk-arena.fandom.com/wiki/Developer_Feedback_%E2%80%93_20/12/2019) (search snippet). Kind: [OPINION] community request logged by devs. Confidence: medium. Implication: players of auto fights want *some* moments they can own; the boss's break window is exactly where a manual card should matter more than AUTO (e.g. a bonus if a card lands inside the window).
- **General boss design**: player feedback shows elaborate encounter mechanics work best in small doses. — [GamesRadar, "How to build a better boss fight"](https://www.gamesradar.com/boss-dissecting-mmo-boss-encounters/) (snippet, MMO context). Kind: [OPINION]. Confidence: low-medium.

### Inferences
- Drama without control comes from **escalation the viewer can see**: HP-gated stage transitions with a staged beat, new verbs per stage, telegraphed big moves the player can answer with a card, and a visible "opening" (break window) that rewards timing. In auto-battlers, a boss that idles reads as a bug, not tension.
- Suggested boss timing budget (inference, to tune): slam wind-up 1.0-1.5 s with red deck stripe; post-slam break 2.0 s (stage 1-2) -> 1.5 s (stage 3); stage-transition beat 1.0-1.5 s with brief invulnerability; idle never > ~1 s.

### Gaps
- **No primary or credible secondary source was found on boss design in AFK Arena, Idle Heroes, Cookie Run Kingdom, Summoners War, Epic Seven, Raid: Shadow Legends, Anime Pixel Legends or Roblox tower-defense games.** Searches returned general auto-battle critiques ([Medium, "Auto-Battling your Way to Victory is not a Good Design"](https://medium.com/ggdigest/auto-battling-your-way-to-victory-is-not-a-good-design-109937a1f236), [Deconstructor of Fun on AFK Arena](https://www.deconstructoroffun.com/blog/2019/6/6/afk-arena-puts-lilith-into-the-billionaire-club)) but nothing specific on boss phases there. Watching boss footage of those games is the recommended next step.
- No source gave HP thresholds for phase changes or enrage timers.

---

## 3. Enemy roster: archetypes, how many types, how silhouette/colour/weapon signal role

### Takeaway
Fatshark's Darktide art team found that making every enemy unique made the crowd noisy; they set readability per *role layer* (horde, roamer, elite, special, monstrosity), using head/shoulder silhouette, back attachments and uniform colour for elites. For a 3-boarder wave, a small set of clearly distinct roles beats many lookalike variants.

### Cited Findings
- **Treat each enemy role layer as one character; readability priority set by role, gameplay range and type.** Head and shoulders matter most for perceived difference (late additions: welding mask, gas mask); back attachments change silhouette from front and side, and long-range elites always got one; elites got their own uniform and armour accent colours (red/white paint); per-enemy colour palettes were tested and abandoned because they hurt readability; specials mix bases with more distinctive attachments; variation (tints, wear, decals) added only after layer readability was set; readability also depends on animation, sound, VO and VFX; rough blockouts tested readability early. — [Juras (Fatshark), "Darktide 101: Enemy Character Art" dev blog, via devtrackers](https://devtrackers.gg/darktide/p/67a2496a-darktide-101-enemy-character-art-dev-blog). Kind: [DEV]. Confidence: high.
  - Implication: give each boarder role one **head/hat shape** and one **big weapon silhouette** (e.g. bandana + cutlass rusher, tricorn + long musket shooter, bald + lit bomb bomber, helmet + door-shield brute, hood + lantern healer/voodoo, bicorne + epaulettes elite). Use a shared crew colour for the enemy faction and reserve one accent colour (e.g. red) for elites only. Test in black silhouette at actual pixel size.
- **Silhouette first, then value, then hue**; test by filling with black; most readability failures are value problems against a busy background. — [bugnet.io, "Readable game art"](https://bugnet.io/blog/readable-game-art-why-clarity-beats-detail); [Game Developer, "How to reduce visual confusion in your game"](https://gamedeveloper.com/design/how-to-reduce-visual-confusion-in-your-game) (snippets). Kind: [OPINION]. Confidence: medium. Implication: our deck planks are mid-brown; enemies need darker outlines or lighter values than the deck.
- **Enemies sharing a silhouette can be separated by colour-coded uniforms or different weapons.** — [Game Developer, "On monster design"](https://gamedeveloper.com/design/on-monster-design) (snippet). Kind: [OPINION]. Confidence: low-medium.
- **Half Past Yellow used a colour value chart to keep enemy types consistent** and changed one enemy that triggered trypophobia when many appeared. — [Unity blog, Tempest Tower enemies](https://unity.com/blog/half-past-yellow-creating-enemy-visuals-tempest-tower) (snippet). Kind: [DEV]. Confidence: medium.
- **Enemies are defined by the questions they ask the player** ("can you avoid my damage?", "can you hit me?"). — [Mike Stout, Game Developer, 2015](https://gamedeveloper.com/design/enemy-attacks-and-telegraphing). Kind: [DEV]. Implication: in our game each archetype should ask a *card* question: shield brute ("break my guard": weapon card), healer ("kill me first": burst), bomber ("interrupt me before the fuse ends": fast card), summoner ("stop the reinforcements"), rusher ("protect your backline").

### Inferences
- Archetype set suggested for waves of 3 (inference): rusher, shooter, bomber, shield brute, healer/buffer, summoner (drummer/bosun calling reinforcements), plus an elite variant of any. Mixing 2-3 roles per wave gives many combinations from ~6 types. No source gave a "number of types needed"; this is a gap.
- "Cool weapons" are the cheapest way to make roles readable on pixel art: weapon silhouette = role (anchor, harpoon gun, blunderbuss, powder keg, chain-and-hook, boarding axe).

### Gaps
- No source quantified how many enemy types a game needs per hour of play or per biome.

---

## 4. Party/crew: making each ally visibly matter; player complaints

### Takeaway
Little was found specific to auto-battlers. The strongest evidence is Red Hook's investment in per-class barks (reaction lines) that change with state, and community evidence that ultimate animations are loved at first and then become friction unless they can be skipped or shortened.

### Cited Findings
- **Darkest Dungeon wrote custom barks for every class-plus-affliction combination** so the same mental state sounds different per hero; afflictions change combat behaviour (fearful heroes back away or freeze, paranoid heroes treat allies as enemies). — [Game Developer, "Game Design Deep Dive: Darkest Dungeon's Affliction System" (2015)](https://gamedeveloper.com/design/game-design-deep-dive-i-darkest-dungeon-s-i-affliction-system). Kind: [DEV]. Confidence: high.
  - Implication: short speech bubbles per crew mate on key events (kill, low HP, ally down, boss stage change, card fired) cost little and make each ally a character. Write per-crew variants for the same event.
- **DD2 keeps side-on positional skills as core identity; repeated positive/negative reactions form relationships between party members.** — [PC Gamer DD2 interview](https://www.pcgamer.com/au/interview-darkest-dungeon-2s-new-3d-look-monsters-the-narrator-and-its-surprising-aspirational-spirit/); [Epic Games Store DD2 interview](https://store.epicgames.com/news/darkest-dungeon-2-early-access-interview). Kind: [DEV]. Confidence: medium-high. Implication: our side-view deck is the same format; position (front cutlass, back gunner) can carry identity, and simple pair combos (captain + crew mate team-up) can show synergy.
- **A Darkest Dungeon bark-driven feature where heroes refused to work with certain classes was disabled after player backlash.** — [TCRF/fan wiki, via search snippet](https://new.tcrf.net/Darkest_Dungeon). Kind: [SHIPPED]/[OPINION]. Confidence: low-medium. Implication: personality should add flavour, not take control away from the player.
- **Cookie Run: Kingdom auto mode**: auto casting is always on in PvP; players can queue a skill by tapping it during cooldown; auto prioritizes the frontmost Cookie when several are ready. — [Cookie Run wiki, Skill (Kingdom)](https://cookierun.wiki/w/Skill_(Kingdom)). Kind: [SHIPPED]. Confidence: medium. Implication: allow "queue" taps on our cards during cooldown, and make AUTO's priority order explicit.
- **Ultimate-animation friction**: Seven Deadly Sins: Grand Cross offers a setting to disable all or some ultimate move scenes; Honkai Impact 3rd players complain about unskippable sequences; commentary notes some games only let you skip after seeing an animation once. — [AppGamer 7DS guide](https://www.appgamer.com/the-seven-deadly-sins-grand-cross/how-to-turn-off-ultimate-move-scenes); [r/houkai3rd thread, Jan 2025 (mirror)](https://axebps-redlib.hf.space/r/houkai3rd/comments/1hy3ad5/never_knew_this/m6e906h/?context=3); [HostedGG, "gacha ultimate animation skip culture"](https://hostedgg.com/blog/gacha-ultimate-animation-skip-culture). Kind: [SHIPPED] + [OPINION]. Confidence: medium.
  - Implication: our ultimate card should have a short (~1-2 s) cinematic the first times, with an option to shorten; wave-clearing should not stall behind repeated cutscenes.
- **AFK Arena players requested per-hero manual/auto for ultimates.** — [AFK Arena Wiki, Developer Feedback 20/12/2019](https://afk-arena.fandom.com/wiki/Developer_Feedback_%E2%80%93_20/12/2019). Kind: [OPINION]. Confidence: medium. Implication: allow AUTO on some cards and manual on others (e.g. hold ultimate for the boss break window).
- **Auto-battle critique: strategic choice lives in hero selection and formation placement.** — [Medium, GG Digest](https://medium.com/ggdigest/auto-battling-your-way-to-victory-is-not-a-good-design-109937a1f236). Kind: [OPINION]. Confidence: low-medium.

### Inferences
- Each crew mate needs: one signature move with its own silhouette and sound, visible effect on the fight (a heal pulse, a shield bubble, a stagger on an enemy), and a few bark lines. A crew-specific ultimate (or a captain + mate team-up finisher) is the strongest "they matter" signal.
- The likely complaint if crew are generic: "I can't tell what my crew does." Floating labels on their effects ("GUARD!", "+HEAL") help in pixel art.

### Gaps
- No developer source on ally visibility in AFK Arena, Epic Seven, Summoners War, Raid or Roblox games was found. No Reddit thread specifically on "allies feel useless in auto" was retrieved.

---

## 5. What creates moments players clip and share in auto-battles

### Takeaway
No sourced evidence was found for this question within the budget.

### Cited Findings
- None found.

### Inferences
- Based on the findings above (not sourced): likely clip moments are big, readable reversals: a well-timed card landing inside the boss break window, a crew ultimate finishing the boss at low HP, a boss stage transition with a deck-changing event, and rare enemy variants. Making these moments distinct (hit-stop, slow-motion, camera zoom, a short banner) gives players something to capture.

### Gaps
- Not researched to source standard: no data on clip/share behaviour for auto-battlers, Roblox games or idle RPGs. Next step: look at the most-viewed short clips for an idle RPG or Roblox battler and tag what happens in each.

---

## Summary of concrete numbers to start tuning from (all inference unless cited)
| Item | Starting value | Basis |
|---|---|---|
| Absolute minimum readable wind-up | 340 ms | Zhang 2022 (DS3) [ANALYSIS] |
| Mob heavy-attack wind-up | 600-900 ms | inference (tap + look-away for cards) |
| Mob attack cycle | ~2.5-3 s, each boarder shows >= 1 attack before dying | Death of a Wish snippet + inference |
| White "about to strike" flash | last ~150-250 ms of wind-up | Hades convention [SHIPPED] + inference |
| Boss slam wind-up | 1.0-1.5 s, red stripe on deck | inference |
| Boss break window | 2.0 s stages 1-2, ~1.5 s stage 3 | our design + escalation principle |
| Boss idle outside break | <= ~1 s | Silksong "proactive" [DEV] + inference |
| Boss stages | 3, each adds a new verb and changes the deck | Choost, MDHR [DEV/OPINION] |
| Enemy roles | ~6 archetypes + elite variant | Darktide layers [DEV] + inference |
| Ultimate cinematic | ~1-2 s, skippable/shortenable | gacha skip complaints [OPINION] |
