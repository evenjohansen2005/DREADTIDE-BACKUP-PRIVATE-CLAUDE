# WIRING: how a sea boss plugs into the real fight, and the plan to wire BISHOP UNDERTOW as the sea-2 boss
Opus 5.5, 2026-12-17, round 266. This is a plan: nothing in slice2/ or src/ was edited. Read alongside
`fight/lab/slice2/slice.js` (the boss logic: bossMove, bossContact, planNext, bossAI, bossUpdate, segFinish, bossDie),
`fight/lab/slice2/warden.js` (the only boss module today) and `NOTES-fight.md` (rounds 1-3).

## 1. What the fight already does with a boss (what we plug into)
- **One boss per sea**, entered with the `enter` move (he lands, a ring of dust, the crew brace). `KN.tier.boss.hp` (5,200 × the sea multiplier).
- **Three stages** (`KN.bossSegs = 3`). Each stage has its own MOVE LIST (`KN.wLists`: stage 1 `swing, throw`; stage 2 `reach, swing, throw`;
  stage 3 `slam, swing, reach, throw`), its own speed (`stageSpd`) and its own damage multiplier (`wStage`).
- **The token.** The boss moves when he holds it: a TELL (`wait`, his eye flares), then the move. Each move has CONTACTS: the ms at which damage lands.
  slice.js asks the module for them (`contacts(move)`, `contactsNow(T)`) and deals the damage on those frames (`bossContact`), with hit-stop and shake.
- **Targets** come from slice.js (`aimObj`): `swing` = the captain (shared 40% with a standing mate), `throw` = one target (35% a mate),
  `reach` = lands IN a mate behind the captain and drags back THROUGH the captain (two contacts), `slam` = the big blow over the whole line
  (1.5 s red zone, a mate jumps in, LAST STAND if both mates are down).
- **OPEN** after each attack (the gold rim; the cooldown window). **BREAK** at 50 / 62 / 62% of a stage: he kneels (`kneel`) for `breakMs` 2 s, and a CARD
  (or the captain's own leap) finishes the stage. Then `stage` (the roar, his bar's segment bursts, the RAGE band), `setStage(n)`.
- **Death**: `death` / `death2` alternate. The chest and coins come after `wChest[kind]` ms.

## 2. What a boss MODULE must give (the WARDEN contract)
slice.js today holds `var W = window.WARDEN` and calls only these. Any new boss that implements the same object can replace him:

| call | what it must do |
|---|---|
| `draw(ctx, x, feetY, t, {layer, white, open})` | paint him at his feet. Layers `back / under / body / over`. `white` = the hit flash, `open` = the gold OPEN rim |
| `play(move, t, ms?)` | start a move on the game clock: `idle, enter, wait, swing, throw, reach, slam, hurt, kneel, stage, death, death2` |
| `busy(t)`, `move(t)`, `dur(name)`, `durOf(name)` | is a move running, which one, and how long it is (with the stage speed) |
| `aim(o)`, `retarget(o, t)` | the live strike points from slice.js (the captain's body, the mates' bodies, the slam zone) |
| `contacts(name)`, `contactsNow(t)` | the contact ms of each blow, in the order slice.js deals damage |
| `crownAt(t, x, y)`, `headAt(t, x, y)` | the striking point (for the landing check) and the face (the defeat panel's portrait) |
| `strideNow, shakeNow, greyNow, openNow` | how far he moves in a stride, his own shake, the death's grey frame, how open his guard is |
| `setStage(n)`, `stage()`, `reset()`, `deathPieces()` | stage looks (the torn coat etc.) and the death pieces |

**The one engine change needed:** a boss table instead of the hard-coded Warden: `window.BOSSES = { warden: WARDEN, bishop: BISHOP, ... }` and
`KN.seaBoss = ['warden', 'bishop', ...]`. Then `W = BOSSES[KN.seaBoss[(S.sea - 1) % n]]` is picked at boss start. The boss's KN block moves into the
module: `name`, `hp`, `moves` (the stage lists), `dmg`, `deaths`, `chestMs`, the RAGE band words ("THE BISHOP: ANGRY"), and the GIMMICK hooks (section 4).
Everything else in slice.js stays.

## 3. How the art gets in: baked pose atlases (our sculpt renderer is offline Python)
The bosses are sculpted in `px3d.py` (numpy), which cannot run in the browser. So each move is BAKED once into frames, and a small JS player draws them:
- `bake_atlas.py <boss>` (to write) calls `<boss>.build(pose)` for every move at 15 fps. Example: `bishop2.build` with the pose curves from `anim.py`:
  idle 2.4 s loop = 36 frames, lash 1.9 s = 29, slam 1.9 s = 29, grab = 3 targets × 24, flood 2.2 s = 33, hurt 0.3 s = 5, kneel, stage, death 4.8 s = 72.
  In all: ~300 frames of 260x250 art px. PNG atlases per move with a `manifest.json` holding the frame boxes, feet, the censer position per frame
  (the story light), the contact frames, and the open window.
- `spriteboss.js` (to write; about 250 lines) implements the contract in section 2 over an atlas. Frame = `floor((t - t0) / 66.7)`, drawn at the
  SAME screen px per art px as the captain (the slice's `KK`; never a non-integer scale, R0 / R8). It also handles the white flash (a white copy of the frame),
  the OPEN rim (a gold 1-px outline of the frame) and `crownAt` (read from the manifest).
- **The light**: the deck light pool under the censer (flat rings), drawn by spriteboss.js from the manifest's censer position. The light ON his body is already baked into the frames.
- **Targets that move**: the grab's tentacle is baked for the three fixed crew spots (the slots never move during the boss). Any other target
  falls back to the nearest one.

## 4. THE BISHOP as the sea-2 boss: the plan
**Identity:** BISHOP UNDERTOW, "THE BISHOP". Name band "BISHOP UNDERTOW". Rage bands: "THE BISHOP: THE TIDE TURNS" (stage 2),
"THE BISHOP: HIGH MASS" (stage 3). HP like the Warden × the sea-2 multiplier (5,200 × 1.25 = 6,500).

**His moves, mapped onto the engine's four slots (so slice.js's targeting, contacts and damage work unchanged):**

| engine slot | Bishop move | what you see | contacts |
|---|---|---|---|
| `swing` | THE LASH | the chain whips the censer at the captain; a green flash; the hit runs down the line | 1 (650 ms after the tell), shared 40% with a mate |
| `throw` | THE TIDE SLAM | the crozier comes down, the censer strikes the deck: **the tide rises one plank** (the gimmick) | 1, small damage to the target + the tide rule |
| `reach` | THE GRAB | a beard tentacle shoots across the deck, coils round a crew mate and lifts him (the same "lands in a mate, drags through the captain" as the Warden's reach) | 2 |
| `slam` (stage 3) | HIGH MASS | both arms up, the cope floods: a wave rolls across the whole deck (the existing 1.5 s red zone and slam rule, LAST STAND) | 1 + the shock ring |

Stage lists: stage 1 `lash, tideslam`; stage 2 `grab, lash, tideslam`; stage 3 `highmass, tideslam, grab, lash`.

**THE GIMMICK AS A RULE: THE TIDE (it can work in the auto-fight because it is a number with visible steps):**
- `S.tide` = 0..3. Each TIDE SLAM adds 1. The water is drawn over the deck at three levels: the same bands as `anim.py`'s `water_layer`,
  levels 326 / 298 / 242 art px. The level IS the gauge, so no text is needed (ART-DIRECTION 15: events, not words).
- Tide 1: the crew's shots come 20% slower. Tide 2: also the captain's dash is 20% slower (`dashMs`). Tide 3 = FLOOD: the crew stand in water and do not shoot;
  the captain is 30% slower; HIGH MASS can come early.
- **The counter (players learn it in one fight): BREAK THE CHAIN.** After every TIDE SLAM he is OPEN for the usual window. A CARD played in that window
  hits the censer chain: the chain snaps (a gold "CHAIN" mark blinks on it while he is open), the tide drains to 0 over 1.5 s, and the censer light goes out
  for the rest of the stage (no LASH until the next stage; the green deck light dies). A card in a BREAK also snaps it.
- Numbers to tune with the slice's run file (`run2.js`): tide steps 20 / 40 / 100% shot delay; the drain time 1.5 s; the OPEN window 2 s.
- A player who never uses cards still wins (as now). The tide only makes the fight longer and the crew weaker: a SOFT penalty, never a wall.

**Stage looks** (baked, not tints): stage 2 = the mantle-mitre torn, the gold eyes brighter, the censer light larger;
stage 3 = the cope ripped, more tentacles from the hem, the back tentacles raised. **Death** = the defeat clip already filmed: the censer dies and he
sinks into a pool that opens on the deck. The chest drops where the pool closes (`wChest.death` = 3,900 ms).

**Steps, in order (each one checked in the slice before the next):**
1. The engine change: the boss table, and the Warden's KN moved into his module (no visible change; the slice's run file must match before/after).
2. `bake_atlas.py bishop`: the atlases + manifest from `bishop2.build` and the pose curves in `anim.py`. Check: a contact sheet of every move at fight scale beside the captain.
3. `spriteboss.js` with the Bishop atlas. Check: the slice's boss-only test mode (`?boss=1`, with the sea-2 boss forced) shows him entering, idling, and every move landing on its contact frame (the slice's `land` distances).
4. The TIDE rule + the water layer + BREAK THE CHAIN. Check: a run where cards are never used (he must still lose) and one where every slam is answered.
5. Stage looks, death, chest timing. Then a filmed boss fight (desk 1280x720) for the lead.

## 5. The other sea bosses as rules the engine can already express
| boss | gimmick | as an engine rule |
|---|---|---|
| GRANDMOTHER MORAY | THE SECOND JAW | her `reach`: it lands in a crew mate and drags him toward her mouth; a CARD on her glowing throat (during the drag = her OPEN) makes her spit him out and dims the lantern one step (her damage -10% per step) |
| OLD SNAPJAW | THE SHELL | every third move = `shell`: immune to basic hits and crew shots, +3% HP a turn; a CARD = BREAK; while open his beak takes x2 |
| THE RED REGENT | THE CROWN | stage 2: the crown is up, and basic hits on him reflect 20% to the hitter; a CARD flattens it for 3 moves; stage 3 slam = the crown's spines at all three |
| OLD LANCE | THE LANCE | a visible 3-move charge (the tusk lights a third each move); at full glow his `slam` charges through the line; a CARD during the glow = BREAK, he crashes, OPEN 2 s |
| THE TRENCH KNIGHT | THE ROLL | his `slam` = curl (immune) + roll through the line; then he lies belly up: OPEN with x2 for 2 s (the BREAK window); a mate's guard halves the roll |

All five reuse the existing pieces (moves with tells and contacts, OPEN, BREAK, cards, guard, LAST STAND). Each adds only ONE new number or state.
That is the lesson of the invented content: one idea a kid reads in a second, wired as one rule.
