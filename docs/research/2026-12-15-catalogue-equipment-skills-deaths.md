> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Catalogue: equipment, skill clips, rare deaths, reward looks that ALREADY EXIST (2026-12-15 ~16:55 UTC)

Made for owner entry 136 (tie weapons to skill clips and rare deaths; plan equipment with rarities, inserts, upgrades, numbered copies).
Nothing was built or edited. Only this file was written.
Short path names: `P/` = `docs/redesign/v3/fxkit/pages/`, `SW/` = `P/fight/lab/swarm/`.

## What was read
- Every swarm lane NOTES.md in full: `SW/m1-enemies`, `m2-bosses`, `m3-hero-looks`, `m4-weapons`, `m5-crew`, `m6-rewards`, `s1-blades`, `s2-body-powder`, `s3-element`, `s4-strange`, `s5-beast`, `s6-ultimates`.
- Ids, names, rarities taken from the code: the `K.reg(` / `M.reg(` / `M4.make(` lines of every lane file; `SW/m3-hero-looks/m3_items.js` (coat recipes + 4 heat cutlasses); `SW/m4-weapons/items_a..d.js` (36 clips, `death:` field of each).
- BEST OF: `P/lab/swarmbest/data.js` (built by script from `docs/reviews/2026-12-14-swarm-judges.md`; read in full).
- `P/fight/lab/slice2/deaths.js` header + its table of 8, `slice2/NOTES-deaths.md` in full; the other slice2 NOTES*.md searched for weapon/skill/death/loot lines; the live card table `CARD` in `slice2/slice.js` (lines 51-61).
- `P/fight/lab/dojo/NOTES.md` in full, `dojo/skills.js` ids, `dojo/clips*.js` / `labclips.js` clip ids; `P/fight/lab/animlab/NOTES.md` clip table.
- `P/fight/lab/parts/p6-splitter/NOTES.md` (the kit that plays any clip), `parts/p5-finishers/NOTES.md`.
- `P/gear/lab/concepts/concepts.png` (looked at) + `make_concepts.py` header; `P/shared/PEOPLE-NOTES.md`; `P/shared/builder/data.js` (all `slot:` items), `builder/maker.js` header (finishes).
- `docs/research/2026-12-14-character-and-equipment.md` sections 1.3, 4.1-4.5 (older design doc; proposes rarity ladder, temper/awaken).
- `docs/SHELF.md` in full; `docs/blender/10-state.md` head; file list of `docs/redesign/v3/figures/`.
- `docs/OWNER-LOG.md`: grep only (names of items, "best of", "equipment", "weapon", "dojo", "#312", "death").

## How to repeat
```
cd "/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/swarm"
grep -noE "[KM]\.reg\('[A-Za-z0-9_]+', \{[^}]{0,160}" s*/*.js m3*/*.js m5*/*.js m6*/*.js      # skills, looks, crew, rewards
grep -nE "M4.make\(\{ id:" m4-weapons/items_*.js                                                # 36 weapon clips
grep -oE "death: '[a-z]+'" m4-weapons/items_*.js                                                # death kind per weapon clip
grep -oE "slot: '[a-z]+'" ../../../shared/builder/data.js | sort | uniq -c                      # builder gear by slot
cd ../../../lab/swarmbest && node -e 'global.window={};require("./data.js");for(const l of window.SWARMBEST.lanes)console.log(l.dir,l.items.map(i=>i.id+(i.top?"*":"")).join(","))'
grep -n "key: '" ../../fight/lab/slice2/deaths.js                                               # 8 rare deaths
awk '/^## /{h=$0} tolower($0)~/WORD/{print h" | "NR": "$0}' "/home/user/Ny mappe/docs/OWNER-LOG.md"   # owner verdict with entry
```
Verdict column: "OWNER n:" = his words, copied exactly, with the OWNER-LOG entry. "judges" = model judges (`docs/reviews/2026-12-14-swarm-judges.md`, 3 sonnet judges per sheet), not him. "BEST OF" = in the SWARM: BEST OF tile; "BEST OF*" = a gold-rimmed favourite (TOP, 2 of 3 judges or more).
Owner words that cover groups (used below, not repeated per row):
- OWNER 86: "However "Swarm, best of.." is the best you produced so far. TONS OF RESULTS, its a better fighting screen, you have TONS of stuff to use, literally TONS OF STUFF to use."
- OWNER 118: "If we can have some rare deaths from the SWARM BEST OF, but designed to fit how the game is now, you have so many insanely cool effects, but it would need to be timed, designed and fit the game"
- OWNER 136: "I feel perhaps some of the equipment WEAPONS can be tied to some of the animation skills / rare deaths, instead of putting like FULLY random special deaths, however we do need some regular cool deaths even at the start."
- No owner verdict was found for any single weapon, outfit, aura, finish, reward or gear concept by name (grep of Mirrorscale, Firework, Aurora, Mainmast, Comet, cabin, mirror, forge, poster, hoist: none in his own words).

---

## WEAPONS

### A. m4 weapons: 36 drawn weapons, each with its own clip (`SW/m4-weapons/`; drawings in `arts.js`, clips in `items_a.js` 1-12, `items_b.js` 13-24, `items_c.js` 25-30, `items_d.js` 31-36)
"death" = the death kind the clip ends with (`death:` in the code). Clip key = `m4/<id>`, page `?item=<id>`.
| id | name | rarity | what it does (one line) | own clip? | death in clip | verdict |
|---|---|---|---|---|---|---|
| rustcut | RUSTED CUTLASS | common | baseline rising cut, rust flakes off | yes | star | judges KEEP; BEST OF |
| belaypin | BELAYING PIN | common | bonk, bump, stars, tap topples him | yes | launch | judges CHEAP |
| boathook | BOAT HOOK | common | hooks collar across deck, heaves him in | yes | star | judges CHEAP |
| cleaver | GALLEY CLEAVER | common | chop splits him, cleaver sticks in deck | yes | split | judges KEEP; BEST OF |
| oar | SHIP'S OAR | common | batter's sweep, tiny splash on horizon | yes | launch (fall 99999 = off screen) | judges KEEP; BEST OF |
| mop | DECK MOP | common | wet streak, foe slips, lands flat | yes | unclear (no `death:` found; idea says "lands flat"), `items_a.js:72` | judges CHEAP |
| spyglass | SPYGLASS BLADE | rare | sights, then telescopes across the deck | yes | star | judges KEEP; BEST OF |
| lantern | LANTERN FLAIL | rare | dark deck, its light pool swings | yes | star | none (not in any list); not in BEST OF |
| tideglass | TIDE-GLASS SABRE | rare | water inside runs to tip, bursts out | yes | star | judges KEEP; BEST OF |
| compass | COMPASS RAPIER | rare | needle spins, locks, one thrust | yes | launch | judges CHEAP |
| coral | CORAL CLUB | rare | grows a branch per hit, 3rd bursts | yes | star | judges CHEAP |
| boardaxe | BOARDING AXE | rare | thrown on a rope, THUNK, yanked home | yes | launch | judges CHEAP |
| fanfold | FANFOLD CUTLASS | epic | 1 blade fans into 3, three cuts | yes | shatter | judges KEEP; BEST OF |
| piston | POWDER-PISTON SWORD | epic | pommel blast throws him through foe | yes | split | judges KEEP; BEST OF |
| lodestone | LODESTONE MAUL | epic | magnet steals coins into your counter | yes | star | judges KEEP; BEST OF |
| clamshell | CLAMSHELL BLADE | epic | opens, CHOMP, pearl to the purse | yes | star | judges CHEAP |
| skysail | SKYSAIL GLAIVE | epic | gust drags wielder across deck | yes | launch | judges CHEAP |
| quill | INK QUILL | epic | written ink stroke hangs, snaps, he splits on the line | yes | split | judges CHEAP |
| lighthouse | LIGHTHOUSE LANCE | legendary | turning beam finds him; reveals a ship | yes | star | judges KEEP; BEST OF |
| starglass | STARGLASS SABRE | legendary | stars still inside moving blade; he falls into the sky | yes | shatter | judges CHEAP |
| belltoll | BELLTOLL HAMMER | legendary | sound rings roll out, world answers | yes | launch | judges KEEP; BEST OF |
| helm | HELM DISC | legendary | ship heels over, wheel thrown as a disc | yes | star | judges KEEP; BEST OF |
| figurehead | FIGUREHEAD SPEAR | legendary | carved hound wakes, roars, bites, flips him | yes | launch | judges CHEAP |
| hourglass | HOURGLASS DIRK | legendary | sand timer, 4 frozen cuts land at once | yes | shatter | judges KEEP; BEST OF |
| watcher | WATCHING BLADE | mythical | an eye on the blade scares him back (own cut-in) | yes | shatter | judges CHEAP |
| serpent | SERPENT WHIP | mythical | living serpent strikes, wraps, flings | yes | star | judges CHEAP |
| comet | COMET FLAIL | mythical | catches a comet on the chain, crater | yes | star | judges TOP 3/3; BEST OF* |
| shadowspear | SHADOW SPEAR | mythical | its shadow drags him down through the planks | yes | sink | judges CHEAP |
| aurora | AURORA GLAIVE | mythical | 3 aurora curtains drop, he dissolves | yes | shatter | judges TOP 3/3; BEST OF* |
| starforge | STARFORGE BLADE | mythical | heats a step per hit (its own charge meter), melts through | yes | split | judges KEEP; BEST OF |
| mainmast | THE MAINMAST | calamity | rips out the mast, bats him away | yes | star | judges TOP 3/3; BEST OF* |
| worldanchor | THE WORLD ANCHOR | calamity | shadow grows, giant anchor drops, sea leaps | yes | star | judges KEEP; BEST OF |
| whale | THE WHALE | calamity | swings a breaching whale by the tail | yes | star | judges KEEP; BEST OF |
| horizon | THE HORIZON | calamity | lifts the sea line, ocean sweeps him | yes (no drawing: `null` art) | star | judges KEEP; BEST OF |
| mimic | THE MIMIC CHEST | calamity | coin-spitting chest swallows him, burps | yes | star | judges KEEP; BEST OF |
| frameblade | THE FRAME | calamity | tears the screen's top border off as a sword | yes | split | judges KEEP; BEST OF |
Note: "calamity" is a PROPOSED tier above mythical (m4 NOTES), not in the builder's rarity list.

### B. Builder weapons (the avatar maker's `weapon` slot; `P/shared/builder/data.js`; drawn on any figure, no own clip)
| id | name | rarity | look | own clip? | used by | verdict |
|---|---|---|---|---|---|---|
| rusty | Rusty Cutlass | common | cutlass | no | s1 treasure | none |
| pipe | Lead Pipe | common | mace/pipe | no | dojo anchorsmash | none |
| brasscut | Brass-Hilt Cutlass | uncommon | cutlass | no | s1 sender | none |
| pistol | Harbour Flintlock | uncommon | pistol stamp | no | (s2 draws its own pistol) | none |
| longblade | Moonwake Long Blade | rare | long blade | no | s1 lantern, still, moonwell | none |
| twin | Twin Gull Blades | rare | twin blades | no | s1 scissor, boomerang; dojo twincyclone, MAELSTROM | none |
| trident | Tide Trident | rare | staff/trident | no | dojo tridentpierce | none |
| gauntlets | Breaker Gauntlets | rare | claws/gauntlets | no | none found | none |
| cannon | Deck Cannon | epic | cannon stamp | no | none found | none |
| heavy | Stormcleaver | epic | heavy blade | no | s1 keel (KEEL BREAKER) | none |
| sunfang | Sunfang | legendary | long blade (hand-drawn) | no | dojo sunfangcleave | none |
| kingsbane | Kingsbane | legendary | heavy blade | no | none found | none |
| emberfang | Emberfang | mythical | long blade (hand-drawn) | no | none found | none |
| fang | Leviathan Fang | mythical | long blade | no | none found | none |

### C. Lane-added weapons (added at run time, no builder file touched)
| id | name | rarity | look | own clip? | file | verdict |
|---|---|---|---|---|---|---|
| s1rapier | Needle Rapier | legendary | long blade | yes: s1 needle (NEEDLEPOINT) | `SW/s1-blades/kit.js` (copies s3rapier, s5rapier in s3/s5 kits) | none |
| s1sickle | Gull Sickle | rare | scythe head on a rope pole | yes: s1 tether (GULL'S TETHER) | same | none |
| s1ribbon | Tide Ribbon | epic | segmented whip-sword | yes: s1 ribbon (TIDE RIBBON) | same | judges KEEP (ribbon in BEST OF) |
| m3heat0..3 | Forge Cutlass 0-3 | rare | one cutlass in 4 heat steps (swapped per hit) | yes: m3 smith (FORGE-APRON) | `SW/m3-hero-looks/m3_items.js:27` | none |
| (S2.draw) pistol, handCannon, harpoonGun, bomb, barrel | pixel props in the hand | none | flintlock / hand cannon / harpoon gun | yes: s2 quickdraw, deadeye, smokefan, recoil, harpoon, bombjuggle | `SW/s2-body-powder/kit.js:38-67` | judges TOP: smokefan |
| DAWNSPLITTER | reward blade | mythical | blade (shape kit) | yes: m6 sky_tear, ring_tower, constellation | `SW/m6-rewards/m6kit.js` | see REWARDS |
| UNDERTOW TRIDENT | reward trident | mythical | trident | yes: m6 sea_parts, card_flip | same | see REWARDS |

---

## OUTFITS & CLOTHING

### A. m3 hero looks: 13 outfits, each with its own showreel clip (`SW/m3-hero-looks/m3_outfits.js` 1-7, `m3_outfits2.js` 8-13; coat recipes `m3_items.js`)
All m3 items share ONE showreel (idle, dash, 3 cuts, kill, victory); the look is the only change. pay: EARNED (gold) or ROBUX (rainbow).
| id | name | rarity | pay | what it does | own clip? | verdict |
|---|---|---|---|---|---|---|
| sail | SAILCLOTH RIG | rare | earned | cape becomes a bellied sail on the dash | yes m3/sail | judges KEEP; BEST OF |
| lamp | LAMPLIGHTER'S OILSKIN | epic | earned | his lantern is the only light; kill relights the rail | yes | judges KEEP (1 TOP vote); BEST OF |
| bounty | BOUNTY COAT | legendary | earned | his wanted poster on the coat; kill stamps +500 | yes | judges CHEAP |
| chart | CHARTMAKER'S JACKET | rare | earned | belt compass projects a route; kill lands on X | yes | judges KEEP; BEST OF |
| clock | CLOCKWORK HARNESS | epic | earned | back gears spin faster per hit | yes | judges KEEP; BEST OF |
| ghost | SHROUD OF THE LOST CREW | legendary | earned | 3 small ghosts in the cape peek, cheer | yes | judges CHEAP |
| shark | FIN-BACK DIVESUIT | epic | earned | fin makes the deck act like water | yes | judges CHEAP |
| prism | ADMIRAL OF PRISMS | mythical | ROBUX | white coat, rainbow lining flares | yes | judges KEEP; BEST OF |
| coral | REEFGROWN PLATE | epic | earned | coral grows per hit, blooms at victory | yes | judges CHEAP |
| storm | SQUALL CAPTAIN'S COAT | mythical | ROBUX | pet cloud follows, throws a bolt at the kill | yes | judges KEEP; judges said it looks cheaper than free looks; BEST OF |
| mirror | MIRRORSCALE MAIL | legendary | earned | glints; kill bounces moonbeam into foe | yes | judges TOP 3/3; BEST OF* |
| bottle | BOTTLE-GARDEN PACK | rare | earned | tiny ship in a bottle on his back fires | yes | judges KEEP; BEST OF |
| smith | FORGE-APRON | rare | earned | cutlass heats a step per hit, cools in steam | yes (uses m3heat0..3) | judges KEEP; BEST OF |

### B. Builder clothing (avatar maker; no own clip; `P/shared/builder/data.js`)
| slot | id | name | rarity |
|---|---|---|---|
| hat | bandana | Tar-Stained Bandana | common |
| hat | straw | Deckhand's Straw Brim | common |
| hat | kepi | Harbour Guard Kepi | uncommon |
| hat | tricorn | Gull-Feather Tricorn | rare |
| hat | lure | Lantern-Jaw Hood | epic (lure moves) |
| hat | cloud | Stormcaller's Cocked Hat | legendary |
| hat | kraken | The Kraken's Regard | mythical (living) |
| hat | sunhat | Sun Admiral Bicorne | legendary |
| hat | krakencrown | Crown of the Deep | mythical |
| coat | salvager | Salvager's Shirt | common |
| coat | vest | Sailcloth Vest | common |
| coat | cuirass | Barrel-Stave Cuirass | common |
| coat | peacoat | Dockmaster's Peacoat | uncommon |
| coat | privateer | Privateer's Long Coat | rare |
| coat | coral | Coral-Grown Plate | epic |
| coat | tide | Tidewoven Greatcoat | legendary |
| coat | furnace | Furnace-Heart Harness | legendary |
| coat | flags | Coat of a Hundred Flags | mythical |
| boots | deckboots | Deck Boots | common |
| boots | sandals | Rope Sandals | common |
| boots | waders | Bilge Waders | common |
| boots | hobnails | Marine-Issue Hobnails | uncommon |
| boots | skimmers | Sand-Skimmer Wraps | rare |
| boots | crampons | Frostbite Crampons | epic |
| boots | chain | Anchor-Chain Greaves | legendary |
| boots | wake | Wake-Walkers | mythical |
Verdict for all: none. Pictures: `P/shared/builder/outfits.png`, `rarity.png`, `custom.png`. Export: `builder/export.js` (169 PNG; NOTES line 23).
Note: the LIVE Roblox game (`src/ReplicatedStorage/Data/Pools.lua` ~286-512) has 169 old gear pieces (Hat 30, Armor 50, Boots 27, Accessory 62); research doc section 1.3. Not pixel art.

---

## AURAS & FINISHES
| id | name | rarity | kind | what it looks like | own clip? | file | verdict |
|---|---|---|---|---|---|---|---|
| comet | COMET CREST | epic | m3 aura | hair crest streams embers when fast | yes m3/comet | `SW/m3-hero-looks/m3_auras.js` | judges KEEP; BEST OF |
| ink | INK BRUSH | legendary | m3 aura | calligraphy stroke follows the blade | yes | same | judges KEEP; BEST OF |
| gulls | GULL WAKE | rare | m3 aura | 3 gulls ride his slipstream | yes | same | judges CHEAP |
| steps | GILDED STRIDE | legendary | m3 aura | gold bootprints cool to bronze | yes | same | judges CHEAP |
| tide | TIDE RING | epic | m3 aura | ring at feet winds into a thrown wave | yes | same | judges KEEP; BEST OF |
| stars | STAR-CHART ECHO | mythical | m3 aura | constellations where he was | yes | same | judges KEEP; BEST OF |
| ribbon | PRISM RIBBON | mythical (ROBUX) | m3 aura | rainbow ribbon lags the sword hand | yes | same | judges KEEP; BEST OF |
| pulse | HEARTBEAT DECK | legendary | m3 aura | rings make planks hop | yes | same | judges KEEP; BEST OF |
| stitch | LIGHTNING STITCH | epic | m3 aura | pinned sparks stitched, kill zips shut | yes | same | judges KEEP; BEST OF |
| emberwake | Emberwake | rare | builder aura | flame | no | `P/shared/builder/data.js` (+ `auras.png`) | none |
| rimeveil | Rimeveil | rare | builder aura | frost | no | same | none |
| stormlash | Stormlash | epic | builder aura | storm | no | same | none |
| dunesong | Dunesong | epic | builder aura | sand | no | same | none |
| gloomtide | Gloomtide | legendary | builder aura | gloom | no | same | none |
| cinder | Cinderheart | legendary | builder aura | cinder | no | same | none |
| quake | Quakeglass | mythical | builder aura | quake | no | same | none |
| kindle | Kindlewing | mythical | builder aura | wings | no | same | none |
| gold / diamond / molten / ghost / frozen / flash / shadow | material FINISHES | none given | builder finish | any item or figure re-coloured as another material ramp ("free": `maker.js` line 5) | no | `P/shared/builder/maker.js`, picture `builder/finishes.png` | none |
These 7 finishes are the only existing "variant of the same item" mechanism (e.g. a molten or diamond blade = `m: 'f_molten'`).

---

## OTHER EQUIPMENT
| id | name | rarity | what | own clip? | file | verdict |
|---|---|---|---|---|---|---|
| fishhook | Lucky Fish Hook | common | trinket, neck | no | `P/shared/builder/data.js` | none |
| spyglass | Dented Spyglass | common | trinket, belt | no | same | none |
| cleaver | Cook's Cleaver Charm | uncommon | trinket, belt | no | same | none |
| bottles | Message-Bottle Bandolier | rare | trinket | no | same | none |
| lantern | Wrecker's Storm Lantern | rare | off-hand lantern (gold glow) | no | same | none |
| parrot | Parrot of Ill Omen | epic | shoulder | no | same | none |
| sharkjaw | Shark-Jaw Pauldron | epic | shoulder | no | same | none |
| compass | Compass That Points at Fear | legendary | belt | no | same | none |
| harpoon | Harpoon of the White Reef | legendary | on the back | no | same | none |
| sunaegis | Sun Aegis | legendary | shield-like trinket (hand-drawn) | no | same | none |
| shadow | The Borrowed Shadow | mythical | a lagging shadow copy | no | same | none |
| eqdrop | FROM THE SKY | legendary | m3 EQUIP SHOW: bundle drops in a rarity column, swung on | yes m3/eqdrop | `SW/m3-hero-looks/m3_equip.js` | judges KEEP; BEST OF |
| eqweave | WOVEN ON | legendary | m3 EQUIP SHOW: a gold seam rises, new coat below it | yes | same | judges CHEAP |
| eqmirror | THROUGH THE MIRROR | mythical (ROBUX) | m3 EQUIP SHOW: reflection already wears it, he steps through | yes | same | judges KEEP; judges said it looks cheaper than free ones; BEST OF |
Avatar maker gear slots (PEOPLE-NOTES): `PLAYER.gear = { hat, coat, boots, trinket, weapon, aura }`. Live fight cards have 4 SKILL slots: `SLOTN = ['WEAPON', 'STYLE', 'FRUIT', 'ULTIMATE']` (`slice2/slice.js:62`).

---

## SKILL CLIPS (by lane)
Every s-lane skill has a SHORT (`<id>S`) and FULL (`<id>F`) clip (s2: `<id>_s` / `<id>_f`); 73 skills = 146 clips. Any of them plays on the live page through `SPLIT` (`P/fight/lab/parts/p6-splitter/kit.js`, `SPLIT.play('s1/keelF', {...})`); hit/kill table for all 146 in p6 NOTES / `table.json`. "LIVE CARD" = in `CARD` of `slice2/slice.js`.

### s1 BLADES (`SW/s1-blades/blades_a.js`, `blades_b.js`) - the only lane that names a builder weapon
| id | name | rarity | weapon named | does | death | verdict |
|---|---|---|---|---|---|---|
| lantern | LANTERN SNUFF | legendary | longblade | cut in the dark, lanterns out | split/shatter (see code) | judges TOP 3/3; BEST OF*; LIVE CARD snuff |
| scissor | SCISSOR SNAP | epic | twin | X of light snaps shut | - | judges KEEP; BEST OF |
| keel | KEEL BREAKER | legendary | heavy (Stormcleaver) | slam, plank catapults him | - | judges TOP 3/3; BEST OF*; LIVE CARD keel |
| tether | GULL'S TETHER | rare | s1sickle | chain-sickle binds, spins him in | - | judges CHEAP; not in BEST OF |
| needle | NEEDLEPOINT | legendary | s1rapier | 7 pokes, anchor constellation | - | judges CHEAP (short and full); not in BEST OF |
| boomerang | BOOMERANG GULLS | rare | twin | thrown gull blades loop | - | judges CHEAP; not in BEST OF |
| still | STILL WATER | epic | longblade | sheath counter, catches his sword | - | judges KEEP; BEST OF |
| moonwell | MOONWELL | mythical | longblade | stabs the moon's reflection, moon halves fall | - | judges TOP 3/3; BEST OF*; LIVE CARD moon |
| treasure | TREASURE MARK | common | rusty | map route, X, chest bursts under him | - | judges KEEP; BEST OF |
| ribbon | TIDE RIBBON | epic | s1ribbon | whip-sword wraps, snaps | - | judges KEEP; BEST OF |
| sender | RETURN TO SENDER | rare | brasscut | bats a cannonball back, ship sinks | - | judges CHEAP; not in BEST OF |
(s1 death kinds in code: 8 shatter, 6 split, 7 star across both files; per-item mapping not extracted: unclear, see `death:` in the two files.)

### s2 BODY & POWDER (`SW/s2-body-powder/items1-3.js`) - fists, kicks, guns, bombs
| id | name | rarity | does | verdict |
|---|---|---|---|---|
| kegkick | KEG KICK | common | kicks the deck's barrel | judges TOP 2/3; BEST OF* |
| drumroll | DRUMROLL KNUCKLES | epic | accelerating punch barrage | judges CHEAP |
| anchorheel | ANCHOR HEEL | rare | axe kick, shadow first | judges CHEAP |
| riptide | RIPTIDE THROW | epic | counter + throw | BEST OF |
| mastkick | MAST RICOCHET | rare | kicks off the mast | BEST OF |
| tollpalm | TOLLING PALM | rare | delayed shock in 3 slices | judges CHEAP |
| quickdraw | QUICKDRAW | common | flintlock hip shot | BEST OF |
| deadeye | DEADEYE | epic | slow aimed shot | BEST OF |
| smokefan | SMOKE FAN | rare | six shots, smoke wall | judges TOP 3/3; BEST OF*; LIVE CARD smoke |
| recoil | RECOIL ROCKET | epic | hand cannon recoil | judges TOP 1 vote; BEST OF |
| harpoon | HARPOON REEL | rare | harpoon gun pulls him in | BEST OF |
| bombjuggle | BOMB JUGGLE | legendary | 3 fused bombs, a dud | BEST OF |
| powdertrail | POWDER TRAIL | rare | fuse line to a keg | BEST OF |
| powderfist | POWDER FIST | epic | knuckle blasts | BEST OF |
| barrelbowl | BARREL BOWL | rare | barrel bowls 3 foes | BEST OF |
| bola | CHAIN-SHOT BOLA | common | binds legs, topples | judges CHEAP |
| skyfire | SKYFIRE SALUTE | mythical | foe becomes the firework | judges TOP 3/3; BEST OF*; LIVE CARD sky (ult) |

### s3 ELEMENT FRUITS (`SW/s3-element/elements_a.js`, `elements_b.js`) - no weapon (palm)
| id | name | element, rarity | does | verdict |
|---|---|---|---|---|
| wire | LIVE WIRE | storm, epic | spark runs puddle to puddle | BEST OF; LIVE CARD wire |
| forge | FORGE FLOOR | magma, legendary | seams glow, lava pool | judges TOP 2/3; BEST OF*; LIVE CARD forge |
| ice | BLACK ICE | frost, rare | deck mirror, ice block | BEST OF |
| bilge | BILGE FLOOD | tide, epic | flood, whirlpool | BEST OF |
| hourglass | HOURGLASS | sand, legendary | hourglass forms round him | judges TOP 3/3; BEST OF* |
| smoke | SMOKE DOUBLES | smoke, epic | fake-out copies | BEST OF |
| lighthouse | LIGHTHOUSE | light, legendary | hand beam searches, locks | judges TOP 2/3; BEST OF*; LIVE CARD beacon |
| quake | ROLLING DECK | quake, legendary | deck rolls like a wave, ship tilts | judges TOP 2/3; BEST OF* |
| pressure | PRESSURE | gale, common | inhale/exhale | judges CHEAP |
| lodestone | LODESTONE | iron, rare | nails fly to him, anchor drops | BEST OF |

### s4 STRANGE FRUITS (`SW/s4-strange/s4a-c.js`) - no weapon
| id | name | rarity | does | verdict |
|---|---|---|---|---|
| bubble | BUBBLE BELL | common | bubble catches him | BEST OF |
| porthole | PORTHOLE | rare | fist from linked holes | BEST OF |
| inkwell | INKWELL | rare | drawn shark comes alive | not in BEST OF |
| bottle | SHIP IN A BOTTLE | rare | shrunk into a bottle | BEST OF |
| glass | LOOKING GLASS | epic | reflection strikes | BEST OF |
| rigger | RIGGER'S HAND | epic | barrels as puppets | BEST OF |
| shade | LANTERN SHADE | epic | shadow peels off, strikes | judges TOP 3/3; BEST OF* |
| weight | DEADWEIGHT | legendary | gravity presses him through deck | BEST OF |
| page | FOLDING PAGE | legendary | folded into a paper crane | BEST OF |
| dice | LOADED PIP | legendary | dice roll the hit count | BEST OF |
| spring | BACKSPRING | mythical | clip rewinds, stored hits | judges TOP 3/3; BEST OF* |
| seam | SEAM RIPPER | mythical | zip opens the picture | BEST OF |

### s5 BEAST FRUITS (`SW/s5-beast/beasts_a-c.js`) - hero changes shape (THE BITE cue)
| id | name | rarity | does | verdict |
|---|---|---|---|---|
| kraken | KRAKEN GRIP | epic | tentacles under the planks | judges TOP 3/3; BEST OF* |
| tbird | THUNDERBIRD | legendary | climbs to the moon, dives as bolt | BEST OF |
| crab | CRAB GUARD | rare | shell counter, claw snap | BEST OF |
| serpent | SEA SERPENT | epic | path through the sea | BEST OF |
| pack | WOLF PACK | epic | five wolves | BEST OF |
| whale | WHALE FALL | legendary | whale lands, deck floods | BEST OF |
| snap | SNAP CLAW | rare | delayed bubble bang | judges CHEAP |
| puffer | PUFFER BOUNCE | common | inflate, pinball | judges CHEAP |
| angler | ANGLER LURE | legendary | lure in the dark, chomp | judges TOP 2/3; BEST OF* |
| shark | SHARK DECK | epic | fin in the planks | BEST OF |
| chimera | CHIMERA SHIFT | mythical | crab, bird, whale chain | judges TOP 3/3; BEST OF* |
| squid | INK SQUID | epic | world turns to ink | judges CHEAP (cell 23); not in BEST OF |

### s6 ULTIMATES (`SW/s6-ultimates/s6a-d.js`) - all mythical, own cut-in, break the game's own frame and mend it
| id | name | does | verdict |
|---|---|---|---|
| wide | WIDESCREEN CRUSH | letterbox bars crush him | judges CHEAP; not in BEST OF |
| horizon | HORIZON CUT | cut slides the picture | BEST OF |
| glass | FOURTH WALL | foe hits the screen glass | judges TOP 2/3; BEST OF* |
| wrap | WORLD WRAP | screen edges are a portal | BEST OF |
| day | FULL DAY | a whole day in a second | judges KEEP (cell 9); BEST OF |
| tear | TORN PAGE | page ripped | BEST OF |
| orbit | ORBIT | camera to planet scale | judges TOP; BEST OF* |
| reel | LAST REEL | old film burns | BEST OF |
| bits | BIT CRUSH | resolution crush | BEST OF |
| comic | SPLASH PAGE | comic page cut-in | BEST OF |
| bash | BUTTON BASH | HUD buttons drop on him | BEST OF |
(s6 cells run short/full per item, so judges' cell 5 = FOURTH WALL short (TOP 3/3) and cell 13 = ORBIT short (TOP 2/3), as data.js marks them.)

### DOJO skill library (`P/fight/lab/dojo/skills.js`; clips `skill/<id>`; strips `dojo/strips/skill_<id>.png`)
| id | name | slot | rarity | weapon named | does | verdict |
|---|---|---|---|---|---|---|
| galestep | GALE STEP | style | common | - | dash through, late cut | none |
| anchorsmash | ANCHOR SMASH | weapon | common | pipe | overhead leap smash | none |
| embershot | EMBER SHOT | fruit | common | - | palm fireball | none |
| risingdragon | RISING DRAGON | style | rare | - | uppercut, spike | none |
| tridentpierce | HARPOON PIERCE | weapon | rare | trident | chain hook, he splits | none |
| frostbloom | FROST BLOOM | fruit | rare | - | ice pillars, shatter | none |
| miragerush | MIRAGE RUSH | style | epic | - | 3 outline clones | none |
| twincyclone | TWIN CYCLONE | weapon | epic | twin | six spinning cuts | none |
| shadowmaw | SHADOW MAW | fruit | epic | - | pool swallows him (sink) | none |
| thousandpetals | THOUSAND PETALS | style | legendary | - | bloom scene, 8 cuts | none |
| sunfangcleave | SUNFANG CLEAVE | weapon | legendary | sunfang | giant blade drops from the sky | none |
| stormcall | STORM CALL | fruit | legendary | - | 4 walking bolts | none |
| (LIB) leviathan | ABYSS LEVIATHAN | fruit | mythical | - | own cut-in, leviathan wave | none |
| eclipse | ECLIPSE | fruit | mythical | - | moon eclipse, 12 cuts, stars | none |
| master | MAELSTROM BREAKER | MASTER | master | twin + tide fruit | evolved Tide Breaker | none (one dojo judge pass 78) |
Dojo base clips (winners): light/b, sword/e, fruit/e, death/kinds (star, split, shatter), crit/a, overkill/b (INK FREEZE), assist/b, ult/e (THE SEA RISES), ultshort/e, boss/a, farm/w (`dojo/clips.js`, `clips2.js`).
OWNER 131: "I cant remember the dojo or saying I love it." (The task brief called the dojo "the clips the owner loved": that is wrong per entry 131.)
What he DID love is the first LAB toy, animlab (`P/fight/lab/animlab/`; copied into `dojo/labclips.js` as `<clip>/lab`): light, sword, fruit, ult (TIDE BREAKER), ultshort, assist, farm, old.
OWNER 74: "also I love the LAB toys animatons, they are genuinely incredible, but if it can get EVEN an upgrade that would be amazing, I love the variation of the different kinds, and the Tidebreaker (nr 4) was the most memorable one."

### m5 CREW jobs (18 clips; `SW/m5-crew/m5_jobs.js`, `m5_more.js`) - crew skills that feed the loot chain
oro_shot (epic, judges TOP 1 vote; BEST OF), brakka_patch (rare, CHEAP), sorrel_toss (rare, CHEAP), tide_tempo (epic, TOP 2/3; BEST OF*), hale_revive (rare, CHEAP), pim_warn (epic, BEST OF), quill_kick (rare, CHEAP), wren_glint (rare, CHEAP), quill_pick (rare, CHEAP), crew_relay (epic, BEST OF), crew_wave (legendary, TOP 3/3; BEST OF*), wren_tilt (epic, BEST OF), pim_catch (legendary, BEST OF), tide_sea (legendary, BEST OF), oro_break (legendary, TOP 3/3; BEST OF*), brakka_winch (epic, BEST OF), crew_hire (epic, CHEAP), crew_night (legendary, BEST OF). Verdicts = judges.

### Live page now (`slice2/slice.js` CARD): keel, smoke, moon, sky (ult), snuff, wire, beacon, forge = 8 swarm clips on cards. Card art: `slice2/hud-card-<key>.png` (also wolves, whale exist).

---

## RARE DEATHS

### A. slice2 rare deaths, 8 (`P/fight/lab/slice2/deaths.js`, `EXT.death`; demo `deaths-demo.html`; unpublished, not seen by him per SHELF)
Picked by cause: crit 50 %, overkill 70 %, last of wave 100 %, plain 3 %; never a boss; never two within 2500 ms; 500-900 ms each.
| key | name | cause | ms | looks like | own clip? | verdict |
|---|---|---|---|---|---|---|
| cut | CLEAN CUT | crit | 800 | blade line, upper half slides off, turns over | yes (EXT.death, strip `d-strip-1.png`) | none |
| shatter | FROST SHATTER | crit | 820 | white-blue, 16 pieces fall and bounce | yes (`d-strip-2`) | none |
| pin | PINNED | crit | 760 | blade sliver holds him on his toes, folds | yes | none |
| launch | OVER THE RAIL | overkill | 900 | spinning arc over the rail, splash | yes | none |
| punt | PUNTED | overkill | 900 | straight up off the top, hat floats down | yes | none |
| last | THE LAST ONE | last | 900 | ring, spin, to knees, falls back (slow-mo 0.3 for 350 ms) | yes | none |
| bones | BONE PILE | plain | 850 | POP, bone pile, hat on skull, jaw clacks | yes | none |
| balloon | BALLOON | plain | 880 | inflates, zips away in loops | yes | none (NOTES: reads more "shrinks" than balloon) |

### B. Other death kinds already in code
| id | name | where | looks like | verdict |
|---|---|---|---|---|
| star, split, shatter, sink, pop, bounce, lab | dojo death kinds | `P/fight/lab/dojo/engine.js` | star twinkle / two halves / blocks / sinks through deck / (pop, bounce lost tournament) | none |
| overkill/b | INK FREEZE | `dojo/clips2.js` | world freezes to paper and ink, OVERKILL word | none (dojo judge 82) |
| launch | (engine) | used by m4 clips | foe flies off (fall distance) | none |
| OVERBOARD / WASH AWAY / BURST / FLOP | m1 family death verbs | `SW/m1-enemies/m1kit.js` | Tarbacks punted over rail; Brinebound melt into puddle; Tick Court head on a spring, gears; Gillfolk turn into a fish and flop | judges per enemy (m1) |
| statue | GOLDEN STATUE (legendary, earned) | `SW/m3-hero-looks/m3_finish.js` (m3 "finish" = a kill finisher) | foe turns gold, bursts into coins | judges KEEP; BEST OF |
| bell | THE TOLLING BELL (rare) | same | bell drops, one coin left | judges KEEP; BEST OF |
| bottled | MESSAGE IN A BOTTLE (epic) | same | foe sucked into a bottle, over the rail | judges CHEAP |
| sign | SIGNATURE CREST (legendary) | same | cut writes his crest in the air | judges KEEP; BEST OF |
| prismkill | PRISM SHATTER (mythical, ROBUX) | same | crystal foe, six gems to the counter | judges KEEP (1 TOP vote); BEST OF |
| gulp | THE SEA TAKES HIM (mythical) | same | giant fish gulps the flying foe | judges KEEP (1 TOP vote; "GULP" text frame called cheap); BEST OF |
| poster | CASE CLOSED (epic) | same | wanted poster stamped, torn | judges KEEP; BEST OF |
| firework | SKY FIREWORK (mythical, ROBUX) | same | foe fired up, rainbow firework, coins | judges TOP 3/3; BEST OF* |
| p5 finishers (20) | MARK / TRIGGER / PAYOUT rules on swarm clips | `P/fight/lab/parts/p5-finishers/` | e.g. KEEL (gold cracked bar + card fires itself), SEGMENT CLEAVE (boss segment snaps off), LAST LIGHT | none (its own TOP 3: keel, segment cleave, lantern snuff) |

---

## REWARDS / DROP LOOKS
| id | name | rarity | what it looks like | own clip? | file | verdict |
|---|---|---|---|---|---|---|
| ink_spill | INK SPILL (item BLOOMHEART FRUIT) | mythical | world loses colour, fruit paints it back | yes m6/ink_spill | `SW/m6-rewards/m6_myth_a.js` | judges CHEAP |
| sky_tear | SKY TEAR (DAWNSPLITTER blade) | mythical | sky rift, blade descends a beam into his hand | yes | same | judges TOP 3/3; BEST OF* |
| sea_parts | THE SEA PARTS (UNDERTOW TRIDENT) | mythical | sea splits, pillar lifts trident | yes | same | judges KEEP; BEST OF (lane NOTES: WEAK) |
| moon_break | THE MOON BREAKS (STARWARD COMPASS) | mythical | moon climbs colours, cracks, meteor | yes | same | none in lists; not in BEST OF |
| ring_tower | RING TOWER (DAWNSPLITTER) | mythical | stacked glowing rings | yes | same | judges CHEAP |
| heartbeat | HEARTBEAT (BLOOMHEART FRUIT) | mythical | pulse beats, tunnel vision, pink blow-open | yes | `m6_myth_b.js` | judges TOP 3/3; BEST OF* |
| lanterns_out | LANTERNS OUT (STARWARD COMPASS) | mythical | each step blows out a lantern, crew cheers | yes | same | judges CHEAP |
| card_flip | THE WORLD FLIPS (UNDERTOW TRIDENT) | mythical | whole screen turns like a trading card | yes | same | judges TOP 3/3; BEST OF* |
| constellation | CONSTELLATION (DAWNSPLITTER) | mythical | stars draw a blade | yes | same | judges CHEAP |
| egg_hatch | THE EGG HATCHES (TIDE WYRMLING pet) | mythical | egg cracks per colour, pet on his shoulder | yes | same | judges CHEAP |
| h_fireworks | FIREWORK SALUTE (haul, 5 drops) | legendary | drops fired from deck cannon as shells | yes | `m6_haul.js` | judges KEEP; BEST OF |
| h_net | HAUL THE NET | epic | net winched from the sea, drops sorted | yes | same | judges CHEAP |
| h_cards | CARD FAN | legendary | 5 cards flip, last flips gold | yes | same | judges KEEP; BEST OF |
| h_pinata | BEAT THE SACK | legendary | combo hits burst a hanging sack | yes | same | judges KEEP; BEST OF |
| h_keg | TAP THE KEG | epic | coin stream from a keg | yes | same | judges CHEAP |
| (kit) | orb by rarity, rarity column, honest climb, sack, chest, coin, kite, name plate | all | loot pieces | used by m5/m6 | `SW/m5-crew/m5kit.js`, `SW/m6-rewards/m6kit.js` (`climbPlan`, `finale`, BOOK tile) | none |
| m5 loot jobs | oro_shot (upgrade a drop by a shot), oro_break (blow open a chest), pim_catch (save a falling legendary), wren_glint (hidden hatch, chest climbs to epic), quill_pick, quill_kick, brakka_winch, tide_sea, crew_relay, crew_night | various | crew changes what drops or how it arrives | yes | `SW/m5-crew/` | judges, see SKILL CLIPS m5 |
| p5 payouts | coins x2, refill orb, gem to bag, heal, LEVEL UP, STOLEN x2, chest ELITE DOWN, segment purse | - | what a finisher pays, flies to where it is kept | yes | `P/fight/lab/parts/p5-finishers/p5kit.js` (`P5K.PAY`) | none |
Rarity colours in use: grey, blue, purple, gold, mythical PINK (m6 rule: pink always shows before the item). Gear concepts add uncommon green and a "secret" white (`make_concepts.py` RAR).

---

## GEAR-PAGE CONCEPTS (8 rough stills, stand-in figures, not final art; `P/gear/lab/concepts/c1..c8.png`, sheet `concepts.png`, maker `make_concepts.py`; from `docs/research/2026-12-14-character-and-equipment.md`)
| id | name | what the still shows (my one line) | verdict |
|---|---|---|---|
| c1 | THE CAPTAIN'S CABIN | cabin with windows; new hat over a chest in a light beam ("NEW! tap the chest"), rest "drops to THE HOLD", a mannequin "WORN", a "TEMPER" furnace, 4 stat icons with arrows | none |
| c2 | THE MIRROR | plain hero beside a gold mirror whose reflection wears the full new set ("THE MIRROR SHOWS YOU IN IT"), "best 3" hats, "tap the mirror: step through" | none |
| c3 | THE ARMOURY WALL | wall of pegs, most empty, rarity-coloured hats/boots, "61 / 169 FOUND", "tap a peg: it flies on" | none |
| c4 | THE FORGE | purple hat on an anvil in a glowing ring, smith with hammer, "hit on the glow: MASTER STRIKE", "3 of 5 notches" (= an UPGRADE show, design only) | none |
| c5 | TWO OF YOU | worn hero vs flaming new-gear hero, each hitting a training post, "no numbers: watch who hits harder" | none |
| c6 | THE WANTED POSTER | big WANTED poster of the geared hero with 4 of 5 stars, "saved looks" posters, "new gear = new poster, more stars" | none |
| c7 | THE QUARTERMASTER'S SCALE | scale: WORN pan vs heavier NEW pan, shop shelves of coloured hats with "restock" clock, "the heavy side wins: tap to wear" | none |
| c8 | THE DECK HOIST | new gear hoisted "up from the hold" in a crate on deck, hero in flames, "the crew reacts" | none |
Stat icons in the stills: fist, heart, boot, four-point star (the research doc's MIGHT, GUTS, SPEED, CRIT). Owner verdict on these 8: none found. The research doc proposed concepts 2 and 5 as the two to build (redesign NOTES line 1510).

---

## Links already present
Weapons whose own clip already shows a special death or finisher:
- split (cut in two): cleaver, piston, quill (splits along the written ink line), starforge (melts through), frameblade. Matches slice2 `cut` (CLEAN CUT).
- shatter: fanfold, hourglass, starglass (he falls into the sky as stars), watcher, aurora (dissolves into the curtains' colours). Matches slice2 `shatter` (FROST SHATTER).
- launch / over the edge: belaypin (topples), compass, boardaxe, skysail, figurehead (flipped over the hero), belltoll, oar (sent over the rail, tiny splash on the horizon). Matches slice2 `launch` (OVER THE RAIL) / `punt`.
- sink: shadowspear (dragged down through the planks; uses the engine's sink death).
- own unique ends (star death underneath): mimic (chest swallows him, burps coins), whale (batted to the horizon), worldanchor (crushed, sea leaps), comet (crater), lodestone/clamshell (coins / pearl to your purse), mainmast (batted to the horizon).
- m3 FORGE-APRON (outfit) carries its own weapon (m3heat0..3) whose look changes per hit; m4 STARFORGE does the same on a weapon. Two existing "the item changes during the fight" mechanics.
- m3 finishes (statue, bell, bottled, sign, prismkill, gulp, poster, firework) are already kill finishers sold as items (3 ROBUX: prismkill, firework, and eqmirror/prism/storm/ribbon among looks).
Skills that already name a weapon:
- s1: lantern, still, moonwell -> longblade (Moonwake Long Blade); scissor, boomerang -> twin (Twin Gull Blades); keel -> heavy (Stormcleaver); tether -> s1sickle; needle -> s1rapier; treasure -> rusty; ribbon -> s1ribbon; sender -> brasscut.
- dojo: anchorsmash -> pipe; tridentpierce -> trident; twincyclone -> twin; sunfangcleave -> sunfang; MAELSTROM BREAKER -> twin + tide fruit.
- s2: quickdraw/deadeye/smokefan -> pistol (S2.draw); recoil -> hand cannon; harpoon -> harpoon gun; bombjuggle -> bombs (lane-drawn, not builder items).
- m6: DAWNSPLITTER and UNDERTOW TRIDENT are reward weapons with reveal clips but no fight clip.
- s3, s4, s5, s6 name no weapon (fruit casts / beast shapes; s6 passes `sword: 1` only).
Live today: 4 of the 8 live cards use weapon skills from s1 (keel = Stormcleaver, snuff and moon = Moonwake Long Blade) and s2 (smoke = pistol).
The m4 NOTES rule, copied in full (`SW/m4-weapons/NOTES.md`):
> Rarity = how much the weapon is allowed to change:
> - common: the enemy's REACTION.
> - rare: one mechanical trick.
> - epic: the weapon changes shape or moves its wielder.
> - legendary: the weapon changes the scene.
> - mythical: the weapon is alive, with its own cut-in.
> - CALAMITY: a PROPOSED tier above mythical, made of the world itself. It is shown in white on black, and its impact is a paper-and-ink beat.

---

## Counts
| kind | items | with own clip | in BEST OF (gold favourites) |
|---|---|---|---|
| Weapons: m4 | 36 | 36 | 21 (3: comet, aurora, mainmast) |
| Weapons: builder | 14 | 0 (5 are named by skill clips) | 0 |
| Weapons: lane-added (s1 3, m3 heat 4, s2 props 3, m6 reward 2) | 12 | all appear in clips | s1ribbon, smokefan via their skills |
| Outfits: m3 | 13 | 13 | 9 (1: mirror) |
| Clothing: builder hats 9, coats 9, boots 8 | 26 | 0 | 0 |
| Auras: m3 9 + builder 8 | 17 | 9 | 7 (0) |
| Finishes: builder materials | 7 | 0 | 0 |
| Other equipment: builder trinkets 11 + m3 equip shows 3 | 14 | 3 | 2 (0) |
| Skill clips: s1-s6 | 73 skills / 146 clips | all | 59 skills (17 gold) |
| Skill clips: dojo library + base clips | 15 + 11 | all | 0 (not in BEST OF) |
| Skill clips: animlab (the one he loved) | 8 | all | 0 |
| Crew job clips m5 | 18 | 18 | 11 (3) |
| Rare deaths: slice2 | 8 | 8 | 0 (built after BEST OF) |
| Death kinds / verbs elsewhere: dojo 7 + ink freeze 1 + m1 verbs 4 | 12 | yes | m1 lane 14 enemies in BEST OF |
| Kill finishes m3 | 8 | 8 | 7 (1: firework) |
| Rewards m6 | 15 (10 reveals + 5 hauls) | 15 | 7 (3: sky_tear, card_flip, heartbeat) |
| Gear-page concepts | 8 | 0 (stills) | 0 |
BEST OF total: 145 items, 34 gold favourites (`P/lab/swarmbest/data.js`; also m1 14 and m2 8 not counted above).

## Gaps (what he asked for in 136 / 68 that does not exist yet)
- RARITY on equipment: EXISTS as a label (builder items common..mythical incl. uncommon; m3/m4 items; m4 rule per rarity). Missing: a "secret" tier is only in the concepts' colour table and the research doc; "calamity" is only proposed in m4. No single rarity list agreed across builder, m4, concepts.
- INSERTS / SOCKETS: nothing found in any lane, the builder or the research doc. None.
- UPGRADES: design only. Research doc 4.5 proposes TEMPER (5 notches), RE-STAMP, AWAKEN; concept c4 THE FORGE shows "3 of 5 notches"; the live Roblox data has 14 "Enchanted" boss twins (2 % drop). In the pixel work only two in-fight heat-step looks exist (m3 smith, m4 starforge). No upgrade page, no upgrade clip, no data field.
- NUMBERED COPIES ("#3158 best sword", entry 136; "#312 sword in the world", entry 68): nothing built, no field, no drawing, no plan beyond his two messages.
- "A chance to differ from other people's stuff" (136): the only variant mechanism is the builder's 7 material finishes (gold, diamond, molten, ghost, frozen, flash, shadow). No random rolls on an item.
- Weapon -> rare death link: not wired. slice2 deaths pick by CAUSE only (crit / overkill / last / plain); no item field. m4 clips already end in matching death kinds (see Links).
- Builder weapons have no clip of their own; m4 weapons have clips but are not builder items (`RIG.ITEMS`) and not in `PLAYER.gear`. The two weapon sets are separate.
- Hats / boots / trinkets: no item has its own clip (only m3 coats, auras, finishes, equip shows do).
- Drops: no drop table in the pixel work. Loot looks (m5, m6, p5 payouts) exist; what drops where does not.
- 3D: `docs/redesign/v3/figures/` holds whole crew figures only (swordsman, navigator, sniper: .blend/.glb with their own weapons modelled in). No separate equipment models. History only (game moved to pixel art).
- Unclear items: s1 per-skill death kind; m4 mop death; per-cell single TOP votes in s6.
