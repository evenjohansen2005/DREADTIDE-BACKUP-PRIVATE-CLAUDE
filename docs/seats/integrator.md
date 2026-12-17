
## 2026-12-17 (brief 281, P0 + P1)
- Pages are rewritten under you while you audit (daily, pass, skills, armory, rolls all changed inside 45 minutes). Re-run the robot last, and date every audit line.
- A page's own check.js writes into that page's shots/ folder: do not run another helper's check as a "before/after" proof; use a robot that writes only to your own folder.
- Read a page robot's exit code before calling a baseline green: daily's check ran past its 300 s limit in the baseline too.
- Pages look shell tabs up in the DOM by v1 id (`.sh-tab[data-p="rerolls"]`, `.sh-c[data-k=beli] span`): keep ids and the first span stable, add names as aliases.
- A helper's mock default (`gems: 1200` in rolls/index.html) becomes a wallet bug the moment the save is shared. Walk the wallet through every page.
- A contact sheet built with setContent cannot load file:// pictures: embed them as data URLs, and LOOK at the sheet (the first one was 20 black boxes).

## 2026-12-17, P3 (appended)
- Two weapon id spaces exist: the chest reveal's seven (model.js WEAPON, drawn in chest2/) and the armory's 27 m4 ids (MODEL4.POOL). The armory drops any id it does not know
  and resets `equipped`. Check both ends of a contract in a browser before believing a field name.
- The fight page has only BOSS chests. A sim that speaks of "fight chests per minute" is not the page.
- A robot that prints only at the end hides which page broke: print the page name to stderr as you go. Two "failures" were the 8765 server being restarted and
  another robot running beside it; rerun alone before reading a failure as real.
- shell.js fit() snapped to whole-number scales; pages with their own fit (fight, fishing) did not. One-line cause, found by measuring #stage at 1920x1080.
