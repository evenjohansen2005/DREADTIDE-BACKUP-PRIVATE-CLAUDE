# RESEARCH: the fight as a show you direct (helper "spectacle", 2026-12-14)

Search words were neutral (no project name, no person, no key). Where a point comes from my own knowledge of a genre and not from a page I opened, it says "(known)".

## What I read in the game first (the facts this family must fit)
- A fight is ONE fighter against ONE enemy, in rounds; Speed decides who acts first every round (`docs/game/06-combat.md`).
- The engine already picks a move when the player does not ("auto: the ready move with the highest damage"), so a fight CAN run alone today.
- Every enemy move is known one round ahead (`NextEnemyMove` is always sent): a readable wind-up is free.
- Bosses have phases, an enrage and a hidden escalation timer; one boss cannot be won at all (a cutscene end).
- 308 moves come from three items (fruit, style, weapon); rarity decides the size of the big hit (a Secret's is about 3.4 times a Common's).
  So "the super" already exists: the BURST/FINISHER move of the best item, and its rarity colour is known.
- Ten crew members join after bosses; they are passive numbers today and never seen in a fight.
- Gear only changes two multipliers today. Nothing a player wears is seen in the fight.
- Today's screen: skill cards in four bands and a SKIP button, an intent bubble, a log parsed into one animation per round.

## What the best games of this family do
1. The battle itself is the hook when the player owns the timing of the ultimate. An analysis of an early hero-collector auto-battler says the fight
   teaches an energy bar and "why timing matters for ultimates"; later the player lets it run. Take: ONE gauge, ONE press, and it must matter when.
   https://www.gamedeveloper.com/design/why-heroes-charge-s-combat-system-is-so-engaging
2. Auto that wastes ultimates is the known complaint in turn-based gacha fights (fired when the fight is nearly over, or on a weak target).
   Take: our Auto is honestly weaker in ONE named way (it never times the counter, it guards but never parries, it picks a card at random), and the screen says so.
   https://uat4.www.digitaltrends.com/?p=3433573
3. Idle RPGs are watched when the animation is good enough that leaving the screen feels like a loss (a hands-on review says exactly this).
   Take: the watching IS the reward; the press only upgrades the show.
   https://www.pocketgamer.com/mythic-heroes/mythic-heroes-idle-rpg-hands-on-an-idle-game-thatl
4. A critique of auto-battling: when auto wins everything there is no game. Take: the boss must ask one thing auto cannot give.
   https://medium.com/ggdigest/auto-battling-your-way-to-victory-is-not-a-good-design-109937a1f236
5. Beam and weapon clashes in anime arena fighters are a tug of war at a "clash point", with a burst for a timed input, and the win must pay off with a
   stronger blast. They are rare on purpose. Take: a clash is a boss-only event, one timed tap, never mashing (the owner refused hold-to-charge as a chore).
   https://comicbook.com/gaming/news/dragon-ball-sparking-zero-beam-clash-mini-game  ·  https://animeenergyclashscript.pages.dev/
6. Auto-battlers with a pick of three upgrades mid-run, and roguelike card picks (known): three options, one tap, the run changes character.
   Take: the pick must change what is SEEN, not a +12% line.
7. Cinematic supers in anime fighters (known): freeze, darken, a close-up band of the eyes, the name of the move, a single line of light, a held
   beat, then the damage. The beat of silence before the hit is what sells it.

## What makes a hit feel (juice), with the numbers I used
- Hit-stop freezes attacker AND target (freezing only the target looks like a hiccup). Light 2 to 4 frames, heavy 6 to 10; scale with damage, cap near 0.15 s.
  Mine: 0.06 s normal, 0.10 to 0.18 s for supers and boss blows.
- Screen shake is the most abused effect: use a "trauma" value and square it, so small hits barely move. Mine: trauma 0.25 normal, 1.0 only for the boss landing and supers.
- The target goes pure white for 2 frames at contact. Mine: 0.07 s. Pixel art has no motion blur: smears are drawn. Mine: a ghost of the figure and a line of light.
- Test with the sound off: if the moment of impact cannot be seen, the juice is missing. The film strips are that test.
  https://dev.to/saltmire/godot-4-screen-shake-and-hit-stop-in-one-script-11eh  ·  https://forum.godotengine.org/t/game-feel-effects-that-stack-without-fighting-your-code-trauma-shake-real-time-hit-stop-and-apply-the-difference/146379
  ·  https://gamineai.com/blog/pixel-art-combat-fx-hitstop-smear-frames-impact-timing-2026  ·  https://megacatstudios.com/blogs/game-development/mega-cat-developer-juice-guide-v1-0-08-23-17
- Impact frames (known, from animation): 3 to 5 frames in two tones with the figures as flat shapes and spikes from the hit; alternate black and white.

## The reference the owner sent (`docs/research/2026-12-14-anime-pixel-legends-art.md`, fight lessons 11 to 20)
Taken: a fight already running on the first screen, own side left / enemy right, thick HP bars, a boss that ARRIVES, AUTO in sight, rewards that fly to the counter.
Beaten (see NOTES, one line per concept): there nothing animates, an ultimate is a line of small text, numbers collide, the fighter is 12% of the screen
height, the backdrop has bigger pixels than the fighters, and no press matters.

## Not found / not checked
Nothing specific on cut-in design or on "pick one of three mid-fight" in idle games came back from the searches; those points are from my own knowledge.
I opened no video. No Roblox game was played.
