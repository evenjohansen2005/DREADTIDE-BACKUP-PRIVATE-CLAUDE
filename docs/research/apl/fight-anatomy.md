# Anime Pixel Legends: the fight, frame by frame (brief 058, lane A)

Written 2026-12-15. Research only: nothing here goes into our game. Every claim names the frame it rests on.
Labels: **SEEN** (I looked at the named frame), **MEASURED** (pixel positions read from a frame with a grid), **HEARD** (a player or the game's
own text says it in a video; quote in `said.md`), **WIKI** (third-party wiki game.guide, read 2026-12-15), **INFERRED** (my conclusion; could be wrong).
Owner screenshots (`owner-shots/`, read `owner-shots/READ.md`) are ground truth and win over any video.

## 0. How this was seen, and its limits (read first)
- **Video files could not be downloaded.** YouTube answered every video and audio stream with HTTP 403 from this machine and twice flagged it as a
  bot ("Sign in to confirm you're not a bot"). Two ways around that were blocked by the session's permission system and were NOT used. What worked,
  in the brief's fallback order: (1) captions, (2) **storyboard thumbnails** (YouTube's scrub-bar previews), plus (3) the three full-size frames
  YouTube publishes for every video at 25 / 50 / 75 % (`i.ytimg.com/vi/<id>/maxres1..3.jpg`, 1280x720). The Playwright route was tried once and
  hit the same bot wall.
- **What that means for timing.** A storyboard frame is 160x90 or 200x90 pixels. Its spacing depends on the video length: about **1.0 s for videos
  under 2 minutes**, 2 s up to about 3 min, 5 s up to about 15 min, 10 s above. So I have **one frame per second** for ten short videos (four of them
  with long uninterrupted fights), 2 s for two endgame clips, and 5 to 10 s for the first-time-player videos. **The 0.2 s sampling the brief asked for
  was not possible.** Anything shorter than one second (a single basic attack, hit-stop, shake, the exact length of an ult band) is NOT measured.
  Where I give seconds they are "between two 1-s frames", so +-1 s.
- **Game speed in the videos is usually unknown.** The speed button reads 1x / 2x / 3x (3x is a paid pass), but at 160 px its text is not legible.
  Creators at mid/late game run 2x or 3x. So all durations below are *video seconds at an unknown speed* unless the owner's own shots say otherwise.
- **Edited videos.** Several clips cut between fights. I only time stretches where the wave counter and the action run on without a jump.
- Frame folders: `frames/<videoId>/tNNNNN.jpg` (NNNNN = second in the video) and `frames/stills/<videoId>_maxresN.jpg` (sharp 960x540).
  The videos are listed in `videos.md`.

## a. The fight SCREEN (layout, measured)
Measured on `owner-shots/02-wave12-auto-fight.webp` (1911x1079, PC) with a 5 % grid; checked against `frames/stills/Lg7lJeQv2V4_maxres2.jpg`,
`frames/stills/nevetjBSCvY_maxres1.jpg`, `frames/stills/AYHjqYNwsEU_maxres1.jpg` and every 1-s storyboard (same layout on PC and phone captures).
All values are % of screen width (x) and height (y). MEASURED unless marked.

| Element | x range | y range | Notes |
|---|---|---|---|
| Level + XP bar box | 10.5-29.5 | 4-10 | "LV 3, 19/335 XP" |
| WAVE plate (biggest text on screen) | 36-63.5 | 3.5-15 | "WAVE 12", under it BEST 11 / BOSS IN 3 / team power 3,385. In a raid it reads RAID BOSS; in story STAGE 1-1 + WAVE 2/3 (`frames/stills/iCw4S6aCEGY_maxres2.jpg`) |
| PAUSE / 2x / AUTO buttons | 32-68 | 16.5-22 | three equal slabs, purple / blue / green; AUTO turns orange "MANUAL" (`owner-shots/09`) |
| Currencies (premium gems, gems, +) | 72-98.5 | 4-10 | |
| World boss line | 7.5-30.5 | 14-18 | "WORLD BOSS DEFEATED - NEXT IN 25:24" |
| PLAYERS n / STATS | 80-98 | 14-25.5 | Roblox player list overlays the right edge when open |
| 7 page buttons (PLAY, HEROES, BAG, PETS, GUILD, MORE, SHOP) | 0.5-6.5 | 14-92 | each about 5.7 % wide x 11 % tall, red dots on 4 |
| FRIENDS +0% chip | 7.5-26 | 78-83 | |
| 4 hero cards | 12.5-87 | 85-98 | each about 18 % wide: portrait, name, class + element icons, stars, LV, HP numbers, blue energy bar |
| SUMMON button | 89-99 | 85-99 | gold, always visible |
| **Free fight area** (between the HUD bands) | 7-100 | 23-84 | about 93 % x 61 % = **57 % of the screen** |
| **Where fighters stand** (the lane) | heroes 16-30, enemies 52-92 | 48-80 | feet on one ground line at y 77-79 % |

- **How big a hero is:** 15 % of screen height without hair (Golden Marksman, y 62.5-77.5), about 20 % with spiky hair (Three-Sword Swordsman,
  y 54.5-75). Bosses are 2-3x a hero (`owner-shots/05`, `frames/_igfgBDuupE/t00159.jpg`: the world boss spans about 35 % of the height with wings).
- **Team:** four heroes in a tight clump 14 % of the width, two rows (BACK L/R, FRONT L/R per `owner-shots/08`), plus the pet in front
  (HEARD 95w-T1SH8Cs 12:46 "the pet is over here right in front of all my other units"). **Enemies:** up to 4 to 6, right half, also clumped
  (`frames/stills/9enBJDdu0z8_maxres3.jpg`). The middle 20 % of the width is empty except for projectiles.
- **Fight vs HUD:** the HUD takes the top 22 %, the bottom 16 % and the left 7 %; the characters themselves fill only the band y 48-80 %.
  Measured as area: about 43 % of the screen is HUD or empty backdrop that never changes. (MEASURED from the table.)
- Floating over each fighter: HP bar (green team, red enemy) with the number inside, thin blue energy line under it, element icon left
  (`owner-shots/02`). Damage numbers are white/yellow, about 2 % of screen height ("32", "11", "18!"), drawn where they land and overlapping.
- Backdrop: one painted scene per map, darkened. SEEN in the 1-s frames: the backdrop is **noticeably brighter in the seconds between waves and
  darker while enemies are on screen** (bright: `frames/Rhyo0tVK5d8/t00005.jpg`-`t00007`, `t00019`-`t00021`, `t00036`-`t00038`; dark:
  `t00008`, `t00022`). INFERRED: the scene dims while fighting so the sprites pop.

## b. The fight FLOW, second by second

### Fight 1: four ordinary infinite waves (wave 7 to 14), 1 frame per second. `frames/JUBLYXDNZ-0/` (no voice; a cheat-script showcase, the game itself runs untouched in the background; speed unreadable)
| s | Frame | What is on screen |
|---|---|---|
| 0 | t00000 | dark full-width band at y 22-37 %: **WAVE 6 CLEARED!** in green, a reward line under it |
| 1 | t00001 | band now says **WAVE 7** in yellow; new enemies already in the right half; a beam crosses the lane |
| 3 | t00003 | ULT band BULLET SQUAD RELAY (red/orange) |
| 4 | t00004 | **WAVE 7 CLEARED!** -> wave 7 took about **3 s** |
| 6 | t00006 | **WAVE 8** band (2 s after the clear) |
| 7 | t00007 | ULT FLAME BULLETS (orange) |
| 8-17 | t00008-t00017 | the script's menu covers the screen (not usable) |
| 18 | t00018 | ULT FLAME BULLETS |
| 19-20 | t00019, t00020 | **WAVE 10 CLEARED!** + five lines of level-ups rising through the lane ("... LEVEL 14!"), "+1 SMALL XP SCROLL" |
| 21 | t00021 | band gone, lane empty, backdrop brighter |
| 22-23 | t00022, t00023 | **WAVE 11** band; enemies walk in from the right edge; fight starts under the band |
| 24 | t00024 | ULT 1: ROYAL VIOLET BEAM (blue band, hero portrait left) |
| 25 | t00025 | ULT 2: FLAME STYLE: GIANT FIREBALL (red) + fireball explosion in the enemy clump |
| 26 | t00026 | ULT 3: BULLET SQUAD RELAY |
| 27 | t00027 | ULT 4: FLAME BULLETS (band sliding out to the right) |
| 28-29 | t00028, t00029 | basic hits only, enemies thinning |
| 30-31 | t00030, t00031 | **WAVE 11 CLEARED!** -> wave 11 took about **8 s**, and every hero fired its ult once, one per second, back to back |
| 33-34 | t00033, t00034 | **WAVE 12** |
| 35 | t00035 | purple beams across the lane (no band) |
| 36-37 | t00036, t00037 | ULT FLAME BULLETS, ULT GIANT FIREBALL |
| 39-40 | t00039, t00040 | **WAVE 12 CLEARED!** -> about **6 s** |
| 42-43 | t00042, t00043 | **WAVE 13** |
| 44, 45, 46, 48 | t00044-t00048 | four ults in five seconds (FLAME BULLETS, ROYAL VIOLET BEAM, GIANT FIREBALL, BULLET SQUAD RELAY) |
| 49-50 | t00049, t00050 | **WAVE 13** band again, and the four hero cards now show different portraits: the team was changed mid-wave. INFERRED: changing the team restarts the current wave |
| 53-55 | t00053-t00055 | ULTs BULLET SQUAD RELAY, FLAME BULLETS, THUNDER PALM (new hero) |
| 58-59 | t00058, t00059 | **WAVE 13 CLEARED!** |
| 60-62 | t00060-t00062 | **WAVE 14** |
| 63-66 | t00063-t00066 | ULTs THUNDER PALM, BULLET SQUAD RELAY, DECOY! (yellow), FLAME BULLETS |

What this fight shows (SEEN): **a wave is 3 to 8 s of video**; "CLEARED" band about 2 s; **2 s from the clear to the next WAVE band**, and the
enemies are already walking in while the band is up, so **dead time between waves is about 2 to 3 s**. Each hero's ult came back about every
**9 to 11 s** (FLAME BULLETS at 7, 18, 27, 36, 44, 54, 66 s; the 8-17 gap is the menu). Ult bands never overlap: they queue, one per second.

### Fight 2: early waves with a boss wave, 1 frame per second. `frames/Rhyo0tVK5d8/` (guide short, early account, low waves)
| s | Frame | What is on screen |
|---|---|---|
| 1-2 | t00001, t00002 | ULT bands (white/blue), then a water-wave attack (t00003) washes over the front enemies |
| 4 | t00004 | **WAVE n CLEARED!** + level-up lines; backdrop brightens |
| 6-7 | t00006, t00007 | next WAVE band, empty lane |
| 8-17 | t00008-t00017 | fight: 5 ult bands in 10 s (t00008, t00010, t00014, t00015 ...), slashes and tornado effects on the enemy clump |
| 18 | t00018 | **CLEARED** -> about **11 s** for this wave |
| 20-21 | t00020, t00021 | **BOSS WAVE** band (two words, wider text); in t00021 a purple boss and its escort stand at the right edge |
| 22-34 | t00022-t00034 | boss fight: 5 ult bands in 13 s, a water wave across the lane at t00031 and t00034 |
| 35-36 | t00035, t00036 | **CLEARED** -> boss wave about **14 s** |
| 37-48 | t00037-t00048 | next wave, about **12 s** |
| 49 | t00049 | **CLEARED** |
| 51-52 | t00051, t00052 | **BOSS WAVE** band, boss walks in (t00052) |
Note: two boss waves 30 s apart do not fit "boss every 5 waves"; the clip is probably cut. Use it only for per-wave durations.

### Fight 3: three raid bosses back to back (Abyss difficulty), 1 frame per second. `frames/pLIjoplw2ko/`
| s | Frame | What is on screen |
|---|---|---|
| 2-16 | t00002-t00016 | raid select window: boss art left, drops list right, buttons SOLO / CO-OP style row at the bottom (menus, fight running behind) |
| 17 | t00017 | **raid starts: the whole stage changes** (orange city with skulls), team left, Gun Devil right; RAID BOSS plate on top |
| 18-40 | t00018-t00040 | boss fight; ult bands at t00023, t00026, t00028, t00030, t00034, t00035, t00038, t00039 (about one every 2 s for the team); at t00029 the **whole screen is tinted purple-red** for one frame (a boss "field", WIKI: raid bosses cast a field every 5-6 s) |
| 41-42 | t00041, t00042 | small result window over the stage -> **first boss about 24 s** |
| 43 | t00043 | white oval flash (transition; may be the creator's edit) |
| 44-70 | t00044-t00070 | second boss on a blue ice stage, about **27 s** |
| 71-73 | t00071-t00073 | result window |
| 74 | t00074 | **full-screen pink-white flash over everything, HUD included** |
| 75-95 | t00075-t00095 | Twin Devils on a purple stage; ult bands nearly every second; pillars of fire (t00083), full-screen grey tint (t00090) |
| 96-99 | t00096-t00099 | result window -> third boss about **21 s** |
| 100-109 | t00100-t00109 | back on the infinite map: WAVE band, WAVE CLEARED |
A creator says the same in words: raid "takes me around real time 20 seconds" (HEARD AYHjqYNwsEU 7:19); best raid times 26 to 51 s (HEARD _CjsgDXOQOc 15:25, I3UtgKiQoyM).

### Supporting timings
- Infinite at high level: WAVE 56 CLEARED at `frames/n3qczrkNEYc/t00002.jpg`, WAVE 57 band at `t00004`, WAVE 57 CLEARED at `t00008`: a whole
  wave in about **4 to 6 s**.
- First fights of a new account at 1x, from speech: wave 4 at 1:04, boss wave 5 cleared about 1:25, wave 9 at 1:45 (after switching to 2x),
  wave 10 cleared about 2:05 (HEARD 45JOM4cvVQ4). So about **5 to 10 s per early wave**, boss every 5th wave.
- Twin Devils raid: AUTO 52 s, MANUAL 48 s and 45 s (on-screen text in `frames/DZjqVJK-F68/t00100.jpg`, `t00120`, `t00139`).

### Boss entrance, kill, victory, rewards
- **Boss wave (infinite):** plate under WAVE reads BOSS IN 3 -> BOSS WAVE! (`owner-shots/02`, `owner-shots/09`); band "BOSS WAVE"
  (`frames/Rhyo0tVK5d8/t00020.jpg`); the boss walks in with escorts, red label "BOSS - SHADOW GOGGLE SLINGER" over it and about 5x the HP
  (`owner-shots/05`, `owner-shots/09`). No cut-scene, no camera move. SEEN.
- **Raid boss:** band "RAID BOSS!" with "GUN DEVIL - ABYSS" under it (`frames/n3qczrkNEYc/t00074.jpg`, `t00100.jpg`); the backdrop is replaced
  by the boss's own stage (`frames/pLIjoplw2ko/t00017.jpg`, `t00044.jpg`, `t00075.jpg`).
- **A kill:** an enemy dissolves into a grey smoke cloud (`owner-shots/02`: the grey puff at x 70 %, `owner-shots/03`: big grey cloud right).
  No death animation of the sprite itself is visible at 1 s.
- **Wave victory:** dark full-width band "WAVE N CLEARED!" (green) with the reward line ("+N GEMS +N ORE") for about 2 s; under it, rising through
  the lane, one line per hero "HERO NAME LEVEL 8!" and drops "+1 SMALL XP SCROLL!" (`owner-shots/03`, `frames/JUBLYXDNZ-0/t00019.jpg`). The fight
  never stops: next band 2 s later.
- **Raid victory:** a small purple window with the drop icon, damage/time line and two buttons (red START AGAIN-style and grey LEAVE;
  `frames/n3qczrkNEYc/t00094.jpg`, `frames/DZjqVJK-F68/t00098.jpg`, `t00118.jpg`). With auto-repeat on, the next run starts by itself (HEARD).
- **Story stage victory:** window with 1-3 big stars and the drop row (`frames/1KQ00FkvE-0/t00063.jpg`), buttons NEXT / AUTO NEXT
  (`frames/stills/iCw4S6aCEGY_maxres2.jpg`: LEAVE STAGE, AUTO NEXT checkbox).
- **Loss / wipe (infinite):** the run restarts at wave 1; best wave is kept and sets idle income. On the first loss the game shows a black screen
  with an "INFINITE MODE" window: "Your team fights wave after wave until it fails - then it starts again at wave 1. Your best wave (14) is always
  saved - and it sets your idle gems ... To go further: summon new heroes, upgrade them and gear them up. Story stages drop gear" and three buttons
  (`frames/nevetjBSCvY/t00204.jpg`, `t00209.jpg`; text HEARD nevetjBSCvY 3:08). Example: wave 25, one hero left against a water boss
  (`frames/nevetjBSCvY/t00437.jpg`) -> wave counter low again 5 s later (`t00442.jpg`). Dead heroes stay down at 0 HP and the others fight on
  (`owner-shots/10`). Some heroes revive (HEARD VKKiG02QLf0 11:21 "Sasuke just died and got revived"; WIKI status UNDYING). In raids there is a
  REVIVE the player can press (HEARD 45JOM4cvVQ4 13:26, three revives used to win a first raid; cost not seen).

## c. What the PLAYER does during a fight
Every input that exists, with evidence:
1. **PAUSE** - the fight freezes ("What happens if I pause? Oh, they stop fighting." HEARD 45JOM4cvVQ4 2:05). Story stages have no pause (HEARD 95w 15:24).
2. **Speed 1x / 2x / 3x** - 2x free, 3x a game pass (HEARD 95w 5:52, 10:51; E-XZ5ouvNtw 1:54). Also a "battle speed" setting (HEARD AYHjqYNwsEU 0:48).
3. **AUTO / MANUAL** - AUTO: ults and item abilities fire on their own. MANUAL: same fight, the player taps a hero card ("TAP: ULT!") to fire its
   ult and the item ability squares above it (`owner-shots/09`, `owner-shots/10`). Items have their own cooldown, "every 25 seconds tap its square
   above the fighter's card" (HEARD ByRRFYNLZfQ 3:30).
4. **Team change** at any time from the HEROES page; it seems to restart the wave (INFERRED, `frames/JUBLYXDNZ-0/t00049.jpg`).
5. **Settings toggles** that steer auto-play: "secret auto fight boss on", "ignore boss off", "auto infinite waves" (HEARD AYHjqYNwsEU 0:48);
   story AUTO NEXT, raid auto-repeat (`frames/stills/iCw4S6aCEGY_maxres2.jpg`; HEARD 95w 15:24).
6. **Nothing else:** no targeting ("I guess you decide what target you're hitting, but there's only one target" HEARD E-XZ5ouvNtw 2:16, said as a
   guess, not shown), no movement, no dodge input (DODGE is a stat, `owner-shots/13`), no timed press.
- **How often a hand is needed:** in AUTO never; the world boss is the exception: each attempt must be started by hand ("this one you actually
  actively have to click it", HEARD _igfgBDuupE 3:45). In MANUAL, up to four taps per ult cycle (about every 10 s per hero in fight 1).
- **What MANUAL buys:** timing. The one documented use is holding an item ability until the Twin Devils merge into one target: 52 s on auto vs
  48 s and 45 s on manual (`frames/DZjqVJK-F68/t00106.jpg` text: "In manual mode you're gonna need to be actively using your Dr. Science ability and
  the gears ability as well, but only use the gears ability when the boss merged"; `t00143`: "whether you wanna AFK then use auto, and if you want
  better run use manual"). Most players never touch it: "Only if you're really bored would you sit there and click to trigger skills, but 90% of
  people will just let it auto-battle" (HEARD 6urfhL0Mdbc 7:09).

## d. Skills and ultimates
- **Basic attack:** automatic, on a fixed rhythm per hero. WIKI (game.guide calculator data): attack interval **1.08 to 1.65 s** per hero at 1x
  (e.g. 1.334 s, 1.524 s, 1.651 s for tanks), and damage per hit scales with the interval (hit multiplier = interval / 1.5), so slow heroes hit
  harder. Visual: projectile or slash crossing the lane, hit spark, small number (`owner-shots/02`). One attack is shorter than my 1-s frames.
- **SPEED and ENERGY stats (owner question).** Hero page shows SPEED 0.83 / 1.33 and ENERGY +25 / 40 (`owner-shots/13`). The "/ x" number is the
  cap. INFERRED, not proven: SPEED is attacks per second (0.83/s = one attack every 1.2 s, cap 1.33/s = every 0.75 s), which fits the wiki's
  1.08-1.65 s intervals; ENERGY +25 is energy per basic attack toward a 100-point bar, so **4 basic attacks = 1 ult**, cap 40 = 3 attacks. At 1x
  that is an ult every 4 to 6.5 s plus its animation. What I SEE in fight 1 is one ult per hero every 9 to 11 video-seconds at an unknown speed,
  which does not match a simple "4 hits" rule (it would be shorter even at 1x). Possible reasons: energy also comes from being hit / not every hit
  gives energy / the bar is larger than 100. **Not resolved; needs a 30-second phone recording at 1x of one hero card's blue bar.**
- **Trigger:** the blue energy bar under the hero's HP (on the card and over the head) fills; on AUTO the ult fires at once, on MANUAL the card
  lights up "TAP: ULT!" and waits (`owner-shots/09`). Tutorial text: "Special attacks: when a hero's energy bar fills up, it fires its special
  attack on its own and your items' abilities go off by themselves too" (HEARD DlKoOopRHG0 0:47, the game's own tooltip).
- **Presentation (SEEN):** a **full-width coloured band** at y 25-40 % (owner: 35-42 %), the hero's portrait sticking out at the left edge, the move
  name big, "hero name - SINGLE TARGET / AOE" small under it (`owner-shots/03`, `owner-shots/04`, `frames/JUBLYXDNZ-0/t00044.jpg`-`t00046.jpg`).
  Band colour is per hero (orange FLAME BULLETS, blue ROYAL VIOLET BEAM, red GIANT FIREBALL, yellow DECOY!, green GIANT SHIFT), not per rarity.
  It slides in from the side (`frames/JUBLYXDNZ-0/t00047.jpg`: a thin stripe = band leaving) and is visible for **about 1 s** of video (one 1-s
  frame, sometimes two). **The fight does not stop, the screen does not cut away and is not dimmed**: hits, numbers and other heroes keep going
  under and around the band. Then the effect itself plays in the lane: beam across the whole lane (`frames/Empzq43Jl60/t00004.jpg`), giant
  fireball (`frames/JUBLYXDNZ-0/t00025.jpg`), water wave (`frames/Rhyo0tVK5d8/t00003.jpg`), fire pillars (`frames/pLIjoplw2ko/t00083.jpg`).
  A callout word floats over the caster ("AMBUSH!", "MOON RAY", `owner-shots/03`, `owner-shots/05`).
- **Screen flashes exist (new, not in the owner's stills):** a few ults wash the whole screen, HUD included, white-pink for about one frame with a
  huge white slash across it (`frames/Empzq43Jl60/t00007.jpg`, `t00023.jpg`); pink-white burst at a raid start (`frames/pLIjoplw2ko/t00074.jpg`);
  boss fields tint the whole screen purple-red or grey (`frames/pLIjoplw2ko/t00029.jpg`, `t00090.jpg`). Shake and hit-stop: not measurable.
- **How rarity shows in the fight:** not by the band. Indirectly: higher-rarity and awakened sprites are bigger with auras, their effects are
  larger (compare `frames/pLIjoplw2ko/t00083.jpg` with `owner-shots/02`). INFERRED.
- **Statuses:** status words float over a fighter, e.g. "WEAK" (owner), "COUNTER!", "AMBUSH!"; WIKI lists 20 statuses with durations in seconds
  (Slow 4 s, Burn 5 s, Stun, Taunt 5 s, Regen 3 %/s for 4 s, Undying 3 s, ...). At 1 s and 160 px I cannot read the small status words; owner's
  screenshots are the source for "WEAK".

## e. The first 3 minutes of a new player (beat by beat)
Main source FoltynPlays `45JOM4cvVQ4` (speech timestamps, game time starts at about 0:21) with frames from `0UTasnINj7A` (5 s apart, no talking
over the tutorial). Same sequence in `4DCd4dKtd5Y`, `DlKoOopRHG0` and `dsPJfgj0Ll0`.
| Time | Frame | Beat |
|---|---|---|
| 0:00 | `frames/0UTasnINj7A/t00000.jpg` | No lobby. The game opens on the fight map, dimmed, with a **WELCOME, <name>!** window: "Summon anime pixel heroes, build a team of 4, and battle endless waves, bosses, and other players." Gold LET'S GO button. |
| ~0:05 | `frames/45JOM4cvVQ4/t00035.jpg` | Screen dark except the SUMMON button; window "YOUR FIRST HEROES - tap SUMMON to call your first heroes", yellow arrow on SUMMON. |
| ~0:10 | `frames/0UTasnINj7A/t00010.jpg` | Summon window, tooltip "A FREE x10 SUMMON", arrow on the button. |
| ~0:15-0:30 | `frames/0UTasnINj7A/t00015.jpg`, `t00020`, `t00025` | Cards revealed one at a time (see the summon below). |
| ~0:30 | `frames/45JOM4cvVQ4/t00050.jpg` | Result: 10 cards in 2 rows. "Your four best heroes join the team and fight on their own" (HEARD DlKo 0:47). |
| ~0:35 | `frames/0UTasnINj7A/t00030.jpg`, `t00035` | **The fight is already running behind the dimmed screen** (an ult band is visible at t00030). Tooltip over the hero cards: special attacks fire when the energy bar fills; tap a card for stats. |
| ~0:45 | `t00040` | Tooltip on HEROES: "level up, awaken and gear up your heroes here". |
| ~0:50 | `t00044` | Tooltip on PLAY (red, top left): "more to play: story stages drop gear, raids, more". |
| ~0:55 | `t00049` | Tooltip on MORE: "free rewards, free gems every day and more". |
| ~1:00 | `t00054` | Tutorial over: full brightness, wave already past 1, level-up lines in the lane. About **60 s from join to free play, with no input except LET'S GO, SUMMON, FREE x10 and four OKs.** |
| 1:04-2:05 | (speech) | Wave 4 ... "Oh, it's a boss wave" (wave 5) ... "wave five cleared" ... finds 2x ("we're fighting so fast now") ... wave 9 ... boss wave 10 cleared. Characters "still full HP". |
| 2:05-2:30 | (speech) | Presses PAUSE, opens HEROES, then the SHOP: 3x speed pass, bundles. |
| 2:50-3:40 | (speech) | Back to the fight, wave 11-15, second boss "dead in 5 4 3 2 1". Then opens PLAY -> BOSS RUSH and loses at once ("we just lost so fast. We need to upgrade our heroes"). |
Other first-timers hit the same wall a few minutes later: story stage recommends level 10 and 3,800 power, team at 2,700 (HEARD 95w 3:56);
"Back to wave one" at wave 25 (HEARD nevetj 7:18). The free x10 is followed by gems for index/quests/achievements and 50-pulls within minutes
(HEARD DlKo 1:58: "I just got 15,000 ... we could summon about 150").

### The summon, frame by frame (1 frame = 1 s). `frames/1KQ00FkvE-0/t00013.jpg`-`t00024.jpg` and `t00000`-`t00006`
| s | Frame | What is on screen |
|---|---|---|
| 0 | t00013 | everything else gone: **black screen**, a white dot inside a ring of dots in the centre |
| 1 | t00014 | the dot becomes a coloured **orb** (blue) |
| 2 | t00015 | the screen washes white-grey (a reveal flash) and the **card** fades in: sprite, name, stars |
| 3 | t00016 | next orb (blue) |
| 4-9 | t00017-t00022 | flash, card fades in, card settles on the dark screen; next pull |
| 10-11 | t00023, t00024 | **result grid** of all 10, sorted, frames in rarity colours |
Orb colour varies by pull: blue, purple, blue in `t00001`-`t00003` (INFERRED: the orb colour announces the rarity before the card). About
**1 to 2 s per hero, about 12 s for an x10** with no skipping; tapping speeds it up ("you can just tap. You don't have to auto tap", HEARD DlKo 7:41).
A 50-pull ends in a 10x5 grid (`frames/4DCd4dKtd5Y/t00074.jpg`). `frames/1KQ00FkvE-0/t00006.jpg` shows a full-screen purple-white burst right after
a card (INFERRED: the special reveal for a high rarity, possibly the "eclipse"; could also be an edit). High rarities get their own reveal screens:
MYTHIC = red target circle with a black silhouette and "MYTHIC" + stars (`frames/stills/_CjsgDXOQOc_maxres2.jpg`); SECRET = purple crosshair circle,
silhouette, "SECRET" (`frames/stills/hsanAWTkkWc_maxres2.jpg`, `frames/stills/WKd3PNl4AxE_maxres2.jpg`, `maxres3`); ordinary heroes and pet eggs
appear on black with radiating lines (`frames/stills/95w-T1SH8Cs_maxres2.jpg`, `frames/stills/E-XZ5ouvNtw_maxres2.jpg`). The animation is long
enough that the game sells "SKIP ANIMATION: GET THE PASS" (80 Robux, HEARD 95w 8:31; `owner-shots/06`).

## f. What is on screen OUTSIDE the fight at the same time, and how the player leaves and comes back
- Permanently on the fight screen (section a): level/XP, WAVE plate, PAUSE/2x/AUTO, currencies with a green +, world boss timer line, PLAYERS
  count + STATS, the 7 page buttons with red dots (4 of 7 in `owner-shots/02`), FRIENDS boost chip, 4 hero cards, SUMMON. Roblox's own chat
  icon (badge 33-99) and player list at the top corners.
- Other players: **not in the fight**. They exist as the PLAYERS count and the Roblox list (17 in the server), FRIENDS +0 % boost, guild, auction
  house, trade requests ("Trade me some good cards, please" HEARD nevetj 1:57 sees others), world boss shared HP, leaderboards (HEARD _Cjsg 18:49).
- **Leaving and coming back:** every page opens as one centred purple window with a gold title and a red X; the fight keeps running behind it,
  dimmed (`owner-shots/08`, `owner-shots/06`, every menu frame in `frames/0UTasnINj7A/t00064`-`t00311`). The PLAY page carries "WAVE 12 - ACTIVE NOW /
  RETURN TO BATTLE" (`owner-shots/11`). Close the window = back in the fight, which never stopped. Raids/story replace the fight in the same
  screen (new backdrop, plate text changes) and return to the infinite run afterwards (`frames/pLIjoplw2ko/t00100.jpg`; `frames/n3qczrkNEYc/t00119.jpg`
  "WAVE 68" right after a raid).
- Leaving the game: "WELCOME BACK! Your team kept fighting for 31h 10m while you were away" with idle rewards (`owner-shots/01`).
- Full-screen takeovers that hide the fight: summon animation (black), INFINITE MODE explanation after a loss (black, `frames/nevetjBSCvY/t00209.jpg`),
  pet egg hatch (black, eggs in a row; seen in the world-boss stream at about 28:33, frame not kept).

## g. Any real-time element?
**None that the player controls.** Everything in the fight is real-time (attacks on per-hero timers, statuses in seconds, boss fields every
5-6 s, item cooldowns 25 s), but the player's only fight inputs are pause, speed, auto/manual and, in manual, *when* to fire each ult and item.
No movement, no dodging, no aiming, no timed button, no QTE. The only timing skill shown in any video is holding an ult/item for a boss
phase (Twin Devils merge, section c). Owner's screenshots and READ.md say the same.

## Other modes seen
- **World boss** (`frames/_igfgBDuupE/t00149.jpg`-`t00827.jpg`, 10 s apart): same fight screen, a huge winged red boss (about 35 % of the screen
  height) on a dark red stage, a red shared-HP bar top left. Each attempt lasts until the team dies (about 30-40 s between result windows,
  `t00239`, `t00647`, `t00687`), then a small window with the damage and two buttons; "you are able to hit this guy multiple times in a row ...
  unlimited amount of times until he is dead"; damage milestones (5M, 25M) give bags of 5,000 gems, 500 ore, 20 crest tokens and a gear piece; top 10
  get more; he appears every few hours (HEARD _igfgBDuupE 2:38-3:24; WIKI: up for 60 min at 00, 06, 12, 18 UTC on every server). Info window with the
  boss art and a list (`t00179`-`t00209`).
- **Raids** (solo or co-op), **boss rush** (10 bosses in a row, pets/eggs), **elemental rush** (5 bosses, only the counter element allowed), **story**
  (65 stages, 3 waves each, stars), **DPS dummy**: `owner-shots/11`, `owner-shots/12`, HEARD Eihwhcee_yQ.
- **PvP / duels:** **no footage found** in the 71 videos (and about 170 search results) up to 2026-12-15. One first-timer looks for it on 2026-12-14: "can we battle other players? ...
  No PVP" (HEARD dsPJfgj0Ll0 3:04). The welcome text promises "battle ... other players" and the team page has a PVP team slot (`owner-shots/08`).
  **Disagreement:** the owner reports duels that are fully automatic. His account wins; the videos are probably older than the mode, or it is
  hidden. Nothing about duel timing could be measured.
- **Guild:** guild boss three times a day with secret drops (HEARD Eihwhcee_yQ 7:39), an expedition board ("two fighters, two nature, level 40 ->
  67 %", 8 h / 24 h jobs, HEARD _igfgBDuupE 13:49-14:36). No guild fight footage.

## Disagreements between videos and the owner's screenshots
1. PvP/duels: videos show none, owner has played them. Owner wins.
2. Hero size: owner READ says 15-18 % of screen height; my grid on his own shot gives 15 % (no hair) to 20 % (with hair). Same thing measured two ways.
3. Ult band height: owner 35-42 %; in the 1-s video frames the band sits at about 25-40 % (phone/other aspect ratios). Same element.
4. Nothing in the videos contradicts "fully auto, bosses not dangerous, heroes heal and level during the run". Losses do happen at the wall
   wave (nevetj wave 25, VKKiG wave ~40, 95w wave 40), and first raid/boss-rush attempts are lost in seconds.
