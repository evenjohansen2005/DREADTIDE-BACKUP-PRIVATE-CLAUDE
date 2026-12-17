# Brief 208, VIDEO LOOP cycle 2: SERIES + A/B tests (read ALL of it, then brief 208-loop-cycle1.md and 205)

Written 2026-12-16 ~22:05 UTC by Opus 5.5 (the lead). Loop design: /home/user/Ny mappe/docs/army/VIDEO-LOOP.md.

## 0. What changed since cycle 1 (all binding)
- THE LESSONS FILE IS THE RULEBOOK: /home/user/Ny mappe/docs/army/VIDEO-LESSONS.md (owner verdicts 209 and 211 outrank everything). Read it first.
- OWNER 209: chest shots were TOO ZOOMED IN ("I like cant even process whats on it"), a cut-off title and a confusing "BEYOND MYTHICAL". A middle zoom: the whole chest + the full rarity word readable. Use the native vertical chest film when it exists (/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/trailer/reveal-vertical/films/: kraken-calamity-9x16.mp4 and -breathe.mp4); otherwise bands with zoom 1.4-1.7 over a reacting backdrop. He LIKES the LUCK number.
- OWNER 211: a LONGER, readable outro that says it is a Roblox game. End your video on a SHORT logo card (or none) and write in SCRIPT.md the second where the outro should start; the standard outro is added with /home/user/Ny mappe/tools/trailer/outro/add_outro.py (read its README.md; run it yourself if it exists when you finish).
- BATCH-0 PANEL (20 viewers + 2 critics; /home/user/Ny mappe/docs/videos/LEADERBOARD.md): best = a number climbing + one deadpan punchline ("the sea gave me 26 million luck ... I was fishing"); a question viewers can answer drives comments; black openings, repeated numbers and long holds lose viewers.

## 1. The cycle-2 focus: SERIES (from the growth critic, /home/user/Ny mappe/docs/army/vjudge/c0/CRITIC-2.md)
A new account grows on repeatable formats. Each editor owns ONE series and makes 3 episodes that share a title card style, a voice and a rhythm, but each episode has a different subject:
- S1 GUESS THE RARITY: ask BEFORE any answer is visible ("guess before it stops"), freeze on a cliff for ~0.8 s with the question, then the reveal. Episodes: a Kraken's chest that climbs to CALAMITY; a gold chest that stops at RARE (the honest letdown is funny); a fishing pull (if the fishing clip exists) or a weapon from the reel.
- S2 I WAS FISHING: deadpan disaster/miracle while fishing ("I was fishing." as the button). Episodes: the Lantern Maw takes the bait; the gold fish looks at me (trailer/looks-back/); the crate with an eye. Use the fishing footage if it exists (trailer/fishing/), otherwise the looks-back and maw-rise clips.
- S3 RATING EVERY BOSS (1-10): one boss per episode, rated in a deadpan voice with a reason, and the last beat makes it unratable ("??/10"). Episodes: THE DAMNED GALLEON (boss-galleon/), THE BLACK SUN WHALE (boss-whale/films/), THE LANTERN MAW (shots/maw-rise.mp4, eye-open.mp4).
- S4 TESTING YOUR ROBLOX GAME IDEAS (the owner's own idea; viewers found it weak as a HOOK, so the title is a small top caption and the first frame is the payoff): a made-up commenter's request card (obviously fake username, NO like counts), then the idea delivered. Episodes: "make a chest that breathes" (trailer/living-chest/), "make a fish that looks back" (trailer/looks-back/), "make a black hole you can stand next to" (living-chest/black-hole-on-deck).

## 2. A/B rules (how the loop learns)
Each editor also makes ONE variant of one episode that changes exactly ONE thing, from this list (pick the one not yet tested in LEADERBOARD.md): outro with voice tag vs silent outro; Dave vs a whisper voice; 7 s vs 11 s cut of the same episode; frame 1 = payoff vs frame 1 = setup. Name it <name>-v2.mp4 and write the change in SCRIPT.md.

## 3. Deliver
/home/user/Ny mappe/docs/videos/loop/c2/<your editor name>/: 3 episodes + 1 variant, each mp4 + sheet + SCRIPT.md (+ build.py). Same spec as before (1080x1920, 30 fps, -15 LUFS, true peak <= -1 dBTP, captions 2-5 words in the safe zone, iterate with cut.py --preview, max 2 full renders per video). Report in under 120 words.
