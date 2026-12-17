# Brief 236: SCRIPT DOCTOR (owner 234-235, 2026-12-16 ~23:35 UTC, written by Opus 5.5)

## Why (his words, verbatim)
- 234: "I think we should use JESSICA for the voices from now on"
- 235: "Likje jessica sounded actually good and excited, the deadpan was honestly boring to listen to after the first 2 videos. / Also make sure WHAT they say in the video is good, like the lines they say, it must make sense or be intruging or something."

## The job
Rewrite the SPOKEN LINES (and the on-screen premise captions that go with them) of one family of short videos, so every video
makes sense to a 12-year-old who has never heard of the game, OR makes them need to know what happens next. Then check the timing
with one real render. You are a comedy/hook writer working with a voice actress (Jessica: young, bright, EXCITED).

Input: `docs/videos/loop/factory/c3/<FAMILY>/recipes/*.json` (10 concepts x variants a/b/c).
Output: `docs/videos/loop/factory/c4/<FAMILY>/recipes/*.json` (same ids with c4 instead of c3 is NOT needed: keep the ids, e.g. f1-06-a)
plus `docs/videos/loop/factory/c4/<FAMILY>/SCRIPTS.md`: one block per concept: id, every line, and what is ON SCREEN while each line plays.
Never edit the c3 files. Never edit render.py, clips.json or anything outside your c4 folder.

## THE RULES FOR THE WORDS (lesson 41, docs/army/VIDEO-LESSONS.md)
1. SENSE: every line is understood with zero context. No in-jokes, no cryptic fragments, no lore names without a picture explaining them.
2. LINE 1 IS THE HOOK (first ~1.5 s): a question, a promise, or something strange that needs an answer ("I caught a goldfish. It's looking at me.").
3. ONE PAYOFF that lands in one short line at the end, and it pays off line 1. A complete joke beats a vibe.
4. THE VOICE SAYS WHAT THE PICTURE SHOWS at that moment (or knowingly contradicts it for a joke). Never "here is a bamboo rod" over a storm rod.
5. SHORT: a 7-10 s body holds 12-20 words in total. Jessica talks ~2.3 words/s excited. Fewer words, bigger pictures.
6. Numbers only when they ARE the joke or the wow, said the way a kid would say them ("twenty-six MILLION").
7. Honesty: luck/odds stay on the game's scale (never "1 in 27,000,000"); no fake like/heart counts; no fake player chat.
8. Tags (eleven_v3) that are allowed: [excited] [amazed] [shocked] [gasps] [curious] [laughs] [nervous]. BANNED: [deadpan] [flat] [whispers] [bored].
   The factory adds [excited] to the first line and the last line by itself (voice_style "ends"); add a tag only where you want a different emotion.
   For a joke ending set "end_tag": "[laughs]" in the recipe.

## THE BAR: these are GOOD (F5, Opus): copy their shape, not their words
- "I caught a goldfish. / It's looking at me. / Wait. It's not looking at me. / That's its mom. / I put it back."
- "Eleven boarders on my boat. / I yelled for the captain. / Oh. I'm the captain. / Fine. I'll do it."
- "This thing nearly pulled me in. / It's bigger than the boat. / One in six hundred twenty-five thousand. / On a bamboo rod. / I had a prism rod. The whole time."
## These are BAD (c3): this is what you are fixing
- "A chest that is always common. / Open it. Common. / Open it. Common. One in nineteen. / Leo, I have never been this safe." (confusing)
- "That is not a boss. That is a splash." / "Nobody asked them." / "From ghosts." / "Very polite skeleton." (cryptic)
- "Luck: one, forty-two, thirty-six thousand." (a list of numbers is not a sentence)

## VARIANTS (keep learning while fixing)
- a = your best script, no music.
- b = the SAME script with music: "music": {"track": "<id from tools/trailer/music/library.json>"} (pick a bed that fits; a different one per concept).
- c = a DIFFERENT LINE 1 (another hook) with the rest the same, no music. That is the A/B test: which hook holds.
You may change shots (clip, off, dur) when the words need a different picture; every video still needs at least one clip with "real": true
(see clips.json). NEVER use a clip marked "rejected": true (the deck bosses: the owner rejected them).

## HOW TO CHECK (required)
- Read `tools/trailer/factory/SCHEMA.md` first (the recipe format, timing references like "s2-0.9", captions, music).
- After writing, render ONE recipe per 3-4 concepts to check timing and that every word is heard:
  `python3 tools/trailer/factory/render.py <recipe.json> --out /tmp/claude-0/s/856526756403/scratchpad/doctor-<FAMILY>`
  Read the WARN lines: a line "sped up" beyond tempo 1.25, or "pushed" more than 0.3 s, means TOO MANY WORDS for that slot: cut words
  or lengthen the shot. The speech check must say every line was heard (coverage 1.0, last_word_heard true).
  The machine is shared (4 cores, another batch renders): render ONE at a time, never in parallel, and never kill processes by name.
- Look at the sheet PNG the render writes (frames every 0.25 s): is the line on screen matching the picture? Are captions readable?

## REPORT (your final message, short)
- How many scripts rewritten, how many concepts you dropped as hopeless (and why, one line each), the 3 you think are strongest.
- The timing-check results (ids rendered, any warnings you could not fix).
