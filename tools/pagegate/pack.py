#!/usr/bin/env python3
"""THE PAGE GATE, part B (judge packs). Brief 313-G, 2026-12-17, Opus 5.5 helper.
From the stills of gate.js: (1) every still as JPG quality 85 into <shots>/, (2) one ANONYMISED sheet per page (NEW | MID | RICH, each at 640x360,
labelled only "A / B / C" and a random page code, so a judge never learns the page's name from the file), (3) <shots>/JUDGE-PROMPT.md: the method.
Judges get ONLY a sheet (or the full stills) + JUDGE-PROMPT.md; they never read code, notes or ANSWERS.md. Their answers are scored against ANSWERS.md afterwards.
Usage: python3 tools/pagegate/pack.py <outdir-of-gate.js> <shots-dir>"""
import sys, os, json, random
from PIL import Image, ImageDraw, ImageFont

PROMPT = """# PAGE GATE judge prompt (give this + ONE page's stills, nothing else)
You see a still of one page of a 2D pirate game for Roblox, at 1280x720, in three states (A = a brand-new player, B = a few hours in, C = a rich player).
Answer three times, once as each stranger, in 5 seconds each, from the still only:
- J1: an 11-year-old who plays Roblox simulators daily. J2: an adult idle / incremental game fan. J3: an art director who knows the owner's taste
  (pixel art on ONE 2-px grid, flat colours, dark outlines, a PLACE not a menu, one focal glow, big short words, cool over safe; hates text walls, posters, mixed pixel sizes).
For each judge, one line:  J | PAGE FOR (what is this page for?) | NEXT (what do you tap first?) | MAIN (what does the biggest thing do?) | APPEAL 1-10 | PULLS DOWN | SCREENSHOT-WORTHY
"""


def main():
    src, shots = sys.argv[1], sys.argv[2]; os.makedirs(shots, exist_ok=True)
    G = json.load(open(os.path.join(src, 'gate.json')))
    pages = sorted({v['page'] for v in G.values()}); rnd = random.Random(313); codes = {p: 'P%02d' % i for i, p in enumerate(rnd.sample(pages, len(pages)), 1)}
    try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
    except Exception: F = ImageFont.load_default()
    for k, R in G.items():
        Image.open(R['shot']).convert('RGB').save(os.path.join(shots, k + '.jpg'), quality=85)
    for p in pages:
        sh = Image.new('RGB', (1920 + 20, 400), (10, 10, 20)); d = ImageDraw.Draw(sh)
        for i, st in enumerate(('new', 'mid', 'rich')):
            R = G.get(p + '-' + st)
            if not R: continue
            sh.paste(Image.open(R['shot']).convert('RGB').resize((640, 360), Image.LANCZOS), (i * 650, 36))
            d.text((i * 650 + 6, 6), codes[p] + ' ' + 'ABC'[i], fill=(255, 220, 80), font=F)
        sh.save(os.path.join(shots, 'sheet-' + codes[p] + '.jpg'), quality=85)
    open(os.path.join(shots, 'JUDGE-PROMPT.md'), 'w').write(PROMPT)
    json.dump(codes, open(os.path.join(src, 'codes.json'), 'w'), indent=1)   # the key stays with the gate, not with the judges
    print('codes', codes)


if __name__ == '__main__':
    main()
