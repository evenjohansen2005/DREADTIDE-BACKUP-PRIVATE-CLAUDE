# gen.py: w2's seven weapons, one per rarity, each made of its tier's WORLD (Opus 5.5, weapon artist w2, 2026-12-16).
# Run: python3 gen.py  -> weapons/<tier>.png (1 px per art px), weapons/<tier>-fill.png (THE TEMPER mask), weapons/meta.json,
#                         plus the thrown-away/alternate versions in weapons/alt/.
# All sprites point TIP UP (the hero pose holds them upright); the grip point is where the captain's fist closes.
import math, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import Sprite

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'weapons')
os.makedirs(os.path.join(OUT, 'alt'), exist_ok=True)

def h(x, y):
    v = (x * 374761393 + y * 668265263) & 0xffffffff; v = ((v ^ (v >> 13)) * 1274126177) & 0xffffffff
    return ((v ^ (v >> 16)) & 0xffffffff) / 4294967296.0


# ------------------------------------------------------------------ COMMON: THE DECKHAND'S HOOK (the ship itself: pole, iron, rust, rope)
def common():
    WOOD = ['#3A2218', '#5E3A24', '#86583A', '#A8784E']
    IRON = ['#2C303C', '#545C6C', '#8A94A4', '#C8D0DC', '#EEF2F6']
    RUST = ['#5A2C1C', '#8A4626', '#B4682E']
    ROPE = ['#5E4A30', '#8E7650', '#BCA472']
    s = Sprite(25, 48, '#16181E')
    # the spike
    s.set(12, 1, IRON[4]); s.set(12, 2, IRON[3]); s.set(12, 3, IRON[3]); s.set(11, 3, IRON[3])
    for y in range(4, 12): s.set(11, y, IRON[3]); s.set(12, y, IRON[2])
    s.set(11, 5, IRON[4]); s.set(12, 10, IRON[1])
    # the hook: out to the right, over and back down (a gaff that hauls lines)
    hook = [(13, 12), (14, 11), (15, 10), (16, 9), (17, 8), (18, 8), (19, 9), (20, 10), (20, 11), (20, 12), (19, 13), (18, 14)]
    for (x, y) in hook: s.set(x, y, IRON[2]); s.set(x, y + 1, IRON[1])
    for (x, y) in hook[:6]: s.set(x, y, IRON[3])
    s.set(18, 8, IRON[4]); s.set(17, 15, IRON[2]); s.set(17, 16, IRON[1])     # the barb tip
    s.set(19, 9, RUST[2]); s.set(20, 11, RUST[1]); s.set(20, 12, RUST[0])
    # the socket (iron collar riveted to the pole), rust creeping
    s.rect(10, 12, 13, 20, IRON[1])
    for y in range(12, 21): s.set(10, y, IRON[2]); s.set(11, y, IRON[3])
    s.rect(10, 12, 13, 12, IRON[3]); s.set(10, 12, IRON[4]); s.rect(10, 20, 13, 20, IRON[2])
    s.set(11, 15, IRON[4]); s.set(12, 15, IRON[0]); s.set(11, 18, IRON[4]); s.set(12, 18, IRON[0])
    for (x, y, c) in [(12, 13, RUST[1]), (13, 13, RUST[0]), (13, 14, RUST[1]), (12, 16, RUST[2]), (13, 16, RUST[1]), (13, 17, RUST[0]), (10, 19, RUST[1]), (12, 19, RUST[2]), (13, 19, RUST[1])]: s.set(x, y, c)
    # the pole, ash wood, worn smooth where hands go
    for y in range(21, 44):
        s.set(11, y, WOOD[3] if y % 7 else WOOD[2]); s.set(12, y, WOOD[2] if (y + 3) % 6 else WOOD[1])
    for y in (25, 31, 33): s.set(12, y, WOOD[1])
    s.set(11, 28, WOOD[2])
    # the rope lanyard wrap above the fist
    for y in range(29, 33): s.set(10, y, ROPE[1] if y % 2 else ROPE[2]); s.set(11, y, ROPE[2] if y % 2 else ROPE[1]); s.set(12, y, ROPE[1] if y % 2 else ROPE[0]); s.set(13, y, ROPE[0])
    # the butt cap
    s.rect(10, 43, 13, 45, IRON[1]); s.rect(10, 43, 13, 43, IRON[3]); s.set(10, 44, IRON[2]); s.set(13, 45, IRON[0]); s.set(12, 44, RUST[1])
    s.grip = (12, 38); s.guard_y = 34
    s.outline()
    return s


# ------------------------------------------------------------------ UNCOMMON: THE SEA-GLASS MACHETE (the green island shore: a bottle knapped into a blade, driftwood, twine, cork)
def uncommon_v1():
    G = ['#0F3A2A', '#17603A', '#2E9A4E', '#5CE06A', '#A6F49A', '#E4FFD6']
    DRIFT = ['#4A3A34', '#7A6658', '#A8968A', '#CEC2B4']
    TW = ['#6A4A2A', '#A07A44', '#D0AE6C']
    CORK = ['#6E4426', '#A86E3C', '#D49A5E']
    s = Sprite(25, 49, '#0C2216')
    pts = [(9, 35), (9, 9), (10.5, 5.5), (13, 2.5), (15.5, 1.5), (17, 3), (17.2, 12), (16, 22), (14.4, 30), (13.6, 35)]
    s.poly(pts, G[3])
    # knapped edge: scallops bitten out of the cutting edge (right side), each scallop catches a glint below it
    for y in range(4, 35):
        xs = [x for x in range(25) if s.has(x, y)]
        if not xs: continue
        xr = max(xs); xl = min(xs)
        if y % 4 == 1 and y > 5: s.p.pop((xr, y), None); xr -= 1
        s.set(xr, y, G[4] if y % 4 == 2 else G[3])
        s.set(xl, y, G[1])                 # the spine: thick glass, darkest
        if xl + 1 < xr: s.set(xl + 1, y, G[2])
    # inside the glass: deeper green core, facets as light streaks running up to the edge (light passes through)
    for (x, y) in list(s.p):
        if s.p[(x, y)] != G[3]: continue
        if (x + y) % 7 == 0 and 6 < y < 33: s.set(x, y, G[4])
        elif (x - 10) < (35 - y) * 0.08 + 1: s.set(x, y, G[2])
    for (x, y) in [(12, 26), (14, 15), (13, 8), (11, 19), (15, 6)]: s.set(x, y, G[5], True)   # sea-bubbles caught in the bottle
    s.set(15, 2, G[5]); s.set(16, 3, G[4]); s.set(14, 3, G[4])
    # the binding: a twist of tarred twine and a cowrie shell
    for x in range(8, 16): s.set(x, 36, TW[1] if x % 2 else TW[2]); s.set(x, 37, TW[0] if x % 2 else TW[1])
    s.set(8, 36, TW[0]); s.set(15, 37, TW[0])
    s.rect(15, 35, 17, 37, '#E8DCC4'); s.set(17, 37, '#B8A488'); s.set(16, 36, '#8A6A50'); s.set(15, 35, '#FFF6E4'); s.set(17, 35, '#D6C6A8')
    # the driftwood handle, bleached
    for y in range(38, 46):
        s.set(10, y, DRIFT[3] if y % 5 else DRIFT[2]); s.set(11, y, DRIFT[2]); s.set(12, y, DRIFT[1] if y % 3 else DRIFT[0])
    s.set(11, 41, DRIFT[1]); s.set(10, 43, DRIFT[2])
    # the cork pommel
    s.rect(9, 46, 13, 47, CORK[1]); s.rect(9, 46, 13, 46, CORK[2]); s.set(13, 47, CORK[0]); s.set(11, 47, CORK[0]); s.set(10, 46, '#E8B880')
    s.grip = (11, 41); s.guard_y = 37
    s.outline()
    return s


# ------------------------------------------------------------------ RARE: THE NARWHAL RAPIER (the open blue sea: a whale's spiral tusk on a blue-steel cup hilt)
def rare_v1():
    IV = ['#4E5878', '#8C94B0', '#CFC8B4', '#EFE6CC', '#FFFBEE']
    BL = ['#0E2350', '#1C4C9A', '#2F78D8', '#4AA0FF', '#A8D4FF', '#E6F3FF']
    s = Sprite(25, 52, '#0A1430')
    # the tusk: a left-hand spiral, 1 px at the tip, 3 px at the base, grooves wind up it
    for y in range(1, 37):
        w = 1 if y < 9 else 2 if y < 22 else 3
        x0 = 12 - (w - 1) // 2 if w != 2 else 12
        for i in range(w):
            x = x0 + i if w != 2 else 11 + i
            k = (y * 2 + (x - 11) * 3) % 6
            c = IV[3] if k in (0, 1) else IV[2] if k in (2, 3) else IV[1]
            if i == 0 and w > 1 and c == IV[2]: c = IV[3]
            s.set(x, y, c)
        if w >= 2 and (y * 2) % 6 == 4: s.set(x0 + w - 1 if w != 2 else 12, y, BL[3])   # the groove holds the sea's blue
    s.set(12, 1, IV[4]); s.set(12, 2, IV[4]); s.set(11, 24, IV[4]); s.set(11, 30, IV[4]); s.set(12, 12, IV[4])
    # the cup: a blue-steel dome, convex toward the blade
    for y in range(37, 42):
        r = [3, 4.6, 5.6, 6.3, 6.6][y - 37]
        for x in range(int(12 - r), int(12 + r) + 1):
            c = BL[2]
            if x < 12 - r + 1.5: c = BL[4]
            elif x > 12 + r - 1.5: c = BL[1]
            elif y == 37 or (x - 12) < -1 and y < 39: c = BL[3]
            s.set(x, y, c)
    s.set(9, 38, BL[5]); s.set(10, 37, BL[4]); s.rect(7, 41, 17, 41, BL[1]); s.set(6, 41, BL[2])
    s.set(12, 39, BL[5], True); s.set(11, 39, BL[4]); s.set(13, 39, BL[3]); s.set(12, 38, BL[4]); s.set(12, 40, BL[2])   # a sea pearl set in the cup
    # quillons ending in scrolls (a curl of a wave at each end)
    s.rect(4, 42, 20, 42, BL[3]); s.rect(4, 43, 20, 43, BL[1]); s.set(4, 42, BL[4])
    for (x, y, c) in [(3, 41, BL[3]), (3, 40, BL[4]), (4, 39, BL[3]), (5, 40, BL[1]), (21, 43, BL[2]), (22, 44, BL[2]), (22, 45, BL[1]), (21, 46, BL[1])]: s.set(x, y, c)
    # the knuckle bow sweeping down on the right to the pommel
    for (x, y) in [(17, 44), (17, 45), (18, 46), (18, 47), (17, 48), (16, 49)]: s.set(x, y, BL[2]); s.set(x + 1 if y < 48 else x, y if y < 48 else y + 0, BL[1] if y < 48 else BL[2])
    # the grip: silver wire wound on blue
    for y in range(44, 49):
        s.set(11, y, BL[4] if y % 2 else BL[2]); s.set(12, y, BL[3] if y % 2 else BL[1]); s.set(13, y, BL[1] if y % 2 else BL[0])
    # the pearl pommel
    s.rect(11, 49, 14, 50, BL[2]); s.set(11, 49, BL[5]); s.set(12, 49, BL[4]); s.set(14, 50, BL[0]); s.set(13, 50, BL[1])
    s.grip = (12, 46); s.guard_y = 42
    s.outline()
    return s


# ------------------------------------------------------------------ EPIC: THE ANCHORFALL (gravity, the drop, the deep pull down: an anchor forged in storm-iron, its lightning trapped in the seams)
def epic_v1():
    IR = ['#1E1428', '#3A2C4A', '#5C4A70', '#8A76A0', '#C4B4D8']
    P = ['#2A0E46', '#5A20A0', '#B060FF', '#DCB4FF', '#F6EAFF']
    s = Sprite(25, 53, '#120A1C')
    # the crown spike (the crown of an anchor held ring-down)
    for y in range(1, 9):
        w = 1 if y < 3 else 2 if y < 6 else 3
        for i in range(w): s.set(12 - (w - 1) // 2 + i if w != 2 else 12 + i - (1 if w == 2 else 0), y, IR[3] if i == 0 else IR[2])
    s.set(12, 1, IR[4])
    # the arms: a heavy crescent hanging from the crown, flukes at both ends
    for a10 in range(0, 181, 3):
        a = math.radians(a10)
        for rr in (7.0, 7.8, 8.6):
            x = 12 + math.cos(a) * rr * 1.08; y = 8 + math.sin(a) * rr * 0.92
            s.set(x, y, IR[2] if rr > 8 else IR[3] if rr < 7.4 else IR[2])
    # shade the underside of the arms darker, the top light
    for (x, y) in list(s.p):
        if y > 8 and s.has(x, y - 1) and not s.has(x, y + 1): s.set(x, y, IR[1])
    # the flukes: broad arrow-heads at both arm tips (pointing up and out)
    for sgn in (-1, 1):
        cx = 12 + sgn * 8.7
        s.poly([(cx - 2.6, 9.5), (cx + 2.6, 9.5), (cx + sgn * 2.2, 4.5), (cx, 1.8), (cx - sgn * 0.8, 4.5)], IR[2])
        for y in range(2, 10):
            xs = [x for x in range(25) if s.has(x, y) and abs(x - cx) < 3.2]
            if xs: s.set(min(xs), y, IR[3]); s.set(max(xs), y, IR[1])
        s.set(cx, 2, IR[4])
    # the shank
    for y in range(9, 41): s.set(11, y, IR[3]); s.set(12, y, IR[2]); s.set(13, y, IR[1])
    s.set(11, 9, IR[4])
    # trapped lightning: a zigzag of violet fire inside the shank and both arms (emissive)
    zig = [(12, 10), (12, 11), (11, 12), (11, 13), (12, 14), (13, 15), (12, 16), (12, 17), (11, 18), (12, 19), (13, 20), (13, 21), (12, 22), (11, 23), (11, 24), (12, 25), (12, 26), (13, 27), (12, 28), (11, 29), (12, 30), (12, 31)]
    for i, (x, y) in enumerate(zig): s.set(x, y, P[3] if i % 3 else P[4], True)
    for sgn in (-1, 1):
        for i, a10 in enumerate(range(20, 170, 12)):
            a = math.radians(a10 if sgn > 0 else 180 - a10)
            x = 12 + math.cos(a) * 7.8 * 1.08; y = 8 + math.sin(a) * 7.8 * 0.92
            if a10 < 90: s.set(x, y, P[2] if i % 2 else P[3], True)
        s.set(12 + sgn * 8.7, 6, P[3], True); s.set(12 + sgn * 8.7, 5, P[4], True)
    # the chain, wound twice around the shank, falling
    for i, y in enumerate(range(13, 36, 3)):
        x = 10 if i % 2 else 14
        s.set(x, y, IR[3]); s.set(x, y + 1, IR[2]); s.set(x + (1 if x == 14 else -1), y + 1, IR[1])
    # the stock: the anchor's crossbar, the guard, with ball ends
    s.rect(5, 41, 19, 42, IR[2]); s.rect(5, 41, 19, 41, IR[3]); s.set(19, 42, IR[1])
    s.disc(4.5, 41.5, 1.2, IR[3]); s.disc(19.5, 41.5, 1.2, IR[2]); s.set(4, 41, IR[4]); s.set(5, 41, P[3], True); s.set(19, 41, P[3], True)
    s.set(12, 41, P[4], True); s.set(11, 41, P[3], True)
    # the grip, chain-wrapped
    for y in range(43, 49): s.set(11, y, IR[3] if y % 2 else IR[2]); s.set(12, y, IR[2]); s.set(13, y, IR[1] if y % 2 else IR[0])
    # the ring (the pommel)
    for (x, y) in [(11, 49), (12, 49), (13, 49), (10, 50), (14, 50), (10, 51), (14, 51), (11, 52), (12, 52), (13, 52)]: s.set(x, y, IR[2])
    s.set(11, 49, IR[4]); s.set(10, 50, IR[3]); s.set(13, 52, IR[1]); s.set(14, 51, IR[1])
    s.grip = (12, 46); s.guard_y = 41
    s.outline()
    return s


# ------------------------------------------------------------------ LEGENDARY: THE NOONBLADE (the sky at noon: a blade of sunlight in a gold sun guard)
def legendary_v1():
    GO = ['#5A2A0A', '#9A5410', '#D88E1C', '#FFD23C', '#FFEE96', '#FFFBE0']
    LE = ['#4A1A10', '#7A2E18', '#A84A24']
    s = Sprite(25, 54, '#2A1404')
    # the blade: broad, flaring toward the point like a sun ray
    pts = [(9.6, 37), (9.6, 30), (8.6, 12), (8.6, 8), (12.5, 1.5), (16.4, 8), (16.4, 12), (15.4, 30), (15.4, 37)]
    s.poly(pts, GO[3])
    for y in range(2, 37):
        xs = [x for x in range(25) if s.has(x, y)]
        if not xs: continue
        xl, xr = min(xs), max(xs)
        s.set(xl, y, GO[4]); s.set(xr, y, GO[2])
        if xr - xl >= 4: s.set(xr - 1, y, GO[3]); s.set(xl + 1, y, GO[4] if y % 6 else GO[5])
    # the light inside: a beam runs the length (emissive), in two tones
    for y in range(4, 36):
        s.set(12, y, GO[5], True)
        if 7 < y < 33: s.set(13, y, GO[4], True)
    s.set(12, 2, GO[5], True); s.set(12, 3, GO[5], True)
    # the sun guard: a disc with eight rays, long and short
    for k in range(8):
        a = k * math.pi / 4 + math.pi / 8; L = 7.4 if k % 2 == 0 else 6.0
        for rr in [x * 0.5 for x in range(9, int(L * 2) + 1)]:
            x = 12 + math.cos(a) * rr; y = 40 + math.sin(a) * rr
            s.set(x, y, GO[2] if math.sin(a) > 0.2 else GO[3])
    s.disc(12, 40, 3.6, GO[3])
    for (x, y) in list(s.p):
        d = math.hypot(x - 12, y - 40)
        if d < 4.2:
            if d > 3: s.set(x, y, GO[2] if (x - 12) + (y - 40) > 0 else GO[4])
            elif d < 1.6: s.set(x, y, GO[5], True)
            else: s.set(x, y, GO[4], True)
    s.set(11, 39, '#FFFFFF', True) if False else None
    # the grip, red leather; the pommel, a small sun
    for y in range(45, 51): s.set(11, y, LE[2] if y % 2 else LE[1]); s.set(12, y, LE[1]); s.set(13, y, LE[0] if y % 2 else LE[1])
    s.disc(12, 51.4, 1.4, GO[3]); s.set(11, 51, GO[4]); s.set(12, 51, GO[5], True); s.set(13, 52, GO[2])
    s.grip = (12, 47); s.guard_y = 43
    s.outline()
    return s


# ------------------------------------------------------------------ MYTHICAL v1: THE KRAKEN'S OATH (the sea at night: a living kraken arm, its suckers lit red)
SK = ['#120A20', '#24123A', '#3C1E56', '#5C2E78', '#8A4A9C']
SU = ['#7A0A2E', '#FF2E63', '#FF8AA8', '#FFD6E0']

def mythical_v1():
    s = Sprite(25, 56, '#07030C')
    def cx(y): return 12 + 2.4 * math.sin((y - 6) / 8.5)
    def wd(y): return 1.2 + 4.2 * ((y - 3) / 36.0) ** 0.9
    for y in range(3, 40):
        c0 = cx(y); w = wd(y)
        for x in range(int(c0 - w / 2 - 1), int(c0 + w / 2 + 2)):
            if abs(x + 0.5 - (c0 + 0.5)) <= w / 2: s.set(x, y, SK[2])
    # the tip curls back on itself (a tentacle tip, left)
    for (x, y) in [(12, 2), (11, 1), (10, 1), (9, 2), (9, 3), (10, 4)]: s.set(x, y, SK[3])
    # shading: lit back (left), dark belly (right)
    for y in range(1, 40):
        xs = [x for x in range(25) if s.has(x, y)]
        if not xs: continue
        xl, xr = min(xs), max(xs)
        s.set(xl, y, SK[4] if y > 4 else SK[3])
        if xr - xl >= 2: s.set(xr, y, SK[1])
        if xr - xl >= 4: s.set(xl + 1, y, SK[3])
    # the suckers along the belly: rings of red light, big near the guard, small near the tip
    for y in range(7, 39, 3):
        xs = [x for x in range(25) if s.has(x, y)]; xr = max(xs)
        big = y > 20
        s.set(xr + 1, y, SU[1], True); s.set(xr, y, SU[2], True)
        if big: s.set(xr + 1, y + 1, SU[0], True); s.set(xr, y + 1, SU[1], True); s.set(xr + 1, y - 1, SU[1], True)
        if y > 30: s.set(xr - 1, y, SU[3], True)
    for (x, y) in [(11, 14), (13, 24), (12, 33), (10, 20)]: s.set(x, y, SK[3])
    # the guard: two arms curling outward into spirals, cradling the eye
    for sgn in (-1, 1):
        ox = 12 + sgn * 6; oy = 41
        for i in range(30):
            a = i * 0.36; r = 3.2 - i * 0.095
            if r < 0.6: break
            x = ox + sgn * math.cos(a) * r; y = oy - math.sin(a) * r
            s.set(x, y, SK[3] if math.sin(a) > 0 else SK[2])
        for (x, y) in [(12 + sgn * 3, 42), (12 + sgn * 4, 43), (12 + sgn * 2, 43)]: s.set(x, y, SK[2])
        s.set(12 + sgn * 8, 42, SU[1], True); s.set(12 + sgn * 6, 44, SU[1], True)
    # THE EYE: the kraken's red eye set in the guard
    s.disc(12, 41.5, 2.6, SU[1], True)
    for (x, y) in list(s.p):
        if math.hypot(x - 12, y - 41.5) < 3.0 and s.p[(x, y)] == SU[1]:
            if (x - 12) + (y - 41.5) > 1.5: s.set(x, y, SU[0], True)
    s.set(12, 40, '#0A0208'); s.set(12, 41, '#0A0208'); s.set(12, 42, '#0A0208'); s.set(12, 43, SU[0], True)   # the slit
    s.set(11, 40, SU[3], True); s.set(13, 42, SU[2], True); s.set(11, 39, SU[2], True)
    # the grip: dark wrap with red bands; the pommel a coiled tip
    for y in range(46, 52): s.set(11, y, SK[3] if y % 3 else SU[0]); s.set(12, y, SK[2] if y % 3 else SU[1]); s.set(13, y, SK[1])
    for (x, y, c) in [(12, 52, SK[3]), (13, 52, SK[2]), (13, 53, SK[2]), (12, 54, SK[2]), (11, 53, SK[3]), (12, 53, SU[1])]: s.set(x, y, c, c == SU[1])
    s.grip = (12, 48); s.guard_y = 44
    s.outline()
    return s


def mythical_v2():
    """THE MOONTIDE: a straight blade with the night sea inside it (stars, a red moon, its reflection), kraken arms wrapping the base."""
    s = Sprite(25, 56, '#07030C')
    BONE = ['#6A5A70', '#A898B0', '#E0D4E0']
    NIGHT = ['#0A0614', '#160C28', '#24123C', '#3A1A50']
    pts = [(9.5, 40), (9.5, 8), (12.5, 2), (15.5, 8), (15.5, 40)]
    s.poly(pts, NIGHT[1])
    for y in range(2, 40):
        xs = [x for x in range(25) if s.has(x, y)]; xl, xr = min(xs), max(xs)
        s.set(xl, y, BONE[2] if y % 9 else BONE[1]); s.set(xr, y, BONE[0])
        for x in range(xl + 1, xr):
            s.set(x, y, NIGHT[0] if y < 12 else NIGHT[1] if y < 22 else NIGHT[2] if y < 26 else NIGHT[3] if y % 2 else NIGHT[2])
    for (x, y) in [(12, 6), (13, 10), (11, 15), (14, 18)]: s.set(x, y, '#FFD6E0', True)
    s.disc(12.5, 20, 1.6, SU[1], True); s.set(12, 19, SU[3], True)
    s.rect(11, 25, 14, 25, '#3A1A50')
    for y in range(27, 39, 2): s.set(12 + (y % 3) - 1, y, SU[1], True); s.set(13, y, SU[0], True)
    for sgn in (-1, 1):
        for i, (dx, dy) in enumerate([(4, 44), (5, 43), (5, 42), (4, 41), (3, 40), (3, 39), (4, 38), (4, 37), (3, 36)]):
            s.set(12 + sgn * dx - (0 if sgn > 0 else -1), dy, SK[3] if i % 2 else SK[2])
        s.set(12 + sgn * 4, 40, SU[1], True); s.set(12 + sgn * 5, 43, SU[1], True)
    s.rect(9, 41, 16, 43, SK[2]); s.rect(9, 41, 16, 41, SK[3])
    for y in range(44, 51): s.set(11, y, SK[3] if y % 3 else SU[0]); s.set(12, y, SK[2]); s.set(13, y, SK[1])
    s.disc(12, 51.5, 1.4, SU[1], True); s.set(11, 51, SU[3], True)
    s.grip = (12, 47); s.guard_y = 43
    s.outline()
    return s


# ------------------------------------------------------------------ CALAMITY v1: THE MAELSTROM, FROZEN (the abyss: a whirlpool frozen mid-turn into a blade; the deep's lights inside)
NV = ['#05081A', '#0B1026', '#142048', '#1E3466']
TL = ['#0C5C60', '#12968E', '#19D3C5', '#7CEFE2']
FM = '#E8FFF9'

def calamity_v1():
    s = Sprite(27, 57, '#02040E')
    C = 13
    def wd(y): return 1 + 7.6 * ((y - 2) / 38.0) ** 0.85
    for y in range(2, 41):
        w = wd(y)
        for x in range(27):
            if abs(x + 0.5 - (C + 0.5)) <= w / 2:
                band = math.floor((y + (x - C) * 1.25) / 4.0)
                c = NV[1] if band % 2 else NV[2]
                frac = ((y + (x - C) * 1.25) / 4.0) % 1.0
                if band % 2 == 0 and frac > 0.72: c = TL[1]
                if band % 2 == 0 and frac > 0.9: c = TL[2]
                s.set(x, y, c)
    # the frozen crests: waves breaking OFF the blade, alternating sides, curling up with foam caps
    for i, y in enumerate(range(10, 40, 6)):
        sgn = -1 if i % 2 else 1; w = wd(y); ex = C + sgn * (w / 2 + 0.5)
        L = 2 + (y > 24) + (y > 32)
        for k in range(L + 1):
            s.set(ex + sgn * k, y - k * 0.7, TL[2] if k < L else TL[3])
            s.set(ex + sgn * k, y - k * 0.7 + 1, TL[1])
        s.set(ex + sgn * (L + 1), y - L * 0.7 - 1, FM); s.set(ex + sgn * L, y - L * 0.7 - 1, FM)
    # the edges: ice catching light (left), deep shadow (right)
    for y in range(2, 41):
        xs = [x for x in range(27) if s.has(x, y) and abs(x - C) <= wd(y) / 2 + 0.6]
        if xs:
            if s.p[(min(xs), y)] in NV: s.set(min(xs), y, TL[2])
            if s.p[(max(xs), y)] in (TL[1], TL[2]): s.set(max(xs), y, NV[3])
    s.set(C, 1, FM); s.set(C, 2, FM); s.set(C, 3, TL[3])
    # the deep's lights, drifting inside the dark bands (emissive)
    for (x, y) in [(13, 12), (12, 18), (14, 24), (12, 29), (15, 33), (11, 36), (13, 38)]:
        if s.has(x, y) and s.p[(x, y)] in NV: s.set(x, y, TL[3], True)
    # THE EYE OF THE MAELSTROM: the guard is a whirlpool seen from above
    gx, gy, R0 = C, 44.5, 5.6
    for y in range(int(gy - R0 - 1), int(gy + R0 + 2)):
        for x in range(int(C - R0 * 1.25 - 1), int(C + R0 * 1.25 + 2)):
            dx, dy = (x - gx) / 1.25, (y - gy)
            d = math.hypot(dx, dy)
            if d > R0: continue
            a = math.atan2(dy, dx); sp = (a / (2 * math.pi) * 3 + math.log(d + 0.6) * 1.35) % 1.0
            c = NV[1] if sp < 0.38 else NV[2] if sp < 0.62 else TL[1] if sp < 0.82 else TL[2]
            if d < 1.3: c = NV[0]
            elif d > R0 - 0.9: c = TL[2] if dy < 0 else TL[1]
            s.set(x, y, c, d < 1.3)
    for (x, y) in [(C - 6, 41), (C + 7, 43), (C - 7, 47), (C + 6, 48), (C - 3, 39), (C + 4, 39)]: s.set(x, y, FM)
    s.set(C, 44, TL[2], True); s.set(C - 1, 44, TL[3], True)
    # the grip: navy wrap bound in teal; the pommel an ice shard pointing down
    for y in range(51, 55): s.set(C - 1, y, TL[1] if y % 2 else NV[3]); s.set(C, y, NV[2] if y % 2 else TL[0]); s.set(C + 1, y, NV[1])
    s.set(C, 55, TL[2]); s.set(C - 1, 55, TL[3]); s.set(C + 1, 55, TL[1]); s.set(C, 56, FM)
    s.grip = (C, 52); s.guard_y = 49
    s.outline()
    return s


def calamity_v2():
    """THE DEEP WITHIN: a crystal greatsword of frozen sea; its middle is a window into the abyss."""
    s = Sprite(27, 57, '#02040E')
    C = 13
    pts = [(9, 44), (8, 20), (9, 9), (13.5, 1), (18, 9), (19, 20), (18, 44)]
    s.poly(pts, TL[1])
    for y in range(1, 45):
        xs = [x for x in range(27) if s.has(x, y)]
        if not xs: continue
        xl, xr = min(xs), max(xs)
        for x in range(xl, xr + 1):
            if x <= xl + 1: c = TL[3] if x == xl else TL[2]
            elif x >= xr - 1: c = TL[0] if x == xr else TL[1]
            else:
                c = NV[1] if y > 6 else TL[2]
                if y > 6 and (x == xl + 2 or x == xr - 2): c = NV[3]
            s.set(x, y, c)
        if y % 5 == 0 and y < 42: s.set(xl - 1, y, TL[3]); s.set(xr + 1, y + 1, TL[1])
    for (x, y) in [(13, 12), (12, 19), (15, 23), (13, 30), (11, 35), (14, 39)]: s.set(x, y, TL[3], True)
    for (x, y) in [(12, 27), (13, 27), (14, 27), (15, 26), (11, 26)]: s.set(x, y, NV[3])
    s.set(13, 1, FM); s.set(13, 2, FM)
    for sgn in (-1, 1):
        for k, (dx, dy, c) in enumerate([(6, 45, TL[1]), (7, 44, TL[2]), (8, 43, TL[2]), (9, 43, TL[3]), (10, 44, FM), (10, 45, TL[3]), (9, 46, TL[1]), (5, 46, TL[1]), (6, 46, NV[3]), (7, 46, TL[1]), (8, 46, TL[1])]):
            s.set(C + sgn * dx, dy, c)
    s.rect(C - 5, 45, C + 5, 47, NV[2]); s.rect(C - 5, 45, C + 5, 45, TL[2]); s.set(C, 46, TL[3], True)
    for y in range(48, 54): s.set(C - 1, y, TL[1] if y % 2 else NV[3]); s.set(C, y, NV[2]); s.set(C + 1, y, NV[1])
    s.set(C, 54, TL[2]); s.set(C, 55, FM)
    s.grip = (C, 50); s.guard_y = 46
    s.outline()
    return s


# ================================================================== ROUND 2 of my own drawing (after looking at s1.png at pose size)
def uncommon():
    """v2: the glass is FACETED (knapped like flint, flat planes catching light), the guard is the bottle's own lip."""
    G = ['#0F3A2A', '#17603A', '#2E9A4E', '#5CE06A', '#A6F49A', '#E4FFD6']
    DRIFT = ['#4A3A34', '#7A6658', '#A8968A', '#CEC2B4']
    TW = ['#6A4A2A', '#A07A44', '#D0AE6C']
    CORK = ['#6E4426', '#A86E3C', '#D49A5E']
    s = Sprite(25, 50, '#0C2216')
    pts = [(9, 35), (9, 10), (10.5, 6), (13, 3), (16, 1.2), (18, 3.5), (18.2, 12), (17, 22), (15.4, 30), (14.4, 35)]
    s.poly(pts, G[3])
    def fid(x, y): return math.floor((y + (x - 9) * 1.7) / 6.0)
    for (x, y) in list(s.p):
        f = fid(x, y); c = [G[3], G[2], G[3], G[4]][f % 4]
        if fid(x, y + 1) != f and s.has(x, y + 1): c = G[4] if f % 2 else G[5]
        s.set(x, y, c)
    for y in range(1, 36):
        xs = [x for x in range(25) if s.has(x, y)]
        if not xs: continue
        xl, xr = min(xs), max(xs)
        s.set(xl, y, G[1]); s.set(xl + 1, y, G[2] if s.p[(xl + 1, y)] != G[5] else G[4])
        if y % 4 == 1 and y > 5: s.p.pop((xr, y), None); s.set(xr - 1, y, G[4])
        else: s.set(xr, y, G[4] if y % 4 != 0 else G[5])
    for (x, y) in [(12, 27), (14, 14), (13, 8), (11, 20), (16, 5)]: s.set(x, y, G[5], True)
    # the bottle's lip: a thick round glass collar, the blade grows out of the bottle
    s.rect(8, 36, 16, 37, G[2]); s.rect(8, 36, 16, 36, G[4]); s.set(8, 36, G[5]); s.set(16, 37, G[1]); s.set(9, 36, G[5])
    s.rect(9, 38, 15, 38, G[1]); s.set(10, 38, G[3])
    # twine knotted under the lip, a cowrie threaded on it
    for x in range(10, 15): s.set(x, 39, TW[1] if x % 2 else TW[2])
    for (x, y, c) in [(15, 39, TW[1]), (16, 40, TW[0]), (16, 41, TW[1])]: s.set(x, y, c)
    s.rect(16, 42, 17, 43, '#E8DCC4'); s.set(17, 43, '#B8A488'); s.set(16, 42, '#FFF6E4'); s.set(17, 42, '#8A6A50')
    for y in range(40, 47):
        s.set(10, y, DRIFT[3] if y % 5 else DRIFT[2]); s.set(11, y, DRIFT[2]); s.set(12, y, DRIFT[1] if y % 3 else DRIFT[0])
    s.rect(9, 47, 13, 48, CORK[1]); s.rect(9, 47, 13, 47, CORK[2]); s.set(13, 48, CORK[0]); s.set(11, 48, CORK[0]); s.set(10, 47, '#E8B880')
    s.grip = (11, 43); s.guard_y = 38
    s.outline()
    return s


def rare():
    """v2: a thicker spiral tusk with clear grooves; the cup is a blue SCALLOP SHELL (ribs and a scalloped rim)."""
    IV = ['#4E5878', '#8C94B0', '#CFC8B4', '#EFE6CC', '#FFFBEE']
    BL = ['#0E2350', '#1C4C9A', '#2F78D8', '#4AA0FF', '#A8D4FF', '#E6F3FF']
    s = Sprite(25, 53, '#0A1430')
    for y in range(1, 37):
        w = 1 if y < 5 else 2 if y < 15 else 3 if y < 27 else 4
        xl = 12 - (w - 1) // 2 - (1 if w == 4 else 0) + (0 if w != 2 else 0)
        for i in range(w):
            x = xl + i; k = (y + (x - 10) * 1) % 4
            c = IV[3] if k == 0 else IV[2] if k == 1 else IV[3] if k == 2 else IV[1]
            if i == 0: c = IV[4] if k in (0, 2) else IV[2]
            if i == w - 1 and w > 1: c = IV[1] if k != 3 else BL[2]
            s.set(x, y, c)
    s.set(12, 1, IV[4])
    # the scallop shell cup: hinge at the bottom, a fan of ribs, a scalloped rim around the tusk's root
    hx, hy = 12, 44
    for y in range(34, 45):
        for x in range(4, 21):
            dx, dy = x - hx, (y - hy) * 1.0
            d = math.hypot(dx, dy * 1.15)
            if dy > 0 or d > 8.2: continue
            a = math.atan2(-dy, dx)                      # 0 (right) .. pi (left)
            if not (0.5 < a < math.pi - 0.5) and d > 2.5: continue   # a FAN (a scallop spreads ~120 deg), not a dome
            rib = int(a / math.pi * 9 + 0.5)
            rimr = 7.4 + 0.8 * abs(math.cos(a * 9 / 2 * 2))
            if d > rimr: continue
            c = BL[3] if rib % 2 == 0 else BL[2]
            if d > rimr - 1.0: c = BL[4] if rib % 2 == 0 else BL[3]
            if dx > 3 and rib % 2: c = BL[1]
            if d < 2.2: c = BL[2]
            s.set(x, y, c)
    for (x, y) in [(9, 38), (8, 40), (10, 36)]: s.set(x, y, BL[5])
    s.rect(9, 44, 15, 44, BL[1]); s.set(8, 44, BL[2]); s.set(16, 44, BL[1])     # the hinge ears
    s.set(12, 41, BL[5], True); s.set(12, 42, BL[4], True); s.set(11, 41, BL[4]); s.set(13, 42, BL[2])  # a sea pearl in the shell
    # the knuckle bow, curling down on the right like a wave lip
    for (x, y, c) in [(17, 44, BL[3]), (18, 45, BL[3]), (18, 46, BL[2]), (18, 47, BL[2]), (18, 48, BL[1]), (17, 49, BL[1]), (16, 50, BL[1])]: s.set(x, y, c)
    for y in range(45, 50):
        s.set(11, y, BL[4] if y % 2 else BL[2]); s.set(12, y, BL[3] if y % 2 else BL[1]); s.set(13, y, BL[1] if y % 2 else BL[0])
    s.disc(12.5, 50.8, 1.3, '#DDEBFF'); s.set(12, 50, '#FFFFFF' if False else BL[5], True); s.set(13, 51, BL[3])
    s.grip = (12, 47); s.guard_y = 43
    s.outline()
    return s


def epic():
    """v2: no centre spike (it read as a trident); the ANCHOR'S CROWN is the head: a wide U of arms with big flukes."""
    IR = ['#1E1428', '#3A2C4A', '#5C4A70', '#8A76A0', '#C4B4D8']
    P = ['#2A0E46', '#5A20A0', '#B060FF', '#DCB4FF', '#F6EAFF']
    s = Sprite(25, 52, '#120A1C')
    CX, CY = 12, 5.5
    for a10 in range(0, 181, 2):
        a = math.radians(a10)
        for rr in (7.2, 7.9, 8.6, 9.3):
            x = CX + math.cos(a) * rr * 1.05; y = CY + math.sin(a) * rr
            s.set(x, y, IR[3] if rr < 7.5 else IR[2] if rr < 9 else IR[1])
    # the flukes: big arrow-heads on the arm tips, pointing up and out
    for sgn in (-1, 1):
        fx = CX + sgn * 8.8
        s.poly([(fx - 3.2, 8.5), (fx + 3.2, 8.5), (fx + sgn * 0.9, 0.2), (fx + sgn * 0.2, 0.2)], IR[2])
        for y in range(0, 9):
            xs = [x for x in range(25) if s.has(x, y) and abs(x - fx) < 3.6]
            if xs: s.set(min(xs), y, IR[3]); s.set(max(xs), y, IR[1])
        s.set(fx + sgn * 0.5, 1, IR[4])
    # the crown: a heavy knot where the arms meet the shank
    s.rect(10, 13, 14, 16, IR[2]); s.rect(10, 13, 14, 13, IR[3]); s.set(10, 14, IR[3]); s.set(14, 16, IR[1]); s.set(11, 13, IR[4])
    for y in range(17, 41): s.set(11, y, IR[3]); s.set(12, y, IR[2]); s.set(13, y, IR[1])
    # trapped lightning, violet, in the arms and down the shank (emissive)
    for i, a10 in enumerate(range(8, 173, 9)):
        a = math.radians(a10); rr = 8.25 + (0.7 if i % 3 == 1 else 0)
        s.set(CX + math.cos(a) * rr * 1.05, CY + math.sin(a) * rr, P[3] if i % 2 else P[2], True)
    for sgn in (-1, 1):
        fx = CX + sgn * 8.8
        for (dx, y) in [(0, 6), (0, 5), (sgn, 4), (sgn, 3)]: s.set(fx + dx, y, P[3] if y != 3 else P[4], True)
    zig = [(12, 14), (12, 15), (11, 16), (12, 17), (13, 18), (12, 19), (12, 20), (11, 21), (12, 22), (13, 23), (13, 24), (12, 25), (11, 26), (12, 27), (13, 28), (12, 29), (12, 30), (11, 31), (12, 32)]
    for i, (x, y) in enumerate(zig): s.set(x, y, P[3] if i % 3 else P[4], True)
    # the chain, wound down the shank
    for i, y in enumerate(range(19, 39, 3)):
        x = 10 if i % 2 else 14
        s.set(x, y, IR[3]); s.set(x, y + 1, IR[2]); s.set(x + (1 if x == 14 else -1), y + 1, IR[1])
    s.rect(5, 41, 19, 42, IR[2]); s.rect(5, 41, 19, 41, IR[3]); s.set(19, 42, IR[1])
    s.disc(4.5, 41.5, 1.2, IR[3]); s.disc(19.5, 41.5, 1.2, IR[2]); s.set(4, 41, IR[4]); s.set(12, 41, P[4], True); s.set(11, 41, P[3], True); s.set(13, 41, P[3], True)
    for y in range(43, 48): s.set(11, y, IR[3] if y % 2 else IR[2]); s.set(12, y, IR[2]); s.set(13, y, IR[1] if y % 2 else IR[0])
    for (x, y) in [(11, 48), (12, 48), (13, 48), (10, 49), (14, 49), (10, 50), (14, 50), (11, 51), (12, 51), (13, 51)]: s.set(x, y, IR[2])
    s.set(11, 48, IR[4]); s.set(10, 49, IR[3]); s.set(13, 51, IR[1]); s.set(14, 50, IR[1])
    s.grip = (12, 45); s.guard_y = 40
    s.outline()
    return s


def legendary():
    """v2: a broad blade of sunlight with ray-notches, held in a WINGED SUN (the sky's emblem)."""
    GO = ['#5A2A0A', '#9A5410', '#D88E1C', '#FFD23C', '#FFEE96', '#FFFBE0']
    LE = ['#4A1A10', '#7A2E18', '#A84A24']
    FE = ['#7A4A12', '#C88A28', '#F4C850', '#FFF0B8']
    s = Sprite(29, 54, '#2A1404')
    C = 14
    pts = [(C - 3, 37), (C - 3, 30), (C - 3.8, 12), (C - 3.8, 8), (C + 0.5, 0.8), (C + 4.8, 8), (C + 4.8, 12), (C + 4, 30), (C + 4, 37)]
    s.poly(pts, GO[3])
    for y in ():     # (v2 had ray notches here: they read as warts in black; dropped): small sun-ray spurs off both edges, pointing up
        for sgn in (-1, 1):
            xs = [x for x in range(29) if s.has(x, y)]; ex = min(xs) if sgn < 0 else max(xs)
            s.set(ex + sgn, y, GO[3]); s.set(ex + sgn, y - 1, GO[4]); s.set(ex + 2 * sgn, y - 2, GO[4])
    for y in range(1, 37):
        xs = [x for x in range(29) if s.has(x, y) and abs(x - C) < 5]
        if not xs: continue
        xl, xr = min(xs), max(xs)
        s.set(xl, y, GO[4]); s.set(xr, y, GO[2])
        if xr - xl >= 4: s.set(xr - 1, y, GO[3]); s.set(xl + 1, y, GO[4])
    for y in range(3, 36):
        s.set(C, y, GO[5], True)
        if 6 < y < 34: s.set(C + 1, y, GO[4], True); s.set(C - 1, y, GO[4] if y % 4 else GO[5], True)
    s.set(C, 1, GO[5], True); s.set(C, 2, GO[5], True)
    # the wings: three tiers of gold feathers sweeping up from the sun
    for sgn in (-1, 1):
        rows = [(38, 9, -6), (40, 8, -4), (42, 6, -2)]
        for i, (y0, L, rise) in enumerate(rows):
            for k in range(L):
                x = C + sgn * (4 + k); y = y0 + round(rise * k / L)
                s.set(x, y, FE[2] if i == 0 else FE[1] if i == 1 else FE[0])
                s.set(x, y + 1, FE[1] if i == 0 else FE[0])
            s.set(C + sgn * (4 + L), y0 + rise - 1, FE[3])
        for k in range(0, 9, 2): s.set(C + sgn * (5 + k), 38 + round(-6 * (k + 1) / 9) - 1, FE[3])
    # the sun disc and its short rays
    for k in range(8):
        a = k * math.pi / 4 + math.pi / 8
        for rr in (4.3, 5.0, 5.6 if k % 2 == 0 else 5.0):
            s.set(C + math.cos(a) * rr, 40 + math.sin(a) * rr, GO[3] if math.sin(a) < 0.3 else GO[2])
    s.disc(C, 40, 3.5, GO[3])
    for (x, y) in list(s.p):
        d = math.hypot(x - C, y - 40)
        if d < 4.0:
            if d > 2.9: s.set(x, y, GO[2] if (x - C) + (y - 40) > 0 else GO[4])
            elif d < 1.5: s.set(x, y, GO[5], True)
            else: s.set(x, y, GO[4], True)
    for y in range(45, 51): s.set(C - 1, y, LE[2] if y % 2 else LE[1]); s.set(C, y, LE[1]); s.set(C + 1, y, LE[0] if y % 2 else LE[1])
    s.disc(C, 51.4, 1.4, GO[3]); s.set(C - 1, 51, GO[4]); s.set(C, 51, GO[5], True); s.set(C + 1, 52, GO[2])
    s.grip = (C, 47); s.guard_y = 43
    s.outline()
    return s


def calamity_v3():
    """THE MAELSTROM: a wavy kris-blade of water twisted and frozen mid-spin; breaking waves curl off its edges; the guard is the whirlpool's eye."""
    s = Sprite(27, 57, '#02040E')
    C = 13
    def wd(y): return 1.5 + 6.5 * ((y - 2) / 38.0) ** 0.8
    def sway(y): return 1.6 * math.sin(y / 4.2) * min(1, (y - 2) / 8.0)
    for y in range(2, 41):
        w = wd(y); c0 = C + sway(y); xl = c0 - w / 2; xr = c0 + w / 2
        for x in range(27):
            if xl - 0.5 <= x <= xr - 0.5:
                u = (x + 0.5 - xl) / max(0.8, w)
                v = y / 3.4 + u * 1.6 * (1 if math.cos(y / 4.2) > 0 else -1) * 0.8
                st = (v * 1.0) % 2.0
                c = NV[2] if st < 0.9 else NV[1] if st < 1.0 else TL[1] if st < 1.75 else TL[2]
                if u < 0.22: c = TL[2] if st >= 1.0 else NV[3]
                if u > 0.8: c = NV[0] if st < 1.0 else TL[0]
                s.set(x, y, c)
    # breaking waves curling off the edges at each swell (a C that rolls back over), foam on the lip
    for i, y in enumerate(range(9, 40, 5)):
        sgn = 1 if math.sin(y / 4.2) > 0 else -1
        w = wd(y); ex = C + sway(y) + sgn * (w / 2)
        big = 1 if y > 22 else 0
        curl = [(1, 0), (2, -1), (2 + big, -2), (2 + big, -3), (1 + big, -4), (big, -4)]
        for j, (dx, dy) in enumerate(curl): s.set(ex + sgn * dx, y + dy, TL[2] if j < 3 else TL[3])
        s.set(ex + sgn * 1, y - 1, TL[1]); s.set(ex + sgn * (big + 1), y - 3 if big else y - 2, NV[2])
        s.set(ex + sgn * (big), y - 5, FM); s.set(ex + sgn * (1 + big), y - 5, FM)
    s.set(C, 1, FM); s.set(C, 2, FM); s.set(C + 1, 3, TL[3])
    for (x, y) in [(13, 13), (14, 19), (12, 25), (14, 30), (13, 35)]:
        if s.has(x, y) and s.p[(x, y)] in NV: s.set(x, y, TL[3], True)
    gx, gy, R0 = C, 45.0, 5.8
    for y in range(int(gy - R0 - 1), int(gy + R0 + 2)):
        for x in range(int(C - R0 * 1.3 - 1), int(C + R0 * 1.3 + 2)):
            dx, dy = (x - gx) / 1.3, (y - gy)
            d = math.hypot(dx, dy)
            if d > R0: continue
            a = math.atan2(dy, dx); sp = (a / (2 * math.pi) * 3 + math.log(d + 0.6) * 1.35) % 1.0
            c = NV[1] if sp < 0.38 else NV[2] if sp < 0.6 else TL[1] if sp < 0.8 else TL[2] if sp < 0.93 else FM
            if d < 1.3: c = NV[0]
            elif d > R0 - 0.9: c = TL[2] if dy < 0 else TL[1]
            s.set(x, y, c, d < 1.3 or c == FM)
    for (x, y) in [(C - 8, 42), (C + 8, 44), (C - 7, 49), (C + 7, 48), (C - 4, 39), (C + 5, 40)]: s.set(x, y, FM)
    s.set(C, 45, TL[2], True)
    for y in range(52, 55): s.set(C - 1, y, TL[1] if y % 2 else NV[3]); s.set(C, y, NV[2] if y % 2 else TL[0]); s.set(C + 1, y, NV[1])
    s.set(C, 55, TL[2]); s.set(C - 1, 55, TL[3]); s.set(C + 1, 55, TL[1]); s.set(C, 56, FM)
    s.grip = (C, 53); s.guard_y = 50
    s.outline()
    return s


# ================================================================== ROUND 3 (after s3.png): the anchor, the shell, and a new CALAMITY
def epic3(outline=True):
    """v3: a SHALLOW crescent of thick arms (the real anchor curve) with spade flukes; the stock and the ring at the hand."""
    IR = ['#1E1428', '#3A2C4A', '#5C4A70', '#8A76A0', '#C4B4D8']
    P = ['#2A0E46', '#5A20A0', '#B060FF', '#DCB4FF', '#F6EAFF']
    s = Sprite(27, 52, '#120A1C')
    C = 13; CY = 4.0
    # arms: a shallow ellipse arc, 3 px thick
    for a10 in range(0, 181, 1):
        a = math.radians(a10)
        for k, rr in enumerate((0.0, 0.9, 1.8, 2.6)):
            x = C + math.cos(a) * (9.6 - rr * 0.3); y = CY + math.sin(a) * (6.2 + rr) + 0.5
            s.set(x, y, [IR[3], IR[3], IR[2], IR[1]][k])
    # spade flukes on the tips: a point at the top, barbs flaring out and back
    for sgn in (-1, 1):
        fx = C + sgn * 9.6
        s.poly([(fx, 0), (fx + 2.8, 4.2), (fx + 2.4, 6.4), (fx, 5.0), (fx - 2.4, 6.4), (fx - 2.8, 4.2)], IR[2])
        for y in range(0, 7):
            xs = [x for x in range(27) if s.has(x, y) and abs(x - fx) < 3.4]
            if xs: s.set(min(xs), y, IR[3]); s.set(max(xs), y, IR[1])
        s.set(fx, 1, IR[4]); s.set(fx, 2, P[3], True); s.set(fx, 3, P[2], True)
    # the crown knob where arms meet the shank
    s.rect(C - 2, 11, C + 2, 14, IR[2]); s.rect(C - 2, 11, C + 2, 11, IR[3]); s.set(C - 2, 12, IR[3]); s.set(C + 2, 14, IR[1]); s.set(C - 1, 11, IR[4])
    for y in range(15, 41): s.set(C - 1, y, IR[3]); s.set(C, y, IR[2]); s.set(C + 1, y, IR[1])
    # trapped lightning along the arms and down the shank (emissive)
    for i, a10 in enumerate(range(6, 175, 7)):
        a = math.radians(a10); x = C + math.cos(a) * 9.4; y = CY + math.sin(a) * 7.1 + 0.5 + (1 if i % 3 == 1 else 0) * 0
        s.set(x, y, P[3] if i % 2 else P[2], True)
    zig = [(0, 12), (0, 13), (-1, 14), (0, 15), (1, 16), (0, 17), (0, 18), (-1, 19), (0, 20), (1, 21), (1, 22), (0, 23), (-1, 24), (0, 25), (1, 26), (0, 27), (0, 28), (-1, 29), (0, 30)]
    for i, (dx, y) in enumerate(zig): s.set(C + dx, y, P[3] if i % 3 else P[4], True)
    for i, y in enumerate(range(17, 39, 3)):
        x = C - 2 if i % 2 else C + 2
        s.set(x, y, IR[3]); s.set(x, y + 1, IR[2]); s.set(x + (1 if x > C else -1), y + 1, IR[1])
    s.rect(C - 7, 41, C + 7, 42, IR[2]); s.rect(C - 7, 41, C + 7, 41, IR[3]); s.set(C + 7, 42, IR[1])
    s.disc(C - 7.5, 41.5, 1.2, IR[3]); s.disc(C + 7.5, 41.5, 1.2, IR[2]); s.set(C - 8, 41, IR[4]); s.set(C, 41, P[4], True); s.set(C - 1, 41, P[3], True); s.set(C + 1, 41, P[3], True)
    for y in range(43, 48): s.set(C - 1, y, IR[3] if y % 2 else IR[2]); s.set(C, y, IR[2]); s.set(C + 1, y, IR[1] if y % 2 else IR[0])
    for (dx, y) in [(-1, 48), (0, 48), (1, 48), (-2, 49), (2, 49), (-2, 50), (2, 50), (-1, 51), (0, 51), (1, 51)]: s.set(C + dx, y, IR[2])
    s.set(C - 1, 48, IR[4]); s.set(C - 2, 49, IR[3]); s.set(C + 1, 51, IR[1]); s.set(C + 2, 50, IR[1])
    s.grip = (C, 45); s.guard_y = 40
    if outline: s.outline()
    return s


def rare3():
    """v3: the shell cup gets real RIBS (dark lines fanning from the hinge) and a scalloped rim."""
    s = rare()
    BL = ['#0E2350', '#1C4C9A', '#2F78D8', '#4AA0FF', '#A8D4FF', '#E6F3FF']
    hx, hy = 12, 44
    for (x, y), c in list(s.p.items()):
        if y < 34 or y > 43 or c == s.ink: continue
        dx, dy = x - hx, y - hy
        if dy >= 0: continue
        a = math.atan2(-dy, dx); d = math.hypot(dx, dy * 1.15)
        if d < 2.5 or d > 8.6: continue
        sector = a / math.pi * 10
        if abs(sector - round(sector)) < 0.17 and 0 < round(sector) < 10: s.set(x, y, BL[1])
    return s


def calamity4():
    """v4 THE GREAT WAVE, FROZEN: the blade is one breaking wave of the abyss frozen at its crest. The deep (navy, its lights) runs along
       the spine, the water brightens to teal toward the edge, the crest curls over the tip with foam claws, a hollow under the curl."""
    s = Sprite(29, 57, '#02040E')
    C = 12
    body = [(9, 42), (9, 14), (9.6, 9.5), (11.2, 6.2), (14, 7.5), (15.4, 10.5), (17.6, 12.2), (19.6, 16), (20, 22), (19, 29), (17.4, 35), (15.6, 42)]
    s.poly(body, NV[2])
    def xl(y):
        xs = [x for x in range(29) if s.has(x, y)]; return (min(xs), max(xs)) if xs else (None, None)
    for y in range(5, 43):
        a, b = xl(y)
        if a is None: continue
        for x in range(a, b + 1):
            t = (x - a) / max(1, b - a)
            c = NV[1] if t < 0.22 else NV[2] if t < 0.42 else NV[3] if t < 0.55 else TL[0] if t < 0.68 else TL[1] if t < 0.86 else TL[2]
            if 0.4 < t < 0.92 and (y * 2 + x) % 9 == 0: c = TL[2]          # flow streaks running up the face
            s.set(x, y, c)
        s.set(a, y, NV[3] if y % 6 else TL[1]); s.set(b, y, TL[3])
    # the crest: a thick arc rolling over the tip to the right, its lip hanging down
    cx, cy = 17.0, 7.2
    for a10 in range(150, 400, 2):
        a = math.radians(a10)
        for k, rr in enumerate((3.0, 3.8, 4.6, 5.3)):
            x = cx + math.cos(a) * rr * 1.12; y = cy + math.sin(a) * rr
            inner = k == 0
            c = [NV[3], TL[1], TL[2], TL[3]][k]
            if a10 > 330 and k == 3: c = TL[2]
            s.set(x, y, c)
    for a10 in range(185, 330, 3):     # foam along the top of the crest
        a = math.radians(a10); s.set(cx + math.cos(a) * 5.9 * 1.12, cy + math.sin(a) * 5.9, FM)
    # foam claws hanging from the lip (three fingers), spray beyond
    lip = [(23, 9), (22, 10), (21, 10)]
    for (x, y) in lip: s.set(x, y, TL[3])
    for (x, y) in [(23, 10), (23, 11), (21, 11), (21, 12), (19, 11)]: s.set(x, y, FM)
    for (x, y) in [(25, 6), (26, 9), (24, 13), (14, 0), (21, 0)]: s.set(x, y, FM)
    # frozen: hard ice glints along the face
    for (x, y) in [(19, 17), (18, 26), (17, 33), (20, 21)]: s.set(x, y, FM)
    # the deep's lights along the spine (emissive)
    for (x, y) in [(11, 12), (10, 18), (11, 24), (10, 30), (12, 35), (11, 39)]: s.set(x, y, TL[3], True)
    s.set(11, 21, FM, True)
    # THE EYE OF THE MAELSTROM guard
    gx, gy, R0 = C + 0.5, 45.5, 5.6
    for y in range(int(gy - R0 - 1), int(gy + R0 + 2)):
        for x in range(int(gx - R0 * 1.3 - 1), int(gx + R0 * 1.3 + 2)):
            dx, dy = (x - gx) / 1.3, (y - gy)
            d = math.hypot(dx, dy)
            if d > R0: continue
            an = math.atan2(dy, dx); sp = (an / (2 * math.pi) * 3 + math.log(d + 0.6) * 1.35) % 1.0
            c = NV[1] if sp < 0.38 else NV[2] if sp < 0.6 else TL[1] if sp < 0.8 else TL[2] if sp < 0.93 else FM
            if d < 1.3: c = NV[0]
            elif d > R0 - 0.9: c = TL[2] if dy < 0 else TL[1]
            s.set(x, y, c, d < 1.3 or c == FM)
    for (x, y) in [(gx - 8, 43), (gx + 8, 45), (gx - 7, 50), (gx + 7, 49)]: s.set(x, y, FM)
    s.set(C, 45, TL[2], True)
    for y in range(52, 55): s.set(C - 1, y, TL[1] if y % 2 else NV[3]); s.set(C, y, NV[2] if y % 2 else TL[0]); s.set(C + 1, y, NV[1])
    s.set(C, 55, TL[2]); s.set(C - 1, 55, TL[3]); s.set(C + 1, 55, TL[1]); s.set(C, 56, FM)
    s.grip = (C, 53); s.guard_y = 50
    s.outline()
    return s


def epic4():
    """v4: the anchor icon's own curve: a gentle smile of thick arms (a circle arc, 18 px), arrowhead flukes along the tangent, a pointed crown."""
    IR = ['#1E1428', '#3A2C4A', '#5C4A70', '#8A76A0', '#C4B4D8']
    P = ['#2A0E46', '#5A20A0', '#B060FF', '#DCB4FF', '#F6EAFF']
    s = epic3(outline=False)
    for k in [k for k in s.p if k[1] <= 15]: s.p.pop(k); s.emit.discard(k)
    C = 13; OX, OY, RA = 13.0, -1.5, 12.0
    for a10 in range(30, 151):
        a = math.radians(a10)
        th = 3.2 - 1.2 * abs(a10 - 90) / 60.0
        for j in range(int(th * 2) + 1):
            rr = RA + j * 0.5 - th / 2
            x = OX + math.cos(a) * rr; y = OY + math.sin(a) * rr
            s.set(x, y, IR[3] if j == 0 else IR[1] if j >= int(th * 2) - 0 else IR[2])
    for sgn in (-1, 1):
        a = math.radians(90 - sgn * 60); ex = OX + math.cos(a) * RA; ey = OY + math.sin(a) * RA
        tx, ty = sgn * math.sin(math.radians(60)), -math.cos(math.radians(60))     # tangent, outward and up
        nx, ny = -ty * sgn, tx * sgn
        tip = (ex + tx * 5.0, ey + ty * 5.0 - 1.0)
        b1 = (ex - nx * 3.0 * sgn + tx * 0.4, ey - ny * 3.0 * sgn + ty * 0.4); b2 = (ex + nx * 3.0 * sgn + tx * 0.4, ey + ny * 3.0 * sgn + ty * 0.4)
        s.poly([tip, b1, (ex + tx * 1.6, ey + ty * 1.6), b2], IR[2])
        s.line(tip[0], tip[1], b1[0], b1[1], IR[3]); s.set(tip[0], tip[1], IR[4])
        s.line(ex + tx * 0.5, ey + ty * 0.5, tip[0] - tx * 1.2, tip[1] - ty * 1.2, P[3], True); s.set(tip[0] - tx * 1.2, tip[1] - ty * 1.2, P[4], True)
    s.poly([(C - 2.6, 9.5), (C + 3.6, 9.5), (C + 0.5, 15.5)], IR[2]); s.set(C - 1, 10, IR[4]); s.set(C - 2, 10, IR[3]); s.set(C + 2, 10, IR[1])
    for i, a10 in enumerate(range(36, 146, 7)):
        a = math.radians(a10); s.set(OX + math.cos(a) * RA, OY + math.sin(a) * RA, P[3] if i % 2 else P[2], True)
    for y in range(11, 17): s.set(C, y, P[3] if y % 2 else P[4], True)
    s.outline()
    return s

def epic5():
    """v5 THE BROADSIDE MAUL: EPIC is gravity (b10: the hang, then the slam). A ship's cannon is the hammer head; gravity has let go of
       three cannonballs, which hang above it in a violet field. The anchor (v1-v4) never read: it was a trident, a slingshot, a Y."""
    IR = ['#1A1224', '#34283F', '#544466', '#7E6C94', '#B8A8CE']
    P = ['#2A0E46', '#5A20A0', '#B060FF', '#DCB4FF', '#F6EAFF']
    WOOD = ['#3A2218', '#5E3A24', '#86583A']
    s = Sprite(27, 52, '#100A18')
    C = 13
    # the barrel: breech (left, thick) to muzzle (right), side view
    for x in range(4, 23):
        t = (x - 4) / 18.0; half = 4.0 - 1.0 * t
        if x >= 20: half = 4.0                                   # the muzzle swell
        y0 = int(round(16 - half)); y1 = int(round(15 + half))
        for y in range(y0, y1 + 1):
            u = (y - y0) / max(1, y1 - y0)
            c = IR[4] if u < 0.15 else IR[3] if u < 0.4 else IR[2] if u < 0.75 else IR[1]
            s.set(x, y, c)
    for x in (9, 15):                                                    # reinforcing rings, lit violet from inside
        for y in range(11, 21):
            if s.has(x, y): s.set(x, y, P[2] if 12 < y < 19 else P[1], True)
        s.set(x, 12, P[3], True)
    for y in range(12, 20): s.set(20, y, IR[1])
    s.rect(2, 14, 3, 17, IR[2]); s.set(2, 14, IR[3]); s.set(1, 15, IR[2]); s.set(1, 16, IR[1]); s.set(3, 17, IR[1])   # the cascabel knob
    s.set(22, 13, IR[3]); s.set(22, 18, IR[0])
    # the touch-hole, its fuse lit
    s.set(6, 11, IR[3]); s.set(6, 10, P[3], True); s.set(7, 9, P[4], True); s.set(5, 9, P[2], True); s.set(6, 8, P[2], True)
    # three cannonballs hanging where gravity let them go, each underlit violet (emissive rim)
    for (bx, by, r) in [(6.5, 5.0, 2.0), (13.5, 2.4, 2.2), (20.5, 5.6, 1.6)]:
        s.disc(bx, by, r, IR[2])
        for (x, y) in list(s.p):
            d = math.hypot(x - bx, y - by)
            if d <= r + 0.8 and abs(x - bx) <= r + 1 and abs(y - by) <= r + 1 and y < 10:
                if (x - bx) + (y - by) < -r * 0.6: s.set(x, y, IR[4] if d < r * 0.8 else IR[3])
                elif (y - by) > r * 0.45: s.set(x, y, P[2], True)
    # trunnion and shaft
    s.rect(11, 20, 15, 21, IR[2]); s.rect(11, 20, 15, 20, IR[3]); s.set(15, 21, IR[1])
    for y in range(22, 42): s.set(12, y, WOOD[2] if y % 6 else WOOD[1]); s.set(13, y, WOOD[1]); s.set(14, y, WOOD[0] if y % 4 else WOOD[1])
    # an iron strap spiralling down the haft, and the violet crackle running in it
    for i, y in enumerate(range(23, 41, 2)):
        x = 12 + (i % 3); s.set(x, y, IR[3]); s.set(x, y + 1, P[2] if i % 2 else IR[2], i % 2 == 1)
    # the collar and the grip
    s.rect(10, 41, 16, 42, IR[2]); s.rect(10, 41, 16, 41, IR[3]); s.set(16, 42, IR[1]); s.set(13, 41, P[3], True)
    for y in range(43, 48): s.set(12, y, IR[3] if y % 2 else IR[2]); s.set(13, y, IR[2]); s.set(14, y, IR[1] if y % 2 else IR[0])
    s.disc(13, 49.4, 1.6, IR[2]); s.set(12, 48, IR[4]); s.set(12, 49, IR[3]); s.set(14, 50, IR[1]); s.set(13, 50, P[2], True)
    s.grip = (13, 45); s.guard_y = 40
    s.outline()
    return s


def rare4():
    """v4: a THICKER tusk (5 px at the root) with a bold left-hand spiral (ivory / bone / sea-blue groove), on the scallop-shell cup."""
    IV = ['#4E5878', '#8C94B0', '#CFC8B4', '#EFE6CC', '#FFFBEE']
    BL = ['#0E2350', '#1C4C9A', '#2F78D8', '#4AA0FF', '#A8D4FF', '#E6F3FF']
    s = rare3()
    for k in [k for k in s.p if k[1] <= 37]: s.p.pop(k); s.emit.discard(k)
    for y in range(1, 38):
        w = 1 if y < 4 else 2 if y < 11 else 3 if y < 20 else 4 if y < 29 else 5
        xl = 12 - w // 2
        for i in range(w):
            x = xl + i; k = (y + i * 1) % 5
            c = [IV[3], IV[4], IV[3], IV[2], BL[2]][k]
            if i == w - 1 and w > 2: c = [IV[2], IV[2], IV[1], IV[1], BL[1]][k]
            if i == 0 and w > 2 and c == BL[2]: c = BL[3]
            s.set(x, y, c, c == BL[3])
    s.set(12, 1, IV[4]); s.set(12, 2, IV[4])
    # re-close the scallop rim where the tusk root meets it
    for x in range(10, 15): s.set(x, 38, BL[4] if x < 12 else BL[3])
    for k in [k for k, c in s.p.items() if c == s.ink]: s.p.pop(k)
    s.outline()
    return s


WEAPONS = {
    'common': ('THE DECKHAND\'S HOOK', common),
    'uncommon': ('THE SEA-GLASS MACHETE', uncommon),
    'rare': ('THE NARWHAL RAPIER', rare4),
    'epic': ('THE BROADSIDE MAUL', epic5),
    'legendary': ('THE NOONBLADE', legendary),
    'mythical': ('THE KRAKEN\'S OATH', mythical_v1),
    'calamity': ('THE GREAT WAVE, FROZEN', calamity4),
}
ALTS = {'mythical-v2-moontide': mythical_v2, 'calamity-v1-twigs': calamity_v1, 'calamity-v2-deepwithin': calamity_v2, 'calamity-v3-kris': calamity_v3, 'epic-v2-slingshot': epic, 'epic-v3-deepU': epic3, 'epic-v4-smile': epic4, 'rare-v2': rare, 'rare-v3-thin': rare3,
        'uncommon-v1': uncommon_v1, 'rare-v1': rare_v1, 'epic-v1-trident': epic_v1, 'legendary-v1': legendary_v1}

if __name__ == '__main__':
    meta = {}
    for k, (name, fn) in WEAPONS.items():
        s = fn(); s.image().save(os.path.join(OUT, k + '.png')); s.mask().save(os.path.join(OUT, k + '-fill.png'))
        x0, y0, x1, y1 = s.bbox()
        meta[k] = {'name': name, 'w': s.w, 'h': s.h, 'grip': list(s.grip), 'guard_y': s.guard_y, 'bbox': [x0, y0, x1, y1], 'len_art_px': y1 - y0 + 1, 'len_screen_px_at_6': (y1 - y0 + 1) * 6}
    for k, fn in ALTS.items():
        s = fn(); s.image().save(os.path.join(OUT, 'alt', k + '.png')); s.mask().save(os.path.join(OUT, 'alt', k + '-fill.png'))
        x0, y0, x1, y1 = s.bbox(); meta['alt/' + k] = {'w': s.w, 'h': s.h, 'grip': list(s.grip), 'guard_y': s.guard_y, 'bbox': [x0, y0, x1, y1]}
    json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'), indent=1)
    for k, v in meta.items(): print(k, v.get('len_art_px'), v.get('len_screen_px_at_6'), v['bbox'])
