# First voyage evidence

17 December 2026, 10:36:40.763 to 10:59:57 UTC. [Report](FIRST-REPORT.md) · [Selected event log](first-voyage/events.csv) · [End frame](first-voyage/finish.png).

**23m16.6s elapsed**, 1280 × 720 Chromium, muted. One clean browser context on the local web prototype at b4438d9, shell active, standard 1× speed, no save injection, clock changes, forced drops or test hooks. Navigation used the dock and More. I directed Playwright mouse clicks and read timed states and frames. During the first boss approach and fight I used a helper to tap ready cards in my chosen priority. AUTO after the first chest is the game's own. This is assisted play, one author's impressions, no audio verdict or estimate of human retention. The time includes inspecting screens, especially a long pause on the Crew page. Even excluding that entire 147-second Crew visit there are over 20 minutes.

I recorded navigation, inputs, samples, selected PNGs and periodic JPEGs locally. The CSV keeps the start, navigation, clicks, helper intervals, wave, boss segment, claim and defeat changes, selected shots and end. Timestamps are observation times. Image capture may trail a sample slightly. The separate Lab, old Fight and Upgrades visits used disposable contexts. The move sheet came from a separate controlled robot reel. No store transaction, invite or external game action.

| Observation | Result |
|---|---|
| Pages | 11/11 active destinations, plus the drawer, settings and modes |
| First boss | First sampled on wave 5 at 40.95 s. Reward available around 72 s. First equipment change at 112 s |
| First return to Fight | Wave and weapon saved. [Initial frame](first-voyage/newfight.png) shows Keel. [Settled frame](first-voyage/auto2.png) shows Fang. |
| Boss outcome | 10 wins on 5, 10, 15, 20, 25, 30, 35, 40, 45 and 50. One loss at 20. One boss design. |
| Loot | Fang, Bilge, Bilge, Sea-Glass, Bilge, Harpoon ×4, Bilge. The Fang was my only power upgrade from equipping a chest reward. |
| Fishing | [Bag](first-voyage/bag.png) 6,017 → [sold](first-voyage/fish-paid.png) 304,125 → [back in Fight](first-voyage/fish-money.png) 304,128. [11 TRAIN buys](first-voyage/leveled.png) left 285,742. |
| Browser | No page exceptions, console errors or HTTP 4xx/5xx responses recorded in the continuous run. |
| Baseline tools | See [journal](JOURNAL.md) for clean-checkout failures, scratch workarounds, six robot results and the AFK discrepancy. |

The optional late branch through 19f1383 is excluded. I like the moving opening and placement of training feedback. I would test those separately. Reducing Sea 1 damage while raising damage training from 8% to 25% per level is premature with the shared-wallet problem. The old and late branches use different balance, so their timings are not comparable.
