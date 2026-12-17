# Seat notebook: animator
Read this first. Add what you learn at the bottom (date, one or two lines). Started 2026-12-14 17:57 UTC.

## Learned so far (from earlier rounds)
- Engine: pages/shared/people.js + builder/ (PEOPLE-NOTES.md at the top lists anims and options). Keep every existing name working.
- Known weak: plain attack flashes white without trail; boss legs plain; bell blob; walkin is a shuffle.
- A skill is five beats: wind-up, strike, impact, aftermath, recover (owner entry 70).

## 2026-12-14 18:45 UTC (brief 006, combat poses)
- Pose fields that matter (rig.js top comment): arm angles 0 down / 90 forward / 180 up; weapon `w` 0 up / 90 forward / 180 down / 270 back; `fF` is the NEAR leg, `fB` the FAR one (the far leg leads a lunge); `py` + is lower; `rise` + is up on the beast rig. Boot stamps sit off-centre, so a "legs apart" frame with the near foot forward needs a wider number (fF 20, fB -16) to look as wide as the other contact.
- `noWpn` already existed as a pose field; the draw option `noWeapon` sets it on the recipe. Rotations: only quarter turns (pixel-true) in `R.draw` via pose `rot`; a rooted beast looks broken spun, give it a writhe.
- maker.js flipped parts but not their `in`/`out` shapes: every flipped enemy cast ring was a white disc. Fixed. Check flipped AND unflipped when a pose uses rings or clips.
- Arcs that cross the face hide it: offset the smear forward (x +9) or anchor it at the hand.
- Weak still: walk contact B reads narrower than A on the hero; beast-rig poses are small head moves (crouch vs idle close); the boss has no open hand for palm.
