> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Art audit (2026-10-25)

Every page image was captured from Studio and checked at full size. Native sizes read from Studio with `AssetService:CreateEditableImageAsync`.

## Problems that affect every background
- **4:3 on 16:9 screens.** All backgrounds are 1024x768. On a 16:9 PC or phone screen, Crop scaling cuts about 25% off the top and bottom and stretches the rest about 1.9x on a 1080p screen, so the art looks soft. Fix: re-export at 1024x576 (16:9, Roblox's upload limit is 1024 on the long side), composed with the subject centered and the left third darker for UI text.
- **One consistent painted style.** Good: all pages read as one game.

## Per image
| Image | Asset | Verdict | Problem | Action |
|---|---|---|---|---|
| Home (ship bow at sunset) | 92657257734725 | Keep | none | 16:9 re-export |
| Fight (ruined temple, red glow) | 88501523389507 | Keep | none | 16:9 re-export |
| Train (moonlit dojo) | 124770840168507 | Fix | Fake kanji on the left pillar (AI gibberish) | Regenerate without text |
| Upgrades (forge, anvil) | 80571256816089 | Keep | none | 16:9 |
| Jobs (night harbor) | 102197542902031 | Keep | "BOUNTY" sign is fine | 16:9 |
| Fishing (sunset pier) | 132045183697762 | **Replace** | "16%" text baked into the bottom-right corner | Re-export without it |
| Daily (treasure vault) | 122222696077967 | **Fix** | Straw Hat Jolly Roger on a wanted poster (One Piece IP); garbled poster text "DC801A" | Use our own flag, no text |
| Crew (ship cabin) | 122895953721578 | **Fix** | Straw Hat Jolly Roger flag (IP); posters say "WONTED" | Our own flag, blank posters |
| Leaderboard (trophy wall) | 116493130605651 | **Fix** | Straw Hat Jolly Roger on plaques (IP) | Our own flag |
| Dungeon (chained gate) | 113015564449396 | Keep | none | 16:9 |
| Equipment (crystal cave armory) | 140355977418248 | Keep | already 16:9 (1024x575) | none |
| Skills (purple dojo cliff) | 139143851880299 | Keep | none | 16:9 |
| Shop / Robux (merchant shop) | 137207129713381 / 123109977474868 | Keep | none | 16:9 |
| Rebirth (pink nebula) | 128440270002522 | **Replace** | Outer space has nothing to do with pirates | New: phoenix rising from a whirlpool at sea |
| Hub (black starfield) | 87685950417519 | Delete | Unused page | none |
| Intro (logo over moonlit sea) | 119869179451535 | **Fix** | Says "PIRATE INCREMENTAL"; the logo image says "PIRATE ODYSSEY INCREMENTAL" | Pick one name, redo both |
| Logo | 78533891005367 | Fix | Name mismatch (above) | Redo with the chosen name |
| Altars x4 (rune circles) | 112419290199436, 129097807242757, 82405281479778, 110133337947007 | **Replace** | Gemini watermark (the ✦ bottom-right) on all four; mixed shapes (three 3:4, one 16:9); the red altar fights the red Flame Fruit | One neutral dark stone pedestal scene, 16:9, no color; rarity color comes from the effects |
| Haki images x7 (red lightning) | 111250806515086 and 6 more | Keep | effect frames | none |
| Boss portrait Ironaxe | 77727461177694 | Keep | good Roblox render | none |

## Missing art
- **Battle Pass season key art** ("Rookie Voyage" banner, 16:9).
- **Our own Jolly Roger** (brand mark for flags, posters, crew, loading screen). Needed before fixing Daily, Crew and Leaderboard.
- **Island arrival art** for the Sea Chart (18 islands, later).
- **Skill icons** (one per element/family, not per skill).
- **Crew portraits** (10 members): can be generated as 3D models in Studio like the boss.
- **3D models for every fruit/style/weapon** shown in rolls (only Flame Fruit exists).

## Prompts (for Gemini or any image model; ask for 16:9, no text, no logos, no watermark)
Shared style line for every prompt: "painterly anime background in the style of a pirate adventure game, rich saturated colors, strong rim light, clean shapes, no text, no letters, no logos, no flags with existing symbols, no watermark, 16:9".
- **Altar:** "a dark ancient stone pedestal in the center of a shadowy circular stone chamber, faint carved rune ring on the floor, cool neutral grey and deep navy tones, soft top light on the empty pedestal, empty center for an item to float above".
- **Rebirth:** "a giant fiery phoenix rising out of a glowing whirlpool in a dark stormy ocean at night, a small pirate ship at the edge of the whirlpool, orange and gold fire against deep blue".
- **Fishing:** same scene as today's pier at sunset, without any overlay text.
- **Train:** same moonlit dojo, plain stone pillars with no writing.
- **Crew cabin / Daily vault / Trophy wall:** same scenes, flags and posters blank or showing [OUR JOLLY ROGER] once it exists.
- **Battle Pass:** "a pirate ship sailing out of a harbor at dawn with streamers and fireworks, treasure chests on the dock, celebratory, wide banner composition with empty space on the left".

## Wanted photos v2 (2026-10-25, owner offered to generate all AI photos; prompts come later)
Rules for every photo: 16:9 (1920x1080 or bigger, I downscale), no text/letters, no logos, no existing Jolly Rogers, no watermark, no people in the foreground (tiny distant silhouettes ok), same painterly anime style as the current set. Text/wordmarks are set in-game (Luckiest Guy), never in the image.
1. **18 island shots** (one per arc; Home hero backdrop, Sea Chart island panel, Welcome back). Island centre-right, calm darker sky/sea on the left third for UI text. Replaces the Home photo reused for every arc.
2. **~9 fight arenas** (shared by biome; combat screen backdrop): ground across the bottom ~35% kept clear where the fighters stand (x 25-35% and 65-80%), horizon ~55%, darker top band for HP bars. Biomes: coastal town/harbor, ship deck at sea, snow mountain, desert ruins, sky/clouds ruins, haunted mist, fortress/prison, underwater coral, volcano/ice split, Mediterranean colosseum, candy land, samurai castle (merge to ~9). Replaces the one temple arena for all 18 arcs.
3. **Fixes from this audit:** Train (no fake kanji), Fishing (no "16%"), Daily / Crew / Leaderboard (no Straw Hat flag, blank posters), Rebirth (phoenix + whirlpool), one neutral altar for Rerolls, Intro (no baked name).
4. **4:3 keepers to 16:9** (outpaint/extend if the tool can, so they stay the same picture): Home, Fight, Upgrades, Jobs, Dungeon, Skills, Shop.
5. **Nice to have:** our own Jolly Roger emblem (no text), Battle Pass season key art, one Secret-reveal backdrop.
Not photos (Roblox/code makes them): bosses, crew, NPCs, fruits, weapons, gear, crests, icons (3D renders); sea charts (tools/art/sea-chart.py); VFX (CombatFX.lua); compendium silhouettes (renders).
