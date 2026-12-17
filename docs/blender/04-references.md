# References: several per model, looked at, kept

Owner, twice (2026-11-10 and 2026-12-13): the failure is working from a two-line description. "A character is so much more than that."

## How to get them from this machine (tested 2026-12-13)
- The One Piece wiki's picture list for a character: `https://onepiece.fandom.com/api.php?action=query&titles=<Name>/Gallery&prop=images&imlimit=500&format=json`
  (send a browser User-Agent; the wiki's normal pages answer 403, the API answers). Roronoa Zoro's gallery lists 186 pictures.
- A picture's address needs no lookup: `https://static.wikia.nocookie.net/onepiece/images/<a>/<ab>/<File_Name.png>` where `ab` are the
  first two hex digits of md5(File_Name with underscores) and `a` is the first.
- Search engines' picture pages (Bing, DuckDuckGo) also answer, for figures and fan 3D work.
- Kept in `docs/redesign/v3/crew3/ref/<role>/` as jpg, plus `_sheet.jpg`. They are study material: never used as textures, never traced.

## The minimum set for one character (8 or more)
1. The official model sheet (settei): full body, standing. 2. The official colour scheme. 3. A close face. 4. The back or side.
5. An official 3D version with real proportions (Pirate Warriors, Odyssey, Bounty Rush). 6. An official small / chibi 3D version (Thousand Storm).
7. The signature pose or move. 8. The weapon or tool up close. Add the early and the later outfit where they differ.

## The identity sheet (`crew/<role>.md`), written BEFORE modelling
- Who it is in our game (role, which boss brings them, passive) and who they are modelled on.
- THE TEN THINGS a fan checks, in order of weight (silhouette first, then hair, face, outfit, weapon, colours, attitude).
- Proportions in heads, from the references.
- Colours sampled from the references (hex).
- KEPT and CHANGED: which of the ten things our version keeps, and what is ours (see 05-style.md, "How close").
- Where the model is used and at what size. Which animations it needs.
- A list of the reference files.

## What the first set already showed (2026-12-13, 19 portraits of the ten + 10 pictures of the swordsman)
- The series is built on EXTREME body variety: a tiny doctor under a huge hat, a shipwright with ball shoulders and a tiny waist, a
  round giant fishman, a lanky sniper in balloon trousers, a cook who is all leg. One shared body for all ten can never read as this crew.
- Official 3D versions exist at several levels of stylisation of the same designs (see 05-style.md). They are the best teachers:
  they show what professionals kept and what they simplified.
