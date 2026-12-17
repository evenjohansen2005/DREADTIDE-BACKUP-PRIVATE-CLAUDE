"""board_bishop2.py: board-bishop-v2.png (the v2 still)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import board
import bishop2
img, feet, L = bishop2.build()
lines = ["v2: a SEA CREATURE first, a priest second.   HOME SEA: THE CATHEDRAL TRENCH",
 "FIXED from v1: the plain triangle is broken by two great tentacles rising behind him and six spilling from the hem across the deck;",
 "the crook + censer hang clear of the body; the sleeve ends in tentacle fingers wrapped round the staff (no ball); no comb-like gold hem",
 "(only a thin gold trim down the cope's edge); the mitre is the squid's own diamond fin over a shaded, spotted mantle.",
 "KEPT: the green censer light from below (it now reaches the mantle and beard), the gold W-pupil eyes, the colours, scale 0.86 (~170 art px), 2-px grid.",
 "GIMMICK: each censer swing lifts the tide one plank up our deck; at the third the deck floods. Stage 2: a beard tentacle grabs the nearest crew mate.",
 "WEAK: the raised far hand is small and half-hidden by the back tentacles; the robe's ragged hem hardly reads at desk size."]
board('BISHOP UNDERTOW v2', img, feet, (L[0] + feet[0], L[1] + feet[1], '#B8FF7A', 44), 'out/bishop2-board.png', 'BISHOP UNDERTOW v2', lines)
