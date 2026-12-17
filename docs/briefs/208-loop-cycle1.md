# Brief 208, VIDEO LOOP cycle 1: editors on the winning ideas (read ALL of it, then brief 205)

Written 2026-12-16 ~21:55 UTC by Opus 5.5 (the lead). The loop's design: /home/user/Ny mappe/docs/army/VIDEO-LOOP.md.

## 0. The owner's words for this phase (verbatim, entry 208)
"Are you able to work on a loop where you push out TONS AND TONS AND TONS of videos, rate them with SEVERAL judges, work on your video editing skills like variations, get creative, improve, learn, try out, try generating new stuff to use? ... I want you to push out TONS of stuff, learn from every single one, push it out fast ... making tons of false content that we havent even added to the game yet, there is no limit."
Also his 205: "the video felt bad like it was funny but i would prob scroll" and his 206: when 16:9 gameplay sits in a vertical frame, the gameplay must cover MORE of the screen, and the backdrop around it must REACT (not sit idle), "a nice addition, not too overwhelming".

## 1. FIRST read brief 205 (tools, library, voices, mix, spec, deliverables): /home/user/Ny mappe/docs/briefs/205-video-squad.md. Everything there holds unless this brief changes it.

## 2. What 1,000 ideas judged by 50 simulated viewers taught us (2026-12-16, /home/user/Ny mappe/docs/army/ideas-207/TOP100.txt has the top 100 with their full scripts)
- THE WINNING PATTERN: a big, strange visual in the first second + ONE dry, deadpan line that treats it as normal or as quietly creepy. "I caught a gold fish. It's looking at me." "The calamity chest opened. A small black hole sat on my deck. Fine." "Did the chest just move? ... It is breathing." "The sea has a neck. Today it is cut."
- Things that LOOK BACK at the viewer (a fish, a crate with an eye, a pearl, an island face, the sea behind cracked glass) scored highest of all themes.
- Also strong: huge scale (a fish bigger than the boat, a shadow bigger than the ship), the Calamity black hole, a skill that splits the sea, a number that gets absurd (99,999; x26,021,529), a horror twist on a chest.
- LOSERS (bottom of 1,000): "testing your Roblox games" framing (the owner's idea, but viewers found it confusing; only use it as a small caption, never as the hook), dev-log talk, "rate my logo", "comment below / which should I show next" begging, pure ASMR with nothing happening, text read slowly.
- Dave's voice (the owner's favourite, "so bad it's funny") scored low WITH viewers when it carried jokes; it works best saying short deadpan lines. The owner outranks the panel: keep using Dave on about half the videos, deadpan, short.

## 3. NEW in the library since brief 205 (paths under /home/user/Ny mappe/docs/redesign/v3/fxkit/pages/trailer/)
- boss-whale/films/black-sun-whale-9x16.mp4 (9.0 s, full vertical): a moon eaten by a black disc 0-0.7, white flash 0.77, teal corona 1.0, a huge whale with a broken mast crosses the black sun 1.3-3.3 (best second 2.0-3.0, star ribs light up), head close-up 3.5, white eye opens with a flash 4.0, whale falls into the sea 5.0-5.5 (flash 5.5), tail rises in front of the black sun 5.8-6.6, slam + white 6.8-7.1, name card "NEW BOSS / THE BLACK SUN WHALE / IT SWALLOWED THE MOON." 7.3-9.0. Also -16x9.mp4.
- boss-galleon/galleon-9x16.mp4 (8.0 s): THE DAMNED GALLEON, a ghost ship rising (read NOTE.md there for beats).
- skill-a/films/: guillotine-9x16.mp4 (3.8 s, TIDAL GUILLOTINE: the sea split in one clean line), lightsout-9x16.mp4 (4.3 s, LIGHTS OUT). skill-b/films/: ghost-fleet-9x16.mp4 (4.6 s, GHOST FLEET VOLLEY: forty ghost ships fire), seventh-door-9x16.mp4 (4.8 s, THE SEVENTH DOOR). Each has a 16x9 twin; NOTE.md in each folder lists the beats.
- gameplay/films/ (16:9, 1280x720): gp1-normal-fight.mp4 (5.5 s), gp2-keel-breaker-card.mp4 (3.2 s), gp3-tide-breaker-ultimate.mp4 (4.0 s). Use bands with zoom 1.3 + a reacting backdrop (cut.py frame bg "video", bgsrc trailer/shots/backdrop.mp4, tint, and shot "pulse" on hits) or crop to full screen.
- The finished batch-0 videos (to learn from, not to copy): /home/user/Ny mappe/docs/videos/loop/c0/ and their build scripts in /home/user/Ny mappe/docs/videos/squad/ed1..ed4/ and /home/user/Ny mappe/tools/trailer/squad/.
- Fishing (rods, pearls, depths, a mythical hit) is being built now; do not wait for it.

## 4. Tool news
- cut.py --preview (with --sheet): renders only the sheet frames (one per 0.25 s), no mp4, several times faster. The machine has only 4 cores shared by many editors: ALWAYS iterate with --preview and render the full mp4 only when the sheet looks right (at most 2 full renders per video).
- Every finished video is judged by 20 simulated viewers + 2 editor critics from a pack made by /home/user/Ny mappe/tools/judge/vpack.py (frames at 8 fps for the first 2 s, so the HOOK is judged frame by frame; speech-to-text of what is said). Make the first 2 seconds count.

## 5. Your job
Make the videos named in your prompt (each 6-15 s unless told), following brief 205 section 5 (spec) and these extra rules:
- Frame 1 = the strangest, biggest MOVING image. The spoken hook line starts by 0.2 s.
- One idea per video. Cut everything that does not serve the one line. Under 1.5 s per beat.
- Captions: the spoken words, 2-5 per card, big, timed to the voice.
- The end: the L2 or L3 logo for at most 1.2 s with COMING SOON (small "discord in bio" allowed). Nothing else asks anything, unless your prompt's idea IS a question.
- If the idea needs something that does not exist yet (larp is allowed), MAKE it if you can in under ~20 minutes (an overlay, a crack, an eye, an animation drawn in code with PIL/canvas in the game's pixel style), or fake it with an edit (a punch-in, a mask, a colour flash). Never use image-generation AI. Never show a real person's name or face.
- ALSO make ONE VARIANT of your best video that changes exactly ONE thing (another voice, no voice, a different first frame, shorter), named <name>-v2.mp4, and say what changed: this is how the loop learns.

## 6. Deliver
In /home/user/Ny mappe/docs/videos/loop/c1/<your editor name>/: each mp4 + its cut.py sheet + SCRIPT.md (one line concept; hook frame; every spoken line and caption with times; sounds; the idea ID it came from; your bet on why it could win; for the -v2: the one change). Keep build scripts in that folder too (build.py), so any video can be re-cut. Check loudness (-15 LUFS, true peak <= -1) and LOOK at your sheet before reporting. Report in under 120 words: paths, lengths, the hook of each in one line, the honest weakest point.
