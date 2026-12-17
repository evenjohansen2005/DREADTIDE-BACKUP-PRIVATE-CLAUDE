> **2026-12-16 15:58 UTC (process audit, owner 171): PARTLY STALE: written for the OLD incremental game (13 Dec): the first-minute template, "One Beli a tap", rebirth and law 4's examples are OLD GAME; the 0.5-3 s peak and law 6 do NOT apply to chest reveals (his 162, 165, 169: too fast). For chest/luck/reveal/grade work the binding file is `docs/briefs/PACK-CHEST.md`.**

# DOPAMINE: what it really is and how this game uses it (read before designing any reward, reveal, intro or shop moment)

The owner, 2026-12-13: "I want you to REALLY get descriptive on the dopamine so you never forget that. I don't know all that, but I know its important, REALLY
important for first minutes and staying."
Source: `docs/research/2026-12-13-psychology-play-and-spending.md` sections 1 to 4 (read in full by the main session; papers and links are there). Where the
science is thin, this page says so. Rules marked (mine) are design conclusions, not findings.

## The one sentence
DOPAMINE IS NOT THE PLEASURE OF GETTING A REWARD. IT IS THE BRAIN'S SIGNAL FOR "THIS IS BETTER THAN I EXPECTED", AND IT FIRES HARDEST WHILE WAITING TO FIND OUT.

## The science in plain words
1. SURPRISE, NOT REWARD. Dopamine cells fire on the DIFFERENCE between what you got and what you expected. Better than expected: a burst. Exactly as
   expected: nothing. Worse than expected: a dip. (Schultz; solid.) So a reward the player fully saw coming produces no signal at all.
2. THE SIGNAL MOVES TO THE CUE. After a few repeats the burst no longer comes at the reward; it comes at the first thing that ANNOUNCES it: the sound, the
   glow, the colour. The first flicker of purple light ends up carrying more than the fruit itself. (Schultz; solid.)
3. UNCERTAINTY KEEPS IT BURNING WHILE YOU WAIT. Between the cue and the outcome the system stays active, most when the chance is near fifty-fifty. (One small
   animal study, debated; but people do work harder for an uncertain reward than a certain one, as long as the answer comes straight after the effort.)
4. WANTING IS NOT LIKING. Dopamine is the PULL toward something. The enjoyment is a different system. A game can make people come back every day and still
   not be enjoyed; that ends in regret and quiet leaving. (Berridge; solid.)
5. EVERYTHING STEADY GOES FLAT. People get used to any constant level of reward. "One million" stops meaning anything. (Solid in general psychology.)
6. In games: the strongest predictor of enjoyment, and the only predictor of how long people played, was UNCERTAIN SUCCESS, curiosity about how it will turn
   out. Feedback tied to the player's own success helped. Simply making feedback LOUDER made motivation worse. No feedback and extreme feedback were both
   worse than a middle level. (One large experiment with 1,699 players and earlier work; moderate.)
What is NOT true: "every reward gives a dopamine hit" (predicted ones give none); "dopamine is the pleasure chemical"; exact timings ("X milliseconds of
build-up is optimal") are beyond what anyone knows: test them.

## The ten laws for this game (mine, from the above)
1. NEVER PAY THE SAME WAY TWICE IN A ROW. Idle income is perfectly predictable, so by itself it is dead. Around it there must be things nobody could call in
   advance: the tap that finds five times more, the job that suddenly pays a jackpot, the golden fish, the gift nobody announced, the boss that drops
   something he has never dropped. An unannounced small bonus beats an announced big one.
2. THE PEAK IS THE WAIT, NOT THE PRIZE. The half second to three seconds between pressing and knowing is where the player's heart is. Stretch it, light it,
   score it: the fruit shakes, the rarity light climbs colour by colour, "is it... or higher?", silence, then the answer. Resolve immediately after the
   player's action; never make them wait for a result of something they did not just do. Let veterans skip.
3. ONE CUE PER RARITY, THE SAME EVERYWHERE, NEVER FAKED. Each rarity owns a colour, a sound and a shape of light, identical on every page. After ten rolls the
   first glimpse of that colour IS the thrill. Never play a rare cue for a common result (it un-teaches the cue), and never use reward cues on a buy prompt.
4. BIGGER THAN THE PLAYER EXPECTED, ESPECIALLY EARLY. The first minute sets the expectation. First tap: more than a tap should give. First fight: won. First
   roll: something good (the old game already guarantees Rare or better on the first roll: keep it and dress it as the event it is). The first reward of the
   game must never be "0" or "1" (the new-player loading screen today says "One Beli a tap": wrong).
5. KEEP UNCERTAIN SUCCESS ALIVE. A fight the player will probably win but could lose, a hook that needs timing, a roll that might climb. Certain success is
   as flat as certain failure. Barely-won is the most motivating result there is. (For the very first fight, certainty of winning wins over this law.)
6. THE PLAYER MUST CAUSE IT. Spectacle that answers the player's own action motivates; spectacle that just plays does not. The intro, the reveals and the
   celebrations are triggered by a tap, a hold, a release, never a film to sit through.
7. A LADDER OF CELEBRATION, NOT A WALL OF NOISE. Seven steps from a coin tick to the whole screen blacking out for a Secret. Size of show = size of event.
   Louder for nothing makes things worse (law from finding 6). Contrast is what makes the top step feel enormous.
8. WHEN IT GOES FLAT, CHANGE THE KIND, NOT THE SIZE. Bigger numbers stop working. New mechanics, new places, a reset (rebirth), a multiplier shown louder
   than the total, a new thing to collect. Plan a new KIND of reward every few minutes of early play.
9. PEOPLE SPEED UP NEAR A GOAL, AND A HEAD START HELPS. Bars never start at zero ("2 of 10 already yours"); always show "only 3 more to..."; when the player
   is about to leave, something should be visibly almost finished (people come back to finish what was interrupted). Solid for loyalty schemes, reasonable
   here. A streak that resets to nothing does the opposite: broken streaks lower engagement; make them repairable.
10. LIKING KEEPS THEM, WANTING ONLY BRINGS THEM BACK. Beauty, humour, mastery, generosity, something to show a friend. If a session leaves a player feeling
    played, the hooks above only delay the goodbye. A rare thing is worth more when others SEE it: witnesses turn a reward into status.

## The first minute, second by second (a template, mine; exact seconds must be tested)
- 0 s: light ARRIVES. The first frame is already beautiful and moving. No void, no loading bar by itself.
- 0 to 5 s: the player touches something and it gives MORE than expected (a crit, a burst, the counter jumps). Their avatar is on the screen: it is THEIR story.
- 5 to 15 s: a first choice or first fight that cannot be lost but FEELS in doubt for a second. Win. The win is celebrated at step 3 or 4 of the ladder.
- 15 to 40 s: the first roll. Build the wait. It comes up better than the player had any right to expect. Top-of-ladder show for a first Rare.
- 40 to 90 s: the first purchase with play money, the first thing that works by itself (automation), a bar already half full toward the next thing.
- By 3 minutes: one more KIND of reward than the player has seen so far, and something visibly almost done.
- Before they leave: a reason for tomorrow that is already counting (offline pay, a crew mission returning, a free roll timer).

## Failure modes to check for
- Rewards that arrive on a schedule the player can predict to the second, with nothing around them.
- Reveals that show the result at once (no wait) or drag (wait without rising tension).
- The same fanfare for everything.
- A cue that lies.
- Numbers as the only reward.
- Hooks without joy: timers and streaks that punish.
- A big moment the player only watches.
