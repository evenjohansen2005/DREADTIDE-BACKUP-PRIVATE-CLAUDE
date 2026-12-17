# THE VIDEO FACTORY: recipe format (Opus 5.5, 2026-12-16, owner 217: "TONS and TONS of videos")

A video is a small JSON RECIPE. `render.py` turns it into a finished 1080x1920 TikTok mp4 with ONE ffmpeg filter graph
(no Python frame compositing), appends the standard 4.6 s DREADTIDE outro, normalises the sound (-15 LUFS, true peak <= -1),
runs `tools/judge/qc.py`, checks every spoken word with speech-to-text, and writes a contact sheet.

    python3 tools/trailer/factory/render.py my-recipe.json [--out DIR]          # one video
    python3 tools/trailer/factory/batch.py  my-recipes/ [-j 2] [--out DIR]       # a folder of recipes, skips the ones already rendered
    python3 tools/trailer/factory/voice.py "[amazed] line" --voice jessica       # hear a line on its own (cached)
    python3 tools/trailer/factory/add_folder.py <new footage folder> [--real]   # put new films into the catalog

Outputs, next to the recipe (or in --out): `<id>.mp4`, `<id>-sheet.png` (a frame every 0.25 s; grey labels = outro),
`<id>.json` (the recipe, the resolved timeline, warnings, qc, speech check, render time). batch.py also writes `index.csv`.

## The footage: `clips.json`
About 160 MOMENTS (not whole files). Each: `id`, `file`, `t0`/`t1` (seconds in the file), `aspect` (9x16 | 16x9), `tags`,
`has_text` (the film has game text in frame), `hook_grade` (0-3: how strong as FRAME 1), `real` (genuine game footage),
`frame` (the default framing), `note` (what happens). Read it before writing recipes:
`python3 -c "import json;[print(c['id'],c['hook_grade'],c['real'],c['t1']-c['t0'],c['note']) for c in json.load(open('tools/trailer/factory/clips.json'))['clips']]"`

- REAL (owner 220: every video must include at least one): `cal-*` / `myth-*` / `gold-*` / `common-*` / `rv-*` / `rvb-*` (the chest reveal), `gp1-*` / `gp2-*` / `gp3-*` (the fight page), `fish-*` / `rods-*` / `f2m-*` / `f2r-*` (the fishing page). The renderer refuses a recipe with no real clip (unless `"allow_no_real": true`).
- Invented (looks like the game, not in it): bosses `gal-*` `whale-*`, skills `guil-*` `lo-*` `gf-*` `door-*` `sea-*` `echo-*` `dbl-*`, creatures `breath-*` `hole-*` `gfl-*` `crate-*` `pearl-*` `goldfish-*` `atoll-*`, shots `eye-open` `maw-rise` `backdrop-*`, weapon reel `reel-*`.

## Recipe fields
```
{
 "id": "p1-sea-gave-me",            REQUIRED, unique, becomes the file name
 "family": "sea-gave-me",           variants of one idea share a family (index.csv groups by it)
 "notes": "one line: the idea and the bet",
 "voice": "jessica",                OWNER 234: ALWAYS jessica (render.py forces it unless "keep_voice": true). Others on file: dave | cat | river | liam | lyan | jessica | charlie | laura (NEVER whisper; never the cloned voices)
 "model": "eleven_v3",              eleven_v3 (understands [tags]) | eleven_multilingual_v2 (flat; tags are stripped)
 "voice_style": "ends",             OWNER 235: NO DEADPAN. ends = v3, first line [excited], middle untagged (Jessica is bright), last [excited] (set "end_tag": "[laughs]" for a joke); flat is turned into ends; [deadpan]/[whispers] tags are stripped;
                                    change with "start_tag", "mid_tag", "end_tag"; a line that already starts with a [tag] keeps it)
 "voice_settings": {...},           optional ElevenLabs voice_settings
 "tempo": 1.0,                      default speed of every line (pitch kept)
 "caption_style": "classic",        classic (white, 135 px, y 1410: below a 16:9 band) | top (y 300) | mid (y 960) | gold | boxed (dark box behind)
 "auto_captions": true,             every line gets captions cut into 2-4 word chunks timed to the voice
 "music": {"track": "07-boss-epic", "gain_db": -14, "start": 0.0},   A LIBRARY TRACK (tools/trailer/music/library.json id; see MUSIC below).
                                    Absent/null = no music. Old forms still work, without ducking: "drone" | {"name": "<bed>", "gain": -16} | {"file": "x.wav", "gain": -14}
 "hit_at": "s6+0.25",               the biggest hit (a TIME): the music goes silent 0.3 s before it. Absent = the end of the last count-up in "numbers"
 "outro": {"logo": "L2", "vo": "dave"},   L2 (kraken) | L3 (anchor); vo dave | cat | none. false = no outro (tests only)
 "shots": [ ... ],                  played in order, hard cuts
 "lines": [ ... ],                  spoken lines (ElevenLabs, cached)
 "captions": [ ... ],               extra on-screen words
 "numbers": [ ... ],                big counting numbers
 "sfx": [ ... ]                     sound effects
}
```
### A shot
```
{"clip": "cal-great-wave",          a catalog id (or "src": "path.mp4|png" with "t0")
 "off": 0.3,                        start this many seconds into the moment (t0 = moment t0 + off)
 "dur": 1.6,                        seconds ON SCREEN (output time)
 "speed": 1.0,                      >1 faster, <1 slow motion (the source window is dur x speed)
 "frame": {...},                    override the catalog framing (below)
 "push": [1.0, 1.12, "out"],        slow zoom from 1.0x to 1.12x over the shot (ease out | in | inout | linear)
 "punch": [1.2, 1.1],               at 1.2 s into the shot, jump 1.1x closer (a hit)
 "zoom": 1.2,                       a constant zoom
 "shake": [0.0, 0.4, 16],           start s, length s, pixels (decays)
 "flash": [0.0, 0.08, "#ffffff"],   start s, length s, colour (or a list of flashes)
 "dim": 0.3,                        darken the shot 30 %
 "black": true}                     a plain dark frame instead of footage (avoid: black = swipe)
```
Framing (`frame.mode`): `fill` (9:16 films; `cx`/`cy` to move), `bands` (16:9 film as a band over a blurred, darkened copy of itself:
`zoom` 1.4-1.7 crops the sides so the band is taller, `cx` centre in source px, `y` band centre on screen, `bg` blur | video (+`bgsrc`, `bgoffset`) | color,
`tint` + `tint_a` colours the background), `crop` (a 9:16 window of a 16:9 film: `cx`, `w`; only where NO text is in frame, owner 209),
`zoom` (`box` [x,y,w,h] in source px, scaled to fill).

### A line
```
{"text": "[shocked] twenty six million luck.",  v3 tags: [excited] [shocked] [amazed] [laughs] [nervous] [deadpan] [sighs] [sarcastic] [curious] [gasps]
 "at": "s4+0.35",                   when it starts (a TIME, below); omitted = right after the previous line
 "voice": "cat", "model": "...", "tempo": 1.1, "gain": 0,
 "max_dur": 1.5,                    speed the line up (up to 1.45x) if it is longer than this
 "caption": "26 MILLION LUCK"}      "auto" (default) | a fixed caption | false (no caption)
```
The renderer lengthens the last shot if the last line would run into the outro (owner 219: never cut a word) and checks every line
with speech-to-text (`<id>.json` -> stt; index.csv "speech": ok / MISS <line>).

### A caption / a number / a sound
```
{"text": "CALAMITY", "at": "s3", "to": "s3e", "y": 380, "size": 130, "color": "teal", "slam": true, "box": "#05070f@0.6"}
{"from": 1, "to_value": 26021529, "at": 0.15, "dur": 0.9, "to": "s0e", "y": 420, "size": 170, "color": "gold",
 "prefix": "x", "suffix": "", "label": "LUCK", "slam": true}          counts up (ease out) then holds the final value until "to"
{"name": "impact", "at": "s3", "gain": -6}                             sfx kit: impact slam whoosh tick riser glitch drone logo; or "file"
```
Colours: names foam gold red teal green white purple blue grey ink, or "#RRGGBB". Captions are auto-fitted to x 60-930 (2 lines if needed)
and kept inside y 210-1530. Numbers shrink to fit.

### TIMES
A number of seconds on the body timeline (0 = first frame; the outro starts after the last shot), or a reference:
`"s3"` start of shot 3 (counting from 0), `"s3e"` its end, `"s3+0.2"`, `"l1"` start of line 1, `"l1e+0.1"` end of line 1, `"end-1.0"`.

## THE CHECKLIST (follow every line; it is VIDEO-LESSONS.md in recipe form)
1. FRAME 1 = a `hook_grade` 3 moment that MOVES (never black, never a closed lid, never COMMON, never a logo or title). Start the voice by 0.15 s.
2. At least one `real: true` clip (owner 220), and the whole video must look like the game.
3. A new visual event at least every 1.5 s: a cut, a punch, a flash, a shake, a number. No shot over ~2 s without one; no static hold over 1.0 s (qc FAILs a 1.5 s freeze).
4. A line every ~1.5-3 s. Lines SHORT (2-6 words). BUDGET THE TIME: eleven_v3 speaks ~2.5 words/s (+0.3 s per tag/pause), multilingual_v2 ~3 words/s;
   a line must end before the next one starts (the renderer first speeds the earlier line up to 1.35x, then pushes the later one, and warns).
   Check a line's length first: `python3 voice.py "<text>" --voice <v>` prints its seconds (cached, so the render reuses it). Captions 2-5 words (auto does it). A spoken number must match the picture within 0.3 s (lesson 8): put the line at the shot where that number is on screen.
5. ONE breath before the biggest hit: 0.3 s of `cal-black` or a quiet shot, NO sfx in it, then slam + impact + flash + shake together.
6. Big numbers: one counter at a time, never two different numbers on screen at once (the film's own counter counts: do not lay a `numbers` counter over a band that shows one).
7. Chest footage: `bands` zoom 1.4-1.7 (the whole chest and the full rarity word visible, owner 209). `crop` only where no text is in frame (vortex, faces, black).
8. Ask a question the viewer can answer BEFORE showing the answer (guess the rarity, which one is yours). At most ONE ask; never "follow"/"like".
9. Say "1 in 80,000" (odds) rather than "luck x26,000,000" alone: kids don't decode the luck number (lesson 7).
10. Length: body 5-20 s (+ 4.6 s outro). Make the same idea at several lengths (7 / 12 / 18 / 25 s) as separate recipes in one family.
11. The last line must END at least 0.3 s before the outro (the renderer enforces it by lengthening the last shot: better to plan it).
12. No whisper voices (owner 212). Horror = a low normal voice with [nervous] / slow tempo 0.9.
13. Look at your sheet after rendering: frame 1, every caption readable, nothing clipped, no black, no frozen row. Read `<id>.json` warnings and stt.

## VARIATION KNOBS (make FAMILIES: copy a recipe, change ONE knob, new id, same family)
- **hook clip**: swap shot 0 for another hook_grade 3 moment (eye-open, cal-luck-climb, fish-cold-open, gal-eyes, gp3-final, atoll-rise, sea-wall ...).
- **voice**: dave / cat / river / liam / lyan / jessica / charlie / laura.
- **voice_style**: as_written / flat / ends; or tags per line ([amazed] vs [deadpan] on the punchline).
- **length**: drop or add middle shots to hit 7 / 12 / 18 / 25 s.
- **caption_style**: classic / top / mid / gold / boxed; or `auto_captions: false` (voice only) or no lines (text only).
- **music**: none / a library track (`{"track": "01-hype-trap"}`: 16 moods, see MUSIC) / its `start` (a different 20 s section feel) / `gain_db` (-12 louder bed, -16 quieter).
  Never the same track on two videos posted the same day.
- **order**: payoff first (cold open) vs build-up first; question first vs statement.
- **punchline**: the last line (deadpan fact, a question, a laugh), or end on the number with no line.
- **outro**: logo L2 / L3, outro vo dave / cat.

The six proof recipes (rendered, with sheets) are in docs/videos/loop/factory/proof/recipes/.

## Example 1: "the sea gave me" (number + deadpan punchline; batch 0 winner style)
```json
{"id": "p1-sea-gave-me", "family": "sea-gave-me", "voice": "dave", "model": "eleven_v3", "caption_style": "classic", "outro": {"logo": "L2", "vo": "dave"},
 "shots": [
  {"clip": "eye-open", "off": 0.0, "dur": 1.1, "push": [1.0, 1.12], "flash": [0.12, 0.12, "#FF7A1A"], "shake": [0.12, 0.4, 12]},
  {"clip": "cal-mythical-luck", "off": 0.3, "dur": 1.4, "frame": {"mode": "bands", "zoom": 1.5, "y": 860, "bg": "blur", "tint": "red", "tint_a": 0.25}, "flash": [0, 0.07]},
  {"clip": "cal-black", "off": 0.55, "dur": 0.3},
  {"clip": "cal-calamity-slam", "dur": 1.0, "frame": {"mode": "bands", "zoom": 1.5, "y": 860, "bg": "blur", "tint": "teal", "tint_a": 0.3}, "shake": [0, 0.5, 20], "flash": [0, 0.08, "#E8FFF9"]},
  {"clip": "cal-great-wave", "off": 0.3, "dur": 1.6, "frame": {"mode": "bands", "zoom": 1.5, "y": 860, "bg": "blur", "tint": "gold", "tint_a": 0.22}, "punch": [1.2, 1.1], "shake": [1.2, 0.4, 18]},
  {"clip": "fish-mythical-hit", "off": 0.1, "dur": 0.8, "shake": [0, 0.3, 10]},
  {"clip": "fish-trophy", "off": 0.4, "dur": 2.1, "push": [1.0, 1.08]}
 ],
 "numbers": [{"from": 1, "to_value": 36366, "at": 0.15, "dur": 0.9, "to": "s0e", "y": 420, "size": 170, "color": "gold"}],
 "lines": [
  {"text": "[excited] The sea gave me...", "at": 0.15, "caption": "THE SEA GAVE ME..."},
  {"text": "[shocked] twenty six million luck.", "at": "s4+0.35", "caption": "26 MILLION LUCK"},
  {"text": "[deadpan] I was fishing.", "at": "s6+0.2"}
 ],
 "captions": [{"text": "CALAMITY", "at": "s3", "to": "s3e", "y": 380, "color": "teal", "slam": true}],
 "sfx": [{"name": "drone", "at": 0}, {"name": "riser", "at": 0.15}, {"name": "impact", "at": "s1"}, {"name": "slam", "at": "s3"}, {"name": "impact", "at": "s3"},
         {"name": "whoosh", "at": "s4"}, {"name": "slam", "at": "s4+1.2"}, {"name": "impact", "at": "s5"}, {"name": "whoosh", "at": "s6"}]
}
```
## Example 2: "don't look down" (horror, no whisper, real fishing dive in the middle)
```json
{"id": "p2-dont-look-down", "family": "dont-look-down", "voice": "river", "model": "eleven_v3", "music": {"name": "drone", "gain": -16}, "outro": {"logo": "L2", "vo": "dave"},
 "shots": [
  {"clip": "eye-open", "off": 0.2, "dur": 0.55, "shake": [0, 0.5, 14], "flash": [0.25, 0.1, "#FF7A1A"]},
  {"clip": "fish-dive", "off": 0.2, "dur": 1.7, "push": [1.0, 1.1]},
  {"clip": "fish-something-huge", "dur": 0.9, "push": [1.0, 1.15, "in"]},
  {"clip": "crate-eye", "off": 0.6, "dur": 0.9, "push": [1.05, 1.2]},
  {"clip": "cal-black", "off": 0.6, "dur": 0.3},
  {"clip": "maw-rise", "off": 1.5, "dur": 1.3, "flash": [0.05, 0.12], "shake": [0.05, 0.7, 26]},
  {"clip": "fish-mythical-hit", "off": 0.05, "dur": 0.9, "shake": [0, 0.4, 16]}
 ],
 "lines": [
  {"text": "[nervous] Whatever you do...", "at": "s1+0.1", "caption": "WHATEVER YOU DO..."},
  {"text": "[nervous] don't look down.", "at": "l0e+0.25", "caption": "DON'T LOOK DOWN."},
  {"text": "[shocked] Too late.", "at": "s5+0.1", "caption": false}
 ],
 "captions": [{"text": "TOO LATE.", "at": "s5+0.05", "to": "s6e", "y": 1300, "size": 170, "color": "red", "slam": true}],
 "sfx": [{"name": "glitch", "at": 0}, {"name": "impact", "at": 0.05}, {"name": "whoosh", "at": "s1"}, {"name": "riser", "at": "s3"},
         {"name": "slam", "at": "s5"}, {"name": "impact", "at": "s5"}, {"name": "impact", "at": "s6", "gain": -9}]
}
```
## Example 3: "which one is yours?" (a question, flat voice, the real reveal of the same weapon)
```json
{"id": "p3-which-one-is-yours", "family": "which-one", "voice": "dave", "voice_style": "flat", "caption_style": "top", "outro": {"logo": "L3", "vo": "dave"},
 "shots": [
  {"clip": "reel-accel", "off": 0.6, "dur": 2.3, "frame": {"mode": "zoom", "box": [84, 400, 912, 1520]}},
  {"clip": "reel-nearmiss", "dur": 1.3, "frame": {"mode": "zoom", "box": [84, 400, 912, 1520]}, "push": [1.0, 1.1, "in"]},
  {"clip": "reel-slam", "dur": 1.3, "flash": [0.02, 0.1, "#19D3C5"], "shake": [0.02, 0.5, 22]},
  {"clip": "cal-great-wave", "off": 0.4, "dur": 1.5, "frame": {"mode": "bands", "zoom": 1.5, "y": 900, "bg": "blur", "tint": "teal", "tint_a": 0.3}},
  {"clip": "cal-endcard-count", "dur": 1.3, "frame": {"mode": "bands", "zoom": 1.45, "y": 900, "bg": "blur", "tint": "teal", "tint_a": 0.25}, "punch": [0.9, 1.08]}
 ],
 "lines": [
  {"text": "Which one is yours?", "at": 0.1},
  {"text": "Wait. Wait wait wait.", "at": "s1+0.05", "tempo": 1.1},
  {"text": "Okay. That one's mine.", "at": "s3+0.1"}
 ],
 "captions": [{"text": "1 IN 80,000", "at": "s4", "to": "s4e", "y": 1380, "size": 140, "color": "gold", "slam": true}],
 "sfx": [{"name": "tick", "at": 0.2}, {"name": "tick", "at": 0.6}, {"name": "tick", "at": 0.95}, {"name": "tick", "at": 1.25}, {"name": "riser", "at": 1.9},
         {"name": "slam", "at": "s2"}, {"name": "impact", "at": "s2"}, {"name": "whoosh", "at": "s3"}, {"name": "impact", "at": "s4", "gain": -10}]
}
```
(The reel is framed with box [84,400,912,1520] to hide its baked "WAIT FOR THE LAST ONE" text.)

## Folder layout for a batch
`<batch>/recipes/<id>.json` (the recipes you write) -> `python3 batch.py <batch>/recipes` -> `<batch>/<id>.mp4`, `<id>-sheet.png`, `<id>.json`, `index.csv`.
A rendered `<id>.json` holds its recipe (`"recipe"`) and a `recipe_hash`: batch.py re-renders only recipes whose hash changed (or `--force`).
render.py also accepts a rendered `<id>.json` as input (it uses the recipe inside).
Read every `<id>.json` "warnings": line pushed / sped up, shot runs past its moment (a frozen tail), caption overlaps a number, last shot lengthened.

## MUSIC (owner 224: "the 15 skills video had some nice background music ... not the same song on all the videos")
`"music": {"track": "<id>", "gain_db": -14, "start": 0.0}` + optionally `"hit_at"`. Tracks (`tools/trailer/music/library.json`, ~20 s each, audition.mp3 skims them):
01-hype-trap 02-shanty-stomp 03-pirate-fiddle 04-funny-pizzicato 05-eerie-musicbox 06-horror-drone 07-boss-epic 08-lofi-fishing 09-chiptune-adventure
10-suspense-ticking 11-fanfare-rare 12-tycoon-bouncy 13-calamity-synth 14-playful-whistle 15-raid-war-drums 16-ocean-pad.
The mix (render.py `music_bed`, the rule in music/README.md):
- the track starts at `start` s and LOOPS with 0.3 s crossfades under the whole body;
- it is levelled to -16 LUFS (from library.json's loudness) and then `gain_db` (default -14) is applied;
- it DUCKS under every spoken line: sidechaincompress (threshold 0.02, ratio 8 [`"duck"`], attack 20 ms, release 300 ms) keyed by the voice lines only (not the sfx);
- it goes SILENT 0.3 s (`"gap"`, 0.2-0.4) before the biggest hit: recipe `"hit_at"` (a TIME), else the end of the last count-up; back in 60 ms at the hit;
- it fades out over the first 0.5 s of the outro; the final mix is -15 LUFS, true peak <= -1 (loudnorm + limiter); speech-to-text then checks every line.
The rendered `<id>.json` has `"music"`: the track, loops, gain, hit_at.
```json
{"id": "m3-fishing-just-wanted-to-fish", "voice": "cat", "outro": {"logo": "L3", "vo": "cat"},
 "music": {"track": "08-lofi-fishing", "gain_db": -14, "start": 0.0}, "hit_at": "s5",
 "shots": [{"clip": "f2r-cold", "dur": 0.5}, {"clip": "f2r-rods", "off": 0.2, "dur": 2.0}, {"clip": "f2r-depths", "dur": 1.7}, {"clip": "f2r-huge", "dur": 1.2},
           {"clip": "f2r-luck", "dur": 2.4}, {"clip": "f2r-mythical", "dur": 1.0, "shake": [0, 0.4, 16]}, {"clip": "f2r-breach", "dur": 1.0}, {"clip": "f2r-card", "dur": 1.7}],
 "lines": [{"text": "[laughs] I just wanted to fish.", "at": 0.12}, {"text": "[curious] Deeper.", "at": "s2+0.2"},
           {"text": "[amazed] Gold... diamond... rainbow?", "at": "s4+0.05"},
           {"text": "[deadpan] One in six hundred twenty five thousand.", "at": "s6+0.1", "caption": "1 IN 625,000"}]}
```
The three proofs (hype 01, creepy 05, fishing 08) are in docs/videos/loop/factory/proof2/ (recipes/ beside them).
Pick by mood: hype/montage 01, 03, 15; creepy 05, 06, 10; funny/deadpan 04, 14; fishing 08, 16; chest/loot 11, 13; boss 07, 15; tycoon 12; retro 09; pirate 02.

## What the renderer can NOT do (use cut.py or ask a builder)
No per-pixel patches over stale game text (cut.py "patches"), no backdrop pulse on hits, no text that moves along a path, no transitions
other than hard cuts (and the outro cross-fade), no rotation. Pixel art: crop/zoom scale with nearest-neighbour from 1.9x up,
lanczos below; zoompan (push/punch/shake) resamples smoothly, so slow pushes on pixel art are slightly soft.

## The footage added 2026-12-16 (VF2): ids by folder (`src_folder` in clips.json)
- fishing2 (REAL, the re-filmed fishing page, camera follows the action): `f2m-*` (mythical cut: cold, pier, dive, swim-in, bite, reel, hit, out, card), `f2r-*` (rods cut: cold, rods, cast, depths, huge, luck, perfect, mythical, breach, card).
  Invented moments played on the same page (real: false): `snap-*` (the rod snaps), `breach-*` (an adult Sea King beside the pier), `abyss-*` (the Starless Maw at the lure).
- reveal-vertical (REAL, the chest reveal filmed natively 9:16, no bands needed): `rv-*` and `rvb-*` (breathing cut): intro, luck-ladder, climb, legendary, mythical, cal-charge,
  cal-black (the breath), cal-break, vortex (weak), calamity, open, peak (x26,021,529), temper, endcard. Times come from films/times.json.
- boss-4 (invented): `beacon-*` OLD BEACON, the lighthouse crab seen from our real deck: eyes, rise (hook), spot, slam, roar, card, look.
- deckboss-1, deckboss-2, deckboss-fable: catalogued but `"rejected": true` (owner: "They dont look good AT ALL"); render.py REFUSES a rejected clip.
- living-chest, looks-back, goldfish, skill-c, fb2 were already in the catalog (breath-*, hole-*, crate-*, gfl-*, pearl-*, goldfish-*, sea-*, echo-*, dbl-*, atoll-*).
- realgame (REAL, 2026-12-16, builder G): the unmodified fight page filmed frame-exact (film-real.js) and cut NATIVELY 9:16 with a following
  camera at whole-number pixel scale (compose.py; the real HUD moved into a phone layout: plate top, HP block, 2x2 skill cards at the bottom).
  `rg-*` (24 moments, has_text true, frame fill): wave (rg-wave-arrive/keel/smoke/fight), boss (rg-boss-522/rage/slam/950/falls/fight),
  cards (rg-card-keel/smoke/moon/ult, rg-skill-cards), THE LOOP in one take (rg-the-loop; parts rg-loop-950/chest/spear/nextsea/spear-hits),
  best moments (rg-best-950/keel/heal). Beats: realgame/NOTE.md. The films are SILENT: the recipe adds music/sfx. The bottom ~490 px are the
  game's skill cards (the caption at y 1410 sits on the HP block/cards: prefer caption_style top or mid over these clips).

## Adding footage
`python3 add_folder.py <folder> [--real]` appends AUTO 1.5 s windows for every new readable film (and prints the folder's NOTE.md lines with times);
then rename them into real moments in clips.json (id, t0/t1, tags, hook_grade, has_text, note). Or add exact moments:
`python3 add_folder.py <folder> --real --moment "rv-calamity:films/kraken-calamity-9x16.mp4:12.0-13.5:chest,slam:3:CALAMITY in native 9:16"`.

## PIN A LINE TO ITS SHOT (owner 253: "talking about the previous boss whilst showing the next")
A line may carry `"shot": i` instead of `"at"`. The factory then starts the line `lead` s after shot i begins (default 0.12; a second line on the
same shot follows the first) and makes shot i last at least the REAL spoken length of its pinned lines + `shot_tail` (recipe-level, default 0.35 s).
Pictures wait for words: put each line on the shot that shows what it says. A shot longer than its film is slowed (down to 0.35x), then gets a slow
push-in, so it never freezes.
    {"text": "Three: the Black Sun Whale. It ate the MOON!", "shot": 3, "caption": "#3 BLACK SUN WHALE"}

A shot never runs past the end of its catalog MOMENT (nor its film): if a pin or a long dur needs more time, the shot is slowed (down to 0.35x), then gets a slow push-in. Set "free_run": true on a shot to let it play on into the next part of the film on purpose.
