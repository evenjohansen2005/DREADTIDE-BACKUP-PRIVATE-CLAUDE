# COMBAT POSES (brief 006, 2026-12-14 18:40 UTC): new stage anim names and one draw option (read first)
Every name below works for every figure: hero, mates, enemies (beast rig too). Unknown names still draw idle. Proof: `builder/sheets/combat_poses.png` (`node builder/shot.js "sheets.html?s=combat" sheets/combat_poses.png`, WAIT=2500).
| anim | frames x ticks | what |
|---|---|---|
| `crouch` | 2 (2, 3) | wind-up: low coil, sword cocked back over the shoulder, a slight squash |
| `dash` | 1 (2) | low lunge: long stride, body flat forward, sword trailing, hair streaming back |
| `jump` | 1 (2) | rising: knees tucked, blade trailing low, free arm up |
| `fall` | 1 (2) | dropping: legs reaching down, arms out, mouth open |
| `land` | 2 (2, 2) | squash with a dust puff, then settle |
| `downslash` | 3 (2, 1, 2) | aerial: blade overhead, then a vertical arc down, then follow-through |
| `palm` | 3 (3, 2, 3) | fruit release: OPEN front hand thrust forward, NO weapon in the hand (put away), burst then ring at the palm |
| `flurry_a` / `flurry_b` / `flurry_c` | 2 (1, 2) each | three different swings: a = rising cut, arm high, arc over the head; b = low chop, body bent, tight arc at the blade; c = full lunge thrust, a straight streak |
| `hurt_air` | 2 (1, 3) | knocked off the feet: body thrown back, legs swept forward, arms up |
| `tumble` | 4 (1 each), LOOPS | the same curled pose turned in pixel-true quarter turns (pose field `rot`); spins backwards, mirrored with `flip`. Beasts writhe instead |
| `walkin` | now 4 (2 each), LOOPS | was 2: contact, passing, contact, passing; the body dips and rises, arms swing |
- Airborne poses (jump, fall, downslash, hurt_air, tumble) lift the feet 6 to 10 art px by themselves; x, y stays the ground point, the page adds the real arc.
- New draw option `noWeapon: true`: no weapon in either hand for that draw (a grip hand becomes a fist). Use it for fruit casts: `PEOPLE.draw(ctx, me, x, y, { anim: 'cast', tick: t, noWeapon: true })`. `palm` puts the weapon away by itself.
- The boss (Brasswick) has crouch, dash, palm (bell put away, a fist: he has no open hand), flurry_a/b/c, downslash and the 4-frame walkin. jump, fall, land, hurt_air, tumble draw his idle.
- None of the new names has white in it: white is only `attack`'s tell and the `white:` option.
- `PEOPLE.ANIMS` lists all 22 names. Fixed on the way: a flipped figure's cast ring was a solid white disc (cut-outs were not flipped); now a ring.

# FIGHT ROUND THREE: new stage anims and draw options (read first)
`PEOPLE.draw(ctx, h, x, y, { size: 'stage', anim, tick, k, flip, white, trail })`
- anim `walkin`: 2 frames, 2 ticks each, LOOPS (any tick). Every figure has it.
- anim `windup`: 1 held frame (the attack's first pose) with NO white in it. Tint it with `white: 0..1` (white fill at that strength plus a 1 art-px white outline). `white` works on any anim; use it only for the broadside tell.
- anim `stagger`: 1 held frame (the boss BROKEN; every figure has one).
- anim `getup`: 2 frames, 3 ticks each (mates; every figure has one).
- `trail: '#rrggbb'`: the slash, burst and ring of attack and cast are drawn in that colour, and that figure's attack has no white weapon tell.
- an unknown anim name draws idle, no error. `PEOPLE.ANIMS` lists all ten names. NOTE: plain `attack` without `trail` still starts with the white-weapon tell (4 ticks); for an enemy that must not show white, pass `trail` or use `windup` + your own strike timing.

# PEOPLE: how a page draws people and monsters (two minutes)

Written 2026-12-14 10:03 by the builder agent. The code is `shared/people.js` (the public file) and `shared/builder/` (the engine it loads by itself).

## Use it
```html
<script src="../shared/state.js"></script>
<script src="../shared/people.js"></script>
<script>
PEOPLE.ready(function () {
  var me = PEOPLE.avatar();                       // the player: reads PLAYER.look and PLAYER.gear
  var foe = PEOPLE.enemy('recruit');              // ids: PEOPLE.enemies (40)
  var boss = PEOPLE.boss('brasswick', 2);         // 'brasswick' (phase 1 or 2) or 'leviathan'
  PEOPLE.draw(ctx, me, 104, 141, { size: 'stage', anim: 'idle', tick: t });
  PEOPLE.draw(ctx, foe, 222, 141, { anim: 'attack', tick: t2, flip: true });
});
</script>
```
- `x, y` is the point between the feet. One art pixel = `k` canvas pixels (default 1). The house way: a 320 x 180 canvas shown at 4x; small figures on a 640 x 360 canvas shown at 2x (or pass `k`).
- Everything faces RIGHT; `flip: true` turns it (enemies).
- `PEOPLE.canvas(handle, { size, anim, tick, k })` gives a ready canvas for a list row or a card.

## Sizes
| size | what | height |
|---|---|---|
| `stage` | the fight figure | 58 art px (232 on screen at 4x). Brasswick is 3.3 times that. |
| `small` | the hall figure | 27 art px (54 on screen at 2x), at most 6 layers |
| `bust` | a 28 x 28 crop of the head; x, y = its top left | 28 art px |

## Animations by name
- stage, 10 ticks a second: `idle` (loops), `attack`, `cast`, `hit`, `victory`, `defeated`. `PEOPLE.len(h, anim)` = its length in ticks.
- small, 5 ticks a second, 4 frames each: `idle walk fish train carry sit sleep wave cheer love sing` (`PEOPLE.SMALL`).

## THE TELL (the fight's one rule: tap when it is white)
Every attack of every figure starts with 4 ticks (0.4 s) in which the weapon (or the fist, the kicking foot, the jaw) is pure WHITE, then it strikes.
`PEOPLE.tell(h)` -> `{ from: 0, ticks: 4, strike: 4 }`; `PEOPLE.isWhite(h, tick)`.

## The player: ONE base hero + a look + gear (owner, 2026-12-14)
`PLAYER.look = { hair, hairColor, skin, face, colorA, colorB }`, names from `PEOPLE.LOOK` (a number is taken as an index):
hair 8 (gale crop tail mop bob buns crest long), hairColor 8, skin 5, face 7 (keen happy calm wide mean tired focus), colorA 8 = scarf and sash, colorB 8 = trousers.
`PLAYER.gear = { hat, coat, boots, trinket, weapon, aura }`: item ids of `PEOPLE.ITEMS` or null (`top` is read as `coat`; old ids `vest_red`, `cutlass`, `spiky`, `black` are mapped).
`PEOPLE.avatar(look, gear)` for anyone else; `PEOPLE.random(seed)` for a crowd; `PEOPLE.crewmate(id)` for the eight crew.
NOTE: `state.js` still has `gear.hat: 'straw'` from an older page. It draws (a straw hat is a legal item) but the default player should wear no hat: change it when the gear page is redone.

## Test hooks
`PEOPLE.test.ids()`, `PEOPLE.test.drawAll()` (draws every figure in every animation and size, returns `{ drawn, errors }`), `PEOPLE.errors`.
Last run (2026-12-14 10:03): drawn 697, errors [] (`builder/people_test.html`).

## Cost
First draw of a new frame: hero about 15 ms, enemy 13 ms, Brasswick about 250 ms (3.3x; frames are cached, so warm him up before the fight: draw each animation once off screen). Leviathan about 170 ms.

## Do not
- Do not draw a figure smaller than its size (no CSS shrink): use `small`.
- Do not use white on anything near a fighter: white means "now".
- A 3.3x boss is 190 art px tall on a 180 px stage. The fight page must either pull the camera back (3 screen px per art px for that fight) or let him be cropped on purpose.

## Round three (2026-12-14)
API unchanged. `PEOPLE.boss('brasswick'[, 2])` now returns the pixel-level boss (`rig:'big'`); its canvas needs about 300 x 240 art px as before. New item ids: sunfang, emberfang, sunhat, krakencrown, sunaegis. Default player: no hat (`state.js gear.hat = null`). `isWhite(h, tick)` takes the tick only.
