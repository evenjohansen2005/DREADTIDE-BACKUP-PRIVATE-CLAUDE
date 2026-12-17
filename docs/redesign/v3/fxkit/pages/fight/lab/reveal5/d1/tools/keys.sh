#!/bin/bash
# tools/keys.sh <path> <ms,ms,...> <name> : a labelled 4-column sheet of key frames -> scratch/<name>.png
S=/tmp/claude-0/s/856526756403/scratchpad/d1/k-$3; rm -rf $S
NODE_PATH=$(npm root -g) node tools/shoot.js frames $1 $2 $S | grep -v "^page errors: $\|^errors: $"
python3 - "$S" "$3" <<'PY'
import sys, glob
from PIL import Image, ImageDraw
S, name = sys.argv[1], sys.argv[2]
fs = sorted(glob.glob(S + '/*.png'), key=lambda f: int(f.split('-')[-1][:-4])); W, H = 480, 270; c = 4
sh = Image.new('RGB', (W * c, H * ((len(fs) + c - 1) // c)))
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((W, H), Image.LANCZOS); sh.paste(im, ((i % c) * W, (i // c) * H)); ImageDraw.Draw(sh).text(((i % c) * W + 4, (i // c) * H + 4), f.split('-')[-1][:-4], fill=(255, 255, 0))
sh.save('/tmp/claude-0/s/856526756403/scratchpad/d1/' + name + '.png')
PY
