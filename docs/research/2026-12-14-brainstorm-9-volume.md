# Brainstorm 9: sound levels for the whole game (2026-12-14 13:01 UTC, owner entry 63: "BRAINSTORM THAT TRULY THE VOLUME PART")

I cannot hear. So the method is: MEASURE every file, set levels by RULES, and let his ear correct the rules (never single files).
Measured with ffmpeg ebur128 (table: pages/bundle/loudness-last-build.txt; repeat: bash pages/bundle/build_bundle.sh).

## What the measurement showed (before any fix)
- The 60 sound files ranged from -12 to -25 LUFS: a 13 dB spread decided by whoever made each file, not by importance. The loudest things were a zap, a cut and a power-up; the quietest a plop, a bomb and a morph.
- Six files clipped (peak above 0 dB): pop +3.3, ice +2.6, thunder +1.9, amb_xmas +1.6, perfect +1.1, amb_sea 0.0.
- The new music was mastered at -13.9 LUFS: LOUDER than almost every effect. Played as it is it would bury the game.
- Three files (ui_tap, cast, reveal_low) are too short to measure as loudness at all.
- One file (fishing's unlock.webm) had a broken length (reported 27 hours).
- Each page set its own volumes in code (0.25 to 0.7) with no shared scale; three pages, three mixers, no limiter between them and the speaker except in fishing.

## The thinking (what makes volume feel right in an idle game)
1. LOUDNESS FOLLOWS RARITY, NOT SIZE OF FILE. A sound heard 2,000 times an hour (tap, cast, plop) must be the quietest thing in the game or the player mutes it within ten minutes; and a muted game has lost its rewards. A sound heard once an hour (a legendary) may be the loudest. Annoyance = loudness x how often.
2. THE LADDER MUST BE AUDIBLE: common reward < rare < legendary, each step about 3 dB. If a common catch is as loud as a mythical one, the mythical is worth less.
3. MUSIC IS A BED, NOT A PERFORMER. For trance the music must be steady and under everything: about 6 to 8 dB below ordinary effects. It must never jump; the only thing allowed to move it is a big moment, which pushes it DOWN for a second (ducking) so the reward owns the room, and lets it come back slowly. A fast return pumps and breaks the trance.
4. DUCK ONLY UNDER PEAKS. First setting dipped the music for every plop (measured: ordinary fishing effects sit at -45 to -22 dB at the output); that would make the music flutter all the time. Now only output above -26 dB dips it, up to 8 dB at -12 dB; down in 0.08 s, back in 1.4 s.
5. STACKING: Auto fishing, coin showers and a reveal can fire ten sounds in the same half second. Sums clip. A limiter on the master catches it (compressor: threshold -12 dB, ratio 8, 3 ms attack), on every page.
6. THE FIRST SECOND: a player who is startled mutes the tab. The music fades in over 3 s and starts only after the first tap (browsers also demand that).
7. THE LOOP SEAM: a 90 s track that clicks or drops at the seam breaks the spell every 90 s. Two players cross-fade over the last 4 s. (Not yet heard by anyone: he must listen at 1:26 to 1:34.)
8. ONE MUSIC ACROSS PAGES: the music lives in the outer page, so changing page does not restart it. A restart at every page change would be the opposite of a trance.
9. AMBIENCE (sea, rain, gulls) sits far below (-34): it is felt, not heard, and it competes with the music for the same job. If both feel like too much, ambience goes first.
10. CONTROL: two sliders (MUSIC, SOUND EFFECTS), remembered; the Settings switches of the game mute the same two. Default music 45%, effects 80%: headroom to turn UP, since phone speakers are quiet and headphones are loud.
11. PHONE SPEAKERS have no bass: the deep bass of this track vanishes there and the marimba carries it. Tiny speakers also make 2 to 4 kHz taps harsh: one more reason the frequent sounds are the quietest.
12. HIDDEN TAB: music goes silent when the tab is hidden.
13. ROBLOX LATER: the same table becomes three SoundGroups (Music, Effects, Ambience) with these relative levels, and the same ducking through a CompressorSoundEffect side-chained to the Effects group. The role table below carries over as it is.

## The rule that was built (pages/bundle/build_bundle.sh role(); files are re-encoded for the bundle only, sources untouched)
| role | examples | target |
|---|---|---|
| heard all the time | tap, cast, plop, reel, pop, heartbeat | -29 LUFS |
| ordinary feedback | coins, ding, hit, splash, stash, unlock, drum, slam | -23 |
| big moments | rare/epic reveal, perfect, zap, thunder, horn, power | -20 |
| rare peaks | legendary and mythical reveal, fanfare, glory | -17 |
| ambience | sea, rain, night, gulls | -34 |
| music | the trance track | file at -20, played at 45% (about -27) |
Every file is limited to a peak of about -2 dB, so nothing clips. Files too short to measure get their peak placed 13 dB above their target.
At run time (pages/bundle/audiofix.js + the host page): one master effects gain, the limiter, the level meter that drives the ducking, the saved sliders.

## Proven by robot (not by ear)
Music starts after the first tap and reaches 0.45 in 3 s; a test tone at -8 dB pushed it to 0.17 and it was back at 0.42 three seconds later; ordinary fishing sounds leave it alone; page changes do not restart it; no missing files; console errors [].

## NOT known (needs his ear)
- Whether -29 for taps is too quiet and -17 for legendaries too loud; whether the music at 45% is right; whether the ducking is felt as pumping.
- The loop seam. Sound on a phone. The pages' own per-call volumes still differ (0.25 to 0.7) on top of the file levels.
- What to change if wrong: the role table (one number per role), never single files.

## Wary list
- A second music take later must be normalised the same way or the levels shift.
- New pages must load audiofix.js first (the bundle script does it) or they escape the master.
- Fight will add fast hit sounds: they belong in "heard all the time", not "ordinary", or the fight page will be the loud one.
