# Round 266 (boss designer, Opus 5.5, 2026-12-17): MORAY animated, four more sea bosses, the wiring plan
Brief: `docs/briefs/266-ROUND.md`. MOCKUP content: none of it is in the game. Nothing in slice2/ or src/ was edited, and nothing was published.

## 1. GRANDMOTHER MORAY animated on the real deck (`films/`)
The model is posable: `moray2.py build(pose)`. Pose keys: head position and tilt, jaw, the SECOND JAW with its target, lantern glow, eyes, coils.
The pipeline is `anim_moray.py`: the same as the Bishop's, with the boss sculpted at 15 fps and the composite at 30 fps. The scene is the fight page's captured layers, the crew's idle, and the Warden in the desk cut.

| clip | ms | what happens |
|---|---|---|
| `moray-idle-16x9.mp4` | 3600 | her neck sways, the jaw breathes, the lantern in her throat pulses, the coils swell, the tail tip curls |
| `moray-attack-16x9.mp4` | 3000 | THE DART: she coils back, the whole body shoots 112 px across the deck and the jaws snap shut on the captain (hit-stop, flash, the hit runs down the line), then she slides back |
| `moray-gimmick-16x9.mp4` | 5600 | THE SECOND JAW: she rears, the lantern flares, a fleshy second jaw shoots out of her throat, clamps the captain and DRAGS him toward her; then a card's cut lands on her glowing throat (white then gold bars, a flash), she flinches and lets go, the captain falls and tumbles home, and the lantern dims one step |
| `moray-defeat-16x9.mp4` | 5200 | white hits, she thrashes and collapses onto the deck, her eyes go out, she COUGHS UP THE LANTERN (it rolls out across the deck, still lit), then slithers back over the side; the lantern stays on our deck (the twist, and a loot moment) |
| `moray-tiktok-9x16.mp4` | ~14.7 s | 1080x1920, 5 px per art px; she fills the frame and the captain and WREN are visible. The sequence is idle, the dart, the second jaw, the defeat |

Strips: `films/strip-moray-<clip>.png` (every unique pose) and `films/strip-moray-tiktok-9x16.png`.
I looked at every strip and at the key frames full size. **Weak points:**
- In the desk cut, the dragged captain passes BEHIND the Harbour Warden, who stands in the way. The Warden is a scale reference here, not part of the fight.
- The crew have no hurt or struggle poses (idle frames are moved).
- The card's cut is an effect, not a real card clip.

## 2. Four more sea bosses, as stills (the Bishop way)
Each is a sea creature first, with one story light, one focal glow, and a gimmick that maps onto the fight engine. The rule-by-rule mapping is in WIRING.md section 5.

| board | boss | story light / focal glow | gimmick |
|---|---|---|---|
| `board-snapjaw.png` | OLD SNAPJAW: an alligator snapping turtle with a ship's cannon grown into its shell | pink lure on its tongue / gold star-pupil eyes | THE SHELL: immune every third move, heals; a card BREAKS it, and the open beak takes x2 |
| `board-lionfish.png` | THE RED REGENT: a lionfish standing on its fan fins | violet venom in its crown tips / red-gold eyes | THE CROWN: in stage 2, hits on it prick back for 20%; a card flattens the crown; stage 3 = spines at all three |
| `board-narwhal.png` | OLD LANCE: a century-old narwhal with three ships' planks threaded on its tusk | the ice-blue spiral of the tusk / one pale eye | THE LANCE: a visible 3-move charge, then it charges through the line; a card in the glow breaks it, and he is OPEN for 2 s |
| `board-isopod.png` | THE TRENCH KNIGHT: a giant deep-sea isopod | teal light leaking from the seams between its plates / black compound eyes ringed in gold | THE ROLL: curls up (immune), rolls through the line, lands belly up: OPEN x2 for 2 s |

Each design got one or two iterations, and the files hold each final:
- SNAPJAW: bigger, and the pink flood toned down.
- REGENT: bands that follow the body, scaled into the height band.
- LANCE: the floating head joined to a rearing body, a shorter and thicker tusk.
- TRENCH KNIGHT: the seams now show, the light toned down, the front claws raised.

All four sit on the 2-px grid, are 122-171 art px tall, and use the shared outline. The honest WEAK line for each is on its board.

## 3. `WIRING.md`
- What the fight already does with a boss.
- The WARDEN contract a boss module must implement.
- The one engine change: a boss table instead of the hard-coded Warden.
- How the art gets in: baked pose atlases plus a JS sprite-boss player, because our sculpt renderer is offline Python.
- The concrete plan for the BISHOP as the sea-2 boss: his moves mapped onto the engine's four slots, and THE TIDE as a rule with BREAK THE CHAIN as the counter, in 5 checked steps.
- The other five gimmicks as engine rules.

## 4. MORAY: LANTERN BURN (owner entry 271: "can it like use some magic to burn us in green burn")
`films/moray-burn-16x9.mp4` + `films/strip-moray-burn.png` (4.6 s, desk only, no TikTok cut). The rig got one new key, `ghost`: the lantern and its light turn from amber to ghost-green.
- **0-600:** she rears. The lantern in her throat flares ghost-green and lights her neck and the deck green.
- **650-1650:** she breathes a stream of GREEN GHOST-FIRE that sweeps down the line: the captain, then WREN, then SORREL.
- **The burn:** each crew mate catches green flames with green smoke rising, and a green burn mark scorches the planks under them. The burn TICKS: each one flashes green every 500 ms.
- **2700, A CARD HITS THE LANTERN:** a white-then-gold cut lands on her throat, with a flash and a shake. She flinches, and the fire goes out on all three in a puff of steam. The lantern goes back to a dim amber. The burn marks stay.
- **As a fight rule:** a burn ticks on everyone caught, until a card lands on the lantern (her OPEN window right after the breath).
- **Weak points:**
  - The stream passes through the Warden (who is there only as a scale reference).
  - The tick has no numbers.
  - The flames are flat green triangles over the crew's idle frames (no burning poses).
