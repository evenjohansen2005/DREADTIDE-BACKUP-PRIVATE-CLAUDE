# Game feel, "juice", animation craft and anime/manga impact conventions (numbers first)

Scope: practical, sourced techniques that make a 2D pixel-art game's moments feel strong with no sound, with the values practitioners use. Researched 2026-12-16. Frame-to-time conversions used throughout: at 60 fps, 1 frame = 16.7 ms; at 24 fps (film/anime), 1 frame = 41.7 ms.

How to read each important finding (record format requested by the coordinator):
Claim / Source (original + where I read it) / Date / Kind (measured study, practitioner rule, observed in a shipped game, opinion) / Establishes / Does not establish / Limitations / Confidence / Implication for a 2D pixel-art pirate game (fights, loot chests, reveals).

Primary material I read directly (not only summaries): the released source of Celeste's player class (GitHub, NoelFB/Celeste, `Player.cs`, 5,471 lines); the released source of the "Juice it or lose it" breakout demo (GitHub, grapefrukt/juicy-breakout); Bevy engine's official 2D screen-shake example that implements Eiserloh's trauma model; the W3C WCAG 2.2 Understanding page for SC 2.3.1; Xbox Accessibility Guidelines 117 and 118; SmashWiki's hitlag formulas (community datamined); the arXiv abstract of 2208.06155. Everything else is from secondary write-ups and is marked so.

---

## 1. Game feel and "juice": the technique list and the values (Swink, Jonasson & Purho, Nijman, Eiserloh)

### Takeaway
The working toolkit is small and well documented: a short global freeze on impact (Celeste: 50 ms, 100 ms for explosions), directional screen shake that decays fast (Celeste: 0.1 to 0.2 s; Eiserloh's trauma model squares a 0 to 1 "trauma" value so small hits barely move the camera and big hits jump), squash and stretch of 1.4 to 1.6 on one axis with a fast return, elastic easing on UI and blocks (50 ms out, 600 ms elastic back), particles, and "permanence" (debris that stays). The one controlled experiment found reports an inverted U: medium and high juice beat both none and extreme juice, so more is not always better.

### Cited Findings

**F1.1 Celeste freezes the whole game for 0.05 s on dash start and 0.1 s on explosion launches; it skips the freeze when the game is already in slow motion.**
- Source: Celeste `Player.cs`, lines 3449, 3839, 3985, 4239 (`Celeste.Freeze(.05f)`, `Celeste.Freeze(.1f)`; guarded by `if (Engine.TimeRate > 0.25f)`) — [GitHub NoelFB/Celeste Player.cs](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs). The v1.4.0.0 changelog independently states "explosion impacts freeze the game for 0.1s" — [itch.io changelog](https://maddymakesgamesinc.itch.io/celeste/devlog/237097/v1400-changelog). Also a 0.01 s freeze with a shake at line 5000.
- Date: game 2018; player source published 2018.
- Kind: observed in a shipped game (read from its code).
- Establishes: a highly praised action game uses 3 frames (50 ms) of freeze for its core action and 6 frames (100 ms) for a bigger hit; freezes are not stacked on top of slow motion.
- Does not establish: that these values are optimal, or how they feel in a non-platformer.
- Limitations: one game; values tuned with sound and rumble, which the project may not have.
- Confidence: high (read directly).
- Implication: start chest-lock breaks, sword hits and coin bursts at 3 frames (50 ms) of freeze; reserve 6 frames (100 ms) for "big" beats such as the lid blowing off; never freeze during an already slowed moment.

**F1.2 Celeste's directional screen shake is short: 0.1 s for bounces, 0.2 s for dashes, 0.5 s for one big event; shake is pushed along the action's direction.**
- Source: `Player.cs` lines 1908, 1948, 3565, 3924, 5274 (`DirectionalShake(DashDir, .2f)`), 4944 (`DirectionalShake(new Vector2(0, 1f), 0.5f)`) — [GitHub](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs).
- Date: 2018. Kind: observed in a shipped game.
- Establishes: shake duration of 6 to 12 frames for routine actions, 30 frames only for a rare large event; direction matches the cause.
- Does not establish: amplitude in pixels (the `Level.DirectionalShake` implementation is not in the released file).
- Limitations: amplitude unknown; Celeste renders at a low internal resolution (320x180 from my background knowledge, not verified here) and scales up, so any shake is in whole low-res pixels.
- Confidence: high for durations, none for amplitude.
- Implication: chest reveals and hits should use short, directed shakes (lid flies up, shake goes up); long shakes are a rare "event" tool.

**F1.3 Celeste squash and stretch values: jump (0.6 wide, 1.4 tall); super bounce (0.5, 1.5); side bounce (1.5, 0.5); landing squash lerps up to (1.6, 0.4) in proportion to fall speed; duck (1.4, 0.6); respawn (1.5, 0.5); everything returns to 1.0 at a linear 1.75 units per second.**
- Source: `Player.cs` lines 1688, 1910, 1950, 2557-2559, 2861, 5231, and 1165-1166 (`Calc.Approach(Sprite.Scale.X, 1f, 1.75f * Engine.DeltaTime)`) — [GitHub](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs).
- Date: 2018. Kind: observed in a shipped game.
- Establishes: exaggerated, non-volume-preserving squash (0.6 x 1.4 = 0.84 area; 1.6 x 0.4 = 0.64) on a single frame, with recovery in about 0.23 s (from 1.4) to 0.34 s (from 1.6). The amount scales with the cause (fall speed).
- Does not establish: values for objects other than a small character sprite.
- Limitations: Celeste scales a sprite drawn on a 320x180 buffer, so the scale is quantised to low-res pixels.
- Confidence: high.
- Implication: a chest lid pop or coin burst can take a 1.4 to 1.6 stretch that eases back in 0.2 to 0.35 s; scale the squash with how "heavy" the reveal tier is.

**F1.4 "Juice it or lose it" demo values, from its released source: block "jelly" = scale to 1.2 in 0.05 s (quadratic in-out), then back to 1.0 over 0.6 s with elastic ease-out, with the Y axis delayed 0.05 s after X; blocks tween in over 0.7 s with a choice of linear, quadratic-out, back-out or bounce-out; ball stretches up to 1.3 x 0.8 with speed (animated version clamped 0.85 to 1.35); ball gets +1.5 extra scale on a hit that decays; brightness tween 0.7 s back-out; destroyed blocks take 2 s to fall away; trail 30 segments.**
- Source: grapefrukt/juicy-breakout `Block.as` lines 51-59, 104, 119-125; `Ball.as` lines 91-141; `Settings.as` — [GitHub grapefrukt/juicy-breakout](https://github.com/grapefrukt/juicy-breakout). README: "An example that we made for a talk at Nordic Game Indie Night"; talk video [YouTube](http://www.youtube.com/watch?v=Fy0aCDmgnxg).
- Date: talk 2012; repository last commit 2017.
- Kind: practitioner demonstration (the code behind the talk).
- Establishes: the "pop" shape practitioners use: very fast overshoot (50 ms) then a long elastic settle (600 ms), axes slightly offset in time to look rubbery.
- Does not establish: which settings were on during the live talk (all toggles default to off in `Settings.as`).
- Limitations: an 800x600 vector game, not pixel art; elastic easing on pixel art causes sub-pixel wobble unless snapped.
- Confidence: high for the coded values.
- Implication: item cards, rarity banners and number counters can "land" with a 50 ms overshoot to 1.2 and a 0.6 s elastic settle; offset X and Y by 50 ms for a jelly feel.

**F1.5 The same demo exposes hit-freeze as four knobs: duration 0 to 320 ms, speed multiplier 0 to 1 (0 = full stop, values between = slow motion), fade-in 0 to 160 ms and fade-out 0 to 160 ms. Screen shake is a damped spring (drag 0.1, elasticity 0.1) kicked by the negative of the ball's velocity times a power of 0.5, so the screen is pushed along the impact direction and springs back.**
- Source: `Freezer.as`, `Shaker.as`, `Settings.as` lines H10-H16, H0-H1; `Main.as` line 318 — [GitHub](https://github.com/grapefrukt/juicy-breakout).
- Date: 2012. Kind: practitioner tool.
- Establishes: practitioners treat freeze as a time-scale curve (ramp into slow-mo, hold, ramp out), not only a hard stop; and shake as a directional spring, not random jitter.
- Does not establish: which values feel best (the ranges are slider limits).
- Limitations: slider limits are a designer's guess at a useful range.
- Confidence: high that these are the knobs; low on "good" values.
- Implication: for reveals, use a "freeze then ease out" curve (e.g. 0 speed for 50 to 100 ms, then 100 to 160 ms ramp back) rather than an abrupt stop and start; push the camera along the reveal's direction.

**F1.6 Eiserloh's trauma model: each event adds "trauma" (0 to 1, clamped); trauma decays linearly over time; shake = trauma squared (or cubed); camera offset and rotation = max value x shake x smooth noise (Perlin), so the camera moves rather than teleports.**
- Source: original talk Squirrel Eiserloh, "Math for Game Programmers: Juicing Your Cameras With Math", GDC 2016 — [GDC Vault](https://gdcvault.com/play/1023146/Math-for-Game-Programmers-Juicing); [Game Developer write-up](https://gamedeveloper.com/programming/video-sprucing-up-cameras-with-math). Implementation that cites the talk: Bevy engine official example `2d_screen_shake.rs` — [bevy.org example](https://bevy.org/examples/camera/2d-screen-shake/), [source](https://docs.rs/bevy/0.17.3/src/2d_screen_shake/2d_screen_shake.rs.html).
- Date: 2016 (talk); Bevy example current in 2026.
- Kind: practitioner rule (talk) plus reference implementation.
- Establishes: why squaring matters (Bevy's comment: linear shake does not feel punchy; 0.2 trauma gives 0.04 shake, 0.9 gives 0.81, per a secondary summary), and that repeated small hits accumulate more than linearly.
- Does not establish: Eiserloh's own numeric defaults (I could not get his slides).
- Limitations: Bevy's numbers are Bevy's choices: decay 0.5 per second (full trauma gone in 2 s), exponent 2, max rotation 10 degrees ("somewhat high but still reasonable"), max translation 20 px ("low enough to not be distracting"), noise speed 20 ("fairly fast"), 0.4 trauma per hit.
- Confidence: high on the model; medium on the specific numbers (implementation defaults, not the talk's).
- Implication: a reveal chain can add trauma per beat (crack 0.2, lid 0.4, legendary burst 0.8) so shake grows non-linearly as the tier rises; for pixel art, drop rotation (rotating pixel art blurs it) and round translation to whole art-pixels; 20 screen px at a 4x scale is 5 art-pixels.

**F1.7 Nijman's "The Art of Screenshake": a dull shooter is improved by about 30 small tweaks. Confirmed specifics: shake the screen slightly in the direction opposite the player's gunfire (kick), and give enemies a 33% chance to explode harmlessly on death.**
- Source: Jan Willem Nijman (Vlambeer), talk at the Control Conference, Amsterdam, November 2013 (per search-result summaries) — [Game Developer](https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games). A fan recreation lists categories (lower time to kill, higher rate of fire, muzzle flash, hit reaction, enemy knockback, permanence, camera lerp, screenshake, player knockback, hit pause, weapon recoil, random explosions) — [itch.io devlog index](https://dkliao.itch.io/the-art-of-screenshake-recreation/devlog) (the effect-breakdown page returned 404 when fetched; list came from the search snippet). University lecture notes add "more permanence (smoke)", "bigger explosions", "slow motion" — [Uni Bayreuth handout PDF](https://medienwissenschaft.uni-bayreuth.de/wp-content/uploads/GxD-10-Game-Feel.pdf).
- Date: 2013. Kind: practitioner rule (talk).
- Establishes: the order of layering (base feedback, then impact, then permanence, then camera, then shake and hit pause) and two concrete values (direction of kick, 33% random flourish).
- Does not establish: pixel amplitudes or hit-pause lengths (not in any written source I could get).
- Limitations: I did not get a transcript; the 30-item list is unverified.
- Confidence: medium.
- Implication: "permanence" maps well onto chests: coins, splinters and sparks that stay on the deck after the reveal make the moment feel like it happened; a 33%-style random extra flourish keeps repeated chest openings from feeling identical.

**F1.8 Swink's six parts of game feel: input, response, context, polish ("the harmony of animation, sounds, and effects"), metaphor, rules.**
- Source: Steve Swink, "Game Feel: The Secret Ingredient", Gamasutra c. 2007 — [Game Developer](https://www.gamedeveloper.com/design/game-feel-the-secret-ingredient); book *Game Feel* (2008); Wikipedia summary of his definition ("real-time control of virtual objects in a simulated space, with interactions emphasised by polish") — [Wikipedia](https://www.wikipedia.org/wiki/Game_feel).
- Kind: practitioner framework / opinion.
- Establishes: polish is one of six layers, not the whole of feel.
- Does not establish: thresholds (the article has no millisecond values).
- Confidence: high that this is his framework.
- Implication: a reveal with no player input has no "response" layer; giving the player a tap or hold that drives the reveal adds the missing layer.

**F1.9 Timing thresholds attributed to Swink (drawn from the Model Human Processor): perception about 100 ms (range 50 to 200), cognition about 70 ms, motor about 70 ms, so a full perceive-think-act cycle is about 240 ms; feedback slower than about 100 ms reads as lag, slower than 240 ms breaks real-time control.**
- Source: secondary summaries — [pocketgamer.biz](https://www.pocketgamer.biz/best-of-british-stephen-morris-considers-the-split-second-timings-needed-for-intuitive-controls), [kirsturino blog on Swink](https://kirsturino.github.io/home/blog/gamefeel1.html); underlying model Card, Moran & Newell (1983), *The Psychology of Human-Computer Interaction* (not read directly).
- Kind: measured-model figures, relayed by practitioners.
- Establishes: a 100 ms "feedback must arrive" budget, and that a beat shorter than about 100 ms may not be separately perceived.
- Does not establish: how long a viewer needs to understand a reveal (a different question, covered by the brain-science researcher).
- Limitations: secondary relay; the Swink book's exact wording not checked.
- Confidence: medium.
- Implication: every tap in a reveal should produce visible response within 100 ms (one to six frames); but each separate "beat" that must be read (a rarity colour, a number) needs to stay up well beyond 100 ms to be perceived.

**F1.10 Controlled study: medium and high levels of juiciness outperformed both extreme juiciness and no juiciness on player experience, intrinsic motivation, play time and in-game performance.**
- Source: Dominic Kao, "The effects of juiciness in an action RPG", *Entertainment Computing* (2020), as reported by Pichlmair & Johansen, "Designing Game Feel. A Survey" — [ar5iv 2011.09201](https://ar5iv.arxiv.org/html/2011.09201).
- Date: 2020. Kind: measured study (large online experiment), read via a survey.
- Establishes: an inverted-U: juice helps, but stacking every effect at maximum is worse than a medium/high level.
- Does not establish: the specific parameter values of each level (not in the survey).
- Limitations: one game genre; I did not read the original paper.
- Confidence: medium.
- Implication: the reveal ladder should spend its "extreme" level only on the top tier, and keep the common tiers at medium; an all-maximum reveal for every chest is predicted to feel worse, and it numbs the top tier.

### Inferences
- Across Celeste, the breakout demo and Eiserloh, the common shape is: a near-instant strong peak (one to three frames), a brief freeze (50 to 100 ms), then a longer decaying tail (0.2 to 0.6 s). Peaks are short; settles are long.
- Every source scales the response to the cause (squash by fall speed, shake by trauma squared, hit-stop by damage). A reveal ladder should map tier to these same knobs rather than add unrelated new effects per tier.
- Directional effects (shake along the kick, squash along the motion) recur in every shipped source; random jitter is the weaker default.

### Gaps
- Nijman's and Eiserloh's exact pixel amplitudes and durations (no transcripts or slides obtained).
- Kao (2020) parameter values for each juiciness level.
- Celeste's shake amplitude in pixels (`Level.cs` not in the released file).

---

## 2. Hit-stop (hit-pause, hitlag): frame counts, how it scales, and the research on "impact feel"

### Takeaway
Fighting games freeze both fighters for roughly 8 to 16 frames (130 to 270 ms) per hit, rising with hit strength; Smash Ultimate computes it from damage (15% damage gives 15 frames, capped at 30 frames = 500 ms). During the freeze the victim shakes (sideways on the ground, vertically in the air), large at first and shrinking to zero, while hitboxes stay still. A 2022 study of Steam reviews found hit stop, sound coherence and camera control were the three features most tied to players' sense of impact.

### Cited Findings

**F2.1 Smash Bros. hitlag formulas (frames at 60 fps; d = damage %): Melee floor(d/3 + 3); Brawl and Smash 4 floor(d x 0.3846 + 5); Ultimate floor(d x 0.65 + 6). Electric attacks x1.5; crouch-cancel x0.67; shielding x0.67. Caps: Melee 20 frames, Brawl onward 30 frames. A 15% hit gives 8 (Melee), 10 (Brawl/4), 15 (Ultimate) frames. In Ultimate, free-for-alls scale hitlag down with player count (x0.925 at 3 players to x0.75 at 8) once it exceeds 10 frames.**
- Source: SmashWiki "Hitlag" (community datamined) — [SmashWiki](https://www.ssbwiki.com/Hitlag).
- Date: Melee 2001; Brawl 2008; Smash 4 2014; Ultimate 2018.
- Kind: observed in shipped games (datamined).
- Establishes: a linear damage-to-freeze rule with a base (3 to 6 frames) plus a slope, a hard cap, and type multipliers (electric longer); the newest game uses longer freezes than the older ones.
- Does not establish: why these values; whether players prefer them.
- Limitations: community data; designed for 2 to 8 player fights.
- Confidence: high.
- Implication: a usable reveal/hit formula: freeze_frames = base 3 to 6 + slope x value, capped (e.g. 30 frames = 500 ms); "special" element types (lightning, curse) get x1.5.

**F2.2 Sakurai's hit-stop rules (Smash director): both attacker and victim freeze for the same length; length scales with damage; per-attack modifiers (sword tip longer than blade); projectiles get less; electric gets more; there is a cap; kept short in free-for-alls so a third player is not unfairly advantaged. In 2D, the victim's vibration conveys shock more than the freeze itself; the attacker vibrates slightly too; hurtboxes stay still while the sprite vibrates; vibrate horizontally on the ground and vertically in the air; vibration starts large and shrinks across the freeze, with amplitude computed from freeze length in advance; vibration is scaled by camera distance; the victim blends into a hurt pose over 4 frames; the attacker drifts imperceptibly during the freeze.**
- Source: Masahiro Sakurai, Famitsu column vol. 490 (2015), translated by Source Gaming — [Source Gaming](https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/); his video "eight hit stop techniques" on *Masahiro Sakurai on Creating Games* (2022), summarised by [Nintendo Wire](https://nintendowire.com/news/2022/12/12/this-week-in-sakurai-12-5-12-11-fine-tuning-hit-stop-and-cheating-the-system/) and [GoNintendo](https://www.gonintendo.com/contents/13581-sakurai-s-latest-game-dev-video-features-8-hit-stop-techniques); video [YouTube](https://www.youtube.com/watch?v=tycbMSjDDLg).
- Kind: practitioner rule from a lead designer (describing his shipped games).
- Establishes: the shake during the freeze is the main carrier of "shock" in 2D; shake must decay to zero; direction depends on context; shake should be visible regardless of zoom.
- Does not establish: numeric amplitudes (not given in the summaries).
- Limitations: secondary translation/summaries; I did not watch the video.
- Confidence: high on the rules.
- Implication: when a chest lock breaks or a hit lands, freeze the scene but shake the struck object (the chest, the enemy) with a decaying amplitude; keep its "hit area" still; shake sideways on deck, vertically for airborne loot; scale shake up when the camera is zoomed out on a big ship scene.

**F2.3 Street Fighter-style hitstop: "light attacks freeze around 9 frames, medium attacks around 11, hard attacks around 13" in most games; old SF2 used about 14 frames regardless of strength; SF4 projectiles list "Hit stop: 8F" (from the SF4 Master Guide); a connected jab about 10 frames; hit and block freeze are generally equal. Capcom's own developer column uses a hypothetical 8/12/16 frames for light/medium/heavy.**
- Source: fan article with player-measured values, [sonichurricane "Impact Freeze"](https://sonichurricane.com/?p=1043); Capcom SFV "SF Seminar" column — [Capcom](https://game.capcom.com/cfn/sfv/column/131545?lang=en); SuperCombo wiki notes heavier attacks and Crush Counters have longer hitstop — [SuperCombo SFV game data](https://srk.shib.live/w/Street_Fighter_V/Game_Data). A Touhou fighter wiki: "most melee moves apply 10F of hitstop" and hitstop is set per move, not per attack level — [Hisouten wiki](https://hisouten.koumakan.jp/wiki/Attack_levels).
- Date: SF2 1991; SF4 2008; SFV 2016.
- Kind: observed in shipped games (player measurement) plus a developer's illustrative example.
- Establishes: the working band is 8 to 16 frames (133 to 267 ms) with about 2 to 4 frames between strength tiers.
- Does not establish: official per-move data for each game (exists on frame-data sites, not collected here).
- Limitations: fan measurement; the Capcom numbers are explicitly hypothetical.
- Confidence: medium.
- Implication: tier steps in a reveal or hit system should differ by a perceivable margin (2 to 4 frames, 30 to 70 ms) rather than 1 frame; a common hit near 8 to 10 frames is already "heavy" by platformer standards (Celeste uses 3).

**F2.4 "Impact feel" study: designers had no term for satisfying hit feedback; the authors mined player comments on top-selling Steam action games, trained an NLP model to rank the games by impact feel, and applied a 19-feature framework to the top 8 and bottom 8. Hit stop, sound coherence and camera control were the three features that may most influence impact feel; "a lack of dedicated design on one of these three features may ruin players' impact feel."**
- Source: Zhonghao Lin, Haihan Duan, Zikai Alex Wen, Wei Cai, "What Features Influence Impact Feel? A Study of Impact Feedback in Action Games", IEEE GEM 2022 — [arXiv 2208.06155](https://arxiv.org/abs/2208.06155).
- Date: August 2022.
- Kind: measured study (observational, comment mining plus feature coding).
- Establishes: across commercial games, missing hit stop is associated with weak perceived impact.
- Does not establish: causation, durations, or the 19 features (not on the abstract page).
- Limitations: 16 games; NLP ranking; correlational; sound is one of the three, which a silent build cannot use.
- Confidence: medium.
- Implication: with no sound, two of the three main levers remain (hit stop and camera control); both must be designed deliberately, not left at defaults.

**F2.5 Non-fighting references: Celeste uses 3 frames (dash) and 6 frames (explosion launch) of freeze (F1.1); the breakout demo allows 0 to 320 ms (up to about 19 frames) with ramps (F1.5).**
- Kind: observed in a shipped game / practitioner tool. Confidence: high.
- Implication: action-platformer freezes (3 to 6 frames) are much shorter than fighting-game freezes (8 to 16); a reveal is closer to a fighting-game "super" beat, where longer holds are acceptable because the player is not steering.

### Inferences
- Freeze length is effectively a "weight" readout: players learn the mapping from freeze length to strength because games apply it consistently. A reveal system can use the same mapping across fights and chests, so a 15-frame freeze means "big" everywhere in the game.
- The cap matters as much as the slope: freezes beyond about 30 frames (500 ms) stop reading as impact and start reading as a pause or a hitch; longer "stops" in reveals need something moving (shake, particles, a pulsing light) to avoid looking frozen.

### Gaps
- Hollow Knight, Dead Cells and other 2D action games: no sourced hitstop values found.
- Fighting-game "super flash" (the screen-darkening freeze before a super move): no sourced frame counts found; frame-data sites (Dustloop, SuperCombo) list them per move.

---

## 3. The 12 principles of animation applied to games: anticipation, follow-through, squash and stretch, easing, frame rates and holds

### Takeaway
Games keep the principles but trade anticipation against responsiveness: player actions get very short anticipation and keep follow-through only until the player cancels it, while enemy attacks and non-interactive moments get long, readable anticipation. Pixel art usually runs 8 to 12 drawings per second (on twos or threes); impact comes from varying how long each drawing is held, not from adding drawings. Squash and stretch in shipped games is strong (1.4 to 1.6) and brief.

### Cited Findings

**F3.1 Game animators resolve anticipation versus responsiveness by marking the frame where the player regains control: follow-through still plays if no new input comes, but input can cut it. Engines without this push animators to cut actions short.**
- Source: Jonathan Cooper, *Game Anim: Video Game Animation Explained* (CRC Press, 1st ed. 2019, 2nd ed. 2021), excerpt "The 12 principles of animation in video games" — [Game Developer excerpt](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games); [publisher page](https://www.routledge.com/Game-Anim-Video-Game-Animation-Explained/Cooper/p/book/9780367707651).
- Kind: practitioner rule (AAA game animator).
- Establishes: follow-through and overlap are kept but made interruptible.
- Does not establish: frame counts for anticipation (not in the excerpt).
- Confidence: high.
- Implication: in a chest reveal the player is watching, not steering, so long anticipation is affordable; but offer a "skip to result" input that cuts follow-through for repeat openings.

**F3.2 Enemy attacks split into anticipation, a few active frames, and recovery; long, readable anticipation is the fairness and drama lever.**
- Source: "Anatomy of an Enemy Attack in Dark Souls 3" — [Game Developer](https://www.gamedeveloper.com/game-platforms/anatomy-of-an-enemy-attack-in-dark-souls-3); a design article notes long jump anticipation feels less responsive — [Game Developer](https://gamedeveloper.com/design/5-tips-to-make-your-game-animations-better).
- Kind: practitioner analysis of a shipped game. Confidence: medium (no frame counts captured).
- Implication: boss wind-ups and chest "charging" beats can be long; the release itself should be 1 to 3 frames.

**F3.3 Frame-rate vocabulary: at 24 fps, "on ones" = 24 drawings/s, "on twos" = 12, "on threes" = 8, "on fours" = 6. TV anime is often shot on threes (each drawing held 3 frames, about 8 fps in effect).**
- Source: Animétudes, "Animation and subjectivity: towards a theory of framerate modulation" (2020) — [Animétudes](https://animetudes.com/2020/05/17/animation-and-subjectivity-towards-a-theory-of-framerate-modulation/); Anime News Network lexicon — [ANN](https://AnimeNewsNetwork.com/encyclopedia/lexicon.php?id=61).
- Kind: practitioner/critic vocabulary. Confidence: high.
- Implication: a drawing held on threes lasts 125 ms; on twos, 83 ms. Pixel art at 8 to 12 fps sits in exactly the anime range, so anime timing rules transfer directly.

**F3.4 Framerate modulation creates emphasis: in *Hols* (1968), a fish sinks on threes, breaks the surface on twos, and the hero's shocked close-up is on ones; a pitcher's windup moves on a slow 3-4 rhythm, then alternates threes and twos as the leg rises; a fireball on ones and a bird on twos swap rates at the moment of the hit. A shot held on fours throughout is "regular", low intensity, "boring". When in-betweens are omitted ("snapping"), viewers fill them in by closure (McCloud's term), which makes sparse movement readable and enjoyable.**
- Source: Animétudes 2020 (as above).
- Kind: critic analysis of shipped animation.
- Establishes: changing the drawing rate inside one shot is itself a signal of intensity; a sudden jump to ones marks the key moment.
- Does not establish: measured viewer response.
- Confidence: medium-high.
- Implication: run a reveal's build-up on threes/fours (slow, heavy), switch to twos as it accelerates, and put the burst itself on ones for a handful of frames; the rate change is a free intensity cue with no extra art beyond the burst.

**F3.5 Kanada-style timing: a hold of 6 frames (250 ms at 24 fps), then the character snaps to standing with no in-between ("spacing as wide as possible"); aiming on threes then fours, the gunshot on twos, the muzzle fire on ones for two frames; a snake alternating 1s and 3s, then 2s and 4s, to make its jump sudden.**
- Source: Matteo Watzky, "The Kanada style in context", Animétudes, 6 March 2021 — [Animétudes](https://animetudes.com/2021/03/06/the-kanada-style-in-context/).
- Kind: critic analysis of shipped animation (1970s to 1980s TV anime).
- Establishes: hold-then-snap is a classic impact recipe: a still beat, then the biggest possible jump between poses.
- Confidence: medium-high.
- Implication: a "hold 250 ms, then snap" chest beat (lid strains, still, then the next drawing is fully open) costs two drawings and reads as violent.

**F3.6 Pixel-art frame-rate conventions: 8 to 12 fps is the common standard; walks 10 to 12 fps, attacks 12 to 18 fps; anticipation frames are held longer, the strike frame shortest, the impact frame held (one guide: 150 ms instead of 80 ms; another: impact 300 ms after 80 ms wind-up frames).**
- Source: tutorial blogs — [sprite-ai guide](https://www.sprite-ai.art/guides/animation-principles), [sprite-ai blog](https://www.sprite-ai.art/blog/sprite-animation-frames), Aseprite docs on per-frame durations — [Mintlify Aseprite](https://mintlify.com/aseprite/aseprite/concepts/animation).
- Kind: practitioner rule of thumb (low-authority sources).
- Confidence: low-medium on the exact ms; the principle (variable holds) is consistent across sources.
- Implication: use per-frame durations, not a fixed fps: short strike, held impact (150 to 300 ms) before the next beat.

**F3.7 Squash and stretch amounts in practice: Celeste 1.4 to 1.6 on the stretched axis with 0.4 to 0.6 on the other, recovering at 1.75 per second (F1.3); breakout demo ball 1.3 x 0.8 at speed, clamped 0.85 to 1.35, block jelly 1.2 (F1.4).**
- Kind: observed in shipped game / practitioner demo. Confidence: high.
- Implication: for chests, 1.2 is a "jelly" wobble, 1.4 to 1.6 is a "launch"; squash on the frame before release, stretch on release.

**F3.8 Easing in practice: the breakout demo uses Robert Penner's easing set: linear, quadratic ease-out, back ease-out (overshoot), bounce ease-out, elastic ease-out; quick in, slow elastic out.**
- Source: `Block.as` line 58 and `Ball.as` line 145 — [GitHub](https://github.com/grapefrukt/juicy-breakout); README links Penner's equations — [robertpenner.com/easing](http://www.robertpenner.com/easing/).
- Kind: practitioner code. Confidence: high.
- Implication: back-out (overshoot then settle) for cards and banners, elastic-out for wobbles, ease-in for anticipation pulls; avoid linear for anything meant to feel alive.

### Inferences
- The principles that matter most for a no-sound reveal are anticipation (long, held, slow rate), the snap (one or two frames, widest spacing), and follow-through (long decaying settle). Overlap (offset X/Y, secondary parts like ribbons, coins and lid trailing by 2 to 4 frames) is what makes it feel physical.
- Since pixel art runs on twos/threes anyway, "going to ones" for 4 to 8 frames at the climax is a strong contrast tool that the coarse base rate makes available.

### Gaps
- Thomas & Johnston's *The Illusion of Life* (1981) not read directly; no sourced frame counts for "standard" anticipation lengths.
- No sourced per-frame data for well-known pixel-art games' attack animations.

---

## 4. Anime and manga impact conventions (impact frames, speed and focus lines, smears, sakuga, cut-ins, freeze frames, Itano circus, Gainax pose), and their flash risks

### Takeaway
Anime compresses impact into a few frames by breaking the rendering itself: one to three black/white (or colour-inverted) frames, focus lines converging on the point of contact, smears or multiples for the fast part of the motion, then a hold on a strong pose or a painted still. These are cheap (a handful of drawings) and readable at 8 to 12 fps. The flash-based ones (impact frames, strobing light, beta flashes) are photosensitivity risks if they cover a large part of the screen or repeat more than three times in a second.

### Cited Findings

**F4.1 Impact frames: Yoshinori Kanada turned the coloured impact frames common in US cartoons and anime into black, white, or black-and-white frames that support the hit rather than hide it ("the shock is so great that it can no longer be represented"); first black-and-white example in *Getter Robo G* #39 (1975); they grew out of white strobe flashes used for explosions; onomatopoeia were later written into impact frames (*Wakusei Robo Danguard Ace*). Kanada is also credited with probably introducing black impact frames in anime.**
- Source: Matteo Watzky, Animétudes, 6 March 2021 — [Animétudes](https://animetudes.com/2021/03/06/the-kanada-style-in-context/); a career thread — [threadreader](https://threadreaderapp.com/thread/1285527760916668418.html).
- Kind: critic/historian analysis.
- Establishes: the impact frame is a deliberate break from naturalism that signals "too strong to draw"; a single high-contrast frame carries the hit.
- Does not establish: a standard duration (one glossary says 1 to 3 frames, "often flashing briefly" — [Sakuga glossary on Skool](https://skool.com/sakuga-design-club-8919/sakuga-glossary), low reliability).
- Limitations: history from one critic; duration not sourced to a primary.
- Confidence: medium-high on history; low on duration.
- ACCESSIBILITY RISK: a full-screen dark-to-white-to-dark impact frame is one "general flash" under WCAG 2.3.1 if it covers more than about 25% of a 10-degree field; three or more in one second fails. Alternating black/white frames are the riskiest form.
- Implication: one impact frame per beat, held 2 to 3 frames (at 24 fps, 83 to 125 ms), is a strong silent "BOOM"; limit to at most 3 large flips per second (better: 1 to 2), or render the impact frame as a silhouette over a mid-tone rather than full black/white, or limit its area.

**F4.2 Smear frames: elongated in-betweens drawn in the middle of a fast movement to suggest motion blur; "multiples" (several copies of a limb in one drawing) are one kind; *The Dover Boys* (1942, Chuck Jones) is commonly cited as an early extensive use.**
- Source: [Wikipedia, Smear frame](https://en.wikipedia.org/wiki/Smear_frame); [Cartoon Research on smear terminology](https://cartoonresearch.com/index.php/the-partial-and-mostly-lost-history-of-animation-smear-terminology/); [Bloop Animation](https://www.bloopanimation.com/the-art-of-smear-frames/).
- Kind: practitioner/historian description. Confidence: high on the technique; medium on "first use".
- Implication: a cutlass swing or a lid swinging open in pixel art can use one smear/arc frame instead of three in-betweens; this saves frames and reads as faster.

**F4.3 Manga line vocabulary: focus lines (shūchūsen, 集中線) radiate from the panel edges toward a point and mean emphasis, shock or attention, not motion; speed lines (supīdo-sen) mean motion; converging speed lines act like a fast camera dolly toward the subject; "beta flash" (betafura) = focus lines with the outer area filled black; "odoro" lines = an ominous variant for unease or anger.**
- Source: Japanese with Anime, "line effects" (2020) — [japanesewithanime.com](https://japanesewithanime.com/2020/03/line-effects.html); [motion lines](https://www.japanesewithanime.com/2020/03/motion-lines.html); Clip Studio tips on focus lines — [Clip Studio](https://tips.clip-studio.com/en-us/articles/10098).
- Kind: practitioner/educational description.
- Establishes: radial lines are a static way to say "look here, this matters" without motion.
- Confidence: medium.
- ACCESSIBILITY RISK: high-contrast stripes covering a large part of the screen are a "spatial pattern" failure under XAG 118 (contrast difference over 10%, about 20% of screen or more), and worse when flickering or moving.
- Implication: a reveal can put focus lines around the chest (static, low-contrast, or animated slowly) to point the eye at the item; keep them below roughly 20% of the screen at high contrast, or lower their contrast, and do not flicker them.

**F4.4 Itano circus: one craft weaves through a swarm of missiles with twisting contrails, often in a single shot and often from a cockpit view; credited to Ichirō Itano (*Space Runaway Ideon* episode 29, 1980-81; popularised by *Macross*, 1982); Itano names Hideaki Anno, Masami Gotō and Yasushi Muraki as the only animators who fully mastered it.**
- Source: [Wikipedia, Ichirō Itano](https://en.wikipedia.org/wiki/Ichir%C5%8D_Itano); [Animétudes, "Graviton, Gainax, and the Itano school"](https://animetudes.com/2021/04/23/graviton-gainax-and-the-itano-school/).
- Kind: historical description. Confidence: medium-high.
- Implication: the reveal version is many small projectiles (coins, sparks, cannonballs) with curving trails converging on or bursting from one point; it fills the screen with motion that the eye can still follow because all trails share a centre.

**F4.5 "Gainax pose" (gaina dachi, ガイナ立ち): a standing pose with arms folded and a commanding look, usually with excessive effects of wind, smoke, flames, splashes, lights and particles around a still figure; associated with *Gunbuster* (1988), reused in *Diebuster* and *Gurren Lagann*; similar earlier stances exist in *Getter Robo G*.**
- Source: [pixiv encyclopedia](https://dic.pixiv.net/en/a/Gainax%20Pose); [Know Your Meme](https://knowyourmeme.com/memes/gainax-pose); [pixivision](https://www.pixivision.net/en/a/6138).
- Kind: fan/encyclopedic description. Confidence: medium.
- Establishes: a held, still hero pose framed by moving environmental effects reads as triumph.
- Implication: the final "you got it" frame can be a still, posed item (or the captain holding it) with wind, sea spray, embers and light moving around it: stillness in the subject, motion in the surround.

**F4.6 Dezaki's "harmony" ("postcard memories"): the animated frame fades into a detailed painted still of the same image; Dezaki also used split screens, stark lighting and dutch angles, and is credited with repeating a key shot several times in succession to stretch a moment ("triple take").**
- Source: [Wikipedia, Osamu Dezaki](https://en.wikipedia.org/wiki/Osamu_Dezaki); repetition claim from [IMDb trivia](https://s.media-imdb.com/name/nm0223411/trivia/) (low reliability); Chinese essay tracing harmony to *Ashita no Joe* (1970) — [bilibili](https://www.bilibili.com/read/cv12448985).
- Kind: historical description. Confidence: medium on harmony; low on the repetition detail.
- Implication: the top-tier result can "freeze into a painting": the pixel sprite cross-fades into a large, detailed illustration of the item for a held beat; repeating the burst 2 to 3 times from different angles stretches a legendary moment (watch the flash budget).

**F4.7 Limited animation economics: on threes = about 8 drawings per second; one Mushi Production staffer is quoted as saying they made about 1,500 to 1,800 drawings per 25-minute episode versus about 18,000 for full animation; director Takashi Nakamura chose twos because 24 fps was "too fluid" for the mood and 8 fps weakened the image.**
- Source: [ANN lexicon](https://AnimeNewsNetwork.com/encyclopedia/lexicon.php?id=61); [Tofugu](https://www.tofugu.com/japan/anime-vs-cartoons/) (drawing counts unverified); [Animation Obsessive](https://animationobsessive.substack.com/p/a-subtle-art-with-visceral-power).
- Kind: historical/practitioner. Confidence: medium (drawing counts low).
- Implication: a cheap pipeline can hold most frames and spend drawings only on the climax; this is the anime business model and matches the project's low-cost goal.

**F4.8 Kanada effects: lightning-like effects, thick rough lines and strong lights; light flares drawn by the animator rather than added by the camera department ("drawn light"); speed lines that add depth; strongly marked key poses with extended limbs that retract during falls, jumps and flights.**
- Source: Animétudes 2021 (as F4.1); [fullfrontal.moe](https://fullfrontal.moe/sakuga-expresso-16-arcadia-of-my-youth/).
- Kind: critic analysis. Confidence: medium-high.
- Implication: hand-drawn (pixel-drawn) light shapes, with hard edges and a small palette, match pixel art better than soft bloom; "drawn light" is the pixel-art-native way to do glow.

**F4.9 Sakuga: fans' term for standout animation; Sakugabooru is a fan clip archive where users upload notable cuts, and animators themselves joke about overused "Nakamura-flavoured" impact frames.**
- Source: [Sakugabooru blog](https://blog.sakugabooru.com/2018/07/31/the-advent-of-digital-2d-animation-in-the-anime-industry-10-years-since-birdy-the-mighty-decode/); [gwern-hosted 2024 paper on sakuga fandom](https://gwern.net/doc/anime/2024-tai.pdf).
- Kind: community/academic description. Confidence: medium.
- Implication: overuse dulls impact frames (practitioners notice); save them for the top tiers.

### Inferences
- All of these techniques work by rule-breaking in a few frames (wrong colours, wrong shapes, impossible stillness), which is why they cost little: they replace in-betweens rather than add them.
- A reveal ladder could borrow in order of strength: speed lines (low tiers) then focus lines then smear/multiples then an Itano-style trail burst then a single impact frame then a Gainax-style held pose with moving surround then a Dezaki-style painted "harmony" still for the top tier.

### Gaps
- Chromatic aberration (colour-channel split) as an anime compositing convention: no sourced history or values found.
- Dramatic cut-ins and split panels (in anime and in games such as fighting-game super cut-ins): no sourced timing data found.
- Measured durations of impact frames in specific productions: none found.

---

## 5. Pixel-art specifics: keeping effects crisp, and doing big screen-filling moments

### Takeaway
Render the game at its native low resolution into an off-screen buffer and scale it up by a whole number; snap sprites and camera to the same pixel grid; accept a little stepping or let only background parallax move at sub-pixel positions. Avoid dithering on anything that moves (it shimmers). In a browser, set the canvas's real size to the scaled size and avoid fractional CSS scaling.

### Cited Findings

**F5.1 Integer scaling via an off-screen texture: Unity's Pixel Perfect Camera keeps pixel art "crisp and clear at different resolutions" and stable in motion; its pixel-snapping option stops sub-pixel movement; plugins for Unity and Bevy render to a low-res texture and scale it by a whole number.**
- Source: [Unity 2D Pixel Perfect docs](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@15.0/manual/2d-pixelperfect.html); [SirGFM Unity Pixel Perfect Camera](https://www.github.com/SirGFM/Unity-Pixel-Perfect-Camera); [bevy_pixel_camera](https://github.com/drakmaniso/bevy_pixel_camera).
- Kind: engine documentation / practitioner tools. Confidence: high.
- Implication: render the reveal stage at a fixed art resolution and scale 3x, 4x or 5x; never at 3.5x.

**F5.2 The jitter trade-off is fundamental: snapping everything to integers looks crisp but steps; sub-pixel positions look smooth but blur or shimmer. Mitigations: snap sprites and camera to the same grid; let only parallax backgrounds use sub-pixel positions; render at a larger multiple. In HTML canvas, non-integer CSS scaling reintroduces shimmer, and setting the canvas's actual size to the scaled size (not only its CSS size) removed jitter for one developer.**
- Source: [Godot forum](https://forum.godotengine.org/t/smooth-camera-in-pixel-perfect-game/112586) and [page 2](https://forum.godotengine.org/t/smooth-camera-in-pixel-perfect-game/112586?page=2); [kirupa forum](https://forum.kirupa.com/t/how-do-you-keep-pixel-art-sprites-crisp-while-the-camera-pans-smoothly/680486), [kirupa canvas thread](https://forum.kirupa.com/t/best-way-to-stop-subpixel-jitter-in-a-pixel-art-canvas-camera/681011), [kirupa sub-pixel thread](https://forum.kirupa.com/t/why-does-my-pixel-sprite-jitter-when-the-camera-follows-at-sub-pixel-speeds/680854).
- Kind: practitioner opinion (forums). Confidence: medium.
- Implication: screen shake, squash and elastic easing should be quantised to whole art-pixels (e.g. shake offsets rounded to 1 art-pixel steps; squash applied as redrawn frames or rounded scale) so effects stay crisp; rotation of pixel art should be avoided or pre-drawn.

**F5.3 Dithering shimmers when objects or the camera move; it works best on large, gradual, mostly static colour areas and rough textures, and least well on small sprites and moving things; over-use looks noisy. Animators move "the colours of existing pixels" (palette shifts) to suggest sub-pixel motion instead.**
- Source: [propixelizer artefacts doc](https://propixelizer.github.io/docs/tips_and_tricks/artefacts); [Adobe pixel-art palette guide](https://www.adobe.com/uk/products/firefly/discover/pixel-art-colour-palette.html); [Divoom on dithering](https://divoom.com/blogs/setup-ideas/pixel-art-dithering-when-to-use-and-stop).
- Kind: practitioner advice (lower-authority sources). Confidence: low-medium.
- Implication: chest auras and light rays that animate should be flat colour bands or palette-cycled shapes, not dithered gradients; reserve dithering for static backdrops (sky, sea haze).

**F5.4 Celeste (native 320x180) shows that big effects in pixel art are built from whole-screen tools: global freezes, directional screen shake, and full-screen overlay/backdrop alpha (e.g. a formation backdrop set to 0.5 alpha with the sprite scaled to 1.25 during a cutscene).**
- Source: `Player.cs` lines 4646-4650 (`level.FormationBackdrop.Alpha = 0.5f; Sprite.Scale = Vector2.One * 1.25f;`) — [GitHub](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs).
- Kind: observed in a shipped game. Confidence: high (that it exists); the 320x180 resolution is my background knowledge, not verified in this session.
- Implication: a "the world stops for this" beat can be a half-alpha dark backdrop over the whole scene with the item scaled up in front; this is cheap and crisp.

### Inferences
- Screen-filling moments in pixel art are best built from a few big flat shapes (a dark overlay, radial focus lines, a palette swap of the whole scene, a large silhouette) rather than many soft particles; flat shapes stay crisp at integer scale and are cheap.
- A whole-scene palette swap (for example, everything goes to two tones for 2 to 3 frames) is the pixel-art equivalent of an anime impact frame, and the flash budget applies to it.

### Gaps
- No sourced study or postmortem with numbers on "screen-filling" pixel-art effects (e.g. explosion frame counts in specific games).
- Palette-size conventions for effects (how many colours an effect layer should use) not sourced.

---

## 6. Accessibility: photosensitive epilepsy and motion sickness, and the options players expect

### Takeaway
Hard limit: no more than three large flashes (or three saturated-red flashes) in any one second; a flash counts when relative luminance changes by 10% or more with the darker state below 0.80, over an area larger than about 25% of a 10-degree visual field (341 x 256 px at 1024 x 768; Xbox says about 20% of the screen). High-contrast stripe patterns over about 20% of the screen also fail. Expected options: screen shake off or a 0 to 100% slider, flashing and full-screen effects reduce/off, speed lines off, motion blur off, and the ability to stop background animation behind text.

### Cited Findings

**F6.1 WCAG 2.3.1 (Level A): content must not contain anything that flashes more than three times in any one-second period, unless the flash is below the general and red flash thresholds. General flash = a pair of opposing changes in relative luminance of 10% or more of maximum, where the darker state's relative luminance is below 0.80. Red flash = a pair of opposing transitions involving a saturated red (WCAG 2.2 working definition: R/(R+G+B) ≥ 0.8 and a chromaticity difference over 0.2 in CIE 1976 UCS). Area threshold: concurrent flashing area no more than 0.006 steradians within any 10-degree visual field (about 25% of that field), i.e. a 341 x 256 CSS-pixel rectangle (87,296 px²) anywhere on a 1024 x 768 screen. Relative luminance L = 0.2126 R + 0.7152 G + 0.0722 B on linearised sRGB. SC 2.3.2 (AAA) bans more than three flashes per second with no threshold exception.**
- Source: W3C, Understanding SC 2.3.1, WCAG 2.2 — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html); [SC 2.3.2](https://www.w3.org/WAI/WCAG21/Understanding/three-flashes.html).
- Date: WCAG 2.0 2008; 2.2 2023.
- Kind: international standard (based on broadcast guidance and clinical work).
- Establishes: precise, testable limits for web content, which the project's browser builds are.
- Does not establish: safety (meeting it reduces risk; it is not a guarantee).
- Limitations: the area threshold assumes a typical viewing distance; phones held close make a given pixel area larger in the visual field.
- Confidence: high.
- Implication: budget at most 3 large luminance flips per rolling second, ideally 1 to 2; a flash between two bright states (both ≥ 0.80 relative luminance, e.g. pale gold to white) does not count as a general flash; avoid saturated-red full-screen flashes (relevant to any red/molten tier).

**F6.2 Xbox Accessibility Guideline 118 (photosensitivity): about 1 in 4,000 people can have a seizure from certain images; removing triggers is preferred over warnings. Luminance flash: 10% change in luminance, darker state below 0.8; fails if more than about 3 per second and about 20% or more of the screen; long low-intensity flashing can also fail. Red flash: either extreme is saturated red, R/(R+G+B) ≥ 0.8, and the change in (R-G-B) x 320 is greater than 20. Spatial pattern: alternating high-contrast bands (contrast difference over 10%) covering about 20% or more of the screen fail. Fixes: reduce contrast, frequency and size; desaturate the red. Recommended test tool: Harding FPA.**
- Source: [Microsoft Learn, XAG 118](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118) (archived copy; current at docs.xbox.com); tool [Harding FPA](https://www.hardingfpa.com/).
- Date: XAG v3.2, 8 June 2023 (current page updated 2026).
- Kind: platform guideline.
- Confidence: high.
- Implication: radial focus lines, striped light rays and sunburst backgrounds behind a chest are "spatial patterns"; keep their contrast low or their area under about 20% of the screen, and do not strobe them.

**F6.3 Clinical figures: seizures are most commonly triggered at 3 to 30 Hz, some people up to 60 Hz; 16 to 25 Hz flicker is most likely to trigger; about 1 in 100 people have epilepsy and about 3% of them are photosensitive; most develop it between ages 7 and 19; stripes and bars with light-dark contrast are triggers, especially when changing direction or flashing.**
- Source: Epilepsy Society (UK), photosensitive epilepsy page — [Epilepsy Society](https://www.epilepsysociety.org.uk/about-epilepsy/epileptic-seizures/seizure-triggers/photosensitive-epilepsy).
- Kind: medical charity guidance (clinical consensus).
- Confidence: high.
- Implication: the audience (children and teens) is the most affected age group; alternating impact frames at 12 to 24 Hz (every frame or every other frame) are squarely in the danger band.

**F6.4 The 1997 incident: a TV anime episode alternated red and blue every frame at 24 fps (12 Hz) for about 4 seconds; 685 viewers were taken to hospital (208 admitted). Japanese broadcasters then adopted rules: red flashes no faster than 3 per second, other flashes no faster than 5 per second, flashing no longer than 2 seconds total, and stripes, whirls and concentric circles not to fill large parts of the screen. The Harding test is described as allowing no more than one flash per 10 frames at 29.97 fps.**
- Source: [Wikipedia, Dennō Senshi Porygon](https://en.wikipedia.org/wiki/Denn%C5%8D_Senshi_Porygon).
- Date: 16 December 1997.
- Kind: documented historical incident and the resulting industry rule.
- Confidence: high on the incident; medium on the exact wording of the guideline summary.
- Implication: never alternate two saturated colours every frame for a "power" effect; the "lightning strike" and "red calamity" style tiers are exactly the risky kind.

**F6.5 XAG 117 (visual distractions and motion): avoid camera shake, camera bobbing, motion blur and mouse blur, or provide an option to turn them off; avoid repetitive side-to-side or up-and-down movement except core gameplay; let players pause, hide or disable moving, blinking or auto-updating content behind text; provide FOV and camera settings. Examples: Halo Infinite has separate 0 to 100% sliders for radial blur, screen shake, full-screen effects and speed lines; Cyberpunk 2077 lets players scale "additive camera motions".**
- Source: [Microsoft Learn, XAG 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117).
- Kind: platform guideline with shipped examples. Confidence: high.
- Implication: provide "screen shake", "flashes and full-screen effects", and "speed lines" as separate sliders (0 to 100%) or at least toggles; drive every juice effect through one intensity multiplier so these sliders are trivial.

**F6.6 Game Accessibility Guidelines: avoid flickering images and repetitive patterns; if that harms the game, give an adequate, obvious warning and investigate an option to disable them.**
- Source: [gameaccessibilityguidelines.com](https://gameaccessibilityguidelines.com/avoid-flickering-images-and-repetitive-patterns/).
- Kind: industry guideline. Confidence: high.
- Implication: a "reduce flashing" option should be on the first-run screen, not buried.

### Inferences
- Many of the strongest anime impact tools (black/white impact frames, beta flash, strobing lightning, red/other colour alternation, radial line bursts) are exactly what these guidelines restrict. They can still be used safely by: limiting area (frame the effect inside the chest or a panel rather than the full screen), limiting rate (one impact frame per beat, at most about 3 per rolling second), lowering contrast (mid-tone to light rather than black to white), and keeping both states bright (above 0.80 relative luminance).
- A single "effects intensity" setting that scales shake, freeze, flash and line effects is both the accessibility mechanism and a tuning knob for the inverted-U finding (F1.10).

### Gaps
- No sourced data on the motion-sickness threshold for 2D screen shake amplitude or frequency (guidance is qualitative: offer an off switch).
- The exact Harding FPA algorithm details (proprietary).
- Whether "prefers-reduced-motion" browser settings are commonly honoured by web games (not researched; the browser media query exists, but I did not source game practice).
