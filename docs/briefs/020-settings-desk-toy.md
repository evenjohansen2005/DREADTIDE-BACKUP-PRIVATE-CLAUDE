# Brief 020 (seat: toy-maker): SETTINGS DESK toy, the captain's desk pop-up
Read docs/briefs/COMMON.md (rule 14: pop-ups end above the dock, the X in the same corner and working from the first frame; picture tabs; text on plates, 22 px or more), docs/seats/toy-maker.md, docs/research/2026-12-14-brainstorm-18-*.md section 4 (every line of the desk) and section 6, docs/OWNER-GUIDANCE-DIGEST.md sections 3 (ALL PAGES / SETTINGS; "just a bunch of text", 58) and 8 (phone/PC left open, 13). Open one fishing pop-up via http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1 (read only): where its X sits, where it ends.
WORK ONLY IN /home/user/Ny mappe/docs/redesign/v3/fxkit/pages/settings/lab/desk/ (index.html, desk.js, strip.js, strips/, NOTES.md).
FEEL only: 1280x720, pixel look, stand-in dock (76 px) and top strip, a game still behind. Settings work inside the toy (effects light calms the background, shake off stops a demo shake).
WHAT IT SHOWS: a pop-up as the CAPTAIN'S DESK, opening from a small gear/compass icon on the top strip. Every line is a PICTURE plus a SWITCH or SLIDER, the word only on a small plate:
- SOUND: music, effects, rare alert (three sliders; an object each, e.g. a gramophone, a drum, a bell).
- LOOK: effects full / medium / light; shake on/off; soft flashes; damage numbers all / totals / off.
- PLAY: auto-advance seas; retry bosses by itself; skip roll ceremonies below a chosen rarity (rarity colours as the picker); AFK mode.
- PEOPLE: my hero in the hall; chat bubbles; announcements; hide my name.
- SCREEN: PC / phone, with a sensible default marked.
- CODES: a box with its own little chest that opens on a good code (`TOY.code('X')`).
- LANGUAGE slot kept for later; HELP: replay intro, six-picture guides, credits, player number.
Nothing that changes progress, no shop. A child finds "music down" in one touch.
VARIANTS ON A SWITCH (`TOY.variant(n)`): A = a desk seen from above, each setting an object on it (drawers for groups); B = an open logbook, groups as bookmarks; C = a brass panel of levers and dials. Every variant: ends above the dock, the X in the same corner as the fishing pop-ups, works from frame one, Esc closes.
Expose window.TOY = { variant, open(), close(), set(key, value), state }.
PROVE: strip.js makes strips/desk_A/B/C.png (open, each group), strips/open.png (the open animation, frames), and prints page errors, words visible per group, smallest text size in px, the X's position per variant (must match), ms from click to the X working. Stranger test: a fresh sub-agent sees strips/desk_A.png only and is asked to find "mute everything but rare alerts" and "stop the screen shaking"; quote it. NOTES.md: weakest first, what is hard to port. Update your notebook.
REPORT under 160 words, weakest first.
