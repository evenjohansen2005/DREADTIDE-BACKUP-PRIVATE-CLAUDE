# Brainstorm 51: everything since he ate, strict and honest (Opus 5.5, 2026-12-15, machine time 17:44 UTC; asked for in entry 139)

## 1. What I did (16:50-17:43 UTC)
- The whole-game PLAN in words (brainstorm 42, 12 sections) and seven planning brainstorms around it: 43 (helpers), 44 (self-review), 45 (first ten minutes), 46 (modes), 47 (Sea King raid), 48 (ROLL page), 49 (hall), 50 (simulators).
- A mockup CANVAS with six boards from real shelf art (item card, every page/button, weapons-to-deaths, drops/economy/money, GEAR, the raid).
- Two research helpers (catalogue of what exists; item uniqueness + money), both checked against code and sources.
- The FIGHT PAGE: the wiring round live (new enemies, 8 rare deaths, arrivals fixed by brief 081); the lag found and a fix live; the ultimate showpiece (brief 082) built and HELD BACK; brief 083 (spacing) written; the LANTERN MAW put on the workbench as its own tab.

## 2. What I learnt
- A CPU-only test cannot see GPU lag. His "It happens on hits it feels like" (139) was invisible to my frame timer; it showed only when I COUNTED the operations that are expensive on a GPU (pixel read-backs, canvas filters, new canvases). Measuring the wrong thing gives a confident wrong answer.
- "Changed since the last crawl" is not "changed since the last publish": the publish list would have missed the new enemies and deaths. Always compare against what is live.
- The best art we own was made by the one tool that is closest to 3D: the Lantern Maw comes from sculpt.js (3D shapes baked once into pixel art with light and shadow). Flat sprites drawn by hand in code look flat; baked sculpts look like a poster.
- Much of what he asks for already exists in parts: the equipment (avatar maker, 59 items), weapons tied to deaths (m4's clips), hall concepts (ten), a run simulator (p11). My job is more and more to FIND and JOIN, less to make new.
- His taste is consistent: big, bright, readable, one strong idea. The Maw is all four.

## 3. Mistakes (strict)
1. I published the wiring round to him without a GPU-side check, and he felt the lag before I did. A round that adds drawing work must be checked for GPU-expensive calls before it goes out.
2. The pearl insert was thought from the item card outward, not from the whole game: fishing makes pearls by the hundred, so a pearl cannot be a rare insert. I planned a system without its economy (his 139 is right).
3. Planning outran building: eight brainstorms in 50 minutes while the fight page still lags and overlaps. Planning was asked for (136), but the fight page is the core (108).
4. Time stamps typed from memory (fixed), a guessed version number on an edit (refused by the server, fixed), a research quote shortened inside quote marks (fixed). Small, but the same root: speed over care.
5. The mockups were ONE version each. His rule is variations he picks from; I made single answers because they were "just mockups". Mockups for his opinion need variations and full quality (139: "when you really want my opinion I want it to be made as good as possible").

## 4. What went well
- Two helper reports verified before use; the 081 helper's honest "I didn't meet the overlap target" was kept and shown, not hidden.
- The lane J guard worked twice; nothing unreviewed reached him.
- The ultimate showpiece was held back BECAUSE it reads the whole fight area back from the canvas on its ink frame: the same cost I had just fixed. Catching my own next lag before he does is the habit to keep.
- Real shelf art in every mockup: no invented pictures, no image-generator boss art.

## 5. Philosophical
A game like this is not built by adding; it is built by choosing. The shelf already holds hundreds of things; the real work is deciding which ten carry the game and making those ten unforgettable (the Maw is the proof: one image did more than six mockup boards). Planning is a map, not the land: the map is only worth its keep if the next round he plays is better. Speed is good when it shortens the time to HIS eyes; it is bad when it shortens the time I spend looking.

## 6. Pearls, thought from the whole game (his 139; not a yes-man answer)
- He is right: fishing pays pearls in bulk (the approved page has a pearl shop), so a plain pearl in a sword is worthless or breaks the economy.
- His two ideas are both good and can be one ladder: (a) PEARLS are the bulk currency of fishing; (b) a FIGHTING PEARL (an insert) is CRAFTED from many pearls at the fishing pier, or bought there; (c) rare named pearls (Black, Storm, Abyss) come only from rare catches and give the strongest inserts. This also fixes the audit's "dead end" (pearls today only buy more fishing).
- My push-back: a craft that only eats a number is a grind with no moment. The craft must be a reveal (the pearl is set in the clam, the clam opens, the colour climbs like a roll) and a fighting pearl must SHOW on the weapon (a coloured trail). And the craft cost must be tuned by the economy simulator later, never guessed.
## 7. Gear must stay readable (his 139)
Three tests for every item before it ships: (1) at fight size (116 px) can you still see the person (face, silhouette)? (2) does it still read while a skill plays (no colour noise against effects)? (3) is it cool at a glance? A sheet per item: idle, attack, cast, hurt at 1280x720, next to the plain hero. A legendary that hides the hero fails, however good it looks alone.
## 8. "perhaps do you want to upgrade your generator or something?" (his 139)
How the art is made today: (1) the avatar maker (recipes of shapes, colours and finishes -> pixel figures), (2) m4's pixel rasteriser for weapons, (3) sculpt.js for the sea kings (3D shapes baked into lit pixel art), (4) hand-drawn pixel art in code for props and effects. No image AI (his rule: no boss art by image tools, 113; image tools cost money and need his yes).
My honest answer: yes, upgrade, and the upgrade is SCULPT.JS. It made the best thing in the game. Turn it into a general tool: a library of parts (eyes, jaws, fins, tentacles, armour, shells), a pose rig, a turnaround sheet, and the same light and palette for every boss and big monster. Second: one palette and outline standard for all figures. Third: the readability sheets above. That is a real improvement in what can be made; a new image generator is not needed.
## 9. The Lantern Maw (his 139)
- What it is: "SEA KING: THE ZOOM OUT" (brief 037, 14 Dec), his own sea-monster zoom-out idea (81). One of three kings (the Horned Deep serpent, the Lantern Maw angler-kraken, the Drowned Fort turtle).
- How it acts (already animated, 34.5 s): the deck fight; the palette darkens; the camera pulls back 3.1x to the whole ship; a shape passes under the hull; the Maw rises with water breaking into drops, the ship rocks; roar and name; the hero's slashes fly at it with big numbers; one telegraphed attack (the lure flares, a tentacle rises over the stern and slams, red reticles); its death (the eye goes dark, it sinks, coins).
- How to fight it in OUR game (MINE): it is the SEA KING RAID (brainstorm 47): the camera pulls out exactly like this; his four cards keep working; the Maw has three stages (the LURE, the EYE, the MAW): cut the lure and the scene goes dark (its own light dies); hit the eye in its open window (brainstorm 41: the window made visible); the maw opens to swallow a crew mate (save them with an ultimate). The ultimate showpiece belongs here most of all.
- Can it be as cool with the full screen around it? Yes if the zoom-out takes the HUD down to the four cards and one health bar while the Maw is on screen (as in the toy), and if every new king is made with sculpt.js (the method, not a copy of this one picture).
## 10. Variations or one mockup?
Honest: today's mockups were mostly ONE version each, made to give ME the whole game in context before big changes (that is what the canvas is). For his OPINION, every next piece comes as 2-4 variations at full quality.
## 11. Now / next / grand projects / hard
- NOW: the lag fix is live (+ ?nodim to test); the ultimate showpiece waits for three fixes (ink frame without a read-back, small numbers hidden in the zoom, the card name follows the chosen ult).
- NEXT: (1) his feel on the lag; (2) the showpiece fixed and live with ?ult=sky|tide; (3) brief 083 spacing (two variations); (4) the finish line asked of him.
- GRAND: the Sea King raid built on the Maw (sculpt.js as the monster tool); equipment on the fight page (the 36 weapons made wearable); STORY's first sea.
- HARD: GPU performance I cannot measure here (I count expensive calls and ask his feel); art quality at his bar (sculpt.js is my best route); keeping planning and building in step; numbers without simulators.
