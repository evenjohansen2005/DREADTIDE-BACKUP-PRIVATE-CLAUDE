# Sound for hits, rolls and rare alerts, quiet by rule (brief 019, reader, 2026-12-14)
Roblox claims are "a source says", UNTESTED. Nothing was listened to; numbers are measured (ffmpeg ebur128 + spectrum script; table: `2026-12-14-sound-measurements.tsv`, 220 files). Paths under docs/redesign/v3/. Sync, the semitone step and the bass pre-hit are in game-feel.md.

## What exists, measured (the facts that change plans)
- The fight's `sfx/final/hit.webm` peaks 58 ms in and rings 1.15 s: at 2 kills a second the tails pile into a drone. `game/assets/s_hit.wav` peaks at 9 ms, rings 55 ms.
- The five fishing-era reveals are not a ladder: rare (-17.3 LUFS) is louder than epic (-20.4) and legendary (-18.3).
- Brainstorm 9's role table is no longer applied (rolled back in brainstorm 10); music plays at about -27. Levels live only in per-call volumes.
- The fight's loudest today: glory at 0.5, about -20 LUFS played. By COMMON 9, the ceiling.
- Two rarity families compete: the reroll toy's (`s_comet/s_claim/s_levelup`, bursts `s_star/s_crit/s_bell/s_roar`) and `sfx/final/reveal_*`: against COMMON 17.
- Harsh highs (energy above 4 kHz): `coins` 91%, `unlock` 82%, `reveal_rare` 77%, `ding` 64%.

## 1. Hits
- **Layers:** transient (<10 ms) = contact; body (mid) = character; low = weight; tail = ending. No transient: muffled; no body: thin. Light: crisp, little low, short tail. Heavy: more low and body, longer ring.
- **By weight:** light `s_hit`; skill + `slam` (2 ms attack, 140 ms ring); finisher `heartbeat` (98% bass) before contact + `slam` + `drum` tail; crit `s_crit` over `s_hit` (brighter, not louder).
- **Ladder grates** on AFK auto-hits: it climbs all night into a siren. Only on chains the player starts; cap +5; reset after 1.2 s without a hit; no random pitch on ladder hits.
- **At 1-2 kills a second:** at most 2 copies of a hit (oldest stopped), a minimum gap per sound (the fight has 60-160 ms), random pitch about ±1 semitone on plain hits (wide ranges "sound silly"), tails under 150 ms, no music ducking.

## 2. Rolls
- **The climb stops at the truth (COMMON 13):** `s_rise.mp3` (2.8 s, no bass, no harsh highs) from 0, cut with a 30 ms fade at the TRUE rarity: epic 1.0 s, legendary 1.6 s, mythical full. Below epic: no climb.
- **Rarity ladder:** one sound per colour, each about 2 dB above the one below. Fake-outs under 1% of pulls (one source) or the cue loses trust.
- **Serial stamp:** one dry hit, `s_stamp.wav` (ring 65 ms) + one `s_print.wav`; a tick per digit grates.

## 3. Rare alerts (hours of play, maybe across a room)
- **Learnable:** fixed rhythm and timbre per family, pitch tells members apart (Brewster). Families = COMMON 17's colours.
- **Not annoying:** pulses 100-500 ms, whole alert 1-1.5 s (Patterson: shorter annoys less); soft onsets startle less; rate and pitch raise urgency, so only RED may be fast. Mid register (centroid 300-2,000 Hz) carries across a room without the 2-4 kHz sting. Same alert at most once per 30 s; repeats merge.
- **Per event:** variant VIOLET; boss RED; rare drop = its rarity's roll sound; new sea GOLD (my reading).
- **Own slider** (brainstorm 18): a "rare alert" group that still plays when effects are muted.

## 4. Loudness for long sessions
- Console standard (Sony, via Audiokinetic and ITU): -24 LUFS over 30+ minutes, true peak -1 dBTP; portable -18; no PC standard. Bed -27 plus sparse effects lands near -24.
- **Played targets** (file LUFS + 20·log10(volume), before the master slider): bed -27; hits -31; common -28, +2 dB per rarity, mythical -20, the maximum. Volume = 10^((target - file)/20).
- **Roblox, a source says:** Sound and SoundGroup Volume 0-10; a group multiplies its children, keeping ratios; groups nest. Ducking: CompressorSoundEffect on the music group, SideChain = effects or alerts group; threshold -80..0, ratio 1-50, attack/release 0.001-1 s, so our 1.4 s return needs a scripted tween. PitchShiftSoundEffect 0.5-2, "computationally expensive". The player's own Roblox volume: not found.

## SOUNDS TO TRY (by ear; volumes are per call, levels played)
| # | purpose | file(s) | target | why |
|---|---|---|---|---|
| 1 | light/auto hit | `game/assets/s_hit.wav` vol 0.39, random pitch ±1 st, max 2 voices | -31 | 9 ms peak, 55 ms ring: no pile-up |
| 2 | skill / combo hit | 1 + `sfx/final/slam.webm` vol 0.28, ladder +1 st cap +5 | -28 | adds body; ladder only on player chains |
| 3 | finisher | `sfx/final/heartbeat.webm` vol 0.25 40 ms early, `slam` 0.62, `drum` 0.49 | -24 | bass before contact, weight from layers |
| 4 | crit | `game/assets/s_crit.wav` vol 1.0 over 1 | -27 | brighter, different, not louder |
| 5 | roll climb (epic+) | `game/assets/s_rise.mp3` vol 0.79, cut at 1.0 / 1.6 / 2.8 s | -26 | stops at the true rarity |
| 6 | rarity ladder | `sfx/final/reveal_low` 0.47, `reveal_rare` 0.37, `reveal_epic` 0.66, `reveal_legend` 0.65, `reveal_mythic` 0.57 | -28 → -20 | turns the measured non-ladder into 2 dB steps |
| 7 | serial stamp | `game/assets/s_stamp.wav` 0.64 + `s_print.wav` 0.51 | -27 | dry, 65 ms |
| 8 | VIOLET variant alert | `sfx/final/el_dark.webm` 0.45 (alt `game/assets/s_constel.wav`) | -24 | slow onset, no highs |
| 9 | RED boss alert | `sfx/final/horn.webm` 0.44 | -22 | 376 Hz centroid, no sting, carries |
| 10 | GOLD new sea | `game/assets/s_title.wav` 1.0 | -23 | mid register; unheard by me |
| 11 | pity bar tick | `game/assets/s_seg.wav` 0.34 | -32 | 0.14 s bass tick, quieter than hits |
| 12 | one motif family (2-3 notes, same timbre, pitch per event) | NEW, not made | -24 | true earcons; 8-10 are borrowed |

## Five rules proposed for ANIMATION-BIBLE (not edited)
1. A sound that can fire more than once a second peaks within 10 ms, rings under 150 ms, plays at most 2 copies at once, and gets ±1 semitone random pitch (never on ladder hits).
2. Loudness follows rarity, set by played level: bed -27, hits -31, common -28, +2 dB per rarity, mythical -20; nothing louder than -20, true peak -1 dBTP or lower.
3. One sound per colour: a rarity's roll sound IS its alert; violet, red and gold have one sound each; no page invents a second.
4. A roll's climb uses one rising file cut at the true rarity; no climb below epic.
5. Alerts: 1-1.5 s, mid register, no file with over 25% of its energy above 4 kHz, each at most once per 30 s, in their own group that plays when effects are muted; the music ducks only under alerts and big moments and returns slowly.

## Not checked
No listening; spectra are whole-file averages; Roblox behaviour untested; the music's key (for a tuned ladder) unknown.

## Links
[Sound groups, Roblox](https://create.roblox.com/docs/sound/groups) · [Sound objects, Roblox](https://create.roblox.com/docs/sound/objects) · [PitchShiftSoundEffect](https://create.roblox.com/docs/reference/engine/classes/PitchShiftSoundEffect) · [Wwise mastering, loudness](https://audiokinetic.com/en/mastering-a-game-with-wwise-part1) · [ITU-R BS.2434](https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-BS.2434-2018-PDF-E.pdf) · [Unreal sound concurrency](https://dev.epicgames.com/documentation/unreal-engine/sound-concurrency-reference-guide) · [Wwise voice cooldown thread](https://www.audiokinetic.com/qa/8231/event-and-voice-cooldown-feature-request?show=12282) · [Pitch shifting](https://gamedeveloper.com/audio/the-power-of-pitch-shifting) · [Impact layers](https://violetrecording.com/how-to-make-impact-sounds/) · [Heavy hits](https://exputer.com/features/what-makes-combat-hits-feel-heavy-action-games/) · [Patterson, warning guidelines](https://www.ioa.org.uk/system/files/publications/RD%20PATTERSON%20GUIDELINES%20FOR%20THE%20DESIGN%20OF%20AUDITORY%20WARNING%20SOUNDS.pdf) · [Patterson, British Rail warnings](https://www.ioa.org.uk/system/files/publications/RD%20PATTERSON%20P%20COSGROVE%20R%20MILROY%20MC%20LOWER%20AUDITORY%20WARNINGS%20FOR%20THE%20BRITISH%20RAIL%20INDUCTIVE%20LOOP%20WARNING.pdf) · [Brewster earcon guidelines](https://www.dcs.gla.ac.uk/~stephen/earcon_guidelines.shtml) · [Card reveal choreography](https://medium.com/n3twork/choreographed-emotion-6-steps-to-a-great-card-reveal-ux-a6e6bb8487dd) · [Cookie Run pull anecdote](https://ava.ead.domalberto.edu.br/cookie-run-kingdom-gacha-animations)
