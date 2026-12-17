"""make.py: builds the three model-sheet boards. python3 make.py [hullbreaker|bishop|grudge|all] [tag]"""
import sys, os, importlib
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sheet import board, hero

TEXT = {
 'gravekeel': ('GRAVEKEEL', '#FFB040'),
 'bishop': ('BISHOP UNDERTOW', '#B8FF7A'),
 'grudge': ('OLD GRUDGE', '#8FD8FF'),
}
LINES = {
 'gravekeel': ["A ship that drowned with all hands, and stood up.   HOME SEA: THE SHIPS' GRAVEYARD",
   "GIMMICK: its heart is the ship's last lantern, hung inside the ribs. Every hit it lands tears a plank off OUR deck and",
   "nails it over its ribs (heals, hides the light). Snap a frame, then shoot the lantern through the gap.",
   "STORY LIGHT: the amber lantern inside the ribcage.  FOCAL GLOW: the figurehead's cold eyes.  RIM: the dusk sky.",
   "SCALE: 177 art px to the mast stumps, head top ~148 (crew 58, Warden ~118).  2-px grid: 100% (tools/pixelgrid.py).",
   "WEAK: the figurehead reads 'grumpy carved man' more than terrifying; copper feet still read a little like tiles;",
   "WEAK: brown on the brown deck leans on the outline + rim; 182 colours (the crew use 57)."],
 'bishop': ["A drowned squid-priest who still says mass for the deep.   HOME SEA: THE CATHEDRAL TRENCH",
   "GIMMICK: each swing of the censer lifts the tide one plank up our deck; at the third the deck floods and the crew slow",
   "to a crawl. Cut the censer's chain to drain it. Stage 2: the beard tentacles grab the nearest crew mate.",
   "STORY LIGHT: the censer (a ship's lantern of drowned green fire) lighting his face from below.  FOCAL GLOW: gold W-pupil eyes.",
   "SCALE: 171 art px (mitre + crook), 163 wide (crew 58).  2-px grid: 100%.",
   "WEAK: the near sleeve ends in a round ball; the gold hem reads like a comb; the mitre is a flat cartoon shape;",
   "WEAK: a squid face with a tentacle beard sits near the Lovecraft look (public domain): the mitre + crozier must own it."],
 'grudge': ["OLD GRUDGE, THE HARPOONED: a sperm whale that walked out of the sea to settle a debt.   HOME SEA: THE RED WAKE",
   "GIMMICK: every harpoon in his back is a ship that tried. He tears one out and hurls it; it sticks in our deck as a hazard",
   "lane. Hit the glowing wound and he rears and roars, and the harpoons fall out of him (stage 2: faster, no more spears).",
   "STORY LIGHT: the old bomb-lance wound in his flank, leaking cold blue.  FOCAL GLOW: the one burning red eye (the other is milky).",
   "SCALE: 167 art px tall, 232 wide (the widest).  2-px grid: 100%.",
   "WEAK: reads 'whale-rex / dinosaur' before 'whale'; the navy body on the dark enemy hull leans on rim + teeth;",
   "WEAK: the bone claws read as a bundle of sticks; the wound + lance get small at phone size."],
}

def run(name, tag=''):
    mod = importlib.import_module(name)
    img, feet, L = mod.build()
    title, col = TEXT[name]
    lines = LINES.get(name, [title, ''])
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    img.save(os.path.join(HERE, 'out', name + tag + '-art.png'))
    hero(img, 3).save(os.path.join(HERE, 'out', name + tag + '-hero.png'))
    board(title, img, feet, (L['x'] + feet[0], L['y'] + feet[1], col, 44), os.path.join(HERE, 'out', name + tag + '-board.png'), title, lines)

if __name__ == '__main__':
    which = sys.argv[1] if len(sys.argv) > 1 else 'all'
    tag = sys.argv[2] if len(sys.argv) > 2 else ''
    for n in (TEXT if which == 'all' else [which]):
        run(n, tag)
