# b05 LEARNINGS (MYTHICAL: THE CROWN OF ARMS), Opus 5.5, 2026-12-16 18:31 UTC. Times = film.mp4 (12.2 s, 30 fps).

## Versions (5 filmed or shot; earlier piece.js copies were scratch only)
1. v1 (key-frame sheet): the structure worked first time. Faults: the impact frame filled the deck with the shape colour, so the chest silhouette vanished into it; the arms were thin (r 9/7/6 art px) and read as wires; the kraken shadow was a big ellipse that read as a rock.
2. v2: arms r 12/9/8, a 150x90 dithered haze around the moon so the arms silhouette against something; the impact frame fixed (only a 2 px rail line in the shape colour). The shadow was rebuilt as a fat cone with 8 arms: still read as LAND (flat top edge across the whole screen).
3. v3 (first full film): the shadow redone as a SQUID: diamond fins leading, a slim torpedo mantle (r 14-23), a neck pinch, the eyes at the neck, 8 arms fanning out with gaps. It finally reads as an animal. The film showed the close phase (7.3-8.2 s) as "nothing happens", and the inner tips that should touch the chest were hidden BEHIND the chest (arms are drawn behind the rail).
4. v4: a light runs up every arm's suckers (a hot bead r 3 + white core, lit suckers 2x1 #FF2E63 behind it) arriving at the tips at the touch; the inner tips' last 30 samples are redrawn AFTER the chest so they rest on the lid. Strain shortened (resolve 2100 -> 1800 ms). Bug seen: during the exit the redrawn tips slid down over the chest's front.
5. v5 (final): the arms OPEN (let go) 450 ms before they sink; tips only redrawn while not sinking; a 1 px hover bob in the LEGENDARY hold. motionlint: 0 still runs.

## What WORKED and why
- **The crown of arms framing the moon above the chest (8.1-10.0 s)** is a symmetric emblem that reads at thumbnail size: black arms, crimson rim, red moon, one full-colour chest. It is inward (arms closing) where LEGENDARY is outward (rays), so the two tiers cannot be confused.
- **The impact silhouette (7.97-8.08 s)**: six arches + the chest as pure shapes on crimson, then inverted. Best frame of the piece.
- **Sucker light = the cause of the upgrade.** A bead climbing every arm for 900 ms answers "why did it upgrade" (169) without text, and it fills the slow close with motion.
- **The sea swallowing the sun in 3 hard steps of 110 ms** + the word LEGENDARY falling after it: the old tier dies on screen, fast and readable.
- **Rim light by offset discs**: draw each tentacle sample as a disc 3 times (crimson offset 2 px toward the moon, maroon offset 1 px, body at 0). Free hue-shifted backlight with hard pixels. Pre-baked disc sprites per colour/radius keep it fast (~1,500 drawImage per frame).
- **Shadow rising = match to black**: scale 1 -> 3.2 around the eyes, the eyes shut in 2 steps, 50 ms of black, cut. Keeps the black far under 1.25 s.
- Honesty: frames 0-1800 ms pixel-identical for MYTHICAL and stay (55/55 frames).

## What FAILED or is weak (honest)
- **The night is dim.** Planks #18070B and sky #08020A make 40% of the frame near-black; the outer arm tops against the top sky only read by their rim. Next: lift the sky near the moon more, or add a pale foam/mist band (needs white, MYTHICAL needs a non-red contrast).
- **The impact silhouette chest + inner arms read a little like a BEETLE** (a round body with two antennae). Fatter inner tips or a lid-open silhouette would fix it.
- **Under the hull is dark on dark.** The shadow is #050108 on #0e0a1a-#3a2450; the eyes carry it, the body is hard to read at thumbnail size (watch.png row 2). The shoal is small (7x3 art px fish).
- **The hold (8.1-10.0 s) moves little**: sway 1.6 px, motes, the word shine. Fine as a hold, not exciting.
- **The opening LEGENDARY (0-1.8 s) is a borrowed placeholder**; b01/b02 own LEGENDARY.

## Surprises
- A squid reads, an octopus blob does not: the FINS at the leading end made the shadow an animal instantly.
- Arms drawn behind the rail cannot touch something in front of it; redraw just the tip after the subject.
- Things that enter need an ACTION before they exit: "let go, then sink" reads as a choice, "sink" alone reads as a fade.

## 3 things the next army should try
1. Give the night a second light: pale moon-mist or foam on the sea (#F0E0E6) so MYTHICAL has white as well as red and black.
2. Make the sucker light the SAME light as the luck stream (b12): the counter's stream rides the arms into the chest.
3. Open the lid in the crown: the arms lift the lid with their tips, the weapon's silhouette rises into the moon (hand-off to b13).

## 3 things never to do
1. Never draw a giant shadow as a plain ellipse or a wedge: it reads as rock. Give it fins, a neck and gaps between arms.
2. Never fill the impact frame's ground with the shape colour: the chest's silhouette disappears into it.
3. Never let a guest sink while touching the subject: let go first, then exit.

## Numbers
Art 320x180, k=4. Horizon y 112, waterline 126, rail 128-148, chest bottom 174 (rung 6: 80x68). Moon r 30 at (160, 60), rises 86 px in 2-px steps over 1.5 s. Arms (left; mirrored): base x 16/50/84, radius 12/9/8, curl 4.2/3.6/0.9 rad, emerge 300-800/550-1050/800-1300 ms after the cut, close 1300 -> 2200 ms, sink starts 4900/4600/4300. Shadow sprite 640x128 at 1x, glides 388 art px in 2 s (ease out), eyes 26 px apart. Impact 2 frames x 66 ms. Word slam 1.6/1.25/1.0 at 0/50/100 ms.
