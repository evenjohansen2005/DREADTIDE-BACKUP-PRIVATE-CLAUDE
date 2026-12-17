"""sheet4.py: the four people-bosses on the real deck, 2x2, each panel the board's desk 1280x720 deck (run 4 of brief 267).
Run hboard.py all first. Output: people4-on-deck.png"""
import os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from sheet import label

P = [('ballast', 'BALLAST (human)', 'SWEEP the anchor | MOLTEN DROP into our deck | HAUL a mate on the chain'),
     ('gaff', 'MOTHER GAFF (human)', 'HARPOON a mate (the bomb-lance fuse burns) | REEL them in | FLENSE'),
     ('madrepore', 'CAPTAIN MADREPORE (part-coral)', 'CORAL CLUB | REEF RISE through the planks | SPAWN a spore cloud'),
     ('manowar', "LADY MAN-O'-WAR (part-jelly)", 'STING LASH (venom marks) | THE CATCH | THE DRIFT over the line')]
G, TH = 30, 96
S = Image.new('RGBA', (G * 3 + 1280 * 2, G * 3 + (TH + 720) * 2), (20, 22, 34, 255))
for i, (n, t, m) in enumerate(P):
    x = G + (i % 2) * (1280 + G); y = G + (i // 2) * (720 + TH + G)
    label(S, t, x, y, 36, (255, 214, 120))
    label(S, m, x, y + 50, 24, (150, 230, 160))
    S.alpha_composite(Image.open(os.path.join(HERE, 'board-%s-deck.png' % n)).convert('RGBA'), (x, y + TH))
S.convert('RGB').save(os.path.join(HERE, 'people4-on-deck.png'))
print('ok', S.size)
