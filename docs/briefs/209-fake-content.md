# Brief 209: FAKE CONTENT BUILDERS (new footage that is not in the game yet). Read ALL of it.

Written 2026-12-16 ~22:30 UTC by Opus 5.5 (the lead), for the video loop (owner entries 203, 208, 212, 214).

## 0. The owner's words (verbatim)
- 203: "You are allowed to larp as much as you want, we just want to push out GOOD looking content even if its false, it just needs to look good."
- 208: "making tons of false content that we havent even added to the game yet, there is no limit."
- 214: "How many people do we have making the fake content that looks cool? Also that makes sense, that might be put in our game later? Or that just makes people want to play or feel intrigued? ... Do they ahve any creative freedom, are they being prompted well, with SUFFICIENT references and context?"
- 212: "On the fishing page, make sure that you can see stuff happening, like when the fish is biting, its nearly out of bounds and you cant really see the entire thing?"

## 1. What the content must be
1. It LOOKS GOOD at a glance on a phone (the bar: /home/user/Ny mappe/docs/NORTH-STAR.md "THE BAR" section; extravagant, movie-like, not tidy).
2. It MAKES SENSE for this game: design it as real game content that COULD ship later (a boss with a fight idea, a skill with a card and a damage number, a fishing find with a depth and a rarity, an event with a cause), or as a moment that makes a viewer want to play / feel intrigued. Write one paragraph "HOW THIS COULD BE IN THE GAME" in your NOTE.md.
3. It is in the game's style. READ FIRST: /home/user/Ny mappe/docs/briefs/ART-DIRECTION.md, /home/user/Ny mappe/docs/briefs/HIS-TASTE.md (his likes and dislikes), /home/user/Ny mappe/docs/GAME-REFERENCE.md (what the game is), and invoke the skill "Ny mappe:pirate-art-toolchain" (which tool makes which art; the sculpt kit for big monsters; WHY THE MAW WORKS: SCALE that fills the frame, ONE STORY LIGHT, ONE FOCAL GLOW).
4. REFERENCES of what already works (look at their sheets and NOTE.md, copy their structure, do not edit them): /home/user/Ny mappe/docs/redesign/v3/fxkit/pages/trailer/boss-galleon/ (the Damned Galleon: the best-structured builder page: index.html + js, ?v=1, ?t=ms, shoot.js, sheet.py), boss-whale/, living-chest/, looks-back/, goldfish/ (made by the Fable flagship), skill-a/, skill-b/, fishing/ (a copy of the approved fishing page played frame-exact), shots/ (the Lantern Maw: the owner's favourite image).
5. What viewers loved so far (/home/user/Ny mappe/docs/army/VIDEO-LESSONS.md and /home/user/Ny mappe/docs/army/ideas-207/TOP100.txt): things that LOOK BACK at you, huge scale (bigger than the ship/screen), the Calamity black hole, a number climbing into the millions, a horror twist on something normal. Avoid dark empty openings: frame 0 is already striking.

## 2. Rules
- Code-drawn pixel art (canvas, whole-number scaling, nearest-neighbour). NEVER image-generation AI. Never a real person's name or face.
- Never edit src/, the LIVE demo, or the approved fishing page /home/user/Ny mappe/docs/redesign/v3/fxkit/sea/ (copy from it instead).
- The machine has 4 cores shared by ~10 agents: film efficiently (render at the final size once; check with sheets).
- Film each clip natively at 1080x1920 (9:16), 30 fps, H.264 crf 18, plus a sheet (a frame every 250 ms with times). The action must be FULLY in frame at every key moment (the camera follows the action; nothing important cut by the edges).

## 3. Deliver
Your folder under /home/user/Ny mappe/docs/redesign/v3/fxkit/pages/trailer/<your-folder>/: the page, films/<name>-9x16.mp4 + sheets, NOTE.md (beats in ms, how to re-film, HOW THIS COULD BE IN THE GAME, the weakest second). Look at every sheet at real size and at phone size (360x640); fix the weakest second once. Then add one line per clip to /home/user/Ny mappe/docs/army/FAKE-CONTENT.md (create it if missing): `clip path | what it shows | could be in the game? (yes/maybe/no) | best second`. Report in under 120 words.
