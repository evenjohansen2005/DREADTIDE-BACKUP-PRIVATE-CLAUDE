# Human perception, attention, cognitive load and time perception for fast on-screen reward reveals (2D, no sound)

How to read these notes. Each important finding is one block with nine fields: **Claim**, **Source** (original where possible, plus the page actually read), **Date**, **Method** (human experiment / animal study / computational model / theory / review / meta-analysis / industry guideline / essay), **Establishes**, **Does not establish**, **Limits**, **Confidence** (high / medium / low; this rates the claim, not only the citation), and **Game** (a possible implication for a 2D pixel-art pirate game: fights, loot chests, reveals, UI). Unless marked otherwise, the numbers come from **lab conditions**: adults, a chair, a monitor, a known task, many trials. A player on a phone, half distracted, is a real-world case, and real-world numbers are usually slower and noisier.

Many primary papers were behind paywalls or bot checks (Springer PDFs, some PMC pages). Where I could only read an abstract or a secondary summary, the Source field says so.

---

## 1. Speed of perception: gist, objects, words and numbers, how long a result must stay on screen, and the attentional blink

### Takeaway
The brain gets the *gist* of a big, clear picture extremely fast (detection above chance at 13 ms per picture; a brain response telling animal from non-animal scenes at about 150 ms). *Reading* is far slower, because the eye has to land on the text: about 175–200 ms to launch an eye movement plus about 200–250 ms per fixation. And after one important event has been noticed, a second important event that comes 200–500 ms later is often missed (the attentional blink). So a reveal can *flash* gist quickly, but any number or name the player must read and remember needs a landing spot the eye is already on, a hold of roughly 0.8 s or more, and clear space before the next key event.

### Cited Findings

**F1.1 Gist from 13 ms pictures**
- **Claim:** People can detect whether a named picture (e.g. "smiling couple") was in a rapid stream of 6 or 12 pictures shown at 13, 27, 53 or 80 ms each, with no gaps. Detection was above chance at every duration, improved with longer durations, and was better when the name came *before* the stream.
- **Source:** Potter, Wyble, Hagmann & McCourt, "Detecting meaning in RSVP at 13 ms per picture", *Attention, Perception & Psychophysics* 76(2):270–279 — [PubMed abstract](https://pubmed.ncbi.nlm.nih.gov/24374558/); [MIT repository](https://dspace.mit.edu/handle/1721.1/107157). Abstract only; full text was blocked.
- **Date:** 2014 (online December 2013).
- **Method:** Human experiment (lab, rapid serial visual presentation).
- **Establishes:** A single forward sweep of visual processing can extract enough meaning from a picture to match it to a concept, even when the picture is masked by the next one.
- **Does not establish:** That the viewer *experienced*, enjoyed or remembered the picture in detail; that text or numbers can be read that fast; that this holds for a non-expert in a non-lab setting. Detection at 13 ms was above chance, not reliable.
- **Limits:** A known target was being searched for; photos, not pixel art; exact accuracy numbers not retrieved.
- **Confidence:** High that rapid gist detection exists. Low for treating 13 ms as a usable design duration.
- **Game:** A very brief flash of the *silhouette* or *colour* of the coming reward (e.g. a 2–4 frame glimpse of a gold glow through the chest seam) will register as "something gold" even if it can't be described. That gives a felt hint without spoiling details. It is not enough for the player to know *what* they got.

**F1.2 Scene categorisation in about 150 ms**
- **Claim:** In a go/no-go task with unseen photos flashed for 20 ms, an EEG difference between "animal" and "no animal" trials appeared about 150 ms after onset. The authors concluded the needed visual processing can be done in under 150 ms. Human median manual response times in comparable tasks were about 445 ms.
- **Source:** Thorpe, Fize & Marlot, "Speed of processing in the human visual system", *Nature* 381:520–522 — [Nature](https://www.nature.com/articles/381520a0); [PubMed](https://pubmed.ncbi.nlm.nih.gov/8632824/). The 445 ms median comes from [Delorme et al. 2000](https://sccn.ucsd.edu/~arno/mypapers/delorme2000.pdf), citing Fabre-Thorpe et al. 1998.
- **Date:** 1996 (Nature); 2000 (Delorme).
- **Method:** Human experiment (EEG plus behaviour, lab). The monkey comparison in Delorme is an animal study.
- **Establishes:** Category-level understanding ("is it an animal?") starts in the brain about 150 ms after a picture appears. Acting on it (a button press) takes about 300 ms more.
- **Does not establish:** Conscious identification of *which* item, or reading. A 2001 follow-up cited in search results found that 3 weeks of training did not speed it up.
- **Limits:** Natural photos; one binary category; practised adults.
- **Confidence:** High.
- **Game:** About 150 ms is a floor for "the player knows what *kind* of thing appeared" (weapon vs. coin vs. creature) when the shape is big, central and high-contrast. Any beat that has to be *understood* should last well beyond this. Any beat meant only to be *felt* (a flash, a shake) can be shorter.

**F1.3 Faces pull the eyes fastest**
- **Claim:** Eye movements toward human faces in a two-picture choice task started reliably at 100–110 ms, with a mean of about 140 ms. They were still biased toward faces when the instruction was to look at vehicles.
- **Source:** Crouzet, Kirchner & Thorpe, "Fast saccades toward faces: Face detection in just 100 ms", *Journal of Vision* — [HAL archive](https://hal-univ-tlse3.archives-ouvertes.fr/hal-00477618v1).
- **Date:** 2010.
- **Method:** Human experiment (eye tracking, lab).
- **Establishes:** Faces are among the fastest and most involuntary attention magnets.
- **Does not establish:** That stylised pixel-art faces work the same; tested on photographs.
- **Limits:** Two images side by side, one each side of the screen.
- **Confidence:** High for photos; medium for stylised faces.
- **Game:** A face (crew member, kraken eye, skull with eyes) placed in a reveal will steal the eye. Put faces *where you want the eye*, such as a crew member reacting next to the item, and keep them away from the spot where the number appears unless that is the plan.

**F1.4 The human-processor cycle (about 100 ms)**
- **Claim:** In the Model Human Processor, the perceptual cycle is about 100 ms (range 50–200), the cognitive cycle about 70 ms (25–170) and the motor cycle about 70 ms. Events inside one perceptual cycle tend to fuse into one percept. Perceive, recognise and act together come to about 240 ms. The cycle is faster for intense stimuli and slower for weak ones.
- **Source:** Card, Moran & Newell, *The Psychology of Human-Computer Interaction* (1983). Parameter table reproduced at [PMC table](https://pmc.ncbi.nlm.nih.gov/articles/PMC4591021/table/T1); explanation in [Calvin University HCI reading](https://cs.calvin.edu/courses/cs/300hci/24fa/assets/readings/human_abilities/).
- **Date:** 1983 (1986 table).
- **Method:** Computational/engineering model built from many experiments.
- **Establishes:** A rule of thumb: about 100 ms is the grain of visual "nowness".
- **Does not establish:** Exact values for any given stimulus.
- **Limits:** The model is an abstraction, and its ranges are wide.
- **Confidence:** Medium-high as a rule of thumb.
- **Game:** Two hits, flashes or frame changes less than about 100 ms apart may read as *one* event. If two separate impacts should be felt (e.g. chest lid slam, then gold burst), separate them by more than about 100 ms, and in practice more (see F1.7). A white flash of 2–3 frames at 30 fps (67–100 ms) reads as one "pop".

**F1.5 Reading timing: launch an eye movement, then fixate**
- **Claim:** Eye-movement latency (encode a target and start an eye movement) is about 175–200 ms. Fixations in reading usually last about 200–250 ms, with large differences between readers.
- **Source:** Rayner, "Eye movements and attention in reading, scene perception, and visual search" (35th Bartlett Lecture), *QJEP* — [PDF](https://pages.ucsd.edu/~bkbergen/cogs200/Rayner-Bartlett.pdf); Schotter, Angele & Rayner, "Parafoveal processing in reading" — [PDF](https://link.springer.com/content/pdf/10.3758/s13414-011-0219-2.pdf); background at [Wikipedia: Eye movement in reading](https://www.wikipedia.org/wiki/Eye_movement_in_reading).
- **Date:** 2009; 2011.
- **Method:** Reviews of human eye-tracking experiments.
- **Establishes:** About 400–450 ms is a realistic *minimum* for "new text appears somewhere else → the eye gets there → one word is processed", in skilled adult readers.
- **Does not establish:** Times for multi-digit numbers or for stylised pixel fonts. I found no study of reading a number while it changes.
- **Limits:** Lab reading of sentences; skilled adults; a separate source estimates saccade *programming* at 150–175 ms, so the figure depends on definition.
- **Confidence:** High for the ranges.
- **Game:** A loot number that pops up *away from* where the player is already looking costs about 200 ms just for the eyes to travel. Make the number appear *where the eye already is* (on the chest or item that was just the focus), or lead the eye there with motion first. A counter that changes value faster than about every 250 ms can't be read value by value. It reads as "rising", which can be fine and exciting, but then the *final* value needs a hold (see F1.6).

**F1.6 How long text must stay up: subtitle industry practice**
- **Claim:** Professional subtitle specs set a *minimum* display of 20 frames at 24 fps (about 0.83 s) and a maximum of about 6–7 s, with reading-speed caps of about 17–20 characters per second for adult English and slower caps for children's programmes (reported as 17 cps for children in one listing, 13 in another).
- **Source:** [Paramount timed-text requirements](https://pop.paramount.com/?p=1015) (≤18 cps, minimum 20 frames, maximum 6 s); Netflix values reported second-hand by [voxbooster](https://voxbooster.com/blog/subtitle-reading-speed-characters-per-second-statistics-2026) and [subtitle-toolset](https://subtitle-toolset.pages.dev/guides/subtitle-reading-speed/), which disagree on the children's figure.
- **Date:** Current industry specs (pages read 2026).
- **Method:** Industry guideline built on reading research and practice.
- **Establishes:** A field-tested floor of about 0.8 s for any text that must be read, plus a scaling rule (characters ÷ cps).
- **Does not establish:** Memory of the text afterwards; behaviour of game players under excitement.
- **Limits:** Netflix figures are second-hand; viewers are passive, not playing.
- **Confidence:** Medium-high.
- **Game:** A result label such as "LEGENDARY CUTLASS +312" (22 characters) needs about 1.3–1.7 s on screen at 13–17 cps before the next thing competes with it. Short single tokens ("x3", "GOLD") still need about 0.8 s minimum. For younger players, lean toward the slower rate.

**F1.7 The attentional blink: the second key event 200–500 ms later is often missed**
- **Claim:** When two targets appear in a rapid stream (about 100 ms per item), reporting the second one drops sharply if it arrives roughly 200–500 ms after the first. If it arrives within about 100 ms (the very next item), it is often spared ("lag-1 sparing").
- **Source:** Raymond, Shapiro & Arnell (1992), *JEP:HPP* (original not read). Reviews at [PMC2915904](https://pmc.ncbi.nlm.nih.gov/articles/PMC2915904) and [PMC2848898](https://pmc.ncbi.nlm.nih.gov/articles/PMC2848898); [Wikipedia: Attentional blink](https://www.wikipedia.org/wiki/Attentional_blink).
- **Date:** 1992 (original); reviews about 2009–2010.
- **Method:** Human experiments (lab RSVP), reviewed many times.
- **Establishes:** After attention "grabs" one important item, it is busy for about half a second. A second important item in that window is at risk of never reaching awareness.
- **Does not establish:** That large, very salient, *expected* events are lost in the same way. The blink is measured with small letters among distractors, and blink size varies a lot between people and tasks.
- **Limits:** Lab RSVP; adults; a specific report task.
- **Confidence:** High that the effect is real; medium for transferring it to big game graphics.
- **Game:** This is a likely cause of "so fast you can't process it". If the rarity colour reveal is followed 300 ms later by the item name, then 300 ms later by the stat number, the second and third beats fall into the blink. Two options. (a) Space *must-understand* beats at least about 500 ms apart, and more in practice for excited players. (b) Merge things into one perceptual chunk inside about 100 ms, so they are seen as one event (e.g. item and rarity glow appear together). Use the 200–500 ms gaps for things that only need to be *felt* (shake, sparks), never for new information.

**F1.8 Storing what was seen in visual working memory takes time**
- **Claim:** Moving a seen item into visual working memory ("consolidation") takes time. Mask studies estimate roughly 20–50 ms per item. Performance reaches no-mask levels within about 250 ms, and estimates range from 25 ms to 1 s depending on method.
- **Source:** Vogel, Woodman & Luck, "The time course of consolidation in visual working memory", *JEP:HPP* 32(6):1436–1451 ([citation record](https://profiles.uchicago.edu/profiles/display/15180584)). The per-item range and the 250 ms figure come from secondary citing papers in search results (for example [Springer 2017/18](https://link.springer.com/10.3758/s13414-017-1459-6)), not from the primary paper.
- **Date:** 2006.
- **Method:** Human experiments (masking, lab).
- **Establishes:** Something that vanishes or gets covered within about 250 ms of appearing may not be stored, even if it was seen.
- **Does not establish:** Long-term memory, or memory under excitement.
- **Limits:** Second-hand numbers; simple coloured shapes.
- **Confidence:** Medium.
- **Game:** Do not cover a just-revealed result with a new effect (explosion, next card) within about a quarter second. Let it sit clean for a beat. A "freeze" or "hold" on the result before particles fly is supported by this.

### Inferences
- **A timing ruler for reveal beats** (my synthesis, not a single study; adult lab values made more generous for real play):
  - *Under about 100 ms:* fuses into one moment. Good for flashes, impact frames and "pop" scale overshoot (F1.4).
  - *About 150 ms:* enough to register the *kind* of a big central shape (F1.2), not to read it.
  - *About 400–500 ms:* minimum for a *new* word or number that appears where the eye is not already looking (F1.5).
  - *At least 500 ms between two must-understand beats:* avoids the attentional blink window (F1.7). Under excitement, assume more.
  - *About 0.8 s or more, plus about 60–75 ms per character:* hold for any result text (F1.6).
  - *About 250 ms of clean display or more:* before covering a result with new effects (F1.8).
- A rising counter (12345 → 12 → ...) is read as a *trend* plus the *final value*. Intermediate values are felt, not read. So the counter's speed curve (accelerate, then brake) and the hold on the final number matter more than how fast the counter ticks.
- "Too fast to process" is probably a mix of three things: too many must-understand beats inside one blink window; results appearing away from current gaze; results covered by the next effect before being stored.

### Gaps
- I found no lab study on reading a *changing* number (a counting-up odometer) or reading pixel fonts. The ruler above extrapolates from word reading.
- I could not open Potter 2014's accuracy table or Raymond et al. 1992's original data.
- The six-second subtitle rule (about 12 cps for two lines) appeared only in a search summary without a confirmed source, so it is not included.

---

## 2. Attention capture: what pulls the eye, change and inattentional blindness, guaranteeing the player looks at the right spot

### Takeaway
The strongest bottom-up eye-magnets are *new objects appearing* (abrupt onsets), *motion onset* and especially *looming* (expanding toward the viewer), plus faces and local contrast. A brightening or colour change on an *existing* object is much weaker, and it needs a very large change to compete with a new object. Changes made while attention is elsewhere, or across a blank or flash, can go unseen for many seconds (change blindness), and an unexpected event outside the task can be missed by about half of viewers (inattentional blindness). To guarantee the player sees the result: put it at the current point of gaze, give it onset plus looming motion, and make it the *only* new thing on screen at that moment.

### Cited Findings

**F2.1 Abrupt onsets (new objects) capture attention; luminance changes on old objects are weaker**
- **Claim:** A target that appears abruptly is found faster in visual search, which shows attention went to it automatically. Plain luminance or hue *differences* did not capture attention in the same way. A later account says onsets capture because they mark a *new object*. Later work found that luminance increments can capture too, but an existing item needed a *very large* luminance change to match a new onset.
- **Source:** Yantis & Jonides (1984), "Abrupt visual onsets and selective attention" — [PDF](https://researchgate.net/profile/Steven-Yantis/publication/16958392_Abrupt_visual_onsets_and_selective_attention_Evidence_from_visual_search/links/0046351b7673aea58b000000/Abrupt-visual-onsets-and-selective-attention-Evidence-from-visual-search.pdf); Jonides & Yantis (1988) and Yantis & Hillstrom (1994) as summarised in later papers, e.g. [APP 2011](https://link.springer.com/article/10.3758/s13414-011-0266-8). Read as abstracts and excerpts.
- **Date:** 1984; 1988; 1994; 2011.
- **Method:** Human experiments (visual search, lab).
- **Establishes:** *Appearance* of something new is a privileged attention trigger.
- **Does not establish:** Effect sizes in a busy game scene; how goals override it. The debate about luminance versus new object is ongoing.
- **Limits:** Simple letter displays.
- **Confidence:** High for onset capture; medium for exact mechanism.
- **Game:** The reward should *appear* (pop into existence, burst out) rather than fade up or have an existing icon light up. A glow that slowly brightens on the chest is weaker at pulling the eye than a new sprite punching in.

**F2.2 Moving and looming objects capture attention; receding ones do not**
- **Claim:** Translating, oscillating and simulated looming (growing) motion captured attention in visual search. Simulated receding (shrinking) motion did not. The authors' explanation is "behavioural urgency": things coming at you may need action. A critique argued that *motion onset*, rather than motion itself, captures.
- **Source:** Franconeri & Simons, "Moving and looming stimuli capture attention", *Perception & Psychophysics* 65:999–1010 — [PDF](https://visualcognition.psych.northwestern.edu/publications/FranconeriSimons_Motion.pdf); Abrams & Christ 2005 reply (summarised in search results).
- **Date:** 2003; 2005.
- **Method:** Human experiments (lab).
- **Establishes:** Growth toward the viewer is a strong, automatic attention trigger. Shrinking is not.
- **Does not establish:** Emotional impact; the size of capture in complex scenes.
- **Limits:** Simple shapes; simulated looming by size change only, which is exactly what a 2D game does.
- **Confidence:** High for looming; medium for "motion per se".
- **Game:** The hero item should *scale up toward the camera* (loom) at the moment of reveal. Scaling *down* into the inventory is a good way to let attention *go* after the reveal. For fights, a boss attack that looms grabs attention, which is useful for telegraphing.

**F2.3 Saliency maps predict where eyes go in free viewing**
- **Claim:** A bottom-up model combining colour, intensity and orientation contrast across scales (the "saliency map") predicts human fixations above chance in free viewing. It ignores the viewer's goals.
- **Source:** Itti & Koch, "Computational modelling of visual attention", *Nature Reviews Neuroscience* — [PDF](https://inc.ucsd.edu/mplab/users/marni/Igert/Itti_Koch_2001.pdf); Parkhurst, Law & Niebur (2002), eye-movement test — [PDF](https://sites.krieger.jhu.edu/cns/files/2021/08/Parkhurst_etal02.pdf).
- **Date:** 1998 (model); 2001 (review); 2002 (test).
- **Method:** Computational model tested against human eye-tracking.
- **Establishes:** Local contrast in colour or brightness and odd orientation draw the eye when the viewer has no strong goal.
- **Does not establish:** Behaviour when the viewer has a task (top-down goals often win); later models do better.
- **Limits:** Static images.
- **Confidence:** High as a principle.
- **Game:** On a reveal screen, the result should be the *highest-contrast* element. Dim or desaturate the background (vignette, darken the sea) at the reveal moment. Competing particles in bright saturated colours elsewhere on screen will steal fixations.

**F2.4 Change blindness: big changes go unseen without attention**
- **Claim:** In the "flicker" method (original image 240 ms, blank 80 ms, changed image 240 ms, blank 80 ms, repeating), large, obvious changes took up to about 20 s to find for some scenes. Verbal cues helped a lot. The authors concluded attention must be on the item *while it changes*. Blanks of about 80 ms or longer strongly impede detection.
- **Source:** Rensink, O'Regan & Clark, "To see or not to see", *Psychological Science* 8:368–373 — [abstract](https://www.cs.ubc.ca/~rensink/flicker/abs.97.3a.html); Rensink chapter — [PDF](https://homepage.villanova.edu/diego.fernandezduque/Teaching/CognitivePsychology/Lectures_and_Labs/s3Attention/sReading/Rensink_etal_97.pdf).
- **Date:** 1997.
- **Method:** Human experiments (lab).
- **Establishes:** A full-screen flash or blank between "before" and "after" hides the change unless attention is already on the changed spot.
- **Does not establish:** Detection with motion cues present (motion during the change makes it visible).
- **Limits:** Photos; viewers searching on purpose.
- **Confidence:** High.
- **Game:** A white-out flash is a classic reveal trick, and this explains both why it works and how it can fail. If the item swaps in *during* a full-screen flash, the player may not register *what changed* unless the eye is already on that spot and the new item then moves (looms or settles). After any flash or wipe, the result must be at the centre of gaze and animate in, not just be there.

**F2.5 Inattentional blindness: about half miss an unexpected event**
- **Claim:** While counting basketball passes, roughly half of observers failed to notice a person in a gorilla suit walking through the scene. Noticing rates varied by condition (one condition was noticed by 42%).
- **Source:** Simons & Chabris, "Gorillas in our midst", *Perception* 28 — [PDF](https://moodle2.units.it/pluginfile.php/242405/mod_resource/content/0/Simons1999.pdf); [APA Monitor summary](https://www.apa.org/monitor/apr01/blindness).
- **Date:** 1999.
- **Method:** Human experiment (video, semi-naturalistic).
- **Establishes:** When attention is busy with a task, even large, unexpected things are not seen.
- **Does not establish:** A fixed miss rate; it depends on similarity to the attended items and on the task.
- **Limits:** One task type; exact percentages per condition should be checked in the paper.
- **Confidence:** High for the phenomenon.
- **Game:** During fights, players focus on their ship and enemies. A loot drop or a "rare chest appeared!" banner in a corner during combat may be missed by many. Show important loot *after* the fight resolves, or have it fly to the player's focus area.

**F2.6 Eye movements to new targets take about 100–200 ms; a "gap" speeds them**
- **Claim:** If the current fixation point disappears 100–200 ms before a new target appears (the "gap paradigm"), many very fast "express" eye movements occur, at about 90–120 ms. Lower bounds for normal visually guided eye movements are about 110–130 ms, against the typical 175–200 ms (F1.5).
- **Source:** [MIT Schiller lab summary](https://web.mit.edu/bcs/schillerlab/research/B-EyeMovements/B4-3.html); search-result reviews (e.g. [PMC2804427](https://pmc.ncbi.nlm.nih.gov/articles/PMC2804427)). Read via snippets.
- **Date:** 1980s–2000s literature.
- **Method:** Human and animal (monkey) experiments.
- **Establishes:** *Removing* what the eye is fixed on just before the new thing appears frees the eye to move faster.
- **Does not establish:** Use in entertainment; some "express" responses in studies were anticipations.
- **Limits:** Simple dots; trained observers.
- **Confidence:** Medium-high.
- **Game:** A cinematic version of the gap effect: when the chest *vanishes* or bursts (the thing the eye was locked on disappears) about 100–200 ms before the item appears, the eye is ready to jump to the item. A brief "empty" moment before the result is supported by eye-movement science, but keep it short (F2.4: a blank of about 80 ms or more also hides changes, so the item must *move in*).

### Inferences
- **A recipe for guaranteeing gaze** (synthesis): (1) keep the reveal at the point the eye already holds (the chest) or lead it there with a single moving object; (2) make the result a *new object* that *looms*; (3) make it the highest-contrast thing by darkening the rest; (4) let only one new thing appear in that moment; (5) avoid hiding the swap behind a full blank unless the item then animates.
- A crew face reacting (eyes wide) is a strong secondary magnet. Use it *after* the item has been seen, to point the eye back at the item or to add emotion, not at the same moment.
- During fights, assume inattentional blindness to anything outside the action. Non-urgent loot belongs in a post-fight beat.

### Gaps
- No study found on attention capture with pixel-art or low-resolution sprites specifically.
- The size of the looming effect in emotionally charged reward contexts is not known.

---

## 3. Apparent motion and "the brain filling the gaps": how few frames are needed, and why key poses must be held

### Takeaway
The visual system turns a few still frames into smooth motion when the steps are small and quick (phi and beta apparent motion). Sampled motion is indistinguishable from smooth motion above a critical sample rate that depends on how big and fast the jumps are. The brain also *predicts*: memory of where a moving thing stopped is shifted forward along its path (representational momentum), and after an eye movement the brain back-fills the first moment of what it lands on (chronostasis). So big, fast moves can use few frames, but the *poses that carry meaning* must be held long enough to be seen and stored, and motion should end in a clear stop or overshoot-and-settle.

### Cited Findings

**F3.1 Apparent motion from discrete flashes (phi and beta)**
- **Claim:** Two nearby stimuli shown alternately produce a strong sense of motion. Some studies report the strongest motion at short intervals in the tens of milliseconds (one study about 20 ms; a random-dot study about a 40 ms window). The "pure phi" form needs gaps under about 150 ms. Korte's laws link the usable timing to the spatial jump: bigger jumps narrow the usable timing range. Korte's claimed velocity constancy is said to be unsupported by data.
- **Source:** [Wikipedia: Phi phenomenon](https://www.wikipedia.org/wiki/Phi_phenomenon); [Wikipedia: Korte's third law](https://en.wikipedia.org/wiki/Korte%27s_third_law_of_apparent_motion); [PubMed: two-stroke apparent motion](https://pubmed.ncbi.nlm.nih.gov/19271898/). Secondary; primaries not read.
- **Date:** Wertheimer 1912; Korte 1915; later psychophysics.
- **Method:** Human experiments (classic psychophysics) via secondary summaries.
- **Establishes:** Motion is *constructed* by the brain from samples; small, quick steps read as continuous.
- **Does not establish:** A single "best" interval; values depend on distance, size and contrast.
- **Limits:** Simple dots and lines.
- **Confidence:** High for the phenomenon; low for any one number.
- **Game:** Pixel-art animation at 8–12 fps works because of this. For fast "whoosh" moves (a chest lid flying open, a sword slash), big jumps between frames may read as teleporting rather than moving. Add smear frames, motion trails or in-between frames so the jumps stay small, or accept a "snap" deliberately for impact.

**F3.2 The window of visibility: when sampled motion looks smooth**
- **Claim:** Sampled (frame-by-frame) motion and continuous motion become indistinguishable when the sample rate exceeds a critical value set by the eye's limits on spatial and temporal frequency. Over small displacements, sampled and smooth motion look the same.
- **Source:** Watson, Ahumada & Farrell, "Window of visibility", *JOSA A* 3:300 — [Optica](https://opg.optica.org/abstract.cfm?URI=josaa-3-3-300); [NASA NTRS](https://ntrs.nasa.gov/citations/19860047713); 1991 citing paper — [PDF](https://webdocs.cs.ualberta.ca/%7Ewfb/publications/J-1991-VR-Motion.pdf).
- **Date:** 1986.
- **Method:** Computational model plus psychophysics.
- **Establishes:** The needed frame rate rises with speed and with fine detail (sharp edges).
- **Does not establish:** A universal fps number (I did not get the derivation).
- **Limits:** Abstract-level reading.
- **Confidence:** Medium-high.
- **Game:** Slow, large shapes can animate at low frame rates. Fast-moving, sharp-edged pixel sprites "judder", so fast moves either need more in-betweens or blur/smear, or they should be kept short so the judder reads as energy.

**F3.3 Representational momentum: memory runs ahead of a moving object**
- **Claim:** After viewing an object in implied motion (a rectangle shown at successive rotations), people remember its final position as slightly *further along* its path. The forward shift grows with speed and is larger for downward than upward motion.
- **Source:** Freyd & Finke, "Representational momentum", *JEP:LMC* 10:126–132 (original not read); [Hubbard 2005 review](https://www.uv.es/revispsi/articulos1.06/1HUBBARD.pdf); [Wikipedia](https://en.wikipedia.org/wiki/Representational_momentum).
- **Date:** 1984 (1985 velocity follow-up; 2005 review).
- **Method:** Human experiments; review.
- **Establishes:** Perception extrapolates motion forward. The brain "fills in" where things are going.
- **Does not establish:** Effects on enjoyment.
- **Limits:** Small displacements.
- **Confidence:** High.
- **Game:** This supports the animation principle of *overshoot-and-settle*: a reward that flies in, overshoots slightly and settles matches what the brain predicts, so it feels solid. An object that stops dead may feel like it "jerks back". Equally, a slow, building motion lets the brain anticipate, and a sudden *break* from the expected path (the chest lid stopping, then blasting open) violates the prediction, which grabs attention.

**F3.4 Chronostasis: the first moment after an eye movement feels longer**
- **Claim:** After a quick eye movement, the first thing looked at seems to have lasted longer (the "stopped-clock illusion"), because the brain back-dates its perception to just before the eye movement. The effect grows roughly linearly with the eye movement's duration. It disappears if the target visibly jumps during the eye movement.
- **Source:** Yarrow, Haggard, Heal, Brown & Rothwell, "Illusory perceptions of space and time preserve cross-saccadic perceptual continuity", *Nature* 414:302–305 — [City Research Online](https://openaccess.city.ac.uk/id/eprint/333/); [Wikipedia: Chronostasis](https://en.wikipedia.org/wiki/Chronostasis).
- **Date:** 2001.
- **Method:** Human experiments (lab).
- **Establishes:** Moving the eye to a new item makes that item's first moment feel stretched.
- **Does not establish:** A large effect (it is about a fraction of a second).
- **Limits:** Clocks and simple targets.
- **Confidence:** Medium-high.
- **Game:** A small bonus: making the eye *jump* to the result (lead it from the chest to the item that flies out) slightly stretches the felt moment of first sight. The item must not jump again while the eye travels.

### Inferences
- *Few frames for motion, many frames for meaning.* Movement can be suggested with 2–4 frames plus smears. Poses that carry information (the item's silhouette, the rarity colour, the final number) need held frames on the order of 250–800 ms or more (F1.5–F1.8).
- The brain predicts trajectories, so *anticipation* (a wind-up that moves opposite before the main action) plus *overshoot-and-settle* gives it a path to predict and then confirm. A sudden deviation gives it a surprise to attend to.
- Gestalt "closure" and predictive coding were requested but not sourced here (see Gaps). The cited findings already show that perception extrapolates and fills in.

### Gaps
- I did not find a citable source specifically on Gestalt closure or predictive processing applied to animation timing in this run.
- I found no study testing minimum frames-per-pose for *recognition* of stylised sprites.

---

## 4. Cognitive load and working memory: how many elements a viewer can track during an exciting moment

### Takeaway
Adults can hold about **4 chunks** in the focus of attention (Cowan), not 7±2. They can track about 4 moving objects at moderate speed: up to about 8 when slow, as few as 1 when fast. Crowding (objects close together) is a major limiter. Up to about 4 items can be *counted at a glance* at about 40–100 ms per item; beyond 4, counting costs about 200–400 ms per item. During an exciting reveal, design for **1 focal thing at a time and at most about 3–4 simultaneous new elements**, grouped and spaced.

### Cited Findings

**F4.1 Working memory: about four chunks**
- **Claim:** Across a wide range of tasks, the short-term storage limit is about four chunks (roughly 3–5), well below Miller's "7±2". Cowan treats Miller's number as a rough, partly rhetorical estimate. A 2024 modelling paper proposes about five in adults, so the exact value is debated.
- **Source:** Cowan, "The magical number 4 in short-term memory", *Behavioral and Brain Sciences* 24:87–114 — [PDF](https://memory.psych.missouri.edu/assets/doc/articles/2001/cowan-bbs-2001.pdf); [PubMed](https://pubmed.ncbi.nlm.nih.gov/11515286/); 2024 alternative — [PMC11259112](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11259112/).
- **Date:** 2001; 2024.
- **Method:** Review (Cowan); computational model (2024).
- **Establishes:** About 4 meaningful units is a realistic ceiling for what the player holds at once.
- **Does not establish:** What counts as a chunk in a game (an item card with rarity, name and number may be one chunk to an expert and three to a newcomer).
- **Limits:** Lab tasks; calm adults.
- **Confidence:** High for "about 4, not 7".
- **Game:** A reveal summary screen should present at most about 3–4 new things to take in (e.g. item, rarity, one key stat, gold amount). A 10-item haul should be grouped ("3 rares + 7 commons") or revealed in sequence with the best last.

**F4.2 Multiple object tracking: capacity depends on speed and spacing**
- **Claim:** People can track up to about 8 objects when they move slowly, but only 1 at very fast speeds, so tracking is a flexible resource rather than a fixed number of slots. A rival account holds that object *spacing* (crowding) is the root limit: with spacing held constant, speed and duration mattered little.
- **Source:** Alvarez & Franconeri, "How many objects can you track?", *Journal of Vision* — [PDF](https://visualcognition.psych.northwestern.edu/publications/AlvarezTracking2007.pdf); Franconeri, Jonathan & Scimeca, *Psychological Science* — [PDF](https://visualcognition.psych.northwestern.edu/publications/FranconeriPsychSci2010.pdf).
- **Date:** 2007; 2010.
- **Method:** Human experiments (lab).
- **Establishes:** Many fast-moving, close-together things collapse attention to about one.
- **Does not establish:** Effects of excitement.
- **Limits:** Identical dots.
- **Confidence:** High.
- **Game:** A burst of 20 coins flying everywhere is not *tracked*. It is felt as texture, which is fine for "abundance". The *one* item that matters must be visually distinct, slower and separated from the swarm.

**F4.3 Subitizing versus counting**
- **Claim:** Up to about 3–4 items are enumerated almost at a glance (about 40–100 ms per item). Beyond that, people count (about 200–400 ms per item, with an "elbow" in the response-time curve). Children show the same pattern with steeper slopes. Subitizing is somewhat sensitive to attentional load.
- **Source:** [Wikipedia: Subitizing](https://en.wikipedia.org/wiki/Subitizing); [PMC2533400](https://pmc.ncbi.nlm.nih.gov/articles/PMC2533400); Trick, Enns & Brodeur (1996) — [PDF](https://visionlab-psych.sites.olt.ubc.ca/files/2015/06/36_Trick_etal_DP96.pdf).
- **Date:** Classic work from the 1940s onward; reviews about 2008.
- **Method:** Human experiments; reviews.
- **Establishes:** 1–4 items are "seen" as a number; 5 or more must be counted.
- **Does not establish:** Precise values (they vary by study).
- **Limits:** Dots on a screen.
- **Confidence:** High.
- **Game:** "Pips" of rarity (1–4 stars or skulls) are read instantly. 5 or more pips must be counted, which slows understanding. For tiers above 4, change *colour, shape or frame* rather than adding more pips.

### Inferences
- An exciting moment *narrows* attention (approach motivation narrows attention, F5.6). This suggests the effective budget during a reveal is *lower* than calm lab values, so aim for 1 focal element plus at most 2–3 supporting ones.
- *Sequence* rather than *simultaneity*: reveal the dimensions of a reward one at a time (rarity → item → number), each with its own beat spaced outside the blink window (F1.7), then sum them up in one ≤4-chunk card.

### Gaps
- Sweller's cognitive load theory was in the brief, but I did not retrieve a citable source in this run. It is mainly an instructional-design theory, so its direct timing numbers are limited anyway.
- I found no data on working memory under game excitement.

---

## 5. Time perception: why waiting feels long or short, the oddball effect, waiting lines, progress indicators, tolerance for unskippable animations

### Takeaway
Felt duration depends on *attention to time* and on *arousal and novelty*. Paying attention to time while waiting makes it longer (the attentional gate). Being busy with something engaging makes it shorter, especially in an approach-motivated, goal-directed state. Arousal and novel, looming oddballs make an event *feel* longer while it happens (oddball looming events about 30–50% longer in the original report, smaller in replications). In *memory*, length barely matters: experiences are judged by their peak and their end (duration neglect). So the best reveal is not longer. It keeps the player occupied and anticipating, makes the *peak* moment novel and looming (it feels stretched), and ends on a strong high. I found no published skip-rate data; anecdotes and an analysis say routine animations get skipped and meaningful or rare ones are watched.

### Cited Findings

**F5.1 The attentional-gate model: attention to time stretches it**
- **Claim:** In the attentional-gate model, a pacemaker emits pulses that pass through a "gate" opened by attention to time. More attention to time means more pulses and a longer judged duration. More demanding non-temporal processing means fewer pulses and a shorter duration. A meta-analysis supports a split: *prospective* judgments ("how long is this taking?" while waiting) depend on attention, and *retrospective* judgments (remembering later) depend on memory and contextual change.
- **Source:** Zakay & Block (1995) — [PDF](https://www.montana.edu/rblock/documents/papers/ZakayBlock1995.pdf); Block & Zakay (1996) meta-analysis — [PDF](https://www.montana.edu/rblock/documents/papers/BlockZakay1996.pdf); Zakay & Block (2004) — [PDF](https://www.montana.edu/rblock/documents/papers/ZakayBlock2004.pdf).
- **Date:** 1995; 1996; 2004.
- **Method:** Theory plus meta-analysis of human experiments.
- **Establishes:** Waiting while watching the clock feels long; being absorbed feels short.
- **Does not establish:** Precise sizes in games.
- **Limits:** Lab tasks; the model is debated but well supported.
- **Confidence:** High for direction.
- **Game:** An unskippable reveal feels long when the player has *nothing to process* and is waiting for the result. It feels short when every beat gives a new cue to read (the chest rattles, the glow colour shifts upward, a crack runs across the lid). "Dead" time with no new information is what drags.

**F5.2 Arousal speeds the internal clock; emotional events feel longer**
- **Claim:** A review concluded that the arousal from emotional stimuli speeds an internal timing mechanism, so arousing events are judged longer. Attention-based effects also operate. Threat and fear cause time dilation; some emotions (e.g. shame) shift it the other way, presumably by redirecting attention. Critics say the "arousal" concept is loosely defined.
- **Source:** Droit-Volet & Meck, "How emotions colour our perception of time", *Trends in Cognitive Sciences* 11:504–513 — [record](https://scholars.duke.edu/individual/pub717086); summaries in citing papers (e.g. [PMC3207328](https://pmc.ncbi.nlm.nih.gov/articles/PMC3207328)). Full text not read.
- **Date:** 2007.
- **Method:** Review of human and animal experiments.
- **Establishes:** Arousing moments are *experienced* as longer than calm moments of equal length.
- **Does not establish:** That this is pleasant or desired. The arousal construct is debated.
- **Limits:** Mostly short durations (under a few seconds) in the lab.
- **Confidence:** Medium-high.
- **Game:** The climax of a rare reveal, if arousing, will feel longer than it is. A legendary reveal can be *shorter on the clock* yet feel epic. Arousal comes from contrast, surprise and looming, not from duration.

**F5.3 The oddball effect: a novel event in a regular stream feels longer**
- **Claim:** In a stream of repeated standards, a different "oddball" seems to last longer, reported as about 30–50% longer in the original study. The effect was strongest for *looming* (expanding) oddballs, reduced or reversed for static oddballs among expanding standards, and needed a minimum duration of about 120 ms. Replications found smaller effects and not in all conditions. Explanations compete: more attention, arousal, or weaker responses to the repeated standards (repetition suppression).
- **Source:** Tse, Intriligator, Rivest & Cavanagh (2004), *Perception & Psychophysics* (original not read); details from the [2019 replication in APP](https://link.springer.com/article/10.3758/s13414-019-01899-x) and the search summary; [PMC2082074](https://pmc.ncbi.nlm.nih.gov/articles/PMC2082074) on the predictability account.
- **Date:** 2004; 2007; 2019.
- **Method:** Human experiments (lab).
- **Establishes:** Novelty, especially looming novelty, expands felt duration.
- **Does not establish:** That the 30–50% size holds; replications show smaller effects.
- **Limits:** Simple shapes; durations of about 0.1–2 s.
- **Confidence:** Medium (the effect is real; its size is uncertain).
- **Game:** After a run of identical beats (three chest shakes, a ticking counter), the *different* beat (the burst, a new colour, a looming item) is felt as longer. Use repetition to set up the standard, then break it with a *looming* oddball for the peak.

**F5.4 Rhythm and the oddball: expected timing changes felt duration**
- **Claim:** With an isochronous stream of standard tones (700 ms apart), an oddball arriving *early* was judged shorter (distortion factor 0.94), one *on time* about accurate (1.01), and one *late* longer (1.05). Changing the tempo confirmed the effect follows the entrained rhythm, not absolute timing. With irregular rhythms, only the early-versus-on-time difference held. The authors attribute distortions to more attention at expected moments, not to the oddball's novelty alone.
- **Source:** McAuley & Fromboluti, "Attentional entrainment and perceived event duration", *Phil. Trans. R. Soc. B* 369:20130401 — [PMC4240968](https://pmc.ncbi.nlm.nih.gov/articles/PMC4240968) (read).
- **Date:** 2014.
- **Method:** Human experiments (22, 44 and 22 undergraduates; auditory).
- **Establishes:** A rhythm sets *when* attention peaks. Events off the beat are perceived differently in duration.
- **Does not establish:** The same in vision without sound (this was auditory). Effects are modest (about ±5%).
- **Limits:** Tones; small samples.
- **Confidence:** Medium for transfer to silent visuals.
- **Game:** In a silent game, a visual rhythm (pulses, shakes or a ticking counter at a steady beat) can entrain expectation. A *late* final beat, held a moment past the expected tick, may feel slightly longer and is a natural suspense device. This transfer is an inference.

**F5.5 Duration neglect and the peak-end rule**
- **Claim:** When people rated film clips afterwards, length had very little effect on the global rating. A peak-and-end combination predicted ratings well, and duration added only about 3% of variance. Studies: 32 participants (real-time plus global ratings) and 96 (rankings).
- **Source:** Fredrickson & Kahneman, "Duration neglect in retrospective evaluations of affective episodes", *JPSP* 65:45–55 — [PDF](https://bear.warrington.ufl.edu/brenner/mar7588/Papers/fredr-kahneman-jpsp1993.pdf); companion Kahneman et al. (1993) "When more pain is preferred to less" — [PDF](https://ius.uzh.ch/dam/jcr:5ae9adc9-61ec-4174-b37c-4b752f36c23b/Kahnemann%20et%20al.%20-%20When%20More%20Pain%20is%20Preferred%20to%20Less%20(1993).pdf).
- **Date:** 1993.
- **Method:** Human experiments (film clips; cold-pressor pain in the companion paper).
- **Establishes:** Remembered quality depends on the most intense moment and the final moment, not on length.
- **Does not establish:** That length never matters (it can, through boredom, or when people attend to it).
- **Limits:** Short film clips; adults.
- **Confidence:** High.
- **Game:** This is the strongest argument *against* simply making reveals longer. Spend effort on the **peak** (the burst or loom of the item) and the **end** (the final held hero frame, the number landing). A long build adds value only if it raises the peak. It must not drag (F5.1).

**F5.6 "Time flies" when approach-motivated, not merely when happy**
- **Claim:** Viewing high-approach-motivation pictures (desserts) made time seem to pass *faster* than viewing low-approach positive pictures (flowers) or neutral ones, in a bisection task, even with equal positive feeling. Participants who had just eaten (lower approach motivation) judged dessert pictures as displayed longer. The proposed mechanism is that approach states narrow attention.
- **Source:** Gable & Poole, "Time flies when you're having approach-motivated fun", *Psychological Science* — [APS release](https://www.psychologicalscience.org/news/releases/time-flies-when-youre-having-goal-motivated-fun.html); 2022 review — [PMC9094696](https://pmc.ncbi.nlm.nih.gov/articles/PMC9094696/).
- **Date:** 2012; 2022.
- **Method:** Human experiments (lab); review.
- **Establishes:** *Wanting* something (goal pursuit) speeds subjective time.
- **Does not establish:** Effects on multi-second experiences.
- **Limits:** Picture-viewing durations.
- **Confidence:** Medium-high.
- **Game:** The *build-up* phase passes faster when the player *wants* the outcome (e.g. they can see the chest could be legendary, or a rarity meter is climbing). Showing what is at stake early ("this chest can hold a Kraken-tier blade") turns waiting into wanting, so it feels shorter.

**F5.7 The psychology of waiting lines**
- **Claim:** Maister's propositions include: occupied time feels shorter than unoccupied time; uncertain waits feel longer than known, finite waits; unexplained waits feel longer than explained ones. A Cornell review cautions that filling time has not consistently shortened *perceived* wait, though it raised satisfaction (a bank's news board raised satisfaction without changing perceived wait).
- **Source:** Maister, "The Psychology of Waiting Lines" (1985), summarised in a [course text](https://uen.pressbooks.pub/servicesmgt/chapter/chapter-12-the-psychology-of-waiting/); [Cornell eCommons review](https://ecommons.cornell.edu/server/api/core/bitstreams/fb8f58af-4b9e-4db7-9ad9-43cb876be389/content).
- **Date:** 1985; review later.
- **Method:** Theory and practitioner essay; partial field evidence (review).
- **Establishes:** Practical heuristics with mixed empirical support.
- **Does not establish:** Effect sizes.
- **Limits:** Service queues lasting minutes, not 5-second animations.
- **Confidence:** Medium.
- **Game:** Make the length of the reveal *legible*: a visible structure (e.g. 3 seals on the chest breaking one by one) tells the player how long they will wait and why, and an "explained" wait feels better. Never leave an unexplained pause with nothing moving.

**F5.8 Progress-bar behaviour changes perceived duration**
- **Claim:** Progress bars that accelerate toward the end are perceived as faster. Constant and speed-up bars were perceived faster than slow-down bars. Users tolerate stalls or "negative" behaviour more at the *start* than at the end.
- **Source:** Harrison, Amento, Kuznetsov & Bell, "Rethinking the progress bar", UIST '07 — [project page](https://www.chrisharrison.net/index.php/Research/ProgressBars) (results not on page); acceleration finding as summarised by [OSnews](https://www.osnews.com/story/19430/rethinking-the-progress-bar/) and the 2022 Bayesian replication [arXiv 2211.13909](https://arxiv.org/pdf/2211.13909); Harrison, Yeo & Hudson, "Faster progress bars", CHI 2010 — [page](https://www.figlab.com/research/2010/faster-progress-bars).
- **Date:** 2007; 2010; 2022.
- **Method:** Human experiments (HCI lab/online).
- **Establishes:** The *shape* of progress over time matters: end strong, put slowness early.
- **Does not establish:** Exact percentages (the full papers were blocked).
- **Limits:** Bars of a few seconds; a neutral task.
- **Confidence:** Medium.
- **Game:** A counter or rarity meter should *accelerate* into the result, not crawl at the end. If a "stall" or fake-out is used for suspense, it is tolerated better early in the sequence. A last-moment stall is a risky high-stakes device, and probably only for top-tier reveals.

**F5.9 Response-time limits: 0.1 s, 1 s, 10 s**
- **Claim:** 0.1 s feels instantaneous and directly caused. About 1 s keeps the flow of thought unbroken. About 10 s is the limit of keeping attention on the task; beyond that, people start thinking of other things.
- **Source:** Nielsen (1993; reaffirmed 2014) — [NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/) (via [alertbox](https://www.nngroup.com/alertbox/response-times.html)).
- **Date:** 1993 (based on Miller 1968 and Card et al. 1991).
- **Method:** Expert guideline built on earlier experiments.
- **Establishes:** Rough thresholds for responsiveness and attention drift.
- **Does not establish:** Tolerance for *entertaining* sequences (people watch films for hours).
- **Limits:** Waiting for computers, not watching shows.
- **Confidence:** Medium-high for UI responses; low for cinematic content.
- **Game:** (1) The tap to open must get feedback within 0.1 s (the chest reacts immediately, even if the reveal takes longer). (2) Routine reveals should resolve within about 1–3 s. (3) Long reveals (5–10 s or more) must keep producing fresh events, or attention drifts. Make them rare, earned and skippable after first viewing.

**F5.10 Motion-design duration guidelines (industry)**
- **Claim:** Legacy Material Design: mobile transitions typically about 300 ms; entering elements about 225 ms; exiting about 195 ms; desktop 150–200 ms; tablet about 30% longer; duration scales with the distance or area travelled. Material 3 tokens (second-hand) run from 50 ms (Short1) to 1000 ms (ExtraLong4), with "emphasized" long transitions described as more stylised.
- **Source:** [Material Design (m1): Duration & easing](https://m1.material.io/motion/duration-easing.html); [Material (m1): Movement](https://m1.material.io/motion/movement.html); M3 tokens via [bevy_material_ui source](https://docs.rs/crate/bevy_material_ui/latest/source/src/tokens.rs) (secondary).
- **Date:** About 2014–2018 (M1/M2); M3 about 2021 onward.
- **Method:** Industry guideline.
- **Establishes:** UI transitions should be fast (about 0.2–0.3 s) so they don't slow the user.
- **Does not establish:** Durations for *celebration or spectacle* moments. These guidelines are for functional UI.
- **Limits:** Productivity apps.
- **Confidence:** High as UI practice; not applicable to cinematic beats.
- **Game:** Use about 200–300 ms for *functional* UI (menus, inventory, card slides). Do *not* use these durations for the reveal's story beats. Those need the perceptual holds from §1 (0.5–1.5 s per must-read beat).

**F5.11 Temporal preparation: readiness tracks the moment-by-moment probability that "it happens now"**
- **Claim:** When the waiting time before an event (the foreperiod) varies, readiness rises over the wait, following the subjective probability that the event will happen now given that it hasn't happened yet (the hazard function), blurred by timing uncertainty that grows with duration. When the wait is fixed, longer waits *reduce* readiness, because timing gets fuzzier with longer intervals. Learned timing patterns carried over for more than 200 trials.
- **Source:** [PMC10837441](https://pmc.ncbi.nlm.nih.gov/articles/PMC10837441); [Psychonomic Bulletin & Review 2017](https://link.springer.com/10.3758/s13423-017-1270-3); [Yarrow et al. 2026, City Research Online](https://openaccess.city.ac.uk/id/eprint/38356/).
- **Date:** Classic work from the 1980s onward; papers 2017–2026.
- **Method:** Human experiments plus computational models.
- **Establishes:** Anticipation can be shaped. Players learn *when* the payoff usually comes and are most ready then.
- **Does not establish:** Emotional value of the anticipation.
- **Limits:** Reaction-time tasks with waits of a few seconds or less.
- **Confidence:** Medium-high.
- **Game:** If every chest bursts at exactly the same moment, players learn it, and their readiness and attention peak there (good for clarity, weak for surprise). Rarer chests can *extend* the build past the learned moment, which feels like "something more is coming". Too long and fixed, and the timing blurs and attention wanes.

**F5.12 Skipping behaviour: no published rates; meaningful pulls are watched**
- **Claim:** I found no published industry skip-rate statistics. An analysis reported that *Halo 2* lost player engagement during cutscenes 64% of the time (attention, not skipping). Essays on gacha games say players mash *skip* on routine multi-pulls but leave it untouched on banners they care about, and designers keep rarity signals *inside* the animation (colour cues) so players know early.
- **Source:** [Game Developer analysis of FPS cutscenes](https://www.gamedeveloper.com/game-platforms/analysis-fps-cutscenes-should-engage-and-connect-not-deliver-info); [hostedgg essay on skip culture](https://hostedgg.com/blog/gacha-ultimate-animation-skip-culture); [PC Gamer on Honkai: Star Rail's warp animations](https://pcgamer.com/honkai-star-rails-gacha-animations-have-no-right-to-go-this-hard); [Fredzed: Why do players skip?](https://fredzed.substack.com/p/why-do-players-skip).
- **Date:** About 2005–2024.
- **Method:** Industry analysis and essays (not controlled studies).
- **Establishes:** The pattern of skipping routine and watching the meaningful is widely reported.
- **Does not establish:** Actual percentages, or tolerance thresholds in seconds.
- **Limits:** Anecdotal.
- **Confidence:** Low-medium.
- **Game:** Scale animation length with rarity and stakes. Allow skipping (or fast-forward) of common reveals, especially on repeats. Show the rarity *early* through a colour cue so that skipping doesn't hide the important information, and so that a rare signal makes the player *choose* to watch.

### Inferences
- **The time-design formula** (synthesis): felt length ≈ dead time × attention to the clock. Memory ≈ peak + end. Arousal and novelty stretch the peak. Make builds *informative and wanted* (each beat raises a stake), make the peak *novel and looming*, and hold the end.
- Rough tiering grounded in the numbers above (inference): common reveal about 1–2 s total (feedback within 0.1 s, one beat, about 0.8 s hold on the result); rare about 3–5 s (2–3 escalation beats at least 500 ms apart, then peak and hold); top tier about 6–10 s at most, with a *new event every 0.5–1.5 s*, an escalating pace, a single delayed beat before the peak, and a long final hold. Beyond about 10 s, attention drift is a real risk (F5.9), and memory won't credit the extra length (F5.5).
- A first viewing of a top-tier reveal can be long. Repeat viewings of the same tier should get a faster path (skip or condensed), since novelty, which drives both felt expansion and attention, is gone (F5.3).

### Gaps
- No controlled data on how long players tolerate *unskippable* reward animations, or on skip rates by length.
- The full Harrison 2007 and 2010 results (percentages) could not be read (403).
- The N3TWORK article "Choreographed Emotion — How to Create a Legendary Card Pack Opening" (Medium) looked directly relevant but was blocked (403). Worth fetching by another route.

---

## 6. Rhythm and entrainment: regular beats, breaking rhythm, accelerating tempo

### Takeaway
Regular beats entrain attention: the brain sets up oscillations that predict *when* the next event comes, so on-beat events are processed best and timing deviations are noticed. Breaking the rhythm (an event coming late) is detected and changes perceived duration. Faster tempo raises arousal (music research). In a silent game, a visual pulse can carry rhythm; acceleration builds arousal, and a held, late final beat creates a tension spike. Most evidence is auditory, so transfer to silent visuals is plausible but weaker.

### Cited Findings

**F6.1 Dynamic attending: attention oscillates and locks onto rhythms**
- **Claim:** Dynamic Attending Theory models attention as self-sustaining oscillators that lock onto periodic events and generate expectations about when the next event will occur. Detection of timing deviations is better with exactly regular (isochronous) sequences, though this is not always observed. Several rhythms combine into an overall expectancy profile, peaking at metrically strong positions.
- **Source:** Large & Jones, "The dynamics of attending", *Psychological Review* 106:119–159 (original not read); Jones, *Time Will Tell* — [OUP](https://academic.oup.com/book/25550); summaries in [PMC6016835](https://pmc.ncbi.nlm.nih.gov/articles/PMC6016835) and [PMC4363099](https://pmc.ncbi.nlm.nih.gov/articles/PMC4363099); pupil-response modelling, [Fink et al. 2020 PMC7898576](https://pmc.ncbi.nlm.nih.gov/articles/PMC7898576).
- **Date:** 1999; 2019 (book); 2020.
- **Method:** Theory, computational models and human experiments.
- **Establishes:** Rhythms create temporal expectancy, an attention "pulse".
- **Does not establish:** Strong visual-only effects (vision is weaker at rhythm than hearing).
- **Limits:** Mostly auditory.
- **Confidence:** Medium-high (auditory); medium (visual).
- **Game:** A steady visual pulse (chest throbbing, glow beating, a drum-like screen shake every about 500–700 ms) can set a beat. The reveal lands best *on* the beat for clarity, or one deliberate beat *late* for suspense.

**F6.2 Late events feel longer; early ones shorter (rhythm-relative)**
- See F5.4 (McAuley & Fromboluti 2014): relative to an entrained 700 ms rhythm, early oddballs were judged shorter (0.94) and late ones longer (1.05).
- **Game:** A "missed beat" (the pulse stops, the expected burst doesn't come, then it comes) both captures attention (expectation violated) and lengthens the felt moment slightly. Silence in music works this way; in a silent game, *stillness* can play that role (inference).

**F6.3 Faster tempo increases arousal**
- **Claim:** In a study using versions of a Mozart sonata, tempo changes affected *arousal* but not mood, while mode (major/minor) affected mood but not arousal. Spatial-task performance was better after the fast version. A later study found arousal did *not* mediate tempo's effect on processing speed.
- **Source:** Husain, Thompson & Schellenberg, "Effects of musical tempo and mode on arousal, mood, and spatial abilities", *Music Perception* 20:151–171 — [PDF](https://sites.utm.utoronto.ca/sites/sites.utm.utoronto.ca.glenn_website/files/download/Husain.pdf); later counterpoint [PMC9998681](https://pmc.ncbi.nlm.nih.gov/articles/PMC9998681/).
- **Date:** 2002; 2023.
- **Method:** Human experiments.
- **Establishes:** Faster tempo raises arousal in music.
- **Does not establish:** The same for visual tempo without sound.
- **Limits:** Music; a few minutes of listening.
- **Confidence:** Medium-high for music; low-medium for silent visuals.
- **Game:** Accelerating visual events (shakes getting closer together, a counter ticking faster, pulses quickening) is a plausible silent equivalent of a musical build. Build from about 1 beat per second up to several beats per second, then *stop*.

**F6.4 Expectation, tension and resolution (ITPRA)**
- **Claim:** Huron's ITPRA theory splits expectation into Imagination, Tension, Prediction, Response and Appraisal. *Tension* responses come from uncertainty just before an expected event. *Prediction* responses reward accurate prediction. Musical devices (syncopation, cadence, meter, climax) exploit these.
- **Source:** Huron, *Sweet Anticipation: Music and the Psychology of Expectation* (MIT Press) — [MIT Press Bookstore](https://mitpressbookstore.mit.edu/book/9780262582780); [book PDF via ResearchGate](https://researchgate.net/profile/David-Huron-2/publication/209436188_Sweet_Anticipation_Music_and_the_Psychology_of_Expectation/links/0c96052e02be139f9f000000/Sweet-Anticipation-Music-and-the-Psychology-of-Expectation.pdf).
- **Date:** 2006.
- **Method:** Theory, grounded in reviews of experiments.
- **Establishes:** A vocabulary and mechanism: uncertainty builds tension, and resolution is rewarding. Correct predictions are themselves pleasurable.
- **Does not establish:** Specific timings (the book's treatment of pauses was not retrieved).
- **Limits:** Music-centred.
- **Confidence:** Medium.
- **Game:** Structure a reveal like a musical cadence: establish a pattern (prediction reward), raise uncertainty at the end (tension), resolve with the payoff (response), and leave a hold for the player to evaluate what they got (appraisal). The appraisal phase is another argument for a generous final hold.

### Inferences
- *Silent rhythm design* (inference): a beat at about 0.5–0.7 s (close to the 469–931 ms intervals used in the lab) is easy to follow. Accelerate it to build, then insert *one* withheld beat (stillness of about 0.5–1 s) before the peak. The withheld beat exploits both tension (F6.4) and the late-event duration effect (F6.2).
- Visual rhythm is weaker than auditory rhythm. Make visual beats *big* (whole-screen shakes, strong pulses) for entrainment to take hold.

### Gaps
- I did not find direct evidence on visual-only rhythmic entrainment strength compared with auditory.
- No study found on "withheld beat" timing (how long a pause before the payoff maximises tension before turning into frustration).

---

## 7. Differences for children and teens

### Takeaway
Processing speed improves rapidly through childhood and more slowly through adolescence (exponential curve over 72 studies). 10–11-year-olds were about 1.6–1.7× slower than 19-year-olds in one study. Younger children (about 6–8) handle rapid sequences differently: they do not show adult-like lag-1 sparing until about grade 3–4, and their limits look speed-driven. They also subitize and count with steeper slopes and read text more slowly. For a game with young players, stretch the must-understand beats about 1.5–2× relative to adult values and keep simultaneous elements fewer.

### Cited Findings

**F7.1 Processing speed develops exponentially**
- **Claim:** Across 72 studies, children's response times are a linear function of adults' in the same conditions, with a slope that shrinks with age along an exponential curve: rapid change in childhood, slower in adolescence. One study (practice effects) found 10- and 11-year-olds about 1.7× and 1.6× slower than 19-year-olds, consistent with Kail's growth function.
- **Source:** Kail, "Developmental change in speed of processing during childhood and adolescence", *Psychological Bulletin* 109:490–501 (abstract via search); trajectory restated in [Slawson et al. 2026, Psychophysiology](https://scan.lab.uiowa.edu/sites/scan.lab.uiowa.edu/files/2026-05/Slawson_etal-2026-Age-Related-Differences-in-Response-Time-Across-Adolescence-Psychophysiology.pdf); practice study: "Effects of practice on speed of information processing in children and adults" — [record](https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_miscellaneous_57561877).
- **Date:** 1991; later studies to 2026.
- **Method:** Meta-analysis-style review (Kail); human experiments.
- **Establishes:** Children are measurably slower at all mental steps, and the gap closes through the teens.
- **Does not establish:** Exact ratios by year of age for visual reading of game UI.
- **Limits:** Reaction-time tasks.
- **Confidence:** High for direction; medium for ratios.
- **Game:** If the audience includes 8–12-year-olds, holds and gaps sized for adults (§1) will feel rushed to them. Scale must-read holds by about 1.5–2× for younger players, or make holds adaptive (wait for a tap to continue on high-tier reveals).

**F7.2 Attentional blink in children**
- **Claim:** In a cross-sectional study of 204 students aged 6–16, younger children (grades 1–2) showed linear accuracy, lowest at the earliest lag. Lag-1 sparing first appeared in grade 3 and was robust by grade 4. The authors read this as younger children being limited by processing speed. Older children (10–11) showed an adult-like hook-shaped blink. A comparative study reports adults "blink more deeply" than children aged 8.5 and 12.8.
- **Source:** Heim et al., "Tracking the attentional blink profile: a cross-sectional study from childhood to adolescence" — [KOPS](https://kops.uni-konstanz.de/entities/publication/b0a239d7-5f10-491c-848e-433eef90dfd1/full); [Frontiers 2011](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2011.00009/full); "Adults blink more deeply" — [PSU record](https://pure.psu.edu/en/publications/adults-blink-more-deeply-a-comparative-study-of-the-attentional-b/).
- **Date:** About 2011–2015.
- **Method:** Human experiments (cross-sectional).
- **Establishes:** Young children struggle with rapid sequences *in general* (slow processing). By about 10, the pattern looks adult-like.
- **Does not establish:** Magnitudes per age (full texts not read).
- **Limits:** Letters and digits in RSVP.
- **Confidence:** Medium.
- **Game:** Rapid multi-step reveals (several must-read beats in quick succession) are hardest for the youngest players. Give one thing at a time, with longer gaps.

**F7.3 Reading and counting are slower in children**
- **Claim:** Subtitle guidelines cap children's reading speed lower than adults' (e.g. 17 vs. 20 cps for English per one secondary listing; another lists 13 cps for children). Children show steeper subitizing and counting slopes than adults.
- **Source:** [voxbooster summary of Netflix specs](https://voxbooster.com/blog/subtitle-reading-speed-characters-per-second-statistics-2026); [subtitle-toolset](https://subtitle-toolset.pages.dev/guides/subtitle-reading-speed/); [Wikipedia: Subitizing](https://en.wikipedia.org/wiki/Subitizing).
- **Date:** Current.
- **Method:** Industry guideline; human experiments (subitizing).
- **Establishes:** Text and numbers must stay up longer for children.
- **Does not establish:** Precise values (the secondary sources disagree).
- **Limits:** As noted.
- **Confidence:** Medium.
- **Game:** Keep result labels short (a single word and a number), with big pixel fonts, and hold them at least about 1.5 s for young players.

### Inferences
- A single **"reading speed" multiplier** in the reveal system (e.g. 1.0 for teens and adults, 1.5–2.0 for young children, or user-selectable "reveal speed") is a cheap way to respect age differences without separate animations (inference).
- Teens (13–17) are close to adult speed (Kail's curve flattens). Adult timing values with a modest safety margin are reasonable for them.

### Gaps
- Exact speed ratios for specific ages (8, 12, 14) came from secondary snippets (about 2× at 8, about 1.8× at 10, about 1.3× at 14 versus college students) that I could not verify against the primary source, so they are not used above.
- No study found on children's tolerance for long animations, or on their time perception during reward events.
