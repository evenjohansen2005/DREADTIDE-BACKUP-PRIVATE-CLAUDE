# Brainstorm 63: THE VARIATION ENGINE: TONS of variants, INSANELY cheap, still good (Opus 5.5, 2026-12-15 22:57 UTC; entry 163)

His words (copied from OWNER-LOG, entry 163):
- "it has to be generated FAST, and CHEAP, to make genuinely TONS, AND TONS, AND TONS, AND TONS of different variations for everything you are going to make"
- "generate it again and again, where you learn from the good ones, the bad ones, learning and learning, so this has to be INSANELY cheap, but it NEEDS to provide good quality."

## 1. MEASURED: what a variant costs today
Tonight's helpers used 199k-340k tokens each (11 runs). The two STILL storyboard rounds made ~20 variants each for ~270-295k: about 15,000 tokens PER STILL VARIANT; an animated variant costs 100k+. At that price "tons and tons" is impossible. The cost is an LLM writing, debugging and looking at every single variant by hand.

## 2. THE IDEA: stop asking a helper for variants; build GENERATORS once
- A GENERATOR is code with knobs (a "genome"): e.g. a chest = shape, lid, material, bands, lock, ornaments, aura, palette. Code makes 100s of variants in seconds at ZERO model cost.
- THE ART RULES ARE BUILT IN, so quality cannot drift: everything drawn at art resolution and scaled 2x (the pixel grid by construction), materials as fixed 3-tone ramps + highlight, a dark outline always, only SEA/PIRATE parts in the parts lists (THE THEME LAW), timings that cannot go under ART-DIRECTION rule 14.
- AUTO-METRICS filter the obvious failures before anyone looks (pixelgrid, focal brightness, silhouette area, colour count, holds, flashes per second).
- JUDGING IS A CONTACT SHEET: 48 variants on one picture costs me ~2-3k tokens = ~50 tokens per variant: about 300x cheaper than today.
- THE EVOLUTION LOOP (his "again and again"): pick the good ones -> the generator BREEDS them (mutation + crossover of their genomes) -> a new sheet -> pick again. Each generation costs one look.
- THE BEST JUDGE IS HIM, FOR FREE: an EVOLVE tab on the workbench: 24 variants in a grid, he clicks the ones he likes, BREED makes the next 24 from them in his browser (zero tokens), as many generations as he wants; EXPORT gives a short code he can paste to me (or I read it), so his taste trains the generator directly. (Like Picbreeder.)

## 3. What gets a generator, in order
1. CHESTS (v1): shape x lid x material x bands x lock x ornaments x aura x palette: thousands of distinct, in-style chests.
2. WEAPON TIER DRESS (v1, small): dress style knobs per tier (aura shape, outline glow, runes, trail, particles) on any m4 weapon.
3. REVEAL BEATS (v2, after the hero path 103 is judged): the climb style (mast, rings, sky, luck log), every beat's timing (within rule 14), camera moves, impact strengths, colours: hundreds of versions of the SAME reveal to tune the feel.
4. Later: storms, calamities, weapons themselves, crew, bosses' palettes.

## 4. Where the model is still worth paying for
- Building each generator ONCE (one helper, a precise brief: the genome, the parts lists, the rules, the API).
- Adding NEW PARTS when the sheets show the space is too narrow (a helper draws 10 new lock types, not 10 chests).
- My judging and the art direction (what to breed toward, what to forbid).

## 5. Risks (strict)
- Generators can make "samey" results (all variants feel like one family): fix with many part types and big knobs, and by adding parts from the losers' feedback.
- Random combinations can be ugly: the rules + metrics + his picks prune them; breeding converges fast.
- A genome can only express what its parts allow: the craft of each part still matters (that is where helpers go).
