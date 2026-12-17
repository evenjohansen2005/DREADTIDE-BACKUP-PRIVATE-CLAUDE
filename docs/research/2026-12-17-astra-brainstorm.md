# ASTRA BRAINSTORM (owner 342): did ASTRA get everything, and how to use it at its best. Mine (Claude Opus 5.5), 2026-12-17 ~10:20 UTC. Facts about Codex from OpenAI's docs (links at the bottom); the rest is my reasoning.

## A. Gap check: what ASTRA needs and where it gets it
| need | given? | where / fix |
|---|---|---|
| what the game is, in a minute | yes | docs/HANDOFF-ASTRA.md section 0 |
| run + test the game | yes | section 1; NEW tools/codex-setup.sh installs everything in one go |
| SEE the game (screens, motion) | GAP | Codex CLI can look at local images (`codex -i shot.png`, its view-image tool); cloud tasks may not show it pictures: visual work goes on the CLI, or he pastes screenshots. Added to the handoff. |
| his taste, rules, dislikes | yes | section 3-4 (HIS-TASTE, DISLIKES, NORTH-STAR, DECISIONS, OWNER-LOG) |
| freedom + the hard limits | yes | CREATIVE-CHARTER + section 4 |
| what changed tonight + measured weaknesses | yes | sections 5-6; leave run 2 + the polish round added when they finish |
| the video research + factory | yes | section 7 |
| internet for research | GAP | Codex cloud: agent internet is OFF by default; turn it ON (allowlist or unrestricted) in the environment. Added. |
| keys (ElevenLabs voice/music, Discord) | GAP | not in the repo by rule; if he wants them, Codex environment secrets / his own shell env, never committed. Added. |
| a way to show him the game | GAP | the DREADTIDE page was a Claude artifact; ASTRA needs its own host (a static host or GitHub Pages; note: Pages on a private repo needs a paid GitHub plan; a public repo exposes everything). Added. |
| a workflow it owns | GAP | NEW: docs/ASTRA/BACKLOG.md (its ranked ideas), docs/ASTRA/JOURNAL.md (what it did, measured), docs/ASTRA/QUESTIONS.md (what it needs from him). Added. |
| how to talk to him | partly | NEW section "Talking to the owner" in the handoff: blunt, plain words, pictures, one question at a time, never yes-man. |
| the backup | handled outside | DREADTIDE-BACKUP-PRIVATE-CLAUDE (never give it to ASTRA) |
| Claude-only things | flagged | AGENTS.md: ignore CLAUDE.md/.claude where they conflict |

## B. How to set ASTRA up (Codex)
1. Codex (in ChatGPT, or the Codex app/CLI) -> connect GitHub (the ChatGPT GitHub connector) -> give it ONLY the repo `evenjohansen2005/pirategame123`.
2. Create a Codex ENVIRONMENT for that repo: setup script = `bash tools/codex-setup.sh` (installs Playwright + Chromium, Python packages, checks ffmpeg); agent INTERNET = On (unrestricted, or an allowlist incl. github.com, tiktok.com, youtube.com, huggingface.co, pypi.org, registry.npmjs.org) so it can research.
3. Model: GPT-6.3 Astra in the model picker (`/model` in the CLI).
4. For LOOKING at the game (his 342: its thoughts on the looks), run it on the CLI on his PC (it can open screenshots) or paste screenshots into the chat.
5. Let it work on BRANCHES and open PULL REQUESTS: he sees every change with pictures on GitHub (also on his phone) and merges what he likes. That is freedom with a safety net.

## C. How to get the best out of it (my advice to him)
- Give it ownership, not tasks: "you own the game's next week; keep your own backlog; pick what matters most; tell me when you need me."
- Ask for its OWN view first (his 342): a first report with its honest critique of the looks page by page (screenshots), the core loop, the hook, and the 3 changes it would make first. That is the best test of how good it is: does it see what the leave log and the page gate found, and more?
- Ask for MANY ideas, then a ranking: 100 ideas (game, art, bosses, crew, videos, research, tools), ranked by value and cost, top 10 explained.
- Run several Codex tasks at once (research, a boss, tools), each its own branch + PR.
- Hold it to the same gates I used: the leave log (first 30 minutes), the page gate, the robots. Numbers before and after every change, so the comparison with my version is fair.
- Ask it to tell him things unprompted: a short status at the end of each session (what changed, what is weak, what it wants to do next, one question).
- Watch the cost: Codex usage counts against his ChatGPT plan's limits; long multi-task runs use more.

## D. A fair comparison (his 337: "see how good it really is")
Same starting point (branch claude-final-2026-12-17), same gates, his eye as the judge: compare its first week with tonight's measured state (leave run 1 vs run 2 vs ASTRA's run 3; page gate run 1 vs its run).

## E. The prompt for him to paste (first session)
See docs/HANDOFF-ASTRA.md section 10 (kept there so ASTRA reads it too).

Sources: https://developers.openai.com/codex/cloud/environments ; https://developers.openai.com/codex/cloud/agent-internet ; https://developers.openai.com/codex/cloud.md ; https://developers.openai.com/codex/cli/features ; https://developers.openai.com/api/docs/guides/latest-model/gpt-6.3-astra.md

## F. Which effort to start ASTRA on (his 343)
OpenAI lists GPT-6 Astra efforts as low, medium, high, xhigh, max (developers.openai.com/api/docs/models/gpt-6-astra.md); Codex also has an optional persistent mode (the infinity button) that keeps the effort fixed.
- FIRST SESSION (read the handoff, play, the first report with the looks critique and 100 ideas): XHIGH. It is a one-time deep read where judgement matters most, and its whole understanding is built here. Not MAX at first: slower and costlier for little gain; use MAX only if the XHIGH report comes back shallow, or for one hard design question later.
- After that: HIGH as the default for building features and art; XHIGH for big design decisions and critiques; MEDIUM for mechanical work (running robots, fixing paths, small edits). This mirrors how Claude ran tonight (the planner on extra-high, the builders on medium).
- Cost: higher effort uses more of his ChatGPT plan's Codex limits; if it burns fast, drop building tasks to MEDIUM before dropping the planning sessions.
