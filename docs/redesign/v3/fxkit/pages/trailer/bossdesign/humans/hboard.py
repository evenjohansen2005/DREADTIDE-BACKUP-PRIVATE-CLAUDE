"""hboard.py: the bossdesign board for the people-bosses (run 4 of brief 267, Opus 5.5, 2026-12-17).
Same panels as ../sheet.py's board (HERO 3x, ON THE REAL DECK at desk 1280x720, SILHOUETTE), minus the phone crop
(CLAUDE.md: no phone work). Imports the boss designer's sheet.py read-only.
Usage: python3 hboard.py [name|all|sheet]"""
import os, sys, importlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(1, os.path.dirname(HERE))
from sheet import deck_scene, screen, with_warden, silhouette, hero, label, extents, FEET_Y


def deck(boss, feet, light, wx=282):
    L, R = extents(boss, feet)
    bx = int(min(634 - R, max(338 - L, 470)))
    sc, _ = deck_scene(boss, feet, bx, light)
    D = screen(sc, 2)
    with_warden(D, wx)
    D.alpha_composite(boss.resize((boss.width * 2, boss.height * 2), Image.NEAREST), (int((bx - feet[0]) * 2), int((FEET_Y - feet[1]) * 2)))
    return D


def board(title, boss, feet, light, out, lines, sub):
    bb = boss.getbbox()
    H1 = hero(boss.crop((max(0, bb[0] - 6), max(0, bb[1] - 6), min(boss.width, bb[2] + 6), min(boss.height, bb[3] + 2))), 3)
    D = deck(boss, feet, light)
    S = silhouette(boss.crop(bb)).resize(((bb[2] - bb[0]) * 2, (bb[3] - bb[1]) * 2), Image.NEAREST)
    PAD, top = 30, 130
    Wb = max(2060, PAD * 3 + H1.width + 1280)
    y3 = top + 30 + 720 + PAD
    ytext = max(top + 30 + H1.height, y3 + 30 + S.height) + PAD
    Hb = ytext + 34 * len(lines) + PAD
    B = Image.new('RGBA', (Wb, Hb), (20, 22, 34, 255))
    label(B, title, PAD, 22, 44, (255, 214, 120))
    label(B, sub, PAD, 80, 24)
    label(B, '1 HERO (3x, alone)', PAD, top, 22)
    B.alpha_composite(H1, (PAD, top + 30))
    x2 = PAD * 2 + H1.width
    label(B, '2 ON THE REAL DECK (desk 1280x720, game scale 2 px/art px): SORREL, WREN, CAPTAIN, HARBOUR WARDEN, ' + title, x2, top, 20)
    B.alpha_composite(D, (x2, top + 30))
    label(B, '3 SILHOUETTE (filled black)', x2, y3, 22)
    B.alpha_composite(S, (x2, y3 + 30))
    for i, ln in enumerate(lines):
        col = (255, 150, 140) if ln.startswith('WEAK') else ((150, 230, 160) if ln.startswith('MOVES') else (230, 222, 206))
        label(B, ln, PAD, ytext + i * 34, 22, col)
    B.convert('RGB').save(out)
    D.convert('RGB').save(out.replace('.png', '-deck.png'))
    return D


BOSSES = {}   # filled by text.py


def run(name):
    from text import T
    title, col, sub, lines = T[name]
    mod = importlib.import_module(name)
    img, feet, L = mod.build()
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    img.save(os.path.join(HERE, 'out', name + '-art.png'))
    hero(img, 3).save(os.path.join(HERE, 'out', name + '-hero.png'))
    board(title, img, feet, (L[0] + feet[0], L[1] + feet[1], col, 40), os.path.join(HERE, 'board-' + name + '.png'), lines, sub)
    print(name, 'bbox', img.getbbox(), 'height', img.getbbox()[3] - img.getbbox()[1])


if __name__ == '__main__':
    from text import T
    w = sys.argv[1] if len(sys.argv) > 1 else 'all'
    for n in T:
        if w in ('all', n):
            run(n)
