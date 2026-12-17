> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# VERDICT: the 18 fight concepts and the 6 playable slices (independent judge, 2026-12-14)

Files here: `VERDICT.md`, `spec.png` (my recommended screen at rest, 1280x720, rough), `best_frames.png` (the best frame I found in each slice),
`evidence/` (film sheets of my own play runs, and the robot `play.js` + `an.js` so the numbers can be repeated).

## 0. How I judged, and what I did NOT judge
- Read: BRIEF-FIGHT, NORTH-STAR, PLAYBOOK, the reference-game art study (looked at `rd-teams-clover-action.png`), `06-combat.md` (skimmed), all three NOTES.
- Played all six slices in headless Chromium at 1280x720 with real mouse clicks, real time, three runs each: IDLE (no input, as shipped),
  BLIND (a click every 0.28 s on the big button, or in the middle of the screen where there is no button), SKILLED (a robot that reads the
  state hooks and clicks inside the window, like the teams' own check robots). 18 runs, a screenshot every 0.3 s (about 2,400 frames), state sampled
  about 20 times a second. I looked at film sheets of every skilled run and at chosen frames enlarged.
- NOT judged: sound (never heard; and see bug 1), true motion (frames 0.3 s apart are not motion: hit-stop of 0.06 s and 2-frame smears are mostly
  between my frames; I judge "feel" from what frames show plus the code's timings), a phone, a human hand (my robot has 30 to 100 ms of lag: it
  missed windows a person might hit and the other way round), Roblox itself. One run per mode, so times are plus or minus a second.
- The 12 unbuilt concepts are judged from one still and one sentence each. Their scores are softer than the built ones.

## 1. The six slices: measured

Times are seconds on the wall clock from page load. "Enemy" = time that enemy was on screen until it died.

| Slice | IDLE (as shipped) | BLIND tapping | SKILLED | What skill bought | Per normal enemy |
|---|---|---|---|---|---|
| wild A Bounty Clash | 27.3 to end card | 28.2 | 25.0 | 8% faster. Blind tapping spends each pip at once (x1 bursts) and is slightly WORSE than idle | exchange 1.3 s; grunt down at 3.8 s; next enemy's first exchange at 8.3 s: **4.5 s of poster ceremony between enemies** |
| wild B Crew Volley | 19.0 | 19.0 | 18.7 | nothing in time; a perfect spike doubles one fruit drop, a parry changes the boss ending | chain 2.1 s, then 2.3 s gap: about 4.4 s a cycle |
| skill A Lock | grunt 9.6, captain 12.0, boss 41.1; loop 69.7 | 12.1, 15.9, boss NOT dead at 75 s | 9.7 (my robot missed the grunt windows), 6.5, 19.3; loop 42.7 (their sim with perfect hands: 30.8) | 1.6x to 2.3x faster | **10 to 12 s on Auto** |
| skill B Rally | 5.9, 7.2, boss 23.3; loop 43.2 | 4.8, 6.1, 24.8 | 4.4, 6.1, boss 8.2; loop 25.8 | boss 2.8x faster, normal enemies 1.2x to 1.3x | 6 to 7 s on Auto |
| spectacle A Super on the Beat | grunt 1.4 (starts mid-fight), brute 10.9, boss part 9; end 24.8 | 25.0 (two plain supers, a guard: the same as Auto) | brute 4.0; end 20.6 (two counters, perfect parry) | brute 2.7x faster, whole slice 17% | 4 s played, **11 s on Auto** for the brute |
| spectacle B Turning Point | grunt 1.6, brute 3.3, cards at 15.5; end 27.0 | 22.1 (a random card picked early) | 18.5 | nothing: there is no skill, only when and what you pick | **1.6 to 3.3 s: the fastest of the six** |

What the numbers say:
1. No slice hits "2 to 4 s per enemy, idle" except Turning Point's run-and-cut. Bounty Clash's own claim of "2.5 to 4 s a fight" leaves out the
   4.5 s of poster tearing, bounty flying and new poster unrolling. Lock on Auto is five times too slow for a farm.
2. Doing nothing WINS in all six (nobody can lose: no slice has a defeat state; in skill A the hero sits at 1 HP and carries on). That is right
   for idle, but it means no slice proves that the skill decides anything except speed.
3. Blind tapping: harmless in spectacle A (equals Auto), slightly good in skill B and spectacle B, slightly bad in wild A, **clearly bad in skill A**
   (wrong taps are worse than Auto on purpose: an 11-year-old who mashes is punished and will not know why). No effect at all in wild B, where the
   biggest button on screen ("CREW COMBO") is dead for most of the fight.
4. The honest Auto gap ranges from 0% (wild B) to 2.3x (skill A). Neither end is right. See the spec for the target.

### Bugs and faults I hit
1. `sfx/final/thunder.webm` does not exist: 404 in skill B, spectacle A and B on the boss entrance (wild calls it too; I ran wild muted). The
   loudest beat of every boss entrance is silent. Nobody noticed because nobody listened.
2. wild A: the label says "AUTO: OFF" yet with zero taps the slice spends BURST x3 on the boss by itself (log: `burst x3`, taps 0). The Auto
   switch is not honest in the state it ships in.
3. wild B: the big button reads CREW COMBO and does nothing outside two short windows. 60-odd blind clicks registered as 5 taps. A dead button on
   the first screen breaks the gate line "every tap answers three ways".
4. skill A: after the "ENEMY DOWN" band the Mace Captain slides in with no walk; hero HP reaches 1 and stays (cannot lose).
5. spectacle A and B: full-screen flat white (A) and flat orange (B) frames are held long enough to be caught by a 0.3 s sampler, so they are
   not 2-frame flashes at the real frame rate my browser ran; as stills they are the weakest frames in the lab (see below). Also a strobe risk.
6. All six: no defeat, no speed switch; wild and spectacle end on "TO BE CONTINUED" with the boss alive, so four of six never show a finisher.
7. No console or page errors in any run (other than the 404). No stuck state in 18 runs.

### Do the hits FEEL (from frames and code timings only)
| Slice | Anticipation | Impact frame | Hit-stop / shake | Numbers | Verdict /5 |
|---|---|---|---|---|---|
| wild A | weak: two bodies run together, no wind-up pose except the boss | a white blob that HIDES both fighters; true colour inversion on big beats (no Roblox answer) | in code; clash ring visible | 656 reads well; small hits fine | 3 |
| wild B | the lob itself is the anticipation: good | inverted frame on the parry (again no Roblox answer); the beam through the screen is the best "travel" in the lab | in code | 940 big, "4 HIT CREW COMBO" clear | 3.5 |
| skill A | best: a clear crouch wind-up, crescent smear, white silhouette of the target | black on cream with speed lines: clean and Roblox-possible | 2 / 6 / 12 frames by hit size: the only team with a real ladder | three sizes, 1200 huge | 4 |
| skill B | same engine | same; but used on a grunt's ordinary x3 hit: the ladder is spent too early | same | the number IS the object | 4 |
| spectacle A | step-back, dash line, eyes cut-in, a beat of silence before the blow | full white screen, then silhouettes | in code; ordinary blows look small ("98" in tiny digits) | supers read, normal hits do not | 3.5 |
| spectacle B | the run is the wind-up; dash-through with a line | the best single impact frame in the lab (three white bodies, red/white speed lines on black) | in code | 3,200 reads; "110" does not | 4 |

### The weakest frame in each
- wild A: almost every frame: the two posters are **black empty rectangles** for the whole fight (the "torn hole"), about a quarter of the screen
  showing nothing; the hero's own poster never shows him. Figures are bilinear-blurred, about 18% of the height.
- wild B: the rest frame: three small people standing still on a flat orange deck with a dead button; the sniper is glued onto the mast.
- skill A: "ENEMY DOWN! +120 BELI" band laid over the HP bars with the reward in the smallest text on the page; then the slide-in.
- skill B: a normal-fight number plate ("209") about the size of a head, with a second number overlapping it: not "as big as a fighter".
- spectacle A: a frame of pure white; and the rest frame, where sky and mast take the top 60% and the fighters are small below.
- spectacle B: a frame of pure orange; and the first 13 s, where the only UI is three "?" boxes and nothing answers a tap.

Text size: main texts are 28 px and up as claimed. Secondary lines look smaller than the 20 px rule at 1280x720: wild's hint lines and the
"end of the 30 second slice" line, skill's "+120 BELI" and "ARC 1 BOSS - 20.000 BOUNTY", spectacle's "FREE COUNTER", "BLOCKS IT", "60%: x2" and
the normal damage digits. Eyeballed from enlarged frames, not measured with a ruler.

## 2. All 18 concepts, scored (1 to 5; R = Roblox cost and risk, 5 = cheap and safe)

Columns: W first-screen wow against the reference screen. S real skill or decision (and what blind tapping / nothing does). H hour 100.
I idle hundreds per hour AND a boss event. G gear, fruits, skills, crew SEEN. C clarity for an 11-year-old without reading. R Roblox. O originality.

### Family WILD
| # | Concept | W | S | H | I | G | C | R | O | Sum |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Broadside and Board | 3 | 2 | 3 | 3 | 2 | 3 | 2 | 3 | 21 |
| 2 | Bounty Clash (built) | 3 | 2 | 3 | 4 | 3 | 4 | 4 | 4 | 27 |
| 3 | The Sea King is the stage | 5 | 3 | 2 | 1 | 3 | 3 | 1 | 4 | 22 |
| 4 | Crew Volley (built) | 4 | 1 | 2 | 3 | 4 | 4 | 2 | 5 | 25 |
| 5 | Ink Chart | 2 | 1 | 3 | 4 | 1 | 4 | 5 | 3 | 23 |
| 6 | Powder Reels | 3 | 1 | 2 | 3 | 3 | 3 | 4 | 2 | 21 |

One sentence of evidence each, in column order.
- **1 Broadside.** W: two cut-open hulls are busy but the ten people are as small as the reference's stickers. S: the still shows no press at all, only "BOARD IN 2". H: broadsides repeat; boarding is a second mode that could keep it alive. I: volleys suit idle, the boss has no shape. G: nobody is big enough to wear anything visible. C: who is winning is two rows of pips, readable. R: ten animated bodies and two ships for every fight. O: ship cutaways are known.
- **2 Bounty Clash.** W: the idea is strong but in play the posters are black holes and the figures small and blurred. S: measured 27.3 / 28.2 / 25.0 s for idle / blind / skilled: the press moves 8% and blind tapping is the worst of the three. H: the reward is the game's real stat, but one push bar every 1.3 s is the same beat forever. I: the exchange is fast, the 4.5 s between enemies is not; the giant poster unrolling for the boss is a real entrance. G: the fruit drop changes hat, coat, hand and the poster portrait in one beat, but the weapon is a few pixels. C: one bar pushed left or right plus a torn poster needs no words. R: two bodies, two posters, pre-cut tears: cheap (drop the colour inversion). O: poster as health bar and pay-out is new, though the poster itself is that show's most famous prop.
- **3 Sea King.** W: the best picture of the wild six: the monster is the floor. S: sending each crew member to a part is a decision on paper only. H: by design a one-off. I: cannot be a normal fight, as the team says. G: four crew, each with a job, are clearly seen. C: three targets with word labels ("THE EYE!", "FIN CUT!") ask for reading. R: a screen-sized animated creature from ImageLabels, one per boss: the most expensive thing in the lab. O: fresh for an idle game.
- **4 Crew Volley.** W: a body crossing the whole screen made me look twice; at rest it is three people standing. S: measured 19.0 / 19.0 / 18.7 s: there is no skill in the time, and the main button is dead. H: the same four touches every time; the team says it wears out in an hour and I agree. I: 4.4 s a cycle; the boss beat "TOO HEAVY", then the parry launches him, is the best boss joke in the lab. G: the only concept where the crew is SEEN working in every fight. C: "the enemy is the ball" is understood in one look. R: five bodies with ten poses each plus a tumbling sixth. O: I have not seen it elsewhere.
- **5 Ink Chart.** W: a map; the kid scrolls on. S: none. H: a route that inks itself is a fine long-term frame. I: one second a fight is the idle dream, the boss is a red dot. G: the avatar is a token. C: an X on a route is clear. R: nearly free. O: the fight as a panel torn out of the paper is a nice half-idea.
- **6 Powder Reels.** W: three kegs and a cannon are legible but the avatar is a bystander. S: a pull is luck. H: a slot machine gets old in a session. I: fast enough, no boss shape. G: the reels show your fruit, style and weapon as icons, which is something. C: "three pictures, then a shot" is clear. R: cheap. O: slot battlers exist; and a slot machine on a children's platform is a policy risk I would not take.

### Family SKILL
| # | Concept | W | S | H | I | G | C | R | O | Sum |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Lock (built) | 3 | 4 | 2 | 2 | 3 | 4 | 5 | 2 | 25 |
| 2 | The Read | 3 | 5 | 3 | 2 | 4 | 2 | 2 | 2 | 23 |
| 3 | The Lantern | 4 | 3 | 3 | 2 | 2 | 3 | 3 | 4 | 24 |
| 4 | Rally (built) | 4 | 4 | 3 | 3 | 3 | 5 | 4 | 5 | 31 |
| 5 | Break Shot | 3 | 4 | 3 | 2 | 4 | 3 | 3 | 3 | 25 |
| 6 | War Drum | 3 | 3 | 1 | 2 | 3 | 2 | 4 | 3 | 21 |

- **1 Lock.** W: the biggest figures in the lab (about 35% of the height) on the best backdrops, with a HUD ring on top. S: a real skill (loop 69.7 s on Auto, 42.7 s with my robot, 30.8 s in their sim) but blind tapping is worse than nothing: the boss was still alive at 75 s. H: the same ring every 3.5 s is the chore the owner already rejected. I: 10 to 12 s per normal enemy on Auto fails the farm; the three-lock chain into BREAK and FINISHER is a proper boss beat. G: big figure, visible weapon, but a fruit changes nothing. C: a closing ring is known from fishing. R: the cheapest of all. O: it is the fishing wheel again.
- **2 The Read.** W: a frozen parry star is a moment, not a first screen. S: the purest skill here. H: learning tells is deep if enemies vary. I: it punishes not looking, which is the opposite of idle. G: the enemy's weapon and arm are the interface. C: the team itself says the kid is punished before he learns. R: two or three wind-ups for each of about 93 enemies. O: one-button duel games do exactly this.
- **3 The Lantern.** W: a cone of light across the deck puts the mechanic in the picture. S: one window per swing. H: a different clock per arc could carry it. I: the clock is slow; hundreds an hour do not fit. G: half the stage is dark, which hides what you wear. C: "hit him while he is lit" needs one try. R: a moving translucent cone and a dark overlay are possible without masks. O: fresh. Worth keeping as a per-arc stage hazard, not as the format.
- **4 Rally.** W: a framed number hanging between two fighters is unlike the reference; in normal fights the plate is small. S: the biggest measured gain in the lab (boss 23.3 s on Auto, 8.2 s played) and blind clicking roughly equals Auto, so nobody is punished. H: the boss rally is scripted to be won on the third return and normal enemies want a tap every 2 s: both wear out. I: Auto still takes 6 to 7 s a normal enemy; the boss tennis that doubles 300 to 9600 is an event by itself. G: your weapon is the bat, nothing else shows. C: "the number got bigger, hit it" needs no reading at all: the clearest idea of the 18. R: a plate on a parabola with a button riding it. O: new to me too.
- **5 Break Shot.** W: a big boss with three marked parts. S: a real choice with three different results. H: fine if rare. I: a pause on every big hit kills a farm; boss only. G: breakable plate and helmet are gear seen on the enemy, and your weapon aims. C: the marks are labelled with words (HELM, PLATE, HAND). R: a broken version and shards per boss part. O: part-breaking is known from hunting games.
- **6 War Drum.** W: a crew drummer on deck is charming. S: rhythm. H: a tap on every beat is the rejected chore by definition. I: neither idle nor a boss. G: one crew member in the scene. C: needs sound, and many players are muted. R: cheap. O: rhythm fighters exist.

### Family SPECTACLE
| # | Concept | W | S | H | I | G | C | R | O | Sum |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Super on the Beat (built) | 4 | 3 | 4 | 4 | 4 | 4 | 4 | 2 | 29 |
| 2 | Turning Point (built) | 4 | 3 | 3 | 4 | 5 | 4 | 3 | 3 | 29 |
| 3 | Blade Lock | 3 | 2 | 2 | 3 | 2 | 4 | 5 | 1 | 22 |
| 4 | The Last Panel | 5 | 2 | 2 | 1 | 4 | 3 | 2 | 5 | 24 |
| 5 | One-Cut Run | 4 | 1 | 3 | 5 | 1 | 5 | 5 | 2 | 26 |
| 6 | Cut! Take Two | 3 | 3 | 3 | 3 | 2 | 4 | 2 | 5 | 25 |

- **1 Super on the Beat.** W: the eyes cut-in and the sky dying for the boss are the most "movie" frames in the lab, on figures that are too small. S: counters took the brute from 10.9 s to 4.0 s; blind tapping equals Auto to the second (25.0 against 24.8), which is exactly right. H: one optional tap about every 6 s, never needed. I: the duel runs alone, though Auto's 11 s brute is slow; five pips burning down and the axe turning white is the most readable boss wind-up of the six. G: the super's colour and name come from the equipped item and the cut-in shows your hat. C: a "!" and a button that says NOW. R: bands, strips, white sheets: all named. O: it is the gacha ultimate button plus a parry.
- **2 Turning Point.** W: time stops and three big cards slam in. S: a decision, not a skill; the RISK card is a hidden roll; blind tapping finishes sooner than Auto. H: three cards built once each; it needs dozens, and to be rare. I: its run-and-cut is the fastest normal fight measured (1.6 and 3.3 s), and the card stop only happens at the boss. G: the best answer to "seen" in the lab: the cards ARE your crew member and your fruit, and the flame form stays on. C: three pictures; the small subtitles carry the meaning, which is a weakness. R: every card is its own little show to draw. O: pick one of three is everywhere; tying it to what you own is the twist.
- **3 Blade Lock.** W: a bar under two figures. S: one tap on a gate. H: nothing to learn. I: boss only. G: none. C: clear. R: free. O: none. It already lives inside the parry.
- **4 The Last Panel.** W: the best single still of all 18; nothing on Roblox looks like a comic page inking itself. S: you choose a drawing. H: too slow to see twice a day. I: cannot be a fight format. G: the three endings are sketched from your build. C: an empty panel with "?" is understood, the rest wants reading order. R: many bespoke panels, though black and white is cheap. O: new.
- **5 One-Cut Run.** W: black figures, a white line through five enemies, a boss shape against the sun. S: none. H: a screensaver, a nice one. I: the purest stage pusher here. G: **a silhouette shows no gear, no fruit, no crew: it fails a hard need of the brief.** C: perfect. R: nearly free. O: sunset silhouette is a known look.
- **6 Cut! Take Two.** W: a clapperboard and rewind bars are a good joke. S: you answer differently the second time. H: only seen on a loss, so it stays fresh. I: boss only. G: none. C: everyone understands rewind. R: every animation must run backwards, and the server must resolve a second try. O: new.

## 3. The ranking of all 18
| Rank | Concept | Family | Sum /40 | Keep as |
|---|---|---|---|---|
| 1 | Rally | skill | 31 | the boss's last exchange |
| 2 | Super on the Beat | spectacle | 29 | THE everyday verb and the one timing language |
| 2 | Turning Point | spectacle | 29 | once per boss; and its run-and-cut as the everyday pacing |
| 4 | Bounty Clash | wild | 27 | the kill receipt (one small poster), and the boss poster entrance |
| 5 | One-Cut Run | spectacle | 26 | the "while you were away" recap only |
| 6 | Crew Volley | wild | 25 | the crew flourish, a few times a minute |
| 6 | Lock | skill | 25 | its hit ladder and figure size; not the ring |
| 6 | Break Shot | skill | 25 | a card type inside Turning Point |
| 6 | Cut! Take Two | spectacle | 25 | the loss screen, later |
| 10 | The Lantern | skill | 24 | a stage hazard for one arc, later |
| 10 | The Last Panel | spectacle | 24 | the arc-cleared card |
| 12 | Ink Chart | wild | 23 | the Story page's map (not this page) |
| 12 | The Read | skill | 23 | its "white weapon = now" tell, folded into the verb |
| 14 | The Sea King is the stage | wild | 22 | two or three set pieces in the whole game |
| 14 | Blade Lock | spectacle | 22 | cut (it is the parry) |
| 16 | Broadside and Board | wild | 21 | cut |
| 16 | Powder Reels | wild | 21 | cut |
| 16 | War Drum | skill | 21 | cut |

My sums against the teams' own: every team put its two built slices on top, and so do I for skill and spectacle. I rank Rally clearly first
(they agreed), Lock lower than its team did (the ring is a chore and Auto is too slow), Crew Volley lower (measured: no skill at all), and
One-Cut Run only looks high because it is cheap and clear: it fails "gear seen" outright.

## 4. Stand-ins that look copied (the final cast must be original)
None of these may reach the owner as "our characters". All three teams drew from the same show.
- **The hero of spectacle A and B**: a straw hat with a band, open vest over a white shirt, a scarf. A straw-hatted pirate captain is THE protected silhouette of that show. Highest risk in the lab.
- **wild's crew in Crew Volley and Sea King**: a green-haired swordsman in a white shirt who holds blades overhead, a cook in a black suit who fights with kicks, a sniper up the mast, a captain in a red bandana: that is the famous crew's line-up job for job. The roles (cook, sniper, swordsman) come from our game data; the looks must not.
- **wild's captain after the fruit**: dark hat, a flame in the hand, the move called "FLAME FIST!" from a "FLAME FRUIT": a known character's fruit and signature move, nearly word for word.
- **Captain Ironaxe, in all three families**: a marine captain with an axe for a hand and a steel jaw is the first-arc boss of that show, one to one. The name is ours; the design is his. This is in the real game's data too and should be fixed there.
- **"The Sea King"** is that show's own term for its sea monsters; "East Blue" in the arc name and "Beli" for money are also its words. These come from the live game, not from the helpers, but a judge should say it: the reference game is criticised for exactly this.
- **The wanted poster with a photo, a name and a bounty** is that show's best-known prop. Using wanted posters is fair for any pirate game; copying the layout (big WANTED, photo, name, number) is not wise. Give ours its own shape.
- Marine grunts in white with a blue neckerchief and a cap, sails with a blue emblem: close to that navy's uniform; change colour and cut.
- Fine as they are: skill's tricorn captain in a red coat (generic), spectacle's "Ronin" (a generic wandering swordsman, but he should not become the green-haired one), "TO BE CONTINUED" (a trope).

## 5. The three biggest problems across all teams
1. **Nobody built or measured the thing the game is: hundreds of fights an hour.** Every slice is one scripted 20 to 70 s episode at watching speed.
   Normal enemies take 4 to 12 s on Auto, there is no speed switch, no "known shows are short" rule, no ten-minute run. The only format near the
   target is the run-and-cut inside Turning Point, and it has no press.
2. **The press does not matter, or matters wrongly.** Nobody can lose anywhere. Skill moves time by 0% (Volley), 8% (Bounty Clash), 17% (Super),
   or 2.3x (Lock, where blind tapping is punished below Auto). Only Rally's boss and Super's counter land in a healthy place. And the three
   families speak five different input languages (ring, "!" window, tap the object, pick a mark, pick a card).
3. **The show does not yet carry the build, and the cast is borrowed.** The real fight is turn-based with an equipped skill list, fruits, gear
   powers and up to ten crew. No slice shows the skill list at all; a fruit changes the look in two slices and the attacks in one; the crew is
   seen only in Volley and on one card; and every stand-in figure is recognisably from the show the game is inspired by. Figures are stand-ins
   (teams say so) at three different sizes and three pixel scales, none at the size the avatar builder must deliver.

## 6. Attack on the coordinator's guess
The guess: (a) a fast exchange like Bounty Clash or One-Cut Run, (b) one timing language (Lock / Super on the Beat) with honest Auto, (c) boss =
entrance + wind-up + Turning Point + Rally or Break Shot, plus Sea King once per arc, (d) Ink Chart map, Cut! as loss, Last Panel for arc intros.

**What clashes**
- (a) names the two WRONG carriers. Bounty Clash is not 2 to 4 s: measured, the exchange is 1.3 s but the ceremony between enemies is 4.5 s, and
  its two billboards fill a quarter of the screen with black. One-Cut Run is a silhouette: it cannot show gear, fruit or crew, a hard need.
  The fast exchange that measured 1.6 to 3.3 s is Turning Point's run-and-cut, in full colour. Use that; keep ONE small enemy poster as the
  pay-out (it tears, the bounty flies to your counter) and the giant poster for boss entrances.
- (b) "Lock / Super on the Beat" are two languages, not one. Lock asks for a tap every 3.5 s on a HUD ring and punishes a wrong tap; Super asks
  for one tap when the enemy shows a tell and never punishes. They cannot both be "everywhere". Then (c) adds three more: the card pick, tapping
  the number, picking a mark. Five inputs for an 11-year-old is the opposite of clarity.
- Lock's ring against the look: it is the one piece of HUD drawn over the fighters, and its Auto (69.7 s a loop) contradicts (a).
- Turning Point and Break Shot are the same beat twice: time stops, pick one of three. In one boss fight that is two pauses for the same feeling.
- Rally and the parry both answer the boss's heavy move. If both exist, the player must know which one is coming.
- "Sea King once per arc" clashes with cost: about 18 arcs means 18 hand-made, screen-sized, animated creatures (the team's own words: "a
  year of art"), and it clashes with the story, where most bosses are people.
- Cut! Take Two clashes with the real rules: a loss costs nothing and the mercy rule already softens the next try; a rewind promises a second
  answer the server must resolve. It also invites "pay to rewind", which I would keep away from children.

**What is too much**
- A boss with an entrance, a wind-up, a card stop, a special exchange and a monster stage is five showpieces in one fight. Gate line 8: if
  everything shouts, nothing does. A boss should run 30 to 40 s the first time and 15 to 20 s on a repeat.
- Ink Chart, Last Panel and Cut! are three more art styles (paper map, black-and-white comic, film strip) on top of the fight's own. Two of
  them belong to other pages (Story, the arc cinematic). They are good; they are not the fight page, and not this round.

**What is missing**
- Losing. Not one slice designs it, and the guess only decorates it.
- The farm: a speed switch, short versions of known shows, a per-enemy time budget, and a robot that runs ten minutes.
- The equipped skills. The engine picks from the player's moves; the guess never says where a skill is SEEN. (My answer: each blow in the duel is
  the next equipped move, with its own smear colour and a one-word call-out; the super is the build's finisher.)
- The crew in ordinary fights. In the guess they exist only on a card.
- A second currency earned by skill (playbook rule 13) and somewhere for rewards to fly to; the server (other players); the collection.
- An original cast, a single figure size and a single pixel scale.
- Proof on Roblox of the one effect all three teams lean on (white hit flash, which needs a second white sheet for every frame) before anything is locked.

**What I would cut**
Lock's ring as an everyday verb; Break Shot as its own system (make "break his plate / drop his weapon" card types); Blade Lock, War Drum,
Powder Reels, Broadside; the two billboard posters; true colour inversion; One-Cut Run as a fight (keep the look for the offline recap);
Sea King per arc (keep two or three in the whole game, renamed); Ink Chart and Last Panel from THIS page's scope.

## 7. MY RECOMMENDED FIGHT PAGE (one-page spec). Still: `spec.png`

**In one line:** Super on the Beat's duel and single button, paced like Turning Point's run-and-cut, paid like Bounty Clash, with the crew on deck;
the boss adds one card stop and ends on a Rally.

### The screen at rest (1280x720; art on a 320x180 grid, one art pixel = 4 screen pixels, no exceptions)
- A PLACE, full bleed: the arc's stage in 4 or 5 layers that slide (sky, far, sea or town, deck, near posts). Horizon low, so the fighters are the biggest things.
- **Hero** left of centre, feet on the deck, 56 art px tall (224 px, 31% of the height). Hat, coat, weapon, fruit aura are separate layers.
- **Enemy** right of centre, same grid, 48 to 64 art px; a boss 96.
- **Crew** (up to three shown of those equipped) at the back rail, 36 to 40 art px, a little darker, breathing; they are in the picture all the time.
- **One enemy poster** pinned to a post at the right (about 120x160 px): face and bounty. It is the pay-out, not a health bar.
- Chrome, about 15% by rectangles (17% if the poster is counted): two thick HP bars top left and top right with nothing but colour; stage pips with a skull in the top middle
  (boss distance as pips, not words); the bounty counter under the hero's bar, where coins land; ONE big button bottom right; AUTO and speed
  (x1 / x2 / x3) bottom left; three small card slots bottom middle that fill.
- Colour law: the tell is WHITE (weapon turns white, button turns white). Hero life teal, enemy life red-orange. Rarity colours only on things that have a rarity.

### 60 seconds of a normal stage (x1 speed)
- 0.0 s: a fight is already running. Budget per normal enemy **3 to 4 s**: run-in 0.5 s with the layers sliding; 2 to 4 blows of about 0.6 s
  each (step back 0.13, dash 0.08, contact with 0.06 hit-stop, white sheet, spark, number, shake); the killing blow gets 0.2 s of slow motion,
  the body flies through its poster, the poster tears and the bounty flies into the counter while the next enemy is already walking in.
- Each blow is the next equipped move: its smear colour and a one-word call-out change with the skill and the fruit.
- About every second enemy shows a TELL (weapon goes white for 0.5 s, a white "!" plate). The super gauge fills about every two enemies.
- About every fifth kill, if a crew is equipped: the CREW FLOURISH replaces the kill (Volley's chain, one touch per member, 1.5 s; 0.5 s at x3).
- So in 60 s: 14 to 18 enemies, 2 or 3 crew flourishes, 5 to 8 tells, 6 to 8 supers. About 900 fights an hour at x1, more at x3.

### What the player presses, and how often
- ONE button, ONE rule, everywhere: **tap when it is white.** Any time the gauge is full a tap fires the super (a plain super ends a normal
  enemy at once: the tap always pays). On the tell it is a COUNTER (x2, eyes cut-in: full the first time with each item, 0.25 s after that)
  and gives one charge to the card deck and one unit of a skill currency (placeholder; needs sinks).
- Needed presses: none. Useful presses: about 6 to 8 a minute on a normal stage. Never a hold, never a second gesture, never a penalty below Auto.
- Bosses add two things with the same button or a tap on a picture: answer the wind-up (same rule: white = now), pick a card, hit the number back.

### What Auto does (and says)
- Fires the plain super 3 s after it is full, never counters; guards a boss wind-up, never parries; picks the left card after 5 s; returns the
  rally once. The button shows it: "AUTO" with the honest factor beside it.
- Target, checked by robot on every build: Auto earns **70 to 80%** of what perfect play earns per hour on normal stages and takes about 1.5x as
  long on a boss. Blind tapping must land between Auto and perfect, never below Auto.

### The boss (first time 30 to 40 s; repeats 15 to 20 s; every part has a short version once seen)
1. ENTRANCE, 3.5 s at most (1 s on repeats): the light dies, the giant poster unrolls and he tears out of it (or the stage's own entrance), the landing is the heaviest shake on the page, eyes band, name.
2. DUEL with wind-ups about every 6 s: slow motion, five pips burn down, the weapon turns white for the last half second. Early tap = GUARD, on white = PARRY and a free counter, nothing = the full hit.
3. At half life, once: TURNING POINT. Time stops, three cards built from what the player owns (a crew member, the fruit, a gear power, or a "break": plate off / weapon dropped). Odds are on the card and the roll is shown. It opens itself after 5 s.
4. Last quarter: THE RALLY. He serves an iron number; tap it to send it back doubled, up to three returns, with a curve and speed that vary by boss; miss and you eat it. The winning return is the finisher: impact frame, he goes through his poster, the big bounty flies, and the crew member this boss unlocks walks onto the deck.
5. A loss: a short, kind defeat card that points at one thing to upgrade. (Cut! Take Two can replace it later; it is not needed for the first build.)
- Set pieces: two or three bosses in the whole game get "the creature is the stage". Not one per arc.

### How the build changes the show
- **A new fruit:** the "new look" beat the first time (flash, palette swap, aura layer on), then every blow's smear and spark take its colours, the super gets its name and its cut-in band in the item's rarity colour, and a fruit card joins the deck with its own ending (the flame form that stays on is the model).
- **A legendary gear power:** the item is in the hand or on the body as its own layer; its power is a visible proc (every Nth blow a signature smear with a gold tell and its name) and a card in the deck; gold appears only on that band.
- **A crew member:** stands on the deck from the moment he joins, adds one touch to the crew flourish (the chain visibly grows from one touch to ten over the whole story), is a card ("he takes the blow"), and has his own eyes strip. This is where today's invisible +10% becomes a person.

### What must be cut for this page
The ring; hold or mash of any kind; a second timing language; a pause on normal enemies; the two billboard posters; silhouette fights; slot reels;
the drum; colour inversion; any text under 20 px (hints become pictures: a white weapon, a white button); stand-in figures that resemble the
famous crew; more than one full-screen flat flash a fight, and none longer than two frames.

### The ten biggest risks, each with a guard
1. **Auto too strong or too weak.** Guard: the robot prints fights per hour for Auto, blind and perfect on every build; ship only inside 70 to 80% and "blind is never below Auto".
2. **The tap becomes a chore** (the hold-to-charge mistake again). Guard: at most 10 useful taps a minute on normal stages, none required; a ten-minute session by a person and by a robot before it is shown.
3. **Shows too long by hour 100.** Guard: every show has a first-time and a known length (at most a third); budgets of 4 s a normal enemy and 20 s a repeated boss are asserted in the check; x3 speed exists from day one.
4. **Art cost explodes** (about 30 frames a figure, times layers, times a white copy). Guard: one humanoid skeleton and frame list for all normal enemies; bosses are that skeleton plus one bespoke move; set-piece creatures capped at three; count the sheets before drawing.
5. **Looks copied.** Guard: an original-cast gate: every figure is put beside the named characters in section 4 as a black silhouette, and fails if a stranger names the show; rename the borrowed words.
6. **Roblox cannot do it.** No true inversion, no whitening by tint, zoom by UIScale breaks the pixel grid, particle count. Guard: build ONE blow in Roblox first (hit-stop, white sheet, shake, number, 60 pooled particles) on a phone, and only then lock the design.
7. **The engine does not fit.** The fight is turn-based and server-decided; counters, parries, cards and the rally change results, and a script can always send "perfect". Guard: the server stays the judge, checks the window against the enemy's known next move, and caps what any grade is worth (about 2x); say plainly that the simulator's fitted fight lengths are thrown away.
8. **Too many things on screen for a child.** Guard: one button, one colour rule; a five-second test with an 11-year-old or a stand-in: "who is winning, and what do you press?" without reading.
9. **Phone and thumb.** The rally number and the tell can sit under the thumb. Guard: the number's path stays in the upper middle, its hit box at least 288 px, the button bottom right; test on a real phone before the boss is built.
10. **Sound and motion are unjudged, and losing is undesigned.** Guard: every cue has a visual twin (many play muted); a person listens once (the missing thunder file was found by a 404, not by an ear); a filmed 60 fps capture is judged as motion; the defeat card is designed in the same round as the win.

## 8. Repeat my measurements
`cd judge/evidence && node play.js <wild|skill|spectacle> <a|b> <idle|blind|skilled> <seconds>` writes frames and `samples.json` into a folder;
`node an.js` prints the timeline of every run folder beside it. Film sheets of my skilled runs: `evidence/s_wa.jpg`, `s_wb.jpg`, `s_wbp.jpg`
(the wild B parry, a second run with a tighter robot), `s_sa.jpg`, `s_sb.jpg`, `s_pa.jpg`, `s_pb.jpg`.
