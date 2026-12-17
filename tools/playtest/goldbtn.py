"""Find the biggest GOLD button on a 1280x720 screenshot (brief 320-L; canvas pages have no DOM buttons).
Usage: python3 tools/playtest/goldbtn.py <shot.png>  ->  JSON {x, y, w, h, n} of the largest gold block above the dock, or null.
Gold = bright yellow/orange fill (r>215, g>150, b<120, r-b>120). Blocks 90-560 px wide and 34-160 px high, y < 640 (the dock's own gold tab is ignored)."""
import json, sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB').resize((320, 180))
W, H = im.size; px = im.load()
g = [[False] * W for _ in range(H)]
for y in range(H):
    for x in range(W):
        r, gg, b = px[x, y]
        g[y][x] = r > 215 and gg > 150 and b < 120 and r - b > 120
seen = [[False] * W for _ in range(H)]; best = None
for y in range(H):
    for x in range(W):
        if g[y][x] and not seen[y][x]:
            st = [(x, y)]; seen[y][x] = True; n = 0; x0 = x1 = x; y0 = y1 = y
            while st:
                cx, cy = st.pop(); n += 1; x0 = min(x0, cx); x1 = max(x1, cx); y0 = min(y0, cy); y1 = max(y1, cy)
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if 0 <= nx < W and 0 <= ny < H and g[ny][nx] and not seen[ny][nx]:
                        seen[ny][nx] = True; st.append((nx, ny))
            w, h = (x1 - x0 + 1) * 4, (y1 - y0 + 1) * 4
            if 90 <= w <= 560 and 34 <= h <= 160 and (y1 + 1) * 4 < 640 and n * 16 > 0.45 * w * h:
                if not best or n > best['n']:
                    best = {'x': (x0 + x1 + 1) * 2, 'y': (y0 + y1 + 1) * 2, 'w': w, 'h': h, 'n': n}
print(json.dumps(best))
