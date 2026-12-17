# f1 LEARNINGS: the everyday flow (GOLD, COMMON -> RARE). Opus 5.5, 2026-12-16 19:55 UTC. Judged on watch.png and consecutive-frame strips, not the owner's verdict.

## Versions (4 filmed; sheets in versions/)
1. **v1** (30.1 s): the HUD left at the fall, DEFEATED, REWARD!, warm wipe, a thin star and comet, impact, close shot, a small corner counter, three seals, RARE as edge light, the weapon, the card, the return. Judged: the whole chain worked from the first film; the GOLD arrival was a 1 s dead hold with a tiny star; RARE read as "the lights went out" (the spotlight vanished and the world dimmed, the blue edges were too pale); the rise lost the harpoon (a sign error in the camera maths); a 5-frame pale wash at EQUIP.
2. **v2**: a fat comet and a big twinkling star, rays from the gem, stronger blue on the edges, the harpoon found. Judged: RARE now reads as light (strip: 15.6-16.4 s); two cream full-screen impact frames at the comet (one was meant dark: a frame-boundary bug, ia = 33.3 ms) and a pale wash at EQUIP were the worst frames.
3. **v3**: dark impact frames, a navy "him + harpoon as light" frame at EQUIP, the world holds 450 ms in the return. motionlint: 28% still (the plate hold, UNCOMMON hold, RARE hold).
4. **v4 (final)**: after three owner notes mid-run: (188) the BIG centre luck on every rise; (189) the kill, victory and chest as their own beats with a CLAIM tap; (190) luck = the 1 in N (GOLD x4 -> x5 -> x9). Shine sweeps on the chest in every hold; shorter seal holds where the luck moment does not need them.

## What WORKED, and why
- **Capturing the real game frame by frame under my own clock.** An init script that owns requestAnimationFrame + performance.now (and steps CSS animations) makes the real page deterministic: two shots per frame (world, HUD alone with a transparent background) give 1:1 layers. Playwright's page.clock did NOT work (the game read the rAF timestamp from the compositor: 4 s of game per 1 s of film).
- **Swapping the weapon INSIDE the real game for the return** (an init script hooks M4.raster / M4.silW / M4.weapon for one m4 id): the real captain swings the w1 harpoon in every pose and the real WEAPON card reads HARPOON. "The player sees what changed" for free, and it is the real game.
- **The HUD leaves at the CLAIM tap, not at the kill.** It turns the tap into a doorway and lets the game's own victory (plate break, ribbon, coins into the purse) play under my stamps.
- **The WEAPON card leaves last and returns first.** One rule ties the start and the end of the reward together.
- **RARE light on THINGS = an edge rule.** A pixel is lit if its neighbour toward the light is darker (it faces the light). On the real deck this lights plank lips, rail posts, the wreck's rims and the chest's top edge, with no patch. It only reads over a DIMMED world (34%), with blue strong enough (#5AACFF at 45-92%).
- **REWARD! -> star -> comet**: a word that becomes the light that becomes the chest; the match-cut carries the eye up and back down.
- **The big centre luck** (b12's kit at F110 on our 2 px grid): the step tag slamming in with its 1/p multiplier and the reel locking on the true number is the best dopamine beat of the climb; at x4 -> x5 -> x9 it is still big because the digits are big.

## What FAILED or is weak (honest)
- **Length:** fall to end card 26 s (the brief: 18-25). The kill/victory/claim beats (+4 s) and three centre luck moments (+2.5 s) are each right on their own; for "many times an hour" the luck's arrival pop (GOLD x4) could merge with the CLAIM, and the UNCOMMON luck moment could be shorter.
- **The gold body at every tier** can read as LEGENDARY gold (b15's skin). The tier lives in the gems, words and light; a merge should test the r2a rungs or a gold-trimmed wood skin.
- **The crew cheer** is two square bust cut-ins pasted over the real crew; it reads, but it is a sticker. The real crew sprites have no cheer pose.
- **The warm world is a still picture** (the death frame, relit once): from 7.4 s to the claim only motes, the star and the HUD move.
- **The close shot's background** is the real deck at 3x; the left crew were patched out by copying deck rows (seams are visible if you look for them); the Warden's wreck sits at the right edge.
- **The temper at RARE** (F->B) is quick and small next to the 348 px captain; the letters are a thin column.
- Return: the ?boss=1 capture brings the NEXT WARDEN 0.8 s after the HUD is back; a real run would bring wave 6.

## What surprised me
- The real game's own victory already exists (plate split, WAVE 5 CLEARED ribbon, coins into the purse); keeping the HUD on through it was better than anything I drew.
- The real game drops its OWN small chest at the Warden's spot ~1 s after his death. Erasing it per frame failed (the lighting changes over the whole frame), so the world plays only until just before it and then is relit warm and held.
- A one-frame sign error in a camera tilt hid the whole weapon rise in v1; only the watch sheet showed it.

## The 3 things the next army should try
1. **The CLAIM tap as the cinematic's door everywhere**: the HUD stays for the game's own victory, leaves on the tap, returns on EQUIP; the WEAPON card last out, first in.
2. **Light that touches things** for every "light" tier: the facing-edge rule on the real deck, revealed outward from the source over a dimmed world (pre-bake once; no per-frame pixel reads).
3. **Swap content inside the real game for the return** (an init-script hook) instead of painting over it: the real HUD and the real captain then show the reward.

## The 3 things the next army should never do
1. Never use Playwright's page.clock to film this game: drive rAF + performance.now yourself.
2. Never put a full-screen cream/white impact frame (my v2 comet): two dark frames with a light silhouette do the same job.
3. Never hide the HUD at the kill: the kill and the victory are still the game; the cinematic starts at the player's tap.

## Numbers to copy
- Close shot: STAGE.shot(6) 214x120, a window of the 640x360 world art at (203, 144); chest bottom-centre (107, 110); seals at chest x -20/0/+20, y 97; gem (106, 77).
- LIT: light at world (309, 221); bands < 48 px 0.92, < 92 px 0.72, < 150 px 0.45; reveal 380 ms (eo); dim 0.34 in 220 ms; 5 rays, half-width 0.07-0.09 rad, alpha 0.16-0.20.
- Luck centre: CEN (320, 106) F110, dock (66, 62) F34 in 320 ms; tag slam 1.5 -> 1.2 -> 1.0 at 0/170/205 ms; reel r0 = tag + 330, lock 320 ms later, +110 ms per digit; pop 520 ms; leave 420 ms after the lock.
- Seals: SEALDUR 900 (glow, stream from +100, crack 450 ms before, throb 180 ms before the snap); holds U 2000 / S 1100 / R 2500 (each includes its luck moment); hit-stop U 70, R 90.
- HUD exit: piece d 0-380 ms, 60 ms dip, 320 ms ease-in; return rd 0-880 ms, 300 ms, 70 ms 3 px bump.

## HONESTY CHECK (final film, honesty.js, 60 fps whole-canvas hashes; honesty.txt)
- USU (RARE) vs USS (the third seal sighs, stays UNCOMMON): 1,155 frames identical, 0-19,233 ms; first difference 19,250 ms = the first frame after the snap (19,240). PASS.
- USU vs SUU (seal 1 sighs): identical to 14,333 ms; first difference 14,350 (snap 14,340). PASS.
- USU vs UUU (seal 2 surges): identical to 17,233 ms; first difference 17,250 (snap 17,240). PASS.
- The luck's centre moment for a surge is created AT that snap, so no luck motion before a snap can differ. Every LUCK number on screen is the real product (x4, x4/0.80 = x5, x5/0.56 = x8.93 shown as x9).

## SIZE CHECK
- Chest 354 px tall (59 art px x 6) at every climb climax (UNCOMMON 14.34 s, the sigh 17.24 s, RARE 19.24 s); 118 px in the wide CLAIM shot (the game's own scale, before the cinematic).
- Captain 348 px in the hero shot, the harpoon 396 px long; the big LUCK digits about 140 px tall (F110 art at 2 px).
- motionlint (final): 12% still (was 28% in v3); the longest still is the end card waiting for the player (0.87 s), by design.
