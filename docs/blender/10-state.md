# WHERE THINGS STAND (read this right after 00; update it at every step, so a fresh chat can pick up at once)

Last update: 2026-12-13 (the "12-14" dates in this folder were really 12-13). **CREW WORK IS PAUSED AT THREE by the owner (2026-12-13).** Do not build the Cook; do not fix the Sniper's gaze unless he asks. What to bring up when it resumes: `docs/PARKED.md`, last block. Current project state: `docs/NOW.md`.

## The crew (eight, in story order; plan in `crew/00-the-crew.md`)
| # | Figure | State | Folder | Page |
|---|---|---|---|---|
| 1 | Swordsman | ACCEPTED: he is the bar | `docs/redesign/v3/figures/swordsman/` | https://claude.ai/artifact/L1fn8FsSQtfshNiKCTqVzd |
| 2 | Navigator | ACCEPTED 2026-12-13 after the rebuild ("otherwise its good enough"); his last fault, the leg through the skirt, is FIXED (0 points out in all 32 poses) and published | `.../figures/navigator/` | https://claude.ai/artifact/2bfEY6xJW1FmnWEGyt6gzp |
| 3 | Sniper | BUILT and SHOWN 2026-12-14; verdict pending | `.../figures/sniper/` | https://claude.ai/artifact/EbPB6LNj8ZkpMwpuPss284 |
| 4-8 | Cook, Doctor, Archaeologist, Shipwright, Knight of the Sea | not started | | |

## In progress (edit this block as work moves)
- Navigator: DONE and published (page version `1797164838-9445`): skirt fixed, sprites, Roblox files, cabin test, page. Nothing left but the open faults below.
- OWNER'S VERDICT ON THE SNIPER (2026-12-14): "alright", ONE fault: he does not look at the viewer (head turned +11 about Z: must be about -10). NOT fixed yet:
  the owner asked whether this whole way of working is worth its cost; Claude answered (stop making figures until one is tested in Roblox; then the two human
  ones; a fast character maker before the Fight page). WAIT for his decision before building anything.
- Sniper: DONE and SHOWN (page version `1797167922-3c6f`, new artifact slug `6e13c187-6a6a-4538-b254-91d6b61017ed`); in the cabin test as figure 3. WAITING for the
  owner's verdict on him. Do not start the Cook before it (one figure at a time).
- Astra (second model): see `docs/PARKED.md`, last block. The free model is refused for his account; nothing of the project was sent; waiting on his choice.

## How a figure is made (the short form; the long forms are 03, 07, 09)
1. `python3 crew3/refs.py list "<Wiki name>" [words]` and `get <role> "File.png" ...` in `docs/redesign/v3/crew3/`: 16+ pictures, LOOKED AT. Write `crew/<role>.md`.
2. Copy the last figure's folder (`figures/navigator/`: n1..n7, `face.json`, `make_page.py`), rename, change the numbers. Follow `09-craft.md` literally.
3. Run stages in order: `blender -b --python <fig>/nK_x.py -- <ABS path to <fig>/work> [option]`. Draw the face: `python3 kit/facepaint.py work/face.png "$(cat face.json)"`
   and the blink (same with the eyes' kind `shut`) BEFORE stage 5.
4. Stage 4 (pose) and `n6 ... check` must print 0 points for every clipping line (hands in clothes, grip in prop, legs through skirt, arms and props in hair).
5. THE PARITY GATE (03): render beside `swordsman/work/s5_front.png`, write the seven lines, fix until none is weaker. Save `qa/parity.jpg`.
6. Stage 6 for both moods, stage 7 for hero and small, `kit/preflight.py`, `kit/compare.py`, `kit/webmodel.py`, then `make_page.py`; LOOK at the page's live
   model for dark shards before publishing.
7. Show ONCE. Log the owner's words in 01 the moment they come, lessons in 06, recipes in 09, this file last.

## Known open faults
- Navigator's Roblox model: small dark specks where the thinned hair lies inside the detailed hair (hip, beside the staff), upper chest stripe breaks up.
- Nothing has been inside Roblox Studio. The owner's computer is not attached to the cloud session (he said "later").
- Old art still stands in for crew 3-8 in the cabin test page.

## The cabin test page (NOT the live demo)
`cd docs/redesign/v3/game && LOOK=crewsw python3 build.py` writes `out_crewsw/`; table CREWSW in `build.py` holds every change (eight crew, owned + next only,
glow 0.34 behind the picked figure, per-figure foot offset `fx`, animated sheets `anim`). The live demo artifact is still version `1797117039-c6fa`, unchanged.
To look: a server in `docs/redesign/v3` (`python3 -m http.server 8765 --bind 127.0.0.1`, background) and `OUTDIR=out_crewsw node look.js <dir> crew`.

## Parked
`docs/PARKED.md` (a second model for visual work: remind the owner when work returns to the demo pages or Roblox UI).
