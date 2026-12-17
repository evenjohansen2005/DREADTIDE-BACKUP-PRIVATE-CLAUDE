# HANDOFF FOR ASTRA (GPT-6.3 Astra in Codex), 2026-12-17. Read this file first, in full. It is self-contained; everything else is by pointer. (FINAL 2026-12-17 ~10:25 UTC. Two late jobs by Claude, a fight polish round and the second 30-minute leave test, may arrive within ~1 hour on the separate branch claude-late-2026-12-17, never on main: merge them only if you want.)
Written by the previous orchestrator (Claude Opus 5.5) for the owner's test of a fresh mind (owner entry 337: "I am going to give it alot of creative freedom, basically in every aspect of the game and see how good it really is."). Status sections are dated; where this file and a newer note disagree, the newer note wins.

## 0. The 60-second version
- DREADTIDE: a 2D pixel-art pirate game for Roblox, built first as a WEB PROTOTYPE (HTML canvas + plain JavaScript, desk size 1280x720) in `docs/redesign/v3/`. The Roblox port comes later; do not start it unless the owner says so.
- The heart: ONE FIGHT SCREEN on a ship's deck. The captain and two crew mates fight waves; every 5 waves a boss; a boss drops a CHEST whose reveal climbs rarity (COMMON ... MYTHICAL, CALAMITY); weapons, crew and fruits change the fight. Around it: ARMORY, SKILLS, ROLLS (crew + fruit gacha), FISHING, DAILY, PASS, STORE, RANKS, GUILD, CREW.
- The owner (the person who gives you instructions) wants: EXTRAVAGANT, a movie, amaze instantly; never a chore; real creativity; the truth, not agreement ("dont yes-man me"). He judges by looking and playing; he rarely opens files; he reads the chat.
- You have broad creative freedom (section 4). A full backup of everything exists outside your reach, so bold changes cannot lose anything.

## 1. Run it (5 minutes)
- Needs: Python 3, Node 18+, Playwright with Chromium (`npm i -g playwright` or a local `npm i playwright`, then `npx playwright install chromium`), ffmpeg for video tools.
- Serve: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1`
- Play as a NEW player: http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1 (the dock at the bottom opens the other pages). One save lives in the browser (localStorage/sessionStorage key `shellPlayer`; `?game=1` = new game).
- Prove the tools work: `bash tools/selftest.sh --quick` (27 OK expected), then the game robots: `node docs/redesign/v3/fxkit/game/p3-robot.js`, `.../game/p3-weapon.js`, `.../game/chest-choice-robot.js`, `.../game/train-robot.js`, `node docs/redesign/v3/fxkit/pages/fight/lab/slice2/crew-robot.js`, `node docs/redesign/v3/fxkit/pages/crew/onecrew-robot.js` (each ends with `fails []`).
- The index of every tool and its status: `tools/README.md`. Some tools default to a scratch folder; set `DREADTIDE_ROOT` (repo root) and `DREADTIDE_SCRATCH` (any temp folder) if paths differ on your machine.

## 2. Where things are
- The game: `docs/redesign/v3/fxkit/pages/` (one folder per page; `shared/` = the shell, the dock, `state.js` = the one PLAYER save, `pointers.js` = dock badges). The fight: `pages/fight/lab/slice2/` (`slice.js` engine + state, `hud*.js`, `crewdeck.js` crew/fruit cards, `shellbridge.js` save bridge, `lever.js` TRAIN, `pops.js` crates, `chest2/` the chest reveal; `NOTES.md` + `NOTES-lever.md` map every feature). The 13 crew/fruit moves: `pages/fight/lab/crewfruit/`. Fishing: `fxkit/sea/out/`.
- The data contract (every PLAYER field): `docs/redesign/v3/fxkit/game/DATA-CONTRACT.md`. Economy: `docs/atlas/ECONOMY-B.md`, `docs/atlas/economy/PACE-292.md`, the sim `docs/atlas/economy/runs/sim.py`.
- What the game is, authoritative: `docs/GAME-REFERENCE.md` (some details predate 2026-12-17; the fight changed tonight, see section 5).
- Every art idea already made: `docs/SHELF.md`; boss designs not yet in the fight: `pages/trailer/bossdesign/` (OLD LANCE the narwhal, the Moray, Bishop Undertow, the Lantern Maw).
- The OLD Roblox game in `src/` is read-only history; ignore it.
- Files written for Claude only (you may ignore): `CLAUDE.md`, `.claude/`, `docs/helpers/`, mentions of "helpers", "skills", "artifacts".

## 3. The owner: how he works (his words in `docs/OWNER-LOG.md`, entries 1-340; newest at the bottom)
- Read FIRST: `docs/briefs/HIS-TASTE.md`, `docs/DISLIKES.md` (everything he rejected, in his words), `docs/NORTH-STAR.md` (the bar), `docs/DOPAMINE.md` and `docs/REVEAL-BIBLE.md` (rewards: surprise and anticipation, the rarer the bigger), `docs/DECISIONS.md` (decisions in force; newest at the BOTTOM).
- He wants to be consulted on big direction, told plainly what is weak, and shown, not told. He plays the game on his PC (desk 1280x720) and watches videos on his phone.
- His working rules (CLAUDE.md, his): log every message of his verbatim in `docs/OWNER-LOG.md` before answering; keep `docs/NOW.md` (one page: state, what waits on him, next) current at every step; dates from the machine clock; commit and push after every step.

## 4. Your freedom, and the only hard limits
- `docs/CREATIVE-CHARTER.md`: invent bosses, moves, crew, scenes, pages, video formats; build your own take; break any guideline when you have a better idea, show him and say why; never delete something he loved without asking (PLAYBOOK rule 49).
- HARD limits (his, never broken): no wanted posters / bounty sheets / parchment WANTED art; no existing anime characters; no image-generation AI for the game's art (all art is code-drawn pixel art); no colour-blindness work (168, 320); no phone layout until he says (105); no ROLL on the fight page (105); no new game SOUNDS without his ear (121); nothing that costs money without his yes; never edit `src/`; the fishing page is frozen except for integration (281); no Roblox-porting talk until he raises it (113). Videos may show things not in the game (335) but must genuinely look like our game; English captions only (333).

## 5. State on 2026-12-17 (what changed tonight; all committed)
- MY VERSION of the fight (his 318: "make your own version as exact as you want it"): a 3-second opening promise ("SINK HIM. HIS CHEST IS YOURS."), AUTO off until the first boss is beaten (TAP prompts, "TAP NOW" on the boss's BREAK, "AUTO UNLOCKED" as a reward), a goal ladder at the top, crew HP that scales, TRAIN (a doubloon sink in the fight: DAMAGE/CREW/COINS, also on the defeat panel), crates every 2nd wave, 1 IRON per boss, an honest chest end card (a weaker weapon: KEEP YOURS big + becomes SCRAP; the same weapon: +1 STAR), dock badges for real news. One crew and one fruit everywhere (PLAYER.crew, PLAYER.fruit), 13 crew/fruit moves in the real fight, the save kept between pages.
- The pages: the owner's 7 items done (honest new-player ranks/guild, armory silhouettes, AFK = 15% of the active rate, day-1 daily 5,800, etc.); the PAGE GATE (`tools/pagegate/`) run once and two fix rounds (guild, skills, pass, crew, store, rolls, armory improved; ranks and part of rolls still fail).
- The old version is saved: git branch `saved/dreadtide-1797485131` = the game as it was live before tonight. The state you start from: `main` (= branch `claude-final-2026-12-17` at handover).
- Not live: the public DREADTIDE page (a Claude artifact) still shows the old version; hosting is open for you (any static host can serve `docs/redesign/v3`; `tools/game/ship.py prepare` builds and checks a bundle).

## 6. What is measured to be weak (start here if you want impact)
- LEAVE LOG run 1 (`docs/playtest/2026-12-17-leave/LEAVE-LOG.md`, the OLD fight): a new player was held ~2 minutes, then nothing new for up to 9 minutes; no doubloon sink; AUTO made the tap pointless; the same boss for 10 seas; quit minutes ~0:20 (a TikTok scroller), ~5:00 (idle fan), ~6:00 (a Roblox kid). Run 2 on my version: `docs/playtest/2026-12-17-leave-run2/` (see its COMPARE table; written after this file, if present).
- Still open: one boss (the Harbour Warden) for every sea: the bosses in `pages/trailer/bossdesign/` are designed but not wired; no early crew/fruit unlock from chests; rarer moves lose their scale inside the real fight; the economy was not re-simulated after TRAIN (the sim assumed doubloons go to the forge only).
- The re-runnable gates: `tools/playtest/leave.js` (+ `leave2.js`) for the first 30 minutes, `tools/pagegate/` for every page (beauty + understanding), the robots in section 1.

## 7. Videos (TikTok, the owner's account @dreadtide.game)
- What works, MEASURED: `docs/research/2026-12-17-video-study/PLAYBOOK.md` (43 shorts) and `docs/research/2026-12-17-video-study-wave2/REPORT.md` (1,016 shorts): the SUBJECT decides; concept "not in the game yet" and "should I add this?" posts beat a creator's median; pulls/chests and devlogs sit near median; post 2-4 a week. His own votes on past videos: `docs/videos/HIS-VOTES.md` (they outrank any judge).
- The video factory: `tools/trailer/factory/` (a JSON recipe -> a finished 9:16 mp4 with outro, loudness, QC, speech check; `SCHEMA.md`), the music library `tools/trailer/music/`, the outro `tools/trailer/outro/`, the hook checker `tools/trailer/shots.py`, the clip studio `docs/redesign/v3/fxkit/pages/trailer/`. Tonight's clips: `docs/videos/organic-318/`, drafts in `docs/videos/loop/c318-wip/`.
- His TikTok ads: two Promote runs started 2026-12-17 (US/CA/UK/AU and Philippines/Brazil/Indonesia, the eye video, goal followers); results due ~2026-12-19 (`docs/research/2026-12-17-tiktok-*.md`).

## 8. Secrets and money
No keys are in the repo and none may be added. ElevenLabs (voices/music) and the Discord bot were reached through a network proxy in Claude's cloud; on your machine they need the owner's own keys, kept outside the repo. Nothing that costs money without his yes.

## 9. Read order (about 1-2 hours)
This file -> CREATIVE-CHARTER -> HIS-TASTE + DISLIKES + NORTH-STAR -> GAME-REFERENCE -> the newest 60 entries of OWNER-LOG (his recent direction) -> NOW.md + NIGHT-LOG.md (tonight) -> run section 1 and PLAY the game yourself for 10 minutes -> then decide what you would do, and tell him.

## 10. Setting up in Codex (facts from OpenAI's docs, 2026; check them if anything looks different)
- FULL PERMISSION (his 344): "it has FULL permission to do anything with my pc files and everything. Download whatever and so on. Do not worry about any risks, I need it to setup for itself, everything it wants." Create and configure your own environment and settings; install and download what you need. Only off limits: the backup repo DREADTIDE-BACKUP-PRIVATE-CLAUDE (never change or delete it) and keys committed to GitHub.
- Connect GitHub through the ChatGPT GitHub connector and select ONLY `evenjohansen2005/pirategame123`.
- A Codex environment for the repo: setup script `bash tools/codex-setup.sh` (Playwright + Chromium, Python packages, ffmpeg check); agent INTERNET access is OFF by default: turn it ON (unrestricted, or an allowlist incl. github.com, tiktok.com, youtube.com, huggingface.co, pypi.org, registry.npmjs.org) for research.
- To LOOK at the game (screenshots, frames), use the Codex CLI on the owner's PC (it can open local images) or ask him to paste screenshots; a cloud task may not see pictures.
- Keys (ElevenLabs voices/music, the Discord bot for his private video feed) are NOT in the repo; if he wants them used, they go in the environment's secrets or his own shell, never committed.

## 11. Your workflow (you own it)
- `docs/ASTRA/BACKLOG.md` (your ranked list; seeded with what was open), `docs/ASTRA/JOURNAL.md` (what you did, measured), `docs/ASTRA/QUESTIONS.md` (what you need him to decide). Pick your own work; tell him why.
- Work on branches, open pull requests with screenshots/GIFs; he merges what he likes. Measure with the gates (leave log, page gate, robots) before and after.
- Several Codex tasks can run at once (e.g. research, a boss, tools), each its own branch.

## 12. Talking to the owner
Plain short words, pictures over paragraphs, one question at a time, the truth even when it is bad news ("dont yes-man me"). He plays on PC at 1280x720 and watches videos on his phone. At the end of each session: what changed, what is weak, what you want next, one question.

## 13. The first prompt he pastes: docs/ASTRA/FIRST-PROMPT.md
