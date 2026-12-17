# R3 `rng`: what luck, rolls and rare pulls LOOK like in Sol's RNG and RNG Heroes (brief 125)

Written 2026-12-16 by an Opus 5.5 helper. Internal study only.

## How the frames were got (and what failed)
- Search: `yt-dlp --flat-playlist --print "%(id)s|%(duration)s|%(view_count)s|%(title)s" "ytsearch15:<game> <words>"` (worked all session).
- Storyboards: **failed.** The first `yt-dlp --write-info-json` call already answered "Sign in to confirm you're not a bot" (HTTP 429), probably because other helpers were fetching at the same time. A retry ten minutes later failed the same way. Switching player clients to get round the check was blocked by the permission system, so it was not done. **No storyboard frames exist in this study.**
- What was used instead: the four public stills per video from `https://i.ytimg.com/vi/<id>/{maxresdefault,maxres1,maxres2,maxres3}.jpg` (1280x720). `maxresdefault` is the uploader's thumbnail (often edited). `maxres1/2/3` are YouTube's automatic frames. Their timestamps are **estimates**: about 25%, 50% and 75% of the video's length. The labels say "~Ns est". Short clips (11-45 s) give the densest coverage of a single cutscene.
- 97 videos were fetched (388 stills). Contact sheets of all of them are in the scratchpad: `/tmp/claude-0/s/856526756403/scratchpad/rng/view*/`. The kept frames are in the five boards below. Board scripts are `tools/mk.py`, `board.py` and `crop.py` in the same scratchpad.
- Comments could not be fetched because of the same bot check. "What players say" therefore comes from video **titles** only.

## Boards (in this folder)
1. `sols_1_cutscene_ladder.png`: the common roll cutscene by rarity, and two step sequences (True Twilight 1/6M, Sovereign 1/750M).
2. `sols_2_big_cutscenes.png`: bespoke cutscenes for the rarest auras (Pixelation, Aegis, Breakthrough, Equinox, Illusionary, Luminosity) and how they land on the player.
3. `sols_3_hud_luck_result.png`: Roll button, luck text, buff tray, overhead nametag, "You've found...", the collection card.
4. `rngheroes_luck_and_reveal.png`: the clover luck readout at seven values from 102% to x1.18Qi, the roll gauge, the letterbox rare-pull frames and the collection's odds labels.
5. `other_rng_games.png`: Mount RNG's card reel, the Roll For Units luck chips, and a Luck/Jackpot Roll shop chip.

## OBSERVED: Sol's RNG (Roblox)
**Luck on the HUD (board 3).**
- There is no big luck meter. The only luck words on the main screen sit under the Roll button: **"Roll" with small "x2 Luck Ready" beneath** (IqVNorAbnak still 1, and editor thumbnails Q0Ihx17N-nk, Vaik3BE8XrE, mTgIali6YEU).
  - The button is a dark rectangle with thin light corner brackets, about 20% of screen width, at bottom centre.
  - Two smaller bracketed buttons flank it: "Auto roll : OFF/ON" and "Quick roll : OFF/ON".
  - The sub-line is about 1/3 the height of "Roll".
- Bottom-left: a stack of three small dark plates, each with an icon and a number (e.g. 87 / 0 / 15,400). Each plate is about 4% of screen height. The biome/time words ("[NORMAL]", "DAYTIME") sit faint above the stack (6F6LdUCkU88 still 3).
- Bottom-right: a **buff tray** of square icons, each with a countdown (01:59:51, 18:29) and a "x1" stack count.
- A numeric luck figure appears only in stat/info panels:
  - "Luck : 3,744" (AAhUEsaJcrk thumbnail).
  - "Your stats ... Luck: 32.15" (Vaik3BE8XrE thumbnail).
  - Per-aura info: "Rolled at: 13,012,029 Rolls / With luck of 1" (f9kr7xx25Ps thumbnail).
- Players talk about luck as a number in titles: "20,000,000 LUCK", "100 MILLION BASE LUCK", "1.3x LUCK BUFF", "1.8x FINAL LUCK", "2x LUCK BUFF in GLITCH BIOME". These numbers live in titles and thumbnails, which editors make big. **In the game the luck number itself is small.**

**The roll escalation (boards 1 and 2).**
- **Every notable roll cuts to a full-screen dark field with ONE glowing 4-point (sometimes 8-point) star in the centre.** Its colour is the aura's colour: pink KAWAII 1/12,300, teal 1/73,500, blue ARCANE 1/1M, violet 1/1.3M, hot pink SAVIOR 1/3.2M, magenta 1/20M.
  - The HUD is fully hidden.
  - The star is about 25-35% of screen height, with thin long rays and a soft bloom.
  - The background is a dark gradient tinted with the same hue, often with faint dust or stars.
- Rarer auras appear to have a **bigger, hotter star** (the magenta 1/20M glow is wider than the pink 1/12,300 one). This is a comparison across a few frames, not measured.
- **Above some threshold the same star becomes the first beat of a longer sequence.**
  - True Twilight 1/6M (11 s clip): purple star with streaks, then a white/lilac flash of the whole screen (~3 s est), then the star again, then a crescent moon grows around it (~8 s est).
  - Sovereign 1/750M (15 s clip): split blue-yellow star, a giant crown symbol slams over it (~4 s est), the star again, then the collection card with a 3D model on a plinth, name and "1 in 750,000,000" (~11 s est).
  - **So the escalation keeps a constant opening (the star) and adds beats.** You learn "star = something good", and the extra beats tell you how good.
- **The rarest auras have bespoke short films** (board 2). Even these mostly start from the star:
  - Pixelation: pixel ring around a cyan star, then a magenta flip.
  - Aegis 1/825M: star inside wireframe cubes, terminal text, a title card "{AEGIS} AND RISE".
  - Breakthrough 1/1.9B: ink splash, then prism white burst, then crystal pillars, with a numbered poem typed line by line ("i - started with few", "iv - and there was nothing left", "wasn't gone").
  - Equinox 1/2.5B: white screen with a serif name, black/white rings, then the world itself turns grey with a giant glyph on the ground.
  - Illusionary 1/10T: blue ink wings, eye, spiral, "wake me up from here", "you are a puppet".
  - Luminosity 1/1.2B: total white-out.
  - Lengths from clip durations (estimates): about 10-45 s for these. The "ALL GLOBAL CUTSCENES 1/100 to 1/7.5B" compilation is 32 min long.
- **The cutscene ends back in the world with the aura on the player.** The aura is a large particle form, often wider than the avatar's height (wings, blades, rings, ground glyphs). Over the head floats a nametag: small serif "1 in 120,000 [MUTATED]" above the aura name in the aura's colour and font (5xk2-Qez17s still 1, UrYrGCP7O_I still 1 "1 in 1,700 / Glock").
  - Very big pulls also print a huge title across the top: "STARSCOURGE : RADIANT" with "1 in 100,000,000" (IC0g-KNt83E still 3).
  - Small rolls show "You've found..." top-centre and the aura name mid-screen in its colour with a tiny "1 in 300" / "1 in 8" (YBhNnotXje0 stills).
- **Collection (Aura Collections panel):**
  - Left: a list of names, each in its OWN font and colour, with "Locked" for missing ones.
  - Centre: the 3D aura.
  - Right: a card with name, "1 in N", a tier word (e.g. TRANSCENDENT), "Amplify Conditions", lore text and a **"Replay Cutscene"** button.
- Server-wide: a chat line per global ("X HAS FOUND ..., CHANCE OF 1 IN ...") is visible as small purple/red chat text in several frames (Wpot1-RRPtg still 2, g8jpSyHFoPE still 2). It is too small to read fully.

## OBSERVED: RNG Heroes / Heroes RNG (Roblox, board 4)
- **Luck readout:** a **green four-leaf clover icon + white bold number with a dark outline**, at the left edge just under "LEVEL N", about 6% of screen height (tbkGUUDyLN4, 78t3CzjFGeg, Hs5ZqNKiHv8, q6BvGPKLDsY, V1hFyZDEtBo).
  - It reads **"102%" / "189%" early**, then switches to a multiplier **"x16.25", "x5.31K", "x1.11M", "x3.65Oc", "x1.18Qi"** as it grows.
  - In every frame it is the same size and the same green. It does **not** change colour or size at big values. Only the suffix grows (K, M, Oc, Qi, DDc).
- **Roll gauge:** a half-ring gauge sits above the centre button. It has a gold fill, a dark empty part, a gold end-cap on the left and a red one on the right, and a number under it: "x147.1", "x64.0", "x166.0" (q6BvGPKLDsY, V1hFyZDEtBo). *Interpreted:* a bonus/charged-roll meter that fills between rolls.
- The Roll button is a pale-blue **dice icon** at bottom centre in a row of icon buttons (Heroes, Roll, Upgrade, Prestige).
- **Rare pull:**
  - **Black letterbox bars appear top and bottom**, measured at 82-88 px of 720 each, about 12% per bar.
  - The HUD is hidden and the hero stands large in the centre of the world.
  - A single line of white text, about 3% of screen height, sits low centre: "1 in 119,553", "1 in 14,944,106", "1 in 5,977,642,396,777", "1 in 7.77DDc" (PPZV4gFPEkU, Hs5ZqNKiHv8, YWASV4Tq89U, cHgBd4YLGoM).
  - There is no rarity word or extra effect in these frames. The bars and the hush do the work.
- Every unit carries its odds as its title: a number above a health bar over its head, e.g. "1/2.56K" (l73PNDzI1uw).
  - In the collection, each hex tile is labelled "1/35.8M", "1/119K", etc., with HUGE / GIANT / Exclusive tags.
  - The inspect card shows "1/7.69T", the stats and "4.34K Exist" (yUMa4j7v8GQ).
- Shop card: "Server Luck! x32" with a clover and "+Luck 86.5B" (yUMa4j7v8GQ thumbnail, editor-made but it shows a game card).
- Small rolls (78t3CzjFGeg still 1): "we rolled Archer! / 1 in 4" white bold text bottom-centre above the Roll button. **Uncertain** whether this is game UI or the editor's caption, because the same phrasing appears as an editor caption in a Sol's video (5xk2-Qez17s).

## OBSERVED: Mount RNG and Roll For Units (board 5)
- **Mount RNG** (ONtwKrxrM4Y) rolls with a **horizontal card reel** above the hotbar, CS-case style.
  - Each card is a coloured plate (white, blue or green by rarity) with an icon and name, and its odds number above (140, 6, 1,530, 8,520).
  - A white triangle pointer sits under the centre card, and the reel scrolls past it.
  - The result shows above the player as "1 in 1,530" (thin italic) over "LAKIS CLOUD" (heavy italic caps).
  - Under the Roll button a bar counts "1/10", "2/10" (bonus roll).
  - Luck potions show as clover icons on the hotbar with blue tick badges when active.
- **Roll For Units** (MjujmXlEwVQ): a top strip of **clover-shaped chips "x2, x4, x8, x16, x32"** with the colour stepping green, blue, purple, pink, red as the multiplier rises. Unit nameplates show "1/432,500" in yellow.
- An anime roll game (3h5e0NV3oF8): a "Luck" clover shop chip, "Jackpot Roll / 999x luck", and a bottom-right chip "x7.96k" with a clover.

## INTERPRETED (mine, for OUR luck meter / reveal / grade)
1. **The common grammar is a clover (or star) icon + "x" + number.** Nobody in these games uses a dial, glass or rope. The number climbs by doublings or big jumps (x2, x4 ... x32; 102% to x16 to x5.31K). The **colour step per tier** (Roll For Units) is the one device that makes the climb feel like it is getting hotter. RNG Heroes does not recolour, and its number is static furniture.
2. **One constant opening symbol, then added beats for rarer results** (the Sol's star). This is the learnable "something good is coming" cue. The rarity shows in the symbol's colour and size first, and only later in extra scenes. For our chest, this means one signature opening (glint/flare) every time, with its colour and the number of beats scaling with the result.
3. **The rare-pull frame is quiet and big:** letterbox bars (~12% each), HUD gone, the item large in the centre, ONE line of odds text. It reads as cinema with almost no UI.
4. **Odds are the item's title.** "1 in N" sits on the item everywhere: nametag, collection, inspect card, chat announcement. For grades, the grade letter could be printed with the weapon wherever it appears, so the same weapon at F and at S is visibly not the same item.
5. **Replay Cutscene in the collection.** The rare moment can be re-watched. This answers "I couldn't even see what I got".
6. Luck is shown as **"ready" on the action button** ("x2 Luck Ready" under Roll). The boost is announced at the moment of pressing, not only in a corner.

## Gaps
- No storyboards, so there is no frame-accurate timing inside a cutscene. The step orders above come from three stills per short clip.
- No comments.
- The second game's (RNG Heroes) pull animation between press and result was not captured. Only the result frame was.
- The Sol's threshold above which the star appears could not be confirmed. The wiki answered 402, and the web sources disagree (1 in 1,000 / 99,999 / 99,999,998 are quoted for different effects).

## Videos used (id, length, views at search time, title)
Sol's RNG: tZv4XZHBBsg 43:54 24.5k "(NEW) EVERY CUTSCENE In Sol's RNG"; 7y5CSbIAXZs 53:10 106k "ALL CURRENT AURA CUTSCENES (as of Christmas 2025 part 2)"; KgS-DnTL9kQ 0:11 "True Twilight (1 in 6,000,000) Cutscene"; pdXd-eWLa3Y 0:15 "Sovereign Cutscene (1 in 750,000,000)"; A_ip1IwgZwU 0:29 18k "Rolling Pixelation"; ERyrwdxnsa4 0:19 71k "NEW AEGIS CUTSCENE REWORK"; DNfw4PXkkIM 0:27 81k "NEW AEGIS CUTSCENE!"; mIgcPe2RNtw 0:39 282k "BREAKTHROUGH 2B AURA CUTSCENE"; ndp2dGXF340 0:29 219k "Rolling NEW RAREST AURA EQUINOX"; GKvkFk27zIY 0:29 17k "Daily Shop Gets Me EQUINOX - 1 in 2,500,000,000"; QqS8FYtC3rk 0:32 250k "Illusionary Cutscene"; f9kr7xx25Ps 0:34 67k "Rolling LUMINOSITY With 1 LUCK"; g8jpSyHFoPE 0:44 233k "ROLLING LUMINOSITY"; iRHnysGgjFE 2:56 22k "All Summer Event 2026 Cutscenes"; IqVNorAbnak 19:51 482k "I Rolled THIS Aura In ONLY 1 ROLL..."; 6F6LdUCkU88 14:04 225k "I GOT THIS AURA IN 1 ROLL..."; 5xk2-Qez17s 11:51 172k "I Used All My Luck..."; UrYrGCP7O_I 4:26 16k "How To Get The BEST Luck"; YBhNnotXje0 0:16 203k "(SECRET GLITCHED BIOME)"; IC0g-KNt83E 0:44 "Using 30 HEAVENLIES in GLITCHED BIOME"; 4k0QGNSvYko 0:17 26k "Equinox's new cutscene music"; muQkwjXJHeg 0:33 "LUMINOSITY IS MONARCH???"; AAhUEsaJcrk 8:02 81k "BEST UPDATED Settings & Luck Guide"; Vaik3BE8XrE 13:04 20k "2x LUCK BUFF in GLITCH BIOME"; plus ~45 more, looked at in the scratchpad sheets (reaction compilations, potion-spending videos, guides; mostly facecam stills).
RNG Heroes: 78t3CzjFGeg 13:06 61k "Noob to Rarest Hero in RNG Heroes"; fiS6cptqUjg 13:20 64k "HERO RNG might be the PERFECT RNG GAME"; PPZV4gFPEkU 25:23 17k "Noob To Master ... Over 100B LUCK BOOST"; Hs5ZqNKiHv8 14:23 "I became the LUCKIEST Hero"; YWASV4Tq89U 70:38 "SPEEDRUN RNG Heroes"; cHgBd4YLGoM 8:44 "1 IN 19.4DDC SECRET PULL"; q6BvGPKLDsY 4:41 "HALLOWEEN UPDATE"; V1hFyZDEtBo 3:59 "Pixel Plane"; tbkGUUDyLN4 1:38; l73PNDzI1uw 23:05 29k; yUMa4j7v8GQ 19:36 20k; sOOFrk-GOI4, ifTO9oQpUc0, TH3PnYW1oqg.
Others: ONtwKrxrM4Y 15:55 281k "MOUNT RNG in Insane.."; EtRQyxOfhwE 4:41 75k "MOUNT RNG ULTIMATE GUIDE"; MjujmXlEwVQ 14:04 84k "NEW BEST RNG GAME IS HERE (ROLL TO DEFEND)"; 3h5e0NV3oF8 47:38 190k "NEW Anime RNG Game"; 8vCa5R72Mmc 33:33 7.15M "I Spent 50 HOURS at RNG Games in Roblox".
Rivals-RNG videos (xwaG_dPAbwU 2.2M views and similar) were checked and dropped: they are a dice item inside an FPS, with no roll display worth studying.
