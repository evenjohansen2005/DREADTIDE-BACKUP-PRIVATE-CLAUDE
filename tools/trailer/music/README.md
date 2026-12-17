# DREADTIDE music beds (16 tracks, ElevenLabs /v1/music, instrumental)
Files: NN-mood.mp3 (~20 s, 192k). Metadata in library.json. raw/ = untouched generations. gen.py/build.py regenerate.
Skim: audition.mp3 (2 s of each, beep between). BPM is an onset estimate and may be half/double.
Loops use 20 ms fades, not sample-perfect: crossfade 0.3 s when looping.

## MIX RULE
- Bed sits ~12-16 dB under the voice (normalise bed to -16 LUFS, then volume -13dB).
- Duck under every spoken line: sidechaincompress (threshold 0.02, ratio 8, attack 20, release 300) keyed on the voice/effects track.
- Cut the bed to silence 0.2-0.4 s before the biggest hit.
- Fade out 0.5 s into the outro.
- Final: loudnorm I=-15, TP<=-1.5 dBTP.
- Never the same track on two videos posted the same day.
Demo: demo-the-sea-gave-me-with-music.mp4 (ocean pad bed).
