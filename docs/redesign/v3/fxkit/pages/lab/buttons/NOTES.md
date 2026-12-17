# BUTTON LAB (brief 010, seat toy-maker)
One offer, "AUTO: the game plays itself", placeholder R$ 149 (knob `K.price`, all knobs in `K` at the top of buttons.js). A toy: no money, no Roblox calls.
Open: http://127.0.0.1:8765/fxkit/pages/lab/buttons/index.html. Top bar: tabs 1 to 8 (one take big on the stage), SMALL (the eight as the small Auto button
on the real fishing screen), CALM / LOUD (scales every idle speed, wiggle, particle count and shake; CALM = `K.calm` 0.4) so an hour on screen can be judged.

## Round 2 (2026-12-14, after the gate's verdict "correct but TIMID")
Each take is big (300 x 380 card, or a scene where that suits it) over the fishing world (night, dimmed, the hero asleep on the pier), and the thing sold is
alive inside it: the hero casts, hooks and a fish leaps to him by himself, and coins fly into the price, which bumps when they land.
Press and ceremony use the fight animlab's craft (pages/fight/lab/animlab/lab.js): hit-stop (time freezes 60 to 100 ms), whole-pixel shake that fades,
streaked particles with gravity, impact stars (big for two frames, then shrink), expanding rings, pixel digits that land big and settle, white flash on 1 or 2 frames.
Each ceremony is different. No ranking this round (the gate runs fresh judges).

What each take is trying to prove:
1. PLAIN (control): calm card, still picture, green button, a small ceremony. Proves the baseline: does anything below beat "just a clear button"?
2. GOLD FOIL: a treasure card: embossed lattice, filigree corners, a round porthole where the hero fishes, a red ribbon price, a slow stepped light sweep (6 s; on hover fast, with glints).
   Ceremony: white hit-stop, the card FLIPS in steps to its golden seal, lands with shake, ring, star and a fountain of coins. Proves: does "precious object" make the price feel worth it?
3. PRISM: rainbow done well: an oil-on-water prismatic flow over a dark card (dark bands, light crests where colours meet), twinkling stars, a pearl price with a rainbow underline.
   Ceremony: hit-stop, seven rainbow rings roll over the WHOLE stage, the card goes full bright, a rainbow aura circles the hero. Proves: can the Robux rainbow be classy, not casino?
4. DIORAMA: the card IS the scene: sky, the sea cut open with fish swimming below, seaweed, bubbles, the pier; a bucket counts the catch.
   Ceremony: night flips to day in steps, ten fish leap at once, +1250 lands big over the bucket, coins pour in, the pier lantern lights. Proves: does showing the whole working world sell better than any frame?
5. TRY LEVER: a friendly machine: TRY IT! plate and a huge red-knob lever; the price is a small paper tag. The lever wiggles now and then to invite.
   Pull = the free try: the lever slams, hit-stop, sparks, five bulbs light one by one, a big 5 + FREE CASTS, the hero wakes. After it, KEEP IT R$ 149 takes the plate; buying stamps YOURS! (strips/full_5_after_try.png, full_5_buy.png).
   Proves: does a free physical action first make the later buy feel safe?
6. WAKE: a window card on the REAL stage: hovering wakes the whole world behind it (night to dawn, the hero on the stage pier starts fishing, fish leap, coins fly across the stage into the price).
   Ceremony: hit-stop, the sun bursts into turning rays over the stage, twelve fish leap at once, coins rain. Proves: is "preview the effect on your own screen" the strongest want?
7. GIFT: a crate with a red bow, carried by five little crew heroes; the buyer rides on top wearing a crown and waving. "FOR THE WHOLE SERVER".
   Ceremony: the crate bursts (planks fly), twelve gifts arc to twelve players across the top of the screen, each lights up with a star, a big x12. Proves: does buying for others (status, generosity) pull harder than buying for yourself?
8. MYTHICAL: a sealed iron chest-card: chains, skull lock, crimson light leaking through cracks and the top seam, motes rising; the hero fishes behind bars.
   Ceremony: it shakes, the cracks race, hit-stop with a full white frame, it SPLITS and a pillar of light and rays pour out across the stage; the AUTO emblem rises with the hero inside.
   Proves: does a reroll-style reveal ceremony on a FIXED purchase feel exciting or dishonest? (Rule 13: the reveal is not a roll; it always gives AUTO.)

SMALL (strips/small.png): the eight as the 136 x 68 Auto-slot button over 1:1 crops of backdrop-fishing.png (water, depth panel, BAMBOO, the dock and MORE below):
1 plain green; 2 foil with sweep; 3 prism flow; 4 a tiny live window; 5 TRY IT + a little lever; 6 hover opens a live preview above; 7 crate, crown, FOR ALL; 8 iron with crimson cracks.
Each has a ceremony (flash, ring, star, burst in its own colours, AUTO ON, a server-line plate in the tile).

## Proof (strips/, made by `node docs/redesign/v3/fxkit/pages/lab/buttons/strips/strip.js` from "/home/user/Ny mappe")
each.png: 8 takes x idle, hover, press, ceremony PEAK, ceremony END (1.8 s); each frame 480 x 510. small.png: 8 x idle, hover, press, ceremony 1.2 s.
full_*.png: whole stage (1 idle, 3/6/7/8 ceremonies, 6 hover, 5 after the try and buying). live_8_ceremony.png: a real mouse click on tab 8 and on the card;
live_6_hover_calm.png: real clicks on CALM and tab 6, then a hover. Page errors: none. round1_each.png / round1_small.png: round 1 kept.
Fixed after looking: foil lattice too noisy and title muddy; foil seal too small; prism aura in the wrong place; +1250 over THANK YOU; tag on the bulbs;
moon behind the crate; crew hidden behind the crate; the ticker covered tile plates; small 5 label cut ("LATER" dropped); tiles moved to a busier crop.

## Not checked
Real players; sound (none); touch; frame rate on a weak PC (the prism face is ~7,000 small rects a frame); an hour on screen in either mode.
## Hard to port to Roblox (COMMON rule 12)
The prism flow and foil lattice are per-pixel each frame (make them 8 to 12 pre-drawn sprite frames); text outlines (TextStroke); the stage-wide rays and
rings are many squares (make sprite sheets); the 6 window shows the stage through a hole (use a frame image with a transparent centre).

## Round 1 (kept for history; its persona ranking was withdrawn by the gate: "your taste, not his")
Eight small cards in one row plus the small row; strips/round1_each.png and round1_small.png.
