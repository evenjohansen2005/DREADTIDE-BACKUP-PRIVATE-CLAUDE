> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): wanted poster (his 32: "Definitively move away frm the wanted poster, wanted poster is ass.") Every mention below is a DEAD idea. Never use it.

# Game bible 10: visual design system

The look every page shares. Owner focus (2026-10-24): first impression, colors (eye strain, dopamine, halo effect), placement, sizes, dead space. Applies to the UI-only game (`08-change-plan.md` section 1).

## Research behind it
- **First impressions form in about 50 ms** and color later judgments of usability and quality (halo / aesthetic-usability effect). Lindgaard et al. 2006 (web pages; no game-specific study found). [summary](https://outofmygord.com/2006/02/02/the-50-millisecond-judgement/), [5-second tests](https://uxpsychology.substack.com/p/5-second-tests-measuring-first-impressions)
- **Readability:** dark text on light reads better, especially at small sizes; dark UIs reduce glare in dim rooms. **Contrast is the key variable**, and pure black with saturated neon causes glare. [NN/g summary](https://gi-radar.de/tl/DC-0313), [overview](https://solutelabs.com/blog/light-vs-dark-mode)
- **Roblox guidance:** fonts readable on phones (test at the smallest size), strong text/background contrast, adapt layout by viewport category, test with the Device Emulator. [Adaptive design](https://create.roblox.com/docs/production/publishing/adaptive-design), [Cross-platform](https://create.roblox.com/docs/projects/cross-platform)
- **Onboarding:** teach the essentials, get to the fun quickly, leave players wanting more; judged by day-1 retention and a step funnel. [Roblox onboarding](https://create.roblox.com/docs/production/game-design/onboarding), [Retention](https://create.roblox.com/docs/production/analytics/retention)
- **Gacha psychology:** anticipation is rewarding in itself; color, motion and sound cues that predict rarity shift excitement to the build-up. [Tears of Themis analysis](https://pressbooks.library.torontomu.ca/visualculture-howtosee/chapter/chapter-6/), [slot parallels](https://gurugamer.com/reviews/same-machine-different-skin-what-gacha-pulls-and-slot-reels-have-in-common-27099)
- **Reference games** (official galleries + gameplay frames, 2026-10-24): Sol's RNG (black screen, rarity-colored sparkles and light shafts, giant stylized name), Anime Vanguards (blackout + neon slashes in rarity color, then a rewards card; inventory grid with rarity frames), All Star Tower Defense (giant "Pull!!", beam, white flash, character over diagonal speed lines = anime cut-in), Pet Simulator 99 (bright, clean, cartoony panels). Store art across all top games: saturated, high-contrast, big characters, light bursts.

## What's wrong today (`ReplicatedStorage/Shared/Theme.lua`)
1. Background is near-black (8,9,14) under saturated neon: the glare/eye-strain combination; every surface is the same blue-grey, so nothing has hierarchy or identity.
2. About 12 page accent colors: no color means anything, and rarity colors can't stand out.
3. Legendary (255,185,30) and Secret (255,215,0) are nearly the same gold.
4. "Icons" are Unicode shapes; Jobs, Shop and Settings are all "●".
5. Button text is washed out by the gradient bug (flaw 38); body text is often 9-11px on PC.

## 1. Color
**Base: deep ocean navy, never pure black.** Surfaces get lighter as they come forward.

| Token | RGB | Use |
|---|---|---|
| BG | 12, 20, 36 | page base under the art |
| SHELL | 18, 30, 52 | header, nav bar |
| PANEL | 26, 42, 70 (12-20% see-through over art) | cards |
| CARD | 34, 54, 88 | raised elements inside cards |
| BORDER | 70, 100, 145 | card strokes |
| TEXT | 238, 242, 248 | main text (off-white, not pure white) |
| SUB | 168, 184, 210 | secondary text |
| PARCHMENT / INK | 244, 232, 204 / 42, 30, 20 | Sea Chart, wanted poster, story cards (light surfaces for longer text) |

**Accents: few, each with one meaning.**
| Token | RGB | Means |
|---|---|---|
| GOLD (brand) | 255, 196, 64 | primary action, Beli, the brand ("straw-hat gold") |
| CRIMSON | 232, 58, 64 | fight, danger, bosses, rage |
| SEA | 40, 200, 210 | info, navigation, sea/travel |
| GREEN | 70, 210, 120 | success, claim, ready |
| AMBER | 255, 150, 40 | warnings, timers |

**Rarity (only used for rarity):** Common 170,178,190 / Uncommon 80,215,110 / Rare 60,150,255 / Epic 175,90,255 / Legendary 255,180,40 / Mythical 255,60,110 / **Secret = animated rainbow (prismatic) gradient**. Players learn these colors; the gacha build-up uses them as the anticipation cue.

**Page accents collapse to 3 families:** fight pages CRIMSON, economy/rewards pages GOLD, everything else SEA.

## 2. Type
| Role | Font | Size (PC / phone) |
|---|---|---|
| Display: page titles, reveals, damage numbers, boss names | Luckiest Guy (with dark stroke) | 32-64 / 28-48 |
| Heading: card titles, buttons | Builder Sans Extra Bold | 18-22 / 16-18 |
| Body | Builder Sans Medium | 15-16 / 14 (never below 14) |
| Numbers | Builder Sans Bold (tabular feel via fixed widths) | as context |

## 3. Shape, space, size
- **Grid: 4/8.** Paddings 8/12/16/24; gaps 8/12.
- **Corners:** 12 for cards, 10 for buttons, full round for pills/badges.
- **Strokes:** 2 px, a darker shade of the surface; a 1 px light top edge on raised cards (bevel).
- **Touch targets ≥ 44 px** (phone); primary buttons ≥ 52 px tall.
- **Dead space:** content max width about 1100 px on PC, centered; never stretch a card wider than its content needs. One primary action per screen, large, in the thumb zone (bottom center/right).

## 4. Components
- **Button primary:** GOLD fill, dark ink text (contrast), no text-tinting gradient (text lives in a child label). **Secondary:** PANEL fill, TEXT label. **Danger:** CRIMSON. Press: scale to 0.95, release with a slight overshoot.
- **Card:** semi-transparent PANEL over the page art, BORDER stroke, top bevel. **Rarity card:** rarity-colored stroke and a soft rarity glow; Mythical/Secret animate.
- **Badges/dots:** CRIMSON for "needs you", GOLD for "reward ready".
- **Icons:** real image icons (coin, wanted poster, swords, die, anchor, fish, ship wheel...) replace Unicode shapes. Needs an icon set (art step; requires asset upload).

## 5. Motion
- Durations: fast 0.12 s (hover/press), normal 0.2 s (panels), emphasis 0.35-0.5 s (rewards).
- Easing: Back.Out for pops, Quad for movement; numbers count up; rewards burst with small particles.
- Big moments use hit-stop (short freeze), screen shake, flash, zoom punch.

## 6. The two advanced moments
**Gacha reveal** (from the references): blackout → build-up in the rarity's color (sparkles, light shafts, rising sound; higher rarity = longer and brighter) → white flash → the item as a spinning 3D model over **diagonal speed lines** with its name in giant display type → rarity stamp → "choose which slot to replace". Secret: prismatic shafts + server announcement.

**Fight Ultimate = anime cut-in:** a full-screen diagonal banner with your avatar portrait and the move name in display type, speed lines in the element's color, then the hit.

## 7. First impression flow (with combat 2.0 and the arc ladder)
1. **Logo splash (≤ 2 s)** on ocean art, music starts.
2. **Straight into fight 1** on the beach (one big Attack button, enemy intent visible). Won in about 3-4 turns, costs some HP.
3. **Reward burst** (Beli flying into the header), then the **first Devil Fruit roll** with the full reveal (guaranteed Rare+).
4. **Home** appears with the Sea Chart's first route and one clear next step. Other tabs light up as the tutorial reaches them.

## 8. Implementation order
1. **Tokens:** `Theme.lua` palette, rarity, fonts, accent families. **Components:** `UIComponents.makeButton/makeCard` (button text fix, translucency, bevel). This changes every page at once.
2. Screenshot every page; fix pages with hard-coded colors or tiny text.
3. Icon set (art; needs asset upload).
4. First-impression screens: splash, fight 1, first roll, Home (with combat 2.0 / Phase 3).
5. Gacha reveal and fight cut-in (Phase 3).

## Progress
- **2026-10-24, pass 1 (live in Studio):** palette, rarity colors (prismatic Secret shimmer), 3 accent families, fonts (Luckiest Guy titles, Builder Sans everywhere else), see-through cards, button text no longer tinted/faded (makeButton, makePrimaryButton, and a rule in `UIComponents.protectButtonText` for every hand-built text button), header pills kept clear of Roblox's topbar buttons via `GuiService.TopbarInset` (the earlier inset fix read 0 because the topbar loads late).
- Screenshots: `docs/screenshots/design-v1`, `design-v2`.
- Still open: tiny hard-coded text sizes on most pages; Unicode "icons"; "ENTER DUNGEON" label still looks grey (button reads correctly: white text, opaque); Roblox's player list overlaps page content on PC (owner decision: keep or hide).
