# Brief 205: THE VIDEO SQUAD (many TikTok videos, fast). One editor per prompt; your two concepts are named in your prompt.

Written 2026-12-16 ~21:2x UTC by Opus 5.5 (the lead). Read all of it.

## 1. The owner's words (verbatim)
- 205: "the video felt bad like it was funny but i would prob scroll, keep generating tons of stuff, we'll find our winner sometime. / we just keep generating stuff, and we learn, this is literally the starting stage of our advertising phase and video creation. keep pushing stuff out fast, try differnet concepts, try mixing concepts etc"
- 205: "what if you add like "testing your roblox games""
- 203: "You are allowed to larp as much as you want, we just want to push out GOOD looking content even if its false, it just needs to look good."
- 198: "This is a roblox game, it has to have a fun voice or something, or it has to make them feel like theyre missing out."
- 202 (about voice B, Dave): "bro the B voice is so fucking bad its so funny because of it LOOOL ... B is the winner because of how bad and horrible it is"
The game: DREADTIDE (name for now), a 2D pixel-art pirate game for Roblox in development: fights on a ship's deck, flashy skills, huge sea bosses, chests that climb in rarity with a LUCK number into the millions, fishing. Discord: https://discord.gg/MfPBzW5tNu (so "discord in bio" is true).

## 2. What we learned so far (use it)
- Video 1 ("POV: it keeps going", deadpan Dave voice over the chest climb, 24 s): the owner: "funny but i would prob scroll". So: deadpan words alone are not a hook. The FIRST FRAME must be visually striking AND moving; get to the payoff faster; 7-18 s beats 24 s.
- A 50-viewer simulated panel (ages 9-21): dry/deadpan humour beat hype yelling; asking to follow/comment ("Follow. Please.") was the top cringe in every style (keep any ask to ONE short line or a question they can answer, e.g. "which one is yours?"); text-only splits the room (sound-on kids want a voice); a question viewers can answer drove the most comments.
- A 12-judge panel on the chest reveal: the LUCK number climbing at every step is what people feel; peaks: CALAMITY with the number exploding, the vortex, a hero face smash-cut; drops: any count-up or hold longer than ~1.5 s, static end cards.
- The research rulebook (/home/user/Ny mappe/docs/reports/Roblox promo shorts scripts and editing.md, last section): hook in the first 1-2 s with the biggest real frame; an event every 1.5-3 s; captions 2-5 words, big, in the safe zone; silence right before the biggest hit; never a movie-trailer narrator.

## 3. The library (paths under /home/user/Ny mappe/docs/redesign/v3/fxkit/pages/ unless absolute)
- NEW CHEST REVEAL films (real big luck numbers): fight/lab/reveal4v2/films/ (reveal4v2-kraken-calamity.mp4 44.7 s: 0-1.5 kill, 2.5 KRAKEN'S CHEST, 5-6 luck x1.15 -> x36,366 INSANE LUCK, 7.5-16 COMMON..LEGENDARY with a face smash-cut at 12.5, 17-19 MYTHICAL x102,859, 21.5 face, 23 black, 24.5-26 vortex, 28.5-29.5 CALAMITY x31.6 -> x3,252,691, 32-34 THE GREAT WAVE x26,021,529, 34.5-38.5 power count (slow), 40-44 end card "1 in 80,000"; also kraken-mythical, gold-rare, regular-common; marks in films/times.json). A frozen copy: /home/user/Ny mappe/docs/videos/trailer/src/v2-kraken-calamity-2106.mp4.
- OMINOUS SHOTS (1080x1920): trailer/shots/backdrop.mp4 (20 s loop: storm sea with tentacles above, the Lantern Maw below whose eye opens at 6.4 s; made to sit BEHIND a 16:9 gameplay band at y 556-1164), maw-rise.mp4 (3 s: the Lantern Maw rises beside a tiny ship, eye opens), eye-open.mp4 (1.5 s: giant eye opens, flash).
- WEAPON REEL: trailer/weapons/reel-9x16.mp4 (11.4 s, 49 weapons accelerating, near-miss on THE MAELSTROM EDGE, slam on THE GREAT WAVE at ~7.2 s), reel-16x9.mp4, art/ (every weapon at 1 px), page index.html (?t=ms, REEL.seek).
- LOGOS (the owner likes these two): trailer/logo/L2/ (THE KRAKEN) and trailer/logo/L3/ (THE ANCHOR-T): reveal-9x16.mp4 (3.3 s), logo-9x16.png, logo-alpha.png (transparent, for overlays).
- EVERYTHING ELSE we ever made, with the best moments picked by 45 scouts and how to film each live: /home/user/Ny mappe/docs/army/SCOUTS-196.md and /home/user/Ny mappe/docs/army/FILMING-MAP-196.md (skills, bosses, army set pieces, sea kings, the real fight page).
- Coming later from other builders (not ready yet, do not wait for them): fishing, gameplay, new bosses THE DAMNED GALLEON and THE BLACK SUN WHALE, new skills.

## 4. Tools
- /home/user/Ny mappe/tools/trailer/cut.py: JSON shot spec -> 1080x1920 mp4 + a contact sheet (read its docstring: src mp4/png/frames, frame modes crop/bands/zoom/fill, bands with bg "blur" or bg "video" + bgsrc (a backdrop), texts with slam/count-up, shake, flash, patches, black). Example of a full video with voice lines + sound effects: /home/user/Ny mappe/tools/trailer/video1.py (copy its approach; do NOT edit it).
- /home/user/Ny mappe/tools/trailer/film.js: film any page frame-exact (node film.js <url> <startMs> <durMs> <outdir> [--seek "js with T"] [--canvas '#id']); the local server http://127.0.0.1:8765/ serves /home/user/Ny mappe/docs/redesign/v3 (start it in the background if down).
- SOUND EFFECTS kit: /home/user/Ny mappe/docs/videos/trailer/sfx/ (impact, whoosh, riser, tick, slam, glitch, drone, logo .mp3). Make more with ElevenLabs: POST https://api.elevenlabs.io/v1/sound-generation with JSON {"text":..., "duration_seconds":..., "prompt_influence":0.5}.
- VOICE (ElevenLabs): POST https://api.elevenlabs.io/v1/text-to-speech/<voice_id>?output_format=mp3_44100_128 with JSON {"text":..., "model_id":"eleven_multilingual_v2" (or "eleven_v3", which understands audio TAGS like [laughs], [whispers], [excited], [sighs], [sarcastic]), "voice_settings":{...}}. ALWAYS send the header "xi-api-key: dummy": the network proxy puts the real key in. NEVER look for, print, read or write any API key or env file. Voices: Dave 7Nn6g4wKiuh6PdenI9wx (the owner's favourite, "so bad its funny"), Liam TX3LPaxmHKxFdv7VOQHJ (energetic social-media creator), Charlie IKne3meq5aSn9XLyUdCD (deep, energetic), Laura FGY2WhTYpPnrIDTdsKH5 (quirky), Jessica cgSgspJ2msm6clMCkdW9 (playful), Cat 54Cze5LrTSyLgbO6Fhlc (droll), Lyan tnVKC6NjwhdRxoQIfKue (sarcastic), River SAz9YHcvj6GT2YYXdXww (flat). NEVER use the cloned voices on the account (Heine, oscar, even, theodor). Trim silence from each line (ffmpeg silenceremove) and place lines on the timeline.
- Mix: voice clear on top, effects under it, -15 LUFS integrated, true peak <= -1 dBTP (ffmpeg loudnorm); silence before the biggest hit.

## 5. The spec for every video
- 1080x1920, 30 fps, H.264 yuv420p + AAC, 7-18 s (a "30 in 30" montage may be longer).
- FRAME 1 is the most striking MOVING image you have (not a logo, not a title, not black). A new visual event at least every 1.5 s. Big numbers. Captions 2-5 words, Jersey 25 font (/home/user/Ny mappe/tools/trailer/jersey25.ttf), inside x 60-930 and y 210-1530.
- End: the L2 or L3 logo for at most 1.5 s with "COMING SOON" (and optionally "discord in bio"); the loop back to frame 1 should feel seamless if possible.
- Larp is allowed: invent, exaggerate, stage. It just has to look GOOD.

## 6. Deliver (in /home/user/Ny mappe/docs/videos/squad/<your editor name>/)
For each of your two concepts: the mp4, its contact sheet (cut.py --sheet), and SCRIPT.md (the concept in one line, the hook frame, every spoken line and caption with times, the sounds, and your one-line bet on why it could be the winner). LOOK at your own sheet and listen to your numbers (ffmpeg ebur128) before you report; fix anything weak once. Report in under 150 words: paths, lengths, each hook in one line, the honest weakest point.
