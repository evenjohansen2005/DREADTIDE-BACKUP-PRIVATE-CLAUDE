# DREADTIDE standard outro (4.6 s since 2026-12-16 22:2x, owner 213 "NOBODY CAN SEE OR READ DREADTIDE OR DISCORD IN BIO"; the 2.5 s originals are outro-L*-2s5.mp4)
The hold (0.6-2.5 s of the original) is slowed 2.1x, so the words stay on screen ~4 s.

    python3 tools/trailer/outro/add_outro.py in.mp4 out.mp4 --logo L2|L3 [--cut-tail SECONDS] [--vo dave|cat|whisper|none]

Removes the last SECONDS of the input (the old logo card), appends outro-L2.mp4 (kraken) or outro-L3.mp4 (anchor) with a 0.1 s cross-fade,
mixes sting.wav + the voice tag over it, loudnorm two-pass to -15 LUFS, true peak <= -1 dBTP. Output 1080x1920, 30 fps. Example: test-02.mp4 (sheet-test-02.png).

## Beats (outro time)
- 0.00-0.60 logo lands (part of the reveal; L3 at 1.5x). Flash at 0.37.
- 0.10 sting. 0.20 voice tag starts ("Dreadtide. A Roblox game. Coming soon.", 2.2-2.4 s, sped up 1.06-1.3x to fit).
- 0.55 "A ROBLOX GAME" (90 px, white), 0.75 "COMING SOON" (110 px, gold, pulsing glow), 1.00 "DISCORD IN BIO" (70 px, cyan). Each slams in over 0.14 s.
- 0.60-2.50 hold: slow 3% push + the reveal's own motion (kraken eye, anchor cracks).
- Text is centred, y 1165-1510 (inside the safe zone); the logo is moved up 280-290 px so nothing overlaps it. Words say Roblox; no Roblox logo.

## Files
vo-dave.wav, vo-cat.wav, vo-whisper.wav (silence-trimmed), sting.wav (impact + logo shimmer from the sfx kit), build_outro.py (re-renders outro-L*.mp4 and sheet-L*.png), add_outro.py.
