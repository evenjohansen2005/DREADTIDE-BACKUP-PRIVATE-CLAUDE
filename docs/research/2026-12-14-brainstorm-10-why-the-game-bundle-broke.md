# Brainstorm 10: why the first whole-game artifact was wrong, and what changes (2026-12-14 13:12 UTC, owner entry 66)

His words: not all the same size; the fish page is not 1:1 to the last one; some noises on the fish page are INSANELY loud; the bottom bar on the fish page is not the same.

## What actually happened (each one checked, with the evidence)
1. SIZE. I wrote "all pages fill the window at the same size" from reasoning. I never measured. Measured now (scratchpad sz.js): at a 1600x900 window Upgrades drew at 1280x720 (it never scales), Daily at 1600x900 (it scales in whole and quarter steps, and stayed at 1280 in a 1500x1000 window), Fishing at 1600x900 (scales smoothly). Three pages, three own "fit" rules.
2. NOT THE SAME FISHING PAGE. I put the FIX HELPER'S build of fishing into the bundle. That build changed many things he had never seen (one-line deck buttons, the depth list replaced by a rail, zone names removed, strips added, reveal timing). He had said fishing was "pretty good" and that he was done commenting on it: that is an APPROVED page. I shipped unreviewed changes to an approved page inside a release that was about something else, and I had re-run only two of its sixteen checks.
3. LOUD. Three faults of mine in the sound work, found by measuring the OUTPUT files and reading the browser's rules:
   - ffmpeg's limiter (alimiter) normalises the result back up to full level unless told not to (level is on by default). So my per-role targets were partly undone: e.g. the legendary reveal came out with a peak of -0.9 dB, a splash at -2.7 dB, coins 2 dB above target.
   - the browser's compressor (DynamicsCompressorNode) adds its own make-up gain, about +6 dB with my settings. I put it on every page as a "limiter", so the whole fishing page became about twice as loud as the one he approved, while I had turned the music DOWN. Loud effects over a quiet bed = "insanely loud".
   - I measured the INPUT files and my intentions, never the output, and I cannot hear. I told him the levels were balanced.
   - Deeper: the fishing sounds were ALREADY approved by his ear. I re-levelled something that was not broken, by a table.
4. BOTTOM BAR. I knew fishing kept its own bar and listed it under "not done" instead of doing it. A known difference in the one thing he had just been sad about (navigation) should have blocked the release.

## The pattern under all four
I released on what I believed, not on what I measured, and I mixed three kinds of change in one release (new container, new sound system, a helper's rework of an approved page). When it broke, nothing told me which change did it.

## What is changed now
- ONE SIZE: the host page owns the scale. The frame is always 1280x720 and the host scales it to the window, as big as fits. Robot test (scratchpad sz2.js): at four window sizes every page reports a 1280x720 view, a 1280x720 stage at 0,0 and the dock at y 644, height 76. bad 0.
- FISHING IS BACK to the approved source (the fixer's own backup of 08:32, scratchpad/orig, which includes the freeze fix; inventory.js was never touched). Kept on top, because he asked for them: the hero on the pier (entry 64) and the shared bottom bar (entry 66: the page's own 40 px strip removed, the button row moved up 36 px, shell mounted with top 'none'). The fixer's build is saved in sea/lab/fixer_build/ and is NOT thrown away: its changes will be offered to him one by one, as pictures, later.
- SOUND IS BACK to the original files. Only clipping files are turned down to a peak of -1 dB (pop, ice, thunder, perfect, amb_xmas, amb_sea), the music is set to -20 LUFS and played at 45%, and the master is a plain gain with no compressor: at 100% a page sounds exactly as it does alone. Every output file is measured after the build (pages/bundle/loudness-last-build.txt). The role table of brainstorm 9 stays as an idea for NEW sounds only.
- SAME BAR on all three pages.

## New rules (PLAYBOOK 55 to 60)
55. AN APPROVED PAGE IS FROZEN. Only what he asks for changes on it. A helper's rework of an approved page is shown to him as before/after pictures first, never slipped into a release.
56. ONE KIND OF CHANGE PER RELEASE to an approved thing, so a complaint points at one cause.
57. MEASURE THE OUTPUT, NOT THE PLAN. A claim in chat ("same size", "balanced", "1:1") needs a number or a picture produced AFTER the build. No measurement, no claim; say "not checked" instead.
58. WHAT HIS EAR OR EYE APPROVED IS THE REFERENCE. New things are matched to it; it is never re-tuned by a rule of mine. For sound: I may only turn things DOWN or leave them, never up, without his ear.
59. THE SHELL OWNS SIZE AND NAVIGATION. No page has its own fit rule or its own bar. The bundle test (sz2.js) runs before every publish of the game artifact: same view, same stage, same dock on every page at four window sizes.
60. A "not done" item that touches the thing he just complained about blocks the release.

## Improvements still to make (not done)
- A golden-picture test for approved pages: a screenshot set taken at approval, compared before each release.
- The pages' own scale code is still inside them (harmless at 1280x720, but dead weight): remove when each page is next opened.
- Sound: nobody with ears has checked the bundle; the Upgrades and Daily sounds have never been heard by him at all.
- The streak pill overlaps the name pill on fishing's first screen; it is in the approved source too, so it stays until he says otherwise.

## Wary list for the next step (fishing pop-ups: rods, bait, pearl upgrades, sky)
- This is a change to an approved page that he ASKED for: change only the pop-ups, nothing on the main screen.
- The stuck-pop-up bug lived in exactly this code (openPanel): qa/stuck.js after every change.
- Bait store and pearl shop already exist as built modules (tackle.js, pearlshop.js) but were only tested in a harness.
- They must pass the understanding tests (one NEXT, names, plain effects, four states) and not become a text wall again.
