# Brief 254: THE WORDING PASS (owner 251-254, 2026-12-17 ~01:00 UTC, written by Opus 5.5)

## His words (verbatim)
- 254: "Also do another pass on wording, to make our game sound as good as possible, a good starting hook, perhaps a good ending, then we have the outro after that aswell"
- 253: "the timing is messed up on the text and what is said like its talking about the previous boss whilst showing the next ... Really think. We are getting really good on making videos, keep learning and evolving and critiquing and taking my critique"
- 252: "atleast market it as, you start out hitting hard too, but will you ever be good enough to hook the moon?"
- 251: "Some videos show an insane skill, then is like "the real game is good too" ... this is actually dissing our game."
- 250: "it isnt the 100% real gameplay, and it has edits haha ... advertise like IT HAS SO MUCH MORE"
- 245: he LOVES the hook "[curious] Want to see my favorite card?" ("thats GOOD as a hook, really good ... Do not go against that.")

## The job
Go through EVERY script of the families below, and for each -a recipe (the only version rendered) rewrite where needed so that:
1. THE HOOK (line 1, starting at 0.05 s, <= 5 words, over the strongest picture at frame 0) is the best it can be: a question, a shock, a promise,
   a strange claim, or his favourite: a warm "[curious] Want to see my ...?". Vary the hook types inside a family.
2. THE GAME SOUNDS GREAT: no self-own, no dissing the real game (lesson 51), aspiration when real and invented meet (lesson 52:
   "you start out hitting hard... but will you ever hook the moon?"), no "no edits"/"100% real" claims (lesson 50); the real footage only at its best.
3. THE ENDING (the last line, right before the 4.6 s outro that says "DREADTIDE, a Roblox game, coming soon") lands: a payoff + a pull toward the game
   or a comment ("Think you can reach them?", "Which one would YOU pick?", "I'm keeping it."), never a shrug, never a dead last frame.
4. EVERY LINE IS PINNED to its shot: add "shot": i to each line (and remove its "at"); the factory then makes shot i last the line's real spoken length
   + 0.35 s (owner 253: pictures wait for words). Put each line on the shot that SHOWS what it says. Shots without a line just play.
5. Sense for a 12-year-old with no context, one payoff, Jessica fast + excited (forced by the factory), music always, at least one "real": true clip.
Keep what already works (f5-01 "That's its mom. I put it back.", f5-03 "Oh. I'm the captain.", f4-02's favourite-card hook, f2-04 "That's its MOM").

## Scope (in this order; nobody else edits these now)
- docs/videos/loop/factory/c4/F5, F4, F3, F2, F1, F6 (`recipes/*-a.json` + update SCRIPTS.md)
- docs/videos/loop/factory/skills/recipes/sk-*.json (sk-07 is retired: leave it out)
NOT in scope (other writers are working there): c4/F7, f8/, f9/, skills2/.

## Check (required)
Read `tools/trailer/factory/SCHEMA.md` (the "shot" pin is new: a line with "shot": i; optional "lead" seconds, default 0.12; recipe "shot_tail", default 0.35).
Render every recipe you changed, ONE at a time:
  `python3 tools/trailer/factory/render.py <recipe.json> --out <that family's folder>`   (it overwrites the family's mp4; the feed then posts the new version)
and look at its sheet: every line on the picture it talks about, the hook in the first second, the ending readable, no frozen frame, qc PASS, every word heard.
The machine is shared: one render at a time; never kill processes by name.

## Report (short)
Per family: how many scripts changed, the 5 best new hooks and the 5 best new endings (verbatim), anything you could not fix.
