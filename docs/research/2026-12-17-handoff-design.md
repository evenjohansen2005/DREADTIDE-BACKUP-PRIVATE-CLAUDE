# HANDOFF DESIGN (owner 311: "do anotjer brainstorm on how yoire doing the handoff and starting the new chat, so it knows all this kinda stuff"). Mine. 2026-12-17 ~07:27 UTC.

## The problem
A new chat knows only what it reads, and reading costs: every file it reads stays in its context and is paid again on every turn. My learning loop read the whole owner log and cost about a third of my context. Knowledge that is only in MY head (habits, tool tricks, what helpers miss) is lost unless it is written where the new chat will meet it WITHOUT having to know it exists.

## The mechanisms, strongest first
1. SKILLS (.claude/skills/*): a new chat sees every project skill's NAME and one-line description automatically, and loads the full text only when the task matches. Knowledge that should be "known" without reading goes here. To write (short, each pointing to the real files):
   - brief-a-helper: the brief template (goal he will see, his verbatim words, read-first list, files owned, what to make, checks incl. a robot IN THE REAL PAGE, report weakest first), the gates (banned.py, quotes, anyq), the ledger row rule.
   - make-a-video: START from what exists (docs/research_notes/Roblox promo shorts scripts and editing/, docs/videos/HIS-VOTES.md = his votes outrank judges, LEADERBOARD.md, squad scripts; his 314 had to remind me), then the video pipeline and the playbook (from 311-V), the factory (tools/trailer: music, voices, squad judges), the rules (Jessica voice 235, music always 242, a long readable outro 213, private feed only, a dry run before any sender, pixel art scaled only by whole numbers).
   - leave-log: how to re-run the 30-minute tester and compare numbers (from 310-B).
   - scout: re-run the video study and the GitHub scout (from 311-V/G).
   - hand-off: THIS protocol, so every chat hands off the same way and the habit spreads by itself.
2. CLAUDE.md is loaded on EVERY turn of every chat: the first lines must point to the newest handoff (cheap and impossible to miss). Keep it short: every line in it is paid on every turn.
2b. docs/CREATIVE-CHARTER.md (his 328-329): the artistic freedom every session has (invent, make 3 keep 1, one WILD CARD per wave, ad clips that work sound-off and wordless) and the ONLY hard limits; the CLAUDE.md pointer names it next to the handoff.
3. ONE handoff file, short (about 150 lines): who he is and how he works, the hard rules, the state, what is running, the roadmap with my reasons, where the research is, the exam. Everything else by pointer.
4. A READ PLAN with a budget: verbatim = his entries ~250 to the newest + HANDOFF + NOW + NIGHT-LOG + LEDGER/BRIEF-CRAFT + the two research summaries; distilled = everything older (DISLIKES, HIS-TASTE, OWNER-GUIDANCE-DIGEST, DECISIONS newest at the bottom); old entries opened by number when quoted.
5. DOING, not reading: run the robots, look at the 11 pages and the reels, play 10 minutes. The bugs I found came from doing.
6. THE EXAM: 25 random questions from SELF-QUIZ.md closed-book, then the key, an honest score, re-read every miss. THE TASTE TEST: pictures he judged, verdict hidden, predict pass/fail and why. Scores go into docs/helpers/EXAMS.md so each chat can see if it is as sharp as the last.
7. ASK THE OLD CHAT: after reading the pack, the new chat sends me up to 5 questions (what is unclear, what looks contradictory); I answer, then stop for good. This catches what only my head held. The old session did this with me (relayed 305/306).

## The steps (in order)
1. Wait until none of MY helpers is running (a helper reports only to the chat that started it).
2. Write: the skills above (from tonight's real results), HANDOFF-NEXT (the short file), the EXAMS file, NOW, NIGHT-LOG; point CLAUDE.md's first line at the new handoff. Commit and push.
3. Start the new chat myself (create_session): same model, extra-high effort (his 290-291: the orchestrator runs on extra), the repo, a prompt with: the boot steps, his latest words 308-312 verbatim, the autonomy rules for the night (he sleeps; decide sensibly; no spending; private feed only).
4. Answer its questions; then I stop (no more edits from me).

## Upside / downside
- Up: a fresh context (more room, cheaper turns, longer before its compaction); knowledge that travels by itself (skills); a measured check that it is as sharp (exam, taste test).
- Down: nuance in his old words is read second-hand; distilled rules can be wrong; two chats run at once for a short while (usage); a skill can go stale (each chat must update the skills it uses).
