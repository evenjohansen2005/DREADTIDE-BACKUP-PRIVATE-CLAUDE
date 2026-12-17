---
name: ship-fight-workbench
description: Publish the Pirate game's FIGHT WORKBENCH artifact (slug d62db656-ca52-4db9-9ff3-d0ab51e52745) safely in one pass. Use whenever a change to docs/redesign/v3/fxkit/pages/fight/** (slice2, the sea king, boss1, picks) should go live for the owner, or when asked to "publish", "ship" or "put it on the workbench".
---
# Ship the fight workbench (written 2026-12-15 by Opus 5.5 after two near-misses that day)

## The one command
From the repo root, with both servers up (8765 = docs/redesign/v3, 8767 = <scratch>/wb, where <scratch> = what `python3 tools/root.py` prints as SCRATCH ($DREADTIDE_SCRATCH, default <tmp>/dreadtide); start with `python3 -m http.server <port> --bind 127.0.0.1` from each root):
1. `python3 tools/wb/ship.py prepare [page ...]` (default page fxkit/pages/fight/lab/slice2/index.html; add e.g. "fxkit/pages/fight/lab/art/seaking/index.html?k=angler" for another page). It crawls the SOURCE into the build, runs the lane J guard, diffs the build against tools/wb/live-manifest.json (what is LIVE), drops test reports, runs tools/wb/gpucost.js on the build copy, and writes <scratch>/ship-files.json.
2. Call publish_files with slug d62db656-ca52-4db9-9ff3-d0ab51e52745, mode "patch", base_version and files exactly as ship-files.json says.
3. `python3 tools/wb/ship.py record <new version>` so the manifest matches what is live.
4. LOOK at the change yourself (a strip at 1280x720) before telling the owner; tell him what changed AND the known faults.

## Why each step exists (today's lessons)
- crawl3's wb-new.json lists files changed since the last CRAWL, not since the last PUBLISH: unpublished work was almost left out (2026-12-15 17:1x). The manifest diff fixes that.
- slice2/defeat.js and defeat.css in the SOURCE are lane J's unreviewed version; guard-laneJ.py restores the published v2 (tools/wb/keep-defeat-v2/) and drops dj-*.png. Never skip it until the owner has seen lane J.
- Headless Chromium draws on the CPU: frame times there do NOT show the owner's GPU lag. gpucost.js counts what costs on a GPU (read-backs from canvases not made willReadFrequently, ctx.filter, new canvases per second). A WARN means look before shipping; the page at 1797357113-ae28 sits at ~2.5 reads/s and ~31 filters/s (the dim filter, brief 084 pending).
- snd/run-sound.json is a sound TEST report, never shipped (owner: no new sound work, entry 121).
- The workbench wrapper (wb/index.html) holds the tabs (P array); a page needing a query (?ult=tide, ?nodim=1) gets its own tab, because the owner cannot type a query into the frame.
- Never touch the LIVE demo artifact or src/. Never ship a helper's work you have not checked (read its note, look at its strip, verify two numbers yourself).
- (added 2026-12-15 evening) SERVERS: start each with the Bash tool's run_in_background and timeout 7200000 (2 h). The default 30-minute limit killed both mid-round at 18:11 and helpers hit ERR_CONNECTION_REFUSED; note the restart time in NOW.md.
- gpucost in prepare counts 30 s: a 20 s window once printed PASS by luck where 30 s gave WARN 2.5 reads/s.
- A TAB edit (edit_version on the wrapper index.html) changes the live wrapper: apply the SAME edit to <scratch>/wb/index.html and put its new sha256 + version into tools/wb/live-manifest.json, or the next publish undoes it. Then list_files once and compare all sha256 (0 mismatches = in step).
- Before trusting a helper's numbers, measure with your OWN probe (not its script): on 083 mine found a fault its report did not claim (4/450 samples of an arrival next to a dying body).

