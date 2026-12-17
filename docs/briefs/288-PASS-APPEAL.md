# 288-PASS-APPEAL: make the premium battle pass irresistible

Written 2026-12-17 by the planner (Opus 5.5). Read `docs/briefs/COMMON.md` first: its hard rules bind you, NO WANTED POSTERS above all. Also read `docs/briefs/ART-DIRECTION.md`, `docs/briefs/HIS-TASTE.md` and `docs/briefs/BUY-BUTTONS.md` (the shop lessons from his TikTok).

## His words (verbatim, OWNER-LOG)
- "Pass gives no weapons, we can give out some certain skills etc right, and skins, effects possibly, luck potions, gems, coins x hourly gain and so on. You have to get creative with the ideas, make it APPEALING for them to buy it etc." (288)
- "We have to monetize ALOT." (275)
- "Get creative, amaze me, dont bore me." (282)

## Decided (do not reopen)
`docs/DECISIONS.md`, newest sections: 'THE ECONOMY CALLS', 'WEAPONS COME ONLY FROM FIGHTING', 'THE BATTLE PASS GIVES NO WEAPONS'. 30 tiers, premium 449 Robux (STORE-CATALOGUE), LIGHTHOUSE rare skill free t20, GHOST FLEET mythical skill premium t30. Pass rewards are FIXED (nothing random is sold). Gems never buy black pearls, family material, hearts, a weapon or an enchant rank, and the pass never gives those either.

## Your job (creative, not math: another helper sets the amounts in docs/atlas/economy/REWARDS-286.md)
1. **40 premium reward ideas**, each one line: what it is, what the player SEES, why a 12-year-old Roblox player wants it NOW. Cover: skills (how a pass skill looks and why it beats a normal one), SKINS (captain outfits, ship hulls and sails, the crew's look), EFFECTS (kill effects, hit sparks, a chest-open aura, a trail on the blade, a name glow on the leaderboard and on the Captain's Card), LUCK potions, gems, DOUBLOONS as 'N HOURS OF YOUR GAIN' (scales with progress), titles, a deck pet, a fishing rod look, emotes on the ship, a season flag, things the WHOLE SERVER sees.
2. **The 10 hooks that make people BUY** (most important): what the page shows the free player every day that pulls him to premium. Examples to beat: the locked premium row glowing beside his free claims; "you missed 7 rewards"; the GHOST FLEET firing in a preview; buying instantly pays every tier already reached; a mid-season 'catch-up'; a gift-the-pass button; a server-wide shout when someone buys. Check every hook against Roblox's rules on paid items (no fake scarcity, no pressure on children that the guidelines ban: read `docs/research/` for the monetisation-policy file first, and grep it). Flag any hook that is risky.
3. **The premium ladder, 30 tiers**: which idea sits on which tier and why (the peaks at 10, 20, 30; something good on tier 1 right after buying; the season's look items as a set that completes at 30).
4. **A picture**: draw the 12 best premium rewards as a pixel-art icon sheet (code-drawn on canvas, 3-px art grid, crisp, our palette), saved as `docs/atlas/economy/pass-appeal-sheet.png` (1280 wide). LOOK at it yourself at full size and fix what is weak before you finish.

Write `docs/atlas/economy/PASS-APPEAL-288.md` (plain English, short lines). Run `python3 tools/briefs/banned.py` on it (it must pass). No web searches, nothing published, do not edit any page.
Final reply, 8 lines max: the 3 strongest hooks, tier 1 / 10 / 20 / 30 in one line each, any risky hook, the paths.
