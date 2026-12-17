# BISHOP UNDERTOW v2: the still, the animation, and two new sea bosses (Opus 5.5, 2026-12-16 to 17)

The owner's verdict (entry 239): "bishop undertow looks like he could be in the game, gravekeel doesnt look like the game, nor does it make sense like any sea thing at all".
GRAVEKEEL is rejected and not touched again. OLD GRUDGE is dropped. Everything below is MOCKUP content: none of it is in the game.

## 1. The v2 still: `board-bishop-v2.png`
A sea creature first, a priest second. These are the fixes from my own weak list:
- **Silhouette:** two great tentacles rise behind him and six spill from under the hem across the deck, so the plain triangle is gone. The black-fill test now reads "squid creature".
- **Crook and censer:** the crozier is held out and the censer hangs clear of the body.
- **Sleeve end:** a flared cuff with tentacle fingers wrapped round the staff. The round ball is gone.
- **Gold:** the comb-like gold hem is gone. Only a thin gold trim runs down the cope's edge.
- **Mitre:** it is the squid's own diamond fin, over a shaded mantle with spots (a superellipse with p = 1.35).
- **Kept:** the green censer light from below (it now reaches the mantle and beard), the gold W-pupil eyes, the colours, the scale (0.86, about 170 art px) and the 2-px grid.

Model: `bishop2.py`, `build(pose)`. The pose keys are:
- `t`: drives the idle waves.
- `breath`, `lean`, `raise_`.
- `staff`: the crozier's angle about the hand.
- `sway`: the censer's pendulum.
- `chain`: how far the chain lashes out.
- `grab` with `gx`, `gy`: a beard tentacle reaches a target and coils round it.
- `sink`, `light`, `eyes`: the defeat.
- `extra`: canvas room for long reaches.

## 2. The animation on the real deck: `films/`
The scene is the fight page's own sky, enemy ship, mast and deck layers, plus SORREL, WREN and the captain in their 12-frame idle. All of it was captured read-only from slice2 (`deck-capture.js`, pixel-identical to the earlier capture). In the desk cut, the Harbour Warden stands at his live 2.6x. Everything is on the 2-px grid. The boss is re-sculpted from his pose at 15 fps (pixel-art timing). Effects, crew and water run at 30 fps.

| clip | ms | what happens |
|---|---|---|
| `idle-16x9.mp4` | 4000 | breathing, the censer swaying, every tentacle curling on its own phase, the raised hand flexing |
| `attack-16x9.mp4` | 3200 | 0-650 wind-up (crozier back, censer swung behind him), 650-850 the swing (the chain LASHES out 46 px at the crew), 850 impact + 100 ms hit-stop, green flash (one frame pair), rings in the air and on the deck, the hit runs down the line (captain, then WREN, then SORREL: white flash + knockback), then a damped pendulum recovery |
| `gimmick-16x9.mp4` | 8000 | three SLAMS (crozier down, the censer strikes the deck in front of him); after each the tide rises one step up our deck (levels 326 / 298 / 242 art px). The third FLOODS the deck: the crew stand in water and bob |
| `stage2-16x9.mp4` | 5200 | he rears (450-900), a beard tentacle shoots across the deck (900-1250), coils round the captain (hit-stop and flash at 1250) and LIFTS him 38 px into the air, swaying; WREN and SORREL hop in alarm |
| `defeat-16x9.mp4` | 4800 | white outline hits, the censer flickers and dies, he slumps, a dark pool opens on the deck and he sinks into it (crozier and all), the gold eyes go last, the pool closes |
| `tiktok-9x16.mp4` | ~22 s | the vertical cut, 1080x1920: 216x384 art px at 5 px each, the boss placed close to the crew. The sequence is idle 1.2 s, then the swing, the tide, the grab and the defeat. The Warden is left out (no room) |

Strips (every unique pose, 66 ms apart, at 320 px a frame): `films/strip-<clip>.png`, and `films/strip-tiktok-9x16.png` (every 8th frame).
To rebuild: `python3 anim.py bake [clips]` (about 0.6-1.2 s a pose; the poses are cached in the scratchpad), then `python3 anim.py comp [clips]`, then `python3 anim.py tiktok`.

### My review (looked at every strip and the key frames at full size)
- **Reads:** the lash of the chain, the censer slamming the deck, the water climbing in three steps and the flood, the tentacle crossing the deck and lifting the captain, and the sink into the pool.
- **Weak:**
  - The attack's air ring sits a little off the censer at impact.
  - The water's front edge enters from the bottom of the frame, so the first step shows only as a thin band.
  - The grab tentacle is long and thin as it crosses the Warden in the desk cut.
  - The crew do not change pose (no hurt or struggle frames exist), so the lifted captain keeps his idle pose.
  - There are no damage numbers and no HUD.
  - The vertical cut cuts off his back tentacles.

## 3. Two new sea bosses, made the Bishop way (stills only)
Each is clearly a sea creature, with one story light, one focal glow, the game's look and a one-line gimmick.
- **GRANDMOTHER MORAY** (`board-moray.png`, `moray.py`):
  - **What she is:** a moray eel coiled on our deck, rising like a cobra.
  - **Story light:** the ship's lantern she swallowed, glowing amber through her throat.
  - **Focal glow:** her cold eyes.
  - **Gimmick, THE SECOND JAW:** a second jaw shoots out of her throat and drags the nearest crew mate in; hit the glowing throat to make her spit them out.
  - **Iterations:** v1 (`moray_v1.py`) was too small, with a flat disc jaw and blocky camo. v2 is 1.05 scale, with a real dropped jaw, calmer net skin, and the second jaw lunging out.
- **BLUNDERBUSS** (`board-blunderbuss.png`, `mantis.py`):
  - **What it is:** a pistol shrimp the size of a longboat, with one claw bigger than its body.
  - **Story light:** the charge in the claw's socket, white-blue. Real pistol shrimp make a flash of light when they snap.
  - **Focal glow:** the eyes glaring from under its hood.
  - **Gimmick, THE SNAP:** the hammer cocks (a 1-second tell), then a burst of boiling water and light crosses one lane. Hit the claw while it charges to make it snap early and stun itself.
  - **Iterations:** v1 and v2 (`mantis_v1.py`, `mantis_v2.py`) were a mantis shrimp that read as "tyres on stilts" and then "a caterpillar". v3 became the pistol shrimp with the giant claw. v4 has four sturdy legs and a fuller body.
  - **Weak:** the body still reads a little like a caterpillar, and the lit carapace by the head reads as a blue bubble.
