# R4 `grades`: how games show an item's QUALITY GRADE and make it feel important to its strength

Brief 125, topic R4. Written 2026-12-16 (machine date, ~16:15 UTC) by a reference-research helper.
Games: Anime Pixel Legends (gear grades, crests), Anime Vanguards (traits, stat ranks), Anime Last Stand (techniques), Grow a Garden
(mutation multipliers), Sailor Piece (letter-graded stat reroll, F to Z), and two non-Roblox games: Diablo IV (Ancestral / Greater Affixes)
and CS2 (float / wear). Anime Crusaders X and Anime Expeditions appear in one tile each.

## 0. What I could and could not get (read this first)
- **YouTube storyboards: NOT obtained.** After the first batch of searches, every `yt-dlp` metadata call answered "Sign in to confirm you're
  not a bot" (from 15:55 UTC; probably because four helpers shared one IP). A slow back-off loop retried every 5 minutes
  (`fetch2.sh`, below) and was still blocked at 16:11 UTC, after which I stopped it so it would not compete with the other helpers. I did not work around the block.
- **What the boards are made of instead:** (a) YouTube's public 1280x720 stills (`i.ytimg.com/vi/<id>/maxres1|2|3.jpg`, which YouTube
  takes at about 25 / 50 / 75 % of the video, so the timestamps on the boards are **estimates** from the video length) and the creators'
  thumbnails (`maxresdefault.jpg`, creator-made art, labelled "thumb"); (b) screenshots published in guide articles (allthings.how,
  beebom, pockettactics), labelled with the site.
- **What this means:** the boards show the **resting screens** (how a grade looks once it is on the item, the reroll screens, the
  comparison tooltips) at full resolution. They do **not** show the frame-by-frame **reveal sequence** of a grade (the seconds between
  pressing Reroll and the letter landing). Section 7 says what to fetch when YouTube answers again.

## 1. Boards (all in this folder, each tile labelled with video id + time or source)
| File | Shows |
|---|---|
| `01-apl-gear-grades-and-crests.png` | APL gear bag (grade letter + roll % on every tile), zoomed grid, blacksmith craft screen with stat RANGES, crest cards, "+5" and "100% ATK" brag thumbnails |
| `02-anime-vanguards-traits-and-stat-ranks.png` | AV trait reroll screen 2026 (index with odds, stat chips and a pity bar per trait), Scholar -> Monarch before/after, Monarch card, unit stat panel with a GODLY (神) badge per stat, 2024 reroll menu |
| `03-sailor-piece-letter-grades-F-to-Z.png` | Sailor Piece REROLL STAT: one grade per stat row (F, E, C, B, S, SSS, Z), value next to it, per-row Auto? lock, SS pity, Auto Skip grade buttons; ACX "SSS - 5% Roll Chance"; AE "Z STATS" |
| `04-grow-a-garden-mutation-stacking.png` | GaG mutations as visible auras on the same crop (Shocked = lightning arcs), the "mutated to Moonlit!" server line, mutation chains, Rainbow |
| `05-diablo4-and-cs2-quality.png` | D4 mythic beam on the floor, EQUIPPED-vs-new comparison tooltip with Greater-Affix stars and green/red deltas; CS2 NEW ITEM card, wear hidden in a tooltip, "Rank #1" worst float |
| `06-what-players-brag-and-complain-about.png` | Creator's "three rules" to fix AV traits, "TRAITS ARE COOKED", "0.1% / DMG 7m", "Monarch (26)", ALS Glitched/Mythical tags |
| `07-anime-last-stand-techniques.png` | ALS technique reroll (big emblem), "4x Technique Luck Event" timer bar, gold aura + title on the placed unit, "SS +25" badge |

## 2. OBSERVED, game by game (only what is in a frame or a quoted source)

### 2.1 Anime Pixel Legends: gear grade D / C / B / A / S (/ X) and crests (board 01)
- **Where the grade sits:** top-right corner of every gear tile in the bag: a small letter, and under it the roll as a percentage, both
  in the grade's colour. Observed in one bag (allthings.how screenshot): **S magenta-pink** (94 %, 92 %), **A gold-yellow** (80 %, 81 %,
  80 %), **B green** (52, 57, 58, 56 %), **C light blue** (20-40 %), **D grey-white** (14 %). Size: about 1/6 of the tile's height;
  the tile is about 1/9 of the screen height, so the letter is roughly 1.5 % of screen height (estimate). No glow, no plate.
- **Grade colour is separate from rarity colour:** rarity is the tile's FRAME (purple = Epic, grey = Common, gold = Legendary in the
  craft screen), grade is the corner letter. Enhancement level is a separate "+1" bottom-right; an equipped hero's face sits bottom-left.
- **Thresholds** [guide sites, consistent across three, "not printed in game" per ofzenandcomputing]: X = perfect (100 %), S >= 90 %,
  A >= 70 %, B >= 45 %, C >= 20 %, D < 20 %. The percentages in the bag fit these (A 80, B 52-58, C 20-40, D 14).
- **The craft screen shows the RANGE before the roll:** "STATS: EVERY DROP ROLLS ITS OWN / ATK 5-7 / HP 77-122 / ATK SPEED 5.5%-9.7%".
  So the grade is literally "where in this range did you land".
- **Reforge** [games.gg]: spend Ore, then "compare the old and new rolls and keep the one you prefer". Auto-Reforge runs until a chosen
  target grade (C to X). S guaranteed on the 500th reforge [ofzenandcomputing, allthings.how]. Not seen in a frame.
- **Crests** (EaWbGoNeoZc thumbnail): a large pixel-art emblem (winged golden star for CELESTIAL SOVEREIGN, purple-flamed dark orb for
  VOID MONARCH), name, rarity word "SECRET", then six green stat lines ("+40% HP +20% ATK ..."). Odds per roll [OZ-C]: Common 88.9 %,
  Epic 10 %, Legendary 1 %, Mythic 0.1 %, Secret 0.001 %; keep-old-or-equip-new prompt; "Auto Skip" by rarity; Secret pity 10,000.
- **Creators sell gear by the grade corner:** byUz5zpiQ2E's thumbnail enlarges three weapon tiles with "S 94%", "A 75%", "S 94%"
  and "+5"; XtXMPq35SBw's shows a weapon tile with "+100% ATK" and "79%".

### 2.2 Anime Vanguards: traits (one per unit) and stat ranks (one per stat) (board 02)
- **Trait reroll screen (2026, Ib57OhZWZfs still, I66XsBdA2sU stills):** left column "Trait Index": per trait an icon, the name in a
  coloured **gradient** (Monarch pink-to-blue, Ethereal pink-cyan, Deadeye pink-purple, Solar), the chance top-right in yellow/red
  ("0.1%", "0.175%", "0.375%", "0.5%"), a one-line flavour text ("This unit stands above all else; MASSIVELY increased stats, but it is
  limited to 1 placement!"), the **effect as stat chips** (icon + green number: "+300%" damage, "-10%" SPA, "+5%" range), and a
  **pity bar per trait** ("Pity: 1/1500", "1/858", "0/400", "212/300").
- Right side: "Current Trait" in a dark plate: icon + gradient name, and the effect directly under it in white with green numbers
  ("Crit Damage + 50% / Crit Chance + 45%"; "+300% DMG, -10% SPA, +5% RNG, 1 Place Limit"). Big green Reroll button with the cost
  ("66.94K/1"), plus "Instant Roll", "Filters", "Swap Traits", "Trait History".
- **Before/after in one video (I66XsBdA2sU, 2:30 long):** at ~1:15 (est.) the current trait is "Scholar"; at ~1:52 (est.) it is
  "Monarch" in pink-blue, and the Monarch pity bar reads 0/1500 (reset). The trait's icon is also stamped on the unit portrait's
  top-left corner. Common traits have a flat-coloured name (Scholar: solid orange, "+50% Exp"); top traits a two-colour gradient.
  The crystal count went from 1800/1 to 1286/1 between the two stills, i.e. about 514 rerolls in about 37 s (estimate): at this
  level players spam the button, so each single roll gets well under a second.
- The 2024 version (beebom): "TRAIT / Swift I" in a gold-outlined plate, "-5% SPA" directly underneath, and the line "Rerolling a trait
  on this unit will replace their current trait."
- **Stat ranks** (uHkTeGiIxzk thumbnail): the unit panel lists "DMG: 11.40K", "SPA: 5.9s", "RNG: 23.2", each value in its own colour
  (red, blue, orange), each with a small **神 ("god") badge** in a blue-purple box at the right, then "Unit DPS: 1.91K/s". Above:
  "Trait Monarch", "Ascensions" three gold stars, "Takedowns 40,546".
- **Stat-rank ladder** [bloxodes wiki]: D, C, B, A, S, Z, Z+, GODLY. Each rank is a band of the bonus: damage D 0-4.99 %, C 5-7.99,
  B 8-10.99, A 11-13.99, S 14-16.99, Z 17-19.99, Z+ 20-22.99, GODLY 23-25 %. Normal odds D 40 %, C 30 %, B 30 %, A 4.35 %, S 1 %,
  Z 0.85 %, Z+ 0.2 %, GODLY 0.1 % (the wiki's column sums to 106.5 %, so one number is wrong). **"Full Potential"** (reached at 100 %
  stat potential, 5,000 takedowns per one guide) removes D-B and shifts odds to A 75 %, S 20 %, Z 4.15 %, Z+ 0.6 %, GODLY 0.25 %.
- Trait effects [beebom]: Swift/Vigor/Range 26 % each, Monarch 0.1 % = "+300% Damage, 10% SPA reduction, 5% Range, 1 placement".

### 2.3 Sailor Piece: letter grade per stat, F to Z (board 03)
- **REROLL STAT window** (s7Vyx1dYkvM ~4:48 est., QeuQWMkyv6Y ~2:08 est.): seven rows (Damage %, Defense %, Cooldown Reduction, Crit
  Chance, Crit Damage, Damage Reduction, Luck). Each row: coloured stat name plate | **grade box** | **value box** ("+7%") | "Reroll"
  button | "Auto?" checkbox.
- **Grade colours seen:** F and E dim grey letters, C grey-blue, B purple, S red, SSS gold, Z cyan. The grade box is the same size for
  every grade; only the letter colour changes. No glow in any still.
- **The grade is the strength, printed next to it:** Damage % at E = "+7%", at C = "+12%", at Z = "+37%" (G8qsUw5JcM4 thumbnail);
  Crit Chance F "+1%" vs Z "+7%"; Damage Reduction SSS/Z "+12%"/"+15%". So F to Z on the same stat is roughly a 5x difference.
- Bottom: "Reroll All: x500 Gems / Reroll 1 Stat: x1000 Gems", a green **Stop** button (auto is running), "SS Pity: 145/200" in red,
  "Your Gems". Under the window: **"Auto Skip Settings:" four grade-coloured buttons A (magenta), S (gold), SS (red), SSS (dark red)**.
  An un-ticked "Auto?" on a Z row keeps it while the others reroll.
- Screen-top line: "2x LUCK Event / Server Time".
- Ladder and odds [Beebom 2026-04-15, from climbs_and_grades.md]: F 40, E 25, D 15, C 10, B 5, A 3, S 1.45, SS 0.5, SSS 0.05,
  Z 0.0125 %; pity SS at 200, SSS at 500.
- Related Roblox games use the same row: Anime Crusaders X "Range / SSS - 5% Roll Chance / +10.7% / [SSS]" with a lock icon;
  Anime Expeditions thumbnail "Z STATS".

### 2.4 Anime Last Stand: techniques (board 07)
- Reroll window "TECHNIQUES": unit card left, shard count ("60x" then "27x" Technique Shard), and the current technique as a **large
  emblem icon** right (gold "Elemental Master", gold armoured "Juggernaut"). Buttons Reroll / Index / Trait Skip.
- **Luck boost shown as timed bars** at the top centre of the screen: "2x Player/Battlepass XP Event (23h, 6m)",
  "4x Technique Luck Event (23h, 6m)", each a thin bar with an icon.
- After the roll the unit is placed with a strong gold aura and a floating title "The One / Level 70" (GW1_Oi7RP_k ~1:01 est.).
- Technique cards have tiered names ("Weakened Resolve III", "...Hell II") with gold frame for the selected one (c3fN3AG3WkY).
- Thumbnails: "SS +25" badge (Hmvk4sS19aU), "0.03% Godly" (3ndb5g86y9o, 264k views).

### 2.5 Grow a Garden: mutations multiply value AND change the look (board 04)
- **Each mutation is a visible layer on the same object**: Shocked = white lightning arcs with red glow around the crop (PThL73iV-5E
  thumbnail, 3.5 M views); Rainbow = cycling rainbow colours; Gold = gold and shiny; Plasma = neon pink-purple with glints; Frozen =
  encased in ice [pockettactics list, 100+ mutations each with its own look].
- **Announcement:** a white line at the top of the screen, "A fruit in your garden mutated to **Moonlit**!", with the mutation's name
  in its own colour (LFyOgACjh48 ~11:16 est.).
- **Value:** Gold x20, Rainbow x50, Shocked x100, Celestial x120, Cosmic x240 ... [pockettactics]. One guide [avergames, review
  pending] gives Final = Base x Variant (Gold OR Rainbow) x (1 + sum of other mutations). Not verified.
- **Creators sell the stack:** thumbnails print the whole chain under the crop, each word in its mutation colour ("Gold + Pollinated +
  Celestial + Moonlit + Shocked + Disco ..."); titles "I Grew EVERY MUTATION On ..." reach 1.6-3.5 M views.

### 2.6 Diablo IV (board 05)
- A Mythic Unique on the floor sends a **tall purple light beam** up the screen; its ground label reads "HEIR OF PERDITION ✦✦ /
  Ancestral Mythic Unique Helm / 800 Item Power" (Z64HL0ySyvQ thumbnail).
- **Comparison tooltip:** "EQUIPPED" item and the new item side by side. Greater Affixes are shown as **star glyphs after the name**
  (one per GA) and a star bullet on each GA line. Each stat line of the new item carries its **delta vs the equipped one in brackets,
  green if better (+1.0%), red if worse (-14.0%)**.
- Ancestral = 1-3 Greater Affixes, each 1.5x a normal affix [climbs_and_grades.md].

### 2.7 CS2 float / wear (board 05)
- After the case reel, a "NEW ITEM" card: weapon large in the centre over a dark red radial burst, name "AWP | Dragon Lore", collection.
  No wear on that card (Xt5iHYRrlL0).
- **Wear is hidden** behind an (i) icon in the inspect view: a small tooltip "Wear Rating: 0.027926186 / Exterior: Factory New /
  Pattern Template: 428" (ddKSMwvoaDI). The game does not celebrate it.
- **Players do it themselves:** "#1 float" written over the knife (nCsmK-QEjhE thumbnail); "Rank #1 Highest Float Unboxing" with
  "Wear Rating: 0.999989510" (NDxFEVcVSz0): the **worst possible** quality is sold as a trophy too.

### 2.8 What players say (titles; comments could not be fetched)
- Brag words in titles and thumbnails: "0.1%", "SECRET 0.1% Monarch", "Godly", "0.03% Godly", "Z STATS", "GUARANTEED SSS STATS",
  "S 94%", "+5", "100% ATK", "DMG 7m / 10m", "Monarch (26)", "#1 float", "Rank #1". The rarity number and the resulting damage number
  are the two things put on thumbnails.
- Grind language: "700 REROLLS TO GET MONARCH", "24k+ Trait Rerolls overnight", "I'm NOT Ending This Video Until I Roll Monarch",
  "TRAITS ARE COOKED", "This HIDDEN STAT Cost Me 10+ MILLION Gems".
- A creator's critique (b_yfM3qcvMY, "The Real Problem With Anime Vanguards Traits (IT'S NOT MONARCH)", slide ~4:36 est.): "① bring
  back the 'maybe' (cut rerolls, but not too much) ② every roll counts (stamp card = goal gradient) ③ more than one dream".

## 3. INTERPRETED (mine)
1. **Every game that makes a grade matter prints the stat it buys right next to it** (Sailor Piece "Z | +37%", AV "Monarch / +300%
   DMG", D4 green/red deltas, APL "S 94%"). The letter alone is a label; the number is the reason to care. None of the Roblox games
   does a cinematic for the grade itself: the drama is in the rarity roll; the grade is a quiet corner letter. That is a gap we can own.
   Their reroll loops are built for spam (AV ~514 rolls in ~37 s, Sailor Piece auto + skip-by-grade), so a single roll there is
   instant. Our grade comes once per chest, so it can afford, and needs, its own seconds.
2. **Grade colour ladders are their own palette, separate from rarity.** APL: D grey, C blue, B green, A gold, S magenta. Sailor Piece:
   F/E grey, C steel, B purple, S red, SSS gold, Z cyan. The low grades are always the dullest; the top grade gets a colour no other
   grade uses.
3. **Range first, landing second.** APL shows "ATK 5-7" before the roll, AV's wiki defines ranks as bands of the bonus, Sailor Piece
   shows the % per grade. A player can only feel "S is strong" if they have seen how far F is from S on the same item.
4. **Pity and luck are shown as bars, not words:** per-trait pity bars (AV), "SS Pity 145/200" (Sailor Piece), timed "4x Technique Luck"
   bars (ALS), "Full Potential" shifting the odds (AV). The pity bar is the place where "every roll counts" lives.
5. **Mutations are the closest thing to the owner's "thunderstruck aura" idea, and they are proven:** Grow a Garden puts lightning,
   ice, rainbow on the SAME crop and multiplies its value; the server line names it in its colour; players chase stacks for videos.
6. **Extremes on both ends are trophies** (CS2 "best" and "worst" float both get videos). An F grade can be a joke trophy, not only a fail.
7. **The comparison is where strength becomes real:** D4 shows equipped vs new with coloured deltas; APL reforge "compare old and new,
   keep one". The owner's "equip or collect" choice at the end of our reveal maps exactly onto this screen.

## 4. The five most useful observations for OUR grade F-S
1. Put the strength number beside the letter, always (Sailor Piece: E "+7%" vs Z "+37%" on the same stat).
2. Show the range before the landing (APL "ATK 5-7"): a bar from F to S with the weapon's stat at each end, then the marker lands.
3. Give the grades their own colour ladder, dull at F, a unique colour only for S (APL S magenta, SP Z cyan).
4. End on an equipped-vs-new comparison with green/red deltas (D4), with Equip / Collect.
5. Event upgrades as visible auras on the same object, named in their colour in one line (GaG "mutated to Moonlit!", Shocked = lightning).

## 5. Sources
- Guide pages: allthings.how APL gear guide (images "FairsGames", 2026-12); ofzenandcomputing APL gear (2026-12); games.gg APL gear and
  crests; beebom AV traits (2024 image); bloxodes AV stat ranks; pockettactics GaG mutations; avergames GaG formula (unverified).
- Videos (stills/thumbnails only): APL wmjA07t8-MQ, Uq93i-SuIeE, cXNrEkKfNTA, EaWbGoNeoZc, byUz5zpiQ2E, jaYBR2E2yFg, XtXMPq35SBw,
  SOuyr-Asrwk, n-lxWLVCg1M, 3XWG7D8_Doo, KIFHEiTrgMA, QFtxK21A9jA; AV OwxWhBZKDbg, WgHX8RMi7oM, aJcV6r_NvoE, hosIP2iasEo, y-mOywBQsJw,
  Ib57OhZWZfs, uHkTeGiIxzk, ClxA-CunVCI, 7rxzGLgGRK8, sqaUJUftmVc, PCA-R9SS9Vo, V9s7XYcdbhg, b_yfM3qcvMY, GxXNXDao2CY, I66XsBdA2sU,
  --KbljAPdeU; ALS GW1_Oi7RP_k, 3ndb5g86y9o, Hmvk4sS19aU, c3fN3AG3WkY; GaG 3oeKjarxpUY, PThL73iV-5E, YWksA1TfVd0, 752KMPy-omI,
  LFyOgACjh48, 4G_gF_gqROM, HhK1UbA2WNA, no-UzNcPG_Y, ohLM7hyf33Q, 1SrjDDozdEw, eimX1TeNf0w, HO9FAGsAI-0; Sailor Piece G8qsUw5JcM4,
  QeuQWMkyv6Y, t_57hck6Wfs, s7Vyx1dYkvM, Cy-n96n4jj8, mKZhxk74jAA; ACX UuY74cijig8, P05Y1gG3bR0; AE baDAmK51wAs, 6OKp5rVZcBI;
  CS2 EfzdUw9q_Uk, 9IiQ3t3VTLU, Xt5iHYRrlL0, nCsmK-QEjhE, ddKSMwvoaDI, f35jBLW7kDw, wdaX9FRI4BY, Iz4gEjU6Oi0, NDxFEVcVSz0;
  D4 Z64HL0ySyvQ, 4PQNFtvSEs4, Fbl2Tk1MCkA, AhRL7UKj0EY. Only the ones on the boards were looked at closely.

## 6. How to repeat
1. Search: `yt-dlp --flat-playlist --print "%(id)s|%(title)s|%(duration)s|%(view_count)s" "ytsearch15:<game> <words>"`
   (queries used: "anime pixel legends reforge / grade S rank gear / crest", "anime vanguards monarch trait reroll", "anime vanguards stat
   chips SSS stats", "anime last stand monarch trait roll", "grow a garden mutation rainbow fruit", "grow a garden mutation multiplier sell
   value", "sailor piece reroll Z rank", "cs2 unboxing factory new float knife", "diablo 4 ancestral greater affix drop 4 GA").
2. Stills: `curl https://i.ytimg.com/vi/<id>/{maxresdefault,maxres1,maxres2,maxres3}.jpg` (works even while yt-dlp is bot-blocked).
3. Boards: scratchpad `r4/board.py out.png cols tilewidth "path|label|x0,y0,x1,y1" ...` (crop optional).
4. Storyboards (when not blocked): `r4/fetch.sh` / `r4/fetch2.sh` (yt-dlp `--write-info-json`, then `-f sb0`, then
   `tools/sb2frames.py`), 25 s between videos.

## 7. Still missing (next time YouTube answers)
The frame-by-frame reveal of a grade: take storyboards (sb0) of I66XsBdA2sU (Scholar -> Monarch at about 1:15-1:52), Ib57OhZWZfs
(Monarch attempt), WgHX8RMi7oM (700 rerolls to Monarch), QeuQWMkyv6Y and G8qsUw5JcM4 (Sailor Piece auto-reroll landing on Z), and
an APL reforge (wmjA07t8-MQ, cXNrEkKfNTA) to see whether anything flashes, shakes or announces when the top grade lands.
