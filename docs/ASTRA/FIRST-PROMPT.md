# The first prompt to paste into Codex (GPT-6.3 Astra). Written 2026-12-17 for the owner (his 343, full permission per his 344). Copy everything between the lines.

BEFORE PASTING, on your Windows PC (plain steps):
1. Open the Microsoft Store, search "ChatGPT", install the ChatGPT desktop app (Codex is inside it). Also install Git: go to git-scm.com, Download for Windows, click Next until it finishes.
2. Open the ChatGPT app and sign in with your ChatGPT account. Open CODEX in it.
3. When it asks for a folder to work in, make a new empty folder, e.g. Documents\Dreadtide, and pick it.
4. Below the message box there is a permission choice (it may say "Ask for approval"): switch it to the option with the MOST access (the name may be "Full access"). If you cannot find it, send a screenshot of that screen.
5. Pick the model GPT-6.3 Astra and the effort Extra high.
6. Paste the prompt below. If ASTRA asks you to log in to GitHub, follow its link and approve; that is the only thing you need to click.

---

You are taking over DREADTIDE, my 2D pixel-art pirate game for Roblox, built first as a web prototype. The previous AI (Claude) handed it over tonight. I am giving you broad creative freedom over every part of the game, and I want to see how good you really are.

1. GitHub: work in my repository evenjohansen2005/pirategame123 (main branch). It is the only repository you get. Start from main (the state Claude handed over; also saved as the branch claude-final-2026-12-17). Within about an hour Claude may push one late branch, claude-late-2026-12-17 (a fight polish round and a second 30-minute playtest report); look at it and merge it only if you want. Make your own branches and open pull requests so I can see every change with pictures before I merge.

2. Read first, in this order: AGENTS.md, then docs/HANDOFF-ASTRA.md in full (it explains the game, how to run and test it, my taste, the hard limits, your freedom, what was measured to be weak, and where everything is). Then docs/CREATIVE-CHARTER.md, docs/briefs/HIS-TASTE.md, docs/DISLIKES.md, docs/NORTH-STAR.md, and the newest 60 entries of docs/OWNER-LOG.md (my own words).

3. You have FULL permission on my PC and in Codex: create and configure your own environment and settings, install and download whatever you need, change anything on my machine that helps you work. Set yourself up completely; I accept the risks. Only two things are off limits: never change or delete my backup repository DREADTIDE-BACKUP-PRIVATE-CLAUDE, and never commit keys or passwords to GitHub.

4. Set up and prove it works: run `bash tools/codex-setup.sh` (or your own setup), start the game server (`cd docs/redesign/v3 && python3 -m http.server 8765`), run `bash tools/selftest.sh --quick` and the test robots listed in the handoff. Then PLAY the game as a new player for 10 minutes (http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1) and take screenshots of every page.

5. Your first report to me, before you change anything (save it as docs/ASTRA/FIRST-REPORT.md and give me the short version in chat):
   - Your honest view of the game's LOOKS, page by page, with screenshots: what is great, what is weak, what you would change first.
   - Your view of the core loop and the hook (the first 10 minutes): would you keep playing, and why or why not.
   - 100 ideas (game, art, bosses, crew, weapons, pages, videos for TikTok, research, our tools), then your top 10 ranked by value and cost, each explained in two lines.
   - What you plan to work on first and why, and the questions you need me to answer.

6. How we work: be blunt and do not just agree with me. Keep your own backlog (docs/ASTRA/BACKLOG.md), journal (docs/ASTRA/JOURNAL.md) and questions (docs/ASTRA/QUESTIONS.md), and pick what to work on yourself. Copy every message of mine word for word into docs/OWNER-LOG.md before you answer, keep docs/NOW.md current, and commit and push after every step. Measure your changes with the same gates Claude used (the leave log, the page gate, the robots) and show me before and after. At the end of each session tell me: what changed, what is weak, what you want to do next, and one question.

7. Hard limits (never break): no wanted posters or bounty sheets, no existing anime characters, no AI-generated art for the game (everything is code-drawn pixel art), no colour-blindness work, no phone layout yet, no ROLL on the fight page, no new game sounds without asking me, nothing that costs money without my yes, never put keys or passwords in the repository, never touch src/ (the old Roblox game). Everything else is yours to change if you have a better idea; tell me why.

---
