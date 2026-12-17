# Brief 244 (skill-e): three new invented skills, MOONFALL, STORM IN A BOTTLE, MEGALODON

Made 2026-12-17 by a Fable 5.2 builder. Invented skills for TikTok (not in the game; catalogue "real": false). Code-drawn pixel art, no image AI.
They copy Ghost Fleet's QUALITIES (lesson 45), not its look: one idea read in a second, a sky-filling picture, hits that stack (xN), one mega hit, one gold number, an own colour, a hook frame at 0.0 s, an ending beat.
Both of Ghost Fleet's weak points are answered in all three: a whole-scene 2x push-in on the captain when he acts (2.13-2.43 s), and every hit lands on ONE boarder at its own spot with its own number.

## What they are
- **MOONFALL** (4.8 s, `moonfall.html`, ice blue / silver). The captain has harpooned THE MOON and hauls it out of the sky.
  0.00 a huge moon on a chain from his fist (hook) | 0.24-1.0 band MOONFALL! | 0.90-1.86 six heaves, accelerating: the moon comes lower and bigger each time and a moon rock hits one boarder (x1..x6), the boarders end up black against the moon | 2.13-2.43 2x push-in, HEAVE! | 2.43 it drops | 2.60 MEGA: it lands, 2 inverted frames (the boarders are pale holes in a black moon), hit-stop 120 ms, it cracks in two | 2.70-3.15 the numbers fly into one | 3.15 (film 3.27) **999,999** | 2.9-3.6 the halves drift back up; the moon stays cracked (ending).
- **STORM IN A BOTTLE** (4.7 s, `storm-bottle.html`, lightning yellow on night blue glass). The four boarders are corked inside a bottle as tall as the sky, with a thunderstorm.
  0.00 the bottle, the cloud, a bolt already striking (hook) | 0.24-1.0 band | 0.90-1.88 eight bolts, accelerating, one boarder each (x1..x8), the rain fills the bottle a step per hit | 2.13-2.43 2x push-in: the captain pokes the glass, TAP. | 2.29-2.60 cracks run | 2.60 MEGA: the bottle bursts, inverted frames, shards, a flood, the cork goes up | 3.15 (film 3.27) **500,000** | 3.7-4.5 the cork falls back and bounces on the deck (ending).
- **MEGALODON** (4.8 s, `megalodon.html`, neon pink on abyss black). The boarders are standing INSIDE the open mouth of a shark bigger than the ship and have not noticed.
  0.00 upper jaw in the sky, lower jaw standing out of the foreground, one pink eye (hook) | 0.24-1.0 band (mid-sky, so it never covers the jaws) | 0.90-2.05 six small abyss sharks jump the rail and bite one boarder each (x1..x6), the big jaws close a notch per bite | 2.13-2.43 2x push-in, DINNER TIME. | 2.47 the jaws snap | 2.60 MEGA: CHOMP!, inverted frames, the whole shark head on screen with its mouth shut on them | 2.78-3.28 the head slides back into the sea | 3.15 (film 3.27) **777,777** | 3.25-4.05 one hat drifts down, 3.3-4.8 a fin leaves along the horizon (ending).

## Files
- `kit.js`, `film.js`, `sheet.py`: copied from skill-b (film.js points at skill-e; nothing else changed). skill-b was not touched.
- `fx.js` (new, shared by the three): `SKE.cam` (2x whole-pixel push-in), `SKE.foes` / `drawFoes`, `SKE.blast`, `SKE.inkBurst`, `SKE.numbers` (a number per hit at the target's own spot, rows staggered, a big xN HITS counter, then one total that counts and slams gold), `SKE.band`.
- `strip.js` + `strip.py`: `node strip.js <page> <out.png> <v 0|1> t1 t2 ...` = a quick row of frames between films. `shot.js`: one frame.
- Figures: the captain from the avatar maker (`shared/people.js`), boarders from `fight/lab/swarm/m1-enemies` (installed at run time, not edited). The dusk deck of kit.js, unchanged.
- `films/<skill>-9x16.mp4` (1080x1920), `films/<skill>-16x9.mp4` (1920x1080), 30 fps H.264 crf 18, each with `-sheet.png` (a frame every 250 ms).
- Catalogue (tools/trailer/factory/clips.json): `e1-moon-*`, `e2-bottle-*`, `e3-mega-*` (full, hook, the hits, push, mega, number, ending), all "real": false.
- Factory videos: `docs/videos/loop/factory/skills2/` `ske-01-he-hooked-the-moon`, `ske-02-pirates-in-a-bottle`, `ske-03-standing-in-its-mouth` (recipes in `recipes/`).

## Re-film
```
cd "/home/user/Ny mappe/docs/redesign/v3" && (python3 -m http.server 8765 --bind 127.0.0.1 &)      # only if 8765 does not answer
cd "/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/trailer/skill-e" && export NODE_PATH=$(npm root -g)
for s in moonfall storm-bottle megalodon; do node film.js $s.html films/$s-9x16 --v; node film.js $s.html films/$s-16x9; done      # about 35 s each, one at a time
```

## Passes (looked at the strips and sheets each time)
1. First cut of each. Moon: read at once, but the harpoon was a 4 px square, six-digit hit numbers overlapped into a smear, rocks too small. Bottle: the water rose over the boarders' heads and hid them; hit rings cluttered. Megalodon: the lower jaw sat too low in 9:16, the small sharks were tiny black blobs, the leaving fin was 12 px.
2. Moon: bigger moon at frame 0 (r 56), a barbed harpoon with a ring, 4-digit hit numbers in two staggered rows (shared fx), bigger rocks with longer trails, the halves rise earlier so 999,999 does not sit on the pale moon. Bottle: water stops at the necks and is more see-through, smaller hit bursts. Megalodon: lower jaw raised, small sharks 1.9x with a lighter belly, a 26 px fin.
3. 16:9 layout: megalodon band moved off the boarders' heads, the totals of bottle and megalodon moved off the captain; CHOMP! and the count-up no longer share the screen (the total appears when CHOMP! leaves).

## Honest weak points
- The hit numbers (5,000-9,000 each) do not add up to the totals (999,999 / 500,000 / 777,777); the numbers are invented.
- Four boarders stand 26 art px apart in 9:16, so two-row numbers still touch at the edges for a frame or two; the hits themselves are tighter than "its own spot" promises.
- MOONFALL: the heave is the `windup` pose jerking, not a real pulling pose (the captain holds his cutlass, the chain leaves his off hand); the chain is a 1 px dotted line at phone size. The two moon halves slide apart, they do not rotate.
- STORM IN A BOTTLE: in 16:9 the bottle is squat (a jar with a neck). The boarders do not react to being trapped (idle pose). Under water they read as blue-grey shapes.
- MEGALODON: at frame 0 the upper jaw alone can read as a whale or a ship's hull until the teeth and the eye register; the shark has no body or dorsal fin on screen until the closed head at 2.6 s. The small sharks are rotated polygons (their pixels crawl a little when they turn). The upper jaw is thin in 16:9. The captain is not bitten although the snout stops a few px from him.
- All three: the 2x push-in is a hard cut held 0.3 s; the captain's poses are the game's existing ones (attack / victory / cast / flurry_c), nothing new was animated.
- Factory videos: captions over the skill footage sit at y 1500 (the boarders' shins) because the sky is where the picture is; Jessica's hook lines run about 1.8 s, so the reaction to the mega hit starts a beat after it.

## The three factory videos (docs/videos/loop/factory/skills2/, about 13 s each with the outro)
ASPIRATION order (owner 251/252, lessons 51-52): the real game opens the video at its best, the invented skill is the dream to reach. Never "the real game is good too".
- `ske-01-he-hooked-the-moon`: rg-best-950 "You start out hitting HARD." -> MOONFALL "But will you ever hook the MOON?" / "Almost a MILLION!" / "He broke the moon." (music 07-boss-epic)
- `ske-02-pirates-in-a-bottle`: rg-best-keel "Your first skill hits HARD." -> STORM IN A BOTTLE "But can you BOTTLE a storm?" / "Tap. Half a MILLION!" / "The cork came back." (music 04-funny-pizzicato)
- `ske-03-standing-in-its-mouth`: rg-wave-smoke "Day one, you hit like THIS." -> MEGALODON "But will you ever call the SHARK?" / "It ate ALL of them!" / "It left the hat." (music 15-raid-war-drums)
All three: Jessica from 0.05 s, qc PASS, speech check ok. Weak points: frame 1 is now the real fight, not the skill's own hook frame (the skill arrives at 2.0 s); in ske-02 speech-to-text hears "cork" as "court"; the file names still carry the first hook lines.
