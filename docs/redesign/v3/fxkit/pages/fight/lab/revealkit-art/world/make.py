"""WORLD layers for the chest reveal (artist B, 2026-12-16): the maelstrom seen from above
(CALAMITY), the golden hour (LEGENDARY), the blood night (MYTHICAL) and its woodblock variant.
Run: python3 make.py [maelstrom|golden|blood|woodblock|preview]   (no argument = everything)
All layers are 640x360 art px (shown at 2x). Pixels are computed per pixel (no resampling),
light is quantised into stepped hue-shifted bands, no anti-aliasing.
"""
import json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'creatures'))
from pxkit import *

OUT = HERE
W, H = 640, 360
MAN = []
DECK = os.path.join(HERE, '..', '..', 'chest')


def man(name, file, fw, fh, frames, row, anchor, fps, note, col=0):
    MAN.append(dict(name=name, file=file, frameW=fw, frameH=fh, frames=frames, row=row, col=col, anchor=anchor, fps=fps, note=note))


YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)


def hashf(*a):
    """deterministic hash of integer arrays -> 0..1"""
    h = np.zeros_like(a[0], dtype=np.uint32)
    for i, v in enumerate(a):
        h ^= (np.asarray(v).astype(np.int64) * (73856093 if i == 0 else 19349663 if i == 1 else 83492791)).astype(np.uint32)
        h = (h ^ (h >> 13)) * np.uint32(1274126177)
    return (h & 0xFFFF).astype(np.float32) / 65535.0


# =====================================================================================
# THE MAELSTROM SEEN FROM ABOVE (CALAMITY)
# =====================================================================================
# navy -> teal -> foam, the only colours CALAMITY owns (#0B1026, #19D3C5, #E8FFF9)
MR = ['#02030A', '#05081A', '#0B1026', '#0E1A36', '#102A48', '#0F3E58', '#115A6C', '#14807E', '#17AAA2', '#19D3C5', '#7CF0E0']
FOAMC = '#E8FFF9'
K = 4                     # spiral arms
TWIST = 2.15              # log-spiral tightness
CX, CY = 320, 184         # the eye = the chest's spot (the chest stands on CY)
RINGS = [(0, 62), (62, 132), (132, 218), (218, 318)]   # ring layers (inner -> outer), in maelstrom units
SPEED = [4.0, 2.2, 1.3, 0.7]   # relative angular speed per ring (inner spins fastest)
NFR = 12                  # rotation frames per loop (one loop = 1/K of a turn of the outer ring)


def mael_field(zoom=1.0, phases=(0, 0, 0, 0), t=0, ring_only=None, ox=0.0, oy=0.0):
    """returns RGBA 640x360. zoom = whole maelstrom units per art px inverse (1 = full view).
    phases: rotation angle (rad) per ring. ring_only: draw only ring i (others transparent)."""
    img = new(W, H)
    wx = (XX + 0.5 - CX) / zoom + ox
    wy = (YY + 0.5 - CY) / zoom + oy
    r = np.sqrt(wx * wx + wy * wy) + 1e-3
    th = np.arctan2(wy, wx)
    px = 1.0 / zoom                       # one art px in maelstrom units
    # ragged ring borders (a shear line of foam hides each seam)
    ang = th
    rid = np.full(r.shape, -1, np.int32)
    edges = []
    for i, (r0, r1) in enumerate(RINGS):
        j1 = r1 + 3.0 * np.sin(ang * 7 + i * 1.7) + 2.0 * np.sin(ang * 13 + i)
        j0 = (RINGS[i - 1][1] + 3.0 * np.sin(ang * 7 + (i - 1) * 1.7) + 2.0 * np.sin(ang * 13 + i - 1)) if i else 0
        inside = (r >= j0) & (r < j1)
        rid[inside] = i
        edges.append(j1)
    calm = rid < 0
    phase = np.zeros_like(r)
    for i in range(4):
        phase[rid == i] = phases[i]
    tw = np.where(r < RINGS[0][1], TWIST * 1.9, TWIST)
    s = th - phase + tw * np.log(r / 40.0)              # spiral coordinate
    a = (s * K / (2 * math.pi)) % 1.0                    # 0..1 across one arm period
    # --- the light: the eye glows from below; everything brightens toward the centre
    Lr = np.clip(1.0 - r / 330.0, 0, 1) ** 1.25
    arm = np.clip(np.cos(a * 2 * math.pi), -1, 1) * 0.5 + 0.5
    arm = arm ** 2.0
    front = np.clip(1 - np.abs(a - 0.06) / 0.07, 0, 1)
    v = 0.08 + 0.60 * Lr + 0.30 * arm * (0.3 + Lr) + 0.10 * front * Lr
    # --- the funnel (ring 0): helix walls spiralling down into black
    Rf = RINGS[0][1]
    fun = r < Rf
    fr = np.clip(r / Rf, 0, 1)
    sf = th - phase + 5.5 * np.log(r / 40.0)
    nh = K * max(1, int(round(zoom ** 0.8)))
    hel = 0.5 + 0.5 * np.cos(sf * nh)
    Rc = 7.0
    throat = np.clip(1 - (r - Rc) / (Rf * 0.42), 0, 1) ** 1.4      # the chest's light on the inner walls
    vf = 0.05 + 0.5 * fr ** 1.6 + 0.9 * throat + 0.14 * hel * (0.3 + fr)
    v = np.where(fun, vf, v)
    band = quant(np.clip(v, 0, 1), len(MR))
    paint_ramp(img, ~calm, band, MR)
    lr = np.log(r)
    # --- flow streaks: many thin foam lines along the current, dashed, denser toward the light
    def streaks(kf, off, dens, lenq, colfn, width=1.0):
        sa = (s * kf / (2 * math.pi) + off)
        aa = sa % 1.0
        lane = np.floor(sa).astype(np.int64) % (kf // K)   # K-symmetric -> seamless loops
        seg = np.floor(lr * lenq + hashf(lane + 77, lane) * 3).astype(np.int64)
        hk = hashf(seg + 500, lane)
        lw_ = np.clip(width * px / np.maximum(r * 2 * math.pi / kf, 1e-3), 0, 0.45)
        m = (aa < lw_) & (hk < dens) & ~calm & (r > RINGS[0][1] + 2)
        for c, mm in colfn(m):
            put(img, mm, c)
    dens_main = np.clip(0.15 + 0.75 * Lr + 0.25 * arm, 0, 0.95)
    # broad lanes (teal), then fine foam on top
    zl = max(1, int(round(zoom ** 0.7)))
    streaks(K * 6 * zl, 0.31, dens_main * 0.8, 7, lambda m: [(MR[8], m & (Lr > 0.2)), (MR[5], m & (Lr <= 0.2))], 1.0)
    streaks(K * 11 * zl, 0.07, dens_main * 0.6, 11, lambda m: [(MR[10], m & (Lr > 0.45)), (MR[7], m & (Lr <= 0.45) & (Lr > 0.15)), (MR[4], m & (Lr <= 0.15))], 1.0)
    # the arm fronts: the bright foam crest, long and nearly unbroken
    lw = np.clip(1.6 * px / np.maximum(r * 2 * math.pi / K, 1e-3), 0, 0.2)
    keep = hashf(np.floor(lr * 6).astype(np.int64) + 1000, 0 * np.floor(lr).astype(np.int64)) > 0.15
    crest = (a < lw) & keep & ~calm & (r > 14) & ~fun
    put(img, crest & (Lr > 0.22), FOAMC)
    put(img, crest & (Lr <= 0.22), MR[9])
    wake = (a >= lw) & (a < lw * 3.0) & keep & ~calm & (r > 14) & ~fun
    put(img, wake & (Lr > 0.3), MR[10])
    # breaking foam: clumps that tumble just behind the crest (cells in spiral space)
    ca = np.floor(lr * 40).astype(np.int64)
    cl = hashf(ca + 31, 0 * ca)
    clump = (a >= lw * 0.5) & (a < lw * (2.5 + 3.5 * cl)) & (cl > 0.55) & keep & ~calm & ~fun & (Lr > 0.18)
    put(img, clump, FOAMC)
    put(img, grow(clump, 1) & ~clump & (a < lw * 7) & ~calm & ~fun & (Lr > 0.18), MR[9])
    # funnel helix lines (foam spiralling down)
    hl = fun & ((sf * nh / (2 * math.pi)) % 1.0 < np.clip(1.5 * px * nh / np.maximum(r * 2 * math.pi, 1e-3), 0, 0.3)) & (r > Rc + 1.5)
    hk_ = hashf(np.floor(np.log(r) * 14 * zoom ** 0.5).astype(np.int64), np.floor(sf * nh / (2 * math.pi)).astype(np.int64) % (nh // K)) > 0.3
    put(img, hl & hk_ & ((fr > 0.6) | (throat > 0.45)), FOAMC)
    put(img, hl & hk_ & (fr <= 0.6) & (throat <= 0.45), MR[8])
    nf = K * int(round(3.5 * zoom ** 0.7))
    fl_ = fun & ((sf * nf / (2 * math.pi) + 0.5) % 1.0 < np.clip(1.0 * px * nf / np.maximum(r * 2 * math.pi, 1e-3), 0, 0.4)) & (r > Rc + 1)
    fk = hashf(np.floor(np.log(r) * 22 * zoom ** 0.5).astype(np.int64) + 3, np.floor(sf * nf / (2 * math.pi)).astype(np.int64) % (nf // K)) > 0.45
    put(img, fl_ & fk & (throat > 0.3), MR[10])
    put(img, fl_ & fk & (throat <= 0.3), MR[6])
    # the funnel lip: a bright churning rim where the sea pours over into the eye
    lip = (np.abs(r - Rf * 0.97 - 1.5 * np.sin((th - phase) * 8)) < 1.0 * px + 0.2) & (hashf(np.floor(((th - phase) % (2 * math.pi / K)) * 40).astype(np.int64), np.int64(3) + 0 * np.floor(r).astype(np.int64)) > 0.8) & (zoom < 3)
    put(img, lip & ~calm, FOAMC)
    # --- churn at the ring seams: short foam flecks (no circles)
    for i, e in enumerate(edges[:-1]):
        near = (np.abs(r - e) < 2.5 * px + 0.5) & ~calm
        fl = hashf(np.floor(th * 60).astype(np.int64) + i * 999, np.floor(r * zoom / 2).astype(np.int64)) > 0.93
        put(img, near & fl & (Lr > 0.3), MR[10])
        put(img, near & fl & (Lr <= 0.3), MR[7])
    # the outer edge churns against the calm sea
    oe = edges[-1]
    put(img, (r >= oe - 1.5 * px - 0.5) & (r < oe) & ~calm & ((((th - phases[3]) * 32 / math.pi) % 2.0) < 1.5), MR[7])
    # --- bioluminescent sparks riding the arms (they rotate with their ring, twinkle by t)
    cell_r = np.floor(lr * 26).astype(np.int64)
    cell_s = np.floor(s * K * 6 / (2 * math.pi)).astype(np.int64) % (K * 6)
    hsp = hashf(cell_r, cell_s % 6)
    cx_r = np.exp((cell_r + 0.5) / 26.0)
    cx_s = (cell_s + 0.5) * 2 * math.pi / (K * 6)
    th_c = cx_s + phase - tw * np.log(cx_r / 40.0)
    sx = cx_r * np.cos(th_c); sy = cx_r * np.sin(th_c)
    dd = np.sqrt((wx - sx) ** 2 + (wy - sy) ** 2)
    on = (hsp < 0.22) & ~calm & (r > 18) & (Lr > 0.05)
    tw_ = ((hsp * 97 + t) % 6)
    put(img, on & (dd < 0.75 * px) & (tw_ < 4), MR[10])
    put(img, on & (dd < 1.6 * px) & (tw_ < 1), FOAMC)
    # --- the eye: a black abyss with a ragged pouring rim, the chest's light ringing it
    rc = 7.0 + 0.45 * np.sin((th - phases[0]) * 4 + r * 0.6) + 0.12 * np.sin((th - phases[0]) * 16)
    core = r < rc
    put(img, core, MR[0])
    put(img, (r >= rc) & (r < rc + 1.0 * px + 0.3), FOAMC if zoom >= 4 else MR[9])
    put(img, (r >= rc + 1.0 * px + 0.3) & (r < rc + 2.2 * px + 0.6), MR[9])
    if zoom <= 2.5:
        # far away the chest is a single bright point in the eye (a star with 4 arms)
        d0 = np.abs(wx) + np.abs(wy)
        put(img, r < rc + 2.2 * px + 0.6, MR[8])
        put(img, r < rc * 0.75, MR[9])
        put(img, r < rc * 0.45, MR[10])
        put(img, (np.abs(wx) < 0.6 * px) & (np.abs(wy) < 6.5 * px), MR[10])
        put(img, (np.abs(wy) < 0.6 * px) & (np.abs(wx) < 6.5 * px), MR[10])
        put(img, (np.abs(wx) < 0.6 * px) & (np.abs(wy) < 3.5 * px), FOAMC)
        put(img, (np.abs(wy) < 0.6 * px) & (np.abs(wx) < 3.5 * px), FOAMC)
        put(img, d0 < 1.6 * px, FOAMC)
    if ring_only is not None:
        img[rid != ring_only] = 0
    img[calm] = 0
    return img, r, th, calm


def calm_sea(t=0):
    """the calm ocean around the maelstrom: navy, long swell lines curving toward the vortex."""
    img = new(W, H, MR[2])
    wx = XX + 0.5 - CX; wy = YY + 0.5 - CY
    r = np.sqrt(wx * wx + wy * wy); th = np.arctan2(wy, wx)
    s = th + 1.2 * np.log(r / 40.0)
    v = 0.5 + 0.5 * np.sin(s * 6 + r / 9.0)
    put(img, v > 0.86, MR[3])
    sw = (np.abs(((s * 6 + r / 9.0) / (2 * math.pi)) % 1.0 - 0.25) < 0.02) & (hashf((r / 12).astype(np.int64), (th * 20).astype(np.int64)) > 0.5)
    put(img, sw, MR[4])
    vg = r / 360.0
    put(img, (vg > 0.95) & (((XX + YY).astype(int) % 2) == 0), MR[1])
    put(img, vg > 1.05, MR[1])
    # tangential wavelets: short stepped dashes circling the vortex
    tang = (np.floor(th * r / 9).astype(np.int64))
    wv = (np.abs((r / 6.0) % 1.0 - 0.5) < 0.09) & (hashf(tang, np.floor(r / 6).astype(np.int64)) > 0.62)
    put(img, wv & (vg < 0.95), MR[3])
    put(img, wv & (vg < 0.8) & (hashf(tang + 5, np.floor(r / 6).astype(np.int64)) > 0.8), MR[5])
    # whitecaps: tiny 2-px dashes far out
    wc = (hashf((XX / 7).astype(np.int64), (YY / 5).astype(np.int64)) > 0.985) & ((XX.astype(int) % 7) < 2) & ((YY.astype(int) % 5) == 0)
    put(img, wc, MR[6])
    return img


def ship_top(angle_deg):
    """the ship seen from straight above, 13 px long, heading RIGHT at 0 deg, with its wake."""
    im = new(32, 32)
    g = [
        "...........",
        "..oooooo...",
        ".obwswbwo..",
        "obbwswbwbo.",
        ".obwswbwo..",
        "..oooooo...",
    ]
    pal = dict(o='#02030A', b='#6A4630', w='#E8FFF9', s='#C8D0DC')
    grid(im, 12, 13, ["..oooooooo..", ".obbwbbwbbo.", "obbbwbbwbbbo", ".obbwbbwbbo.", "..oooooooo.."], dict(o='#02030A', b='#7A5236', w='#E8FFF9'))
    # bow point
    im[15, 24] = hx('#02030A'); im[15, 23] = hx('#7A5236')
    # sails (white bars across the masts) seen from above
    for x in (15, 18, 21):
        for y in (12, 13, 17, 18):
            im[y, x] = hx('#E8FFF9')
        im[11, x] = hx('#02030A'); im[19, x] = hx('#02030A')
    # wake: a V of foam behind (left)
    for i in range(1, 10):
        for y in (15 - i // 2 - 1, 15 + i // 2 + 1):
            x = 12 - i
            if 0 <= x < 32 and 0 <= y < 32 and i % 3 != 2:
                im[y, x] = hx('#E8FFF9' if i < 5 else '#7CF0E0')
    return rotsprite(im, angle_deg)


def maelstrom():
    # base: the calm sea (static)
    base = calm_sea()
    save(base, os.path.join(OUT, 'maelstrom_base.png'))
    man('maelstrom_base', 'maelstrom_base.png', W, H, 1, 0, [0, 0], 0, 'CALAMITY overhead: the calm navy ocean under everything (static, full frame)')
    # the 4 ring layers, each a loop of NFR natively rendered rotation frames
    loop = 2 * math.pi / K
    for i in range(4):
        frames = []
        for f in range(NFR):
            ph = [0, 0, 0, 0]
            ph[i] = -loop * f / NFR      # clockwise on screen
            img, *_ = mael_field(1.0, ph, t=f, ring_only=i)
            frames.append(img)
        S = sheet(frames)
        save(S, os.path.join(OUT, f'maelstrom_ring{i}.png'))
        man(f'maelstrom_ring{i}', f'maelstrom_ring{i}.png', W, H, NFR, 0, [0, 0], [16, 10, 6, 4][i],
            f'ring {i} ({["the funnel/eye", "inner", "middle", "outer"][i]}), r {RINGS[i][0]}-{RINGS[i][1]}: a seamless loop of {NFR} frames (1/{K} turn). Suggested fps {[16, 10, 6, 4][i]}: inner spins fastest. Stack ring3..ring0 over maelstrom_base. Faster fps as the camera falls.')
    # the full still (all rings at phase 0) + the ship speck
    full, *_ = mael_field(1.0, (0, 0, 0, 0))
    comp = base.copy(); blit(comp, full, 0, 0)
    # the ship's wake: a long foam trail curving along the outer current, fading to teal
    sx0, sy0 = 92, 300
    r0 = math.hypot(sx0 - CX, sy0 - CY); t0 = math.atan2(sy0 - CY, sx0 - CX)
    for i in range(1, 90):
        tt = t0 + i * 0.006
        rr = r0 * (1 + i * 0.0016)
        x = int(CX + rr * math.cos(tt)); y = int(CY + rr * math.sin(tt))
        for o in (-1, 1):
            xx, yy = x, y + o * (1 + i // 30)
            if 0 <= xx < W and 0 <= yy < H and (i % 4 != 3 or i < 12):
                comp[yy, xx] = hx(FOAMC if i < 30 else MR[10] if i < 60 else MR[7])
    sh = ship_top(-62)
    blit(comp, sh, sx0 - 16, sy0 - 16)
    save(comp, os.path.join(OUT, 'maelstrom_still.png'))
    man('maelstrom_still', 'maelstrom_still.png', W, H, 1, 0, [0, 0], 0, 'the whole overhead shot composed (base + 4 rings at phase 0 + the ship speck at its edge): the PEAK still, also a fallback')
    # the ship speck in 8 headings
    ships = [ship_top(a) for a in range(0, 360, 45)]
    save(sheet(ships), os.path.join(OUT, 'maelstrom_ship.png'))
    man('maelstrom_ship', 'maelstrom_ship.png', 32, 32, 8, 0, [16, 16], 0, 'our ship seen from straight above (13 px long) + wake; frame i = heading i*45 deg clockwise from RIGHT. Default spot: anchor at (92, 300), heading frame 7 (-45) / sheet uses -28 in the still. Move it along the outer ring.')
    # the fall-in: 3 closer stages, each its own rotation loop (all rings, natively rendered)
    for st, z in enumerate((2.0, 4.0, 8.0)):
        frames = []
        for f in range(8):
            ph = [-(2 * math.pi / K) * f / 8 * SPEED[i] / SPEED[0] * (1 + st * 0.0) for i in range(4)]
            # every ring must loop on its own 1/K turn; inner rings run several loops
            ph = [-(2 * math.pi / K) * ((f * m) % 8) / 8 for m in (4, 2, 1, 1)]
            img, *_ = mael_field(z, ph, t=f)
            bg = calm_sea() if st == 0 else new(W, H, MR[2])
            blit(bg, img, 0, 0)
            frames.append(bg)
        save(sheet(frames), os.path.join(OUT, f'maelstrom_fall{st + 1}.png'))
        man(f'maelstrom_fall{st + 1}', f'maelstrom_fall{st + 1}.png', W, H, 8, 0, [0, 0], 12,
            f'fall-in stage {st + 1}: the same maelstrom at {int(z)}x, natively redrawn (no upscaled pixels), 8-frame loop. Cut to it under a passing foam wipe. Stage 3 = the eye: the chest stands on ({CX},{CY}) over the black core.')
    return comp


# =====================================================================================
# GOLDEN HOUR (LEGENDARY): the sun low behind the top-left, god-rays, gold-lit clouds
# =====================================================================================
GSKY = ['#5A2440', '#7A3442', '#9C4A40', '#C0663A', '#DE8A34', '#F2AE3C', '#FFD23C', '#FFE680', '#FFF4C0']
GSEA = ['#2A1A34', '#3E2238', '#5A3038', '#7A4434', '#A0602E']
HZ = 155   # the horizon row of the deck backdrop


def smooth_noise1(x, seed, scale):
    r = rng1(seed)
    v = np.zeros_like(x, dtype=np.float32)
    for i in range(4):
        f = (2 ** i) / scale
        v += np.sin(x * f * 2 * math.pi + r.uniform(0, 6.28)) / (2 ** i)
    return v


def rng1(seed):
    return np.random.RandomState(seed)


def cloud_bank(img, cx, cy, w, h, seed, ramp, light=(-0.6, -0.8), rim=None, under=None):
    """a pixel cumulus: a flat-bottomed cluster of puffs of varied sizes with towers, lit from `light`."""
    r = rng1(seed)
    S = Sculpt(img.shape[1], img.shape[0])
    n = max(4, int(w / (h * 0.55)))
    for i in range(n):
        f = r.uniform(0, 1)
        env = math.sin(f * math.pi) ** 0.7
        pr = h * r.uniform(0.35, 0.75) * (0.5 + 0.6 * env)
        px_ = cx - w / 2 + f * w
        S.ellipsoid(px_, cy - pr * 0.45, pr * r.uniform(1.0, 1.5), pr * 0.8, pr * 0.8, 0)
    for i in range(max(1, n // 3)):        # towers near the middle
        f = r.uniform(0.25, 0.75)
        pr = h * r.uniform(0.45, 0.8)
        S.ellipsoid(cx - w / 2 + f * w, cy - h * 0.55 - pr * 0.3, pr * 1.1, pr * 0.85, pr, 0)
    m = (S.mat == 0) & (S.yy < cy + 1)
    L = S.light([light[0], light[1], 0.45], amb=0.0, wrap=0.25)
    band = quant(L, len(ramp))
    paint_ramp(img, m, band, ramp)
    if rim:
        put(img, m & ~shrink(m, 1) & (S.ny < -0.3) & (S.nx * light[0] > -0.1), rim)
    if under:
        put(img, m & (S.yy >= cy - 1), under)
    return m


def golden():
    img = new(W, H)
    # sky: stepped bands, brighter toward the horizon and toward the sun (top-left)
    sun = (-30.0, -20.0)
    ds = np.sqrt((XX - sun[0]) ** 2 + (YY - sun[1]) ** 2)
    v = 0.15 + 0.75 * (YY / HZ) ** 1.4 + 0.35 * np.clip(1 - ds / 420, 0, 1) ** 2
    v += 0.03 * np.sin(XX / 37.0 + YY / 11.0)
    band = quant(np.clip(v, 0, 1), len(GSKY))
    paint_ramp(img, YY <= HZ, band, GSKY)
    # clouds: far thin streaks, then banks lit gold from the top-left, rose underneath
    for y, x0, L in ((46, 300, 140), (58, 420, 120), (88, 470, 160), (100, 150, 90), (120, 560, 110), (132, 260, 70)):
        lv = band[y, min(W - 1, x0)]
        img[y, x0:x0 + L] = hx(GSKY[min(len(GSKY) - 1, lv + 2)])
        img[y + 1, x0 + 10:x0 + L - 14] = hx(GSKY[max(0, lv - 1)])
    CR = ['#7A3442', '#B8584A', '#E88A4A', '#FFC24C', '#FFE98A', '#FFF8D8']
    for (cx, cy, w, h, sd) in ((150, 64, 150, 22, 1), (470, 48, 210, 26, 2), (360, 112, 160, 16, 3), (600, 104, 110, 18, 4), (60, 126, 120, 12, 5)):
        cloud_bank(img, cx, cy, w, h, sd, CR, rim='#FFFFFF' if cy < 80 else '#FFF8D8', under='#5A2440')
    # sun glow at the top-left corner: concentric stepped discs
    for rad, c in ((70, GSKY[6]), (48, GSKY[7]), (30, GSKY[8]), (18, '#FFFFFF')):
        put(img, (ds < rad) & (YY <= HZ), c)
    # sea: dark warm water, a glitter path under the sun, horizontal swell dashes
    sea = YY > HZ
    sv = 0.15 + 0.7 * np.clip(1 - (YY - HZ) / 120, 0, 1) ** 2
    paint_ramp(img, sea, quant(sv, len(GSEA)), GSEA)
    img[HZ + 1] = hx(GSKY[7])
    r = rng1(9)
    for _ in range(900):
        y = int(HZ + 2 + (r.rand() ** 1.6) * (H - HZ - 2))
        # glitter is densest in a cone under the sun (x 0..220), sparse elsewhere
        x = int(abs(r.normal(70 + (y - HZ) * 0.5, 40 + (y - HZ) * 0.6))) if r.rand() < 0.7 else r.randint(0, W)
        L = r.randint(2, 6 + (y - HZ) // 8)
        if 0 <= x < W:
            near = abs(x - (70 + (y - HZ) * 0.5)) < 60 + (y - HZ) * 0.6
            img[y, x:min(W, x + L)] = hx(GSKY[8] if near and r.rand() < 0.5 else GSKY[6] if near else GSEA[4])
    save(img, os.path.join(OUT, 'golden_sky.png'))
    man('golden_sky', 'golden_sky.png', W, H, 1, 0, [0, 0], 0, 'LEGENDARY zone: replaces deck-sky.png (sky + sea, horizon at y 155). Draw deck-ship/deck-deck/deck-us over it.')
    # god-rays overlay: 7 wedges from the sun, ONE flat light tone at fixed alpha (hard edges), 3 shimmer frames
    frames = []
    for f in range(3):
        o = new(W, H)
        ang = np.arctan2(YY - sun[1], XX - sun[0])
        for i, (a0, wd, ln) in enumerate(((0.16, 0.03, 330), (0.30, 0.05, 420), (0.47, 0.025, 300), (0.60, 0.055, 380), (0.80, 0.03, 320), (0.98, 0.04, 280))):
            wd2 = wd * (1 + 0.2 * math.sin(f * 2.1 + i * 1.3))
            m = (np.abs(ang - a0) < wd2) & (ds > 40) & (ds < ln + 20 * math.sin(i + f * 2))
            o[m] = hx('#FFE48A', 52 if i % 2 else 76)
            o[m & (np.abs(ang - a0) < wd2 * 0.3)] = hx('#FFF6D0', 90)
        frames.append(o)
    save(sheet(frames), os.path.join(OUT, 'golden_rays.png'))
    man('golden_rays', 'golden_rays.png', W, H, 3, 0, [0, 0], 4, 'god-rays from the top-left sun: a flat cream overlay at 2 fixed alpha levels (hard edges). Draw over the sky AND the ship (it is light in the air); play 0-1-2-1 slow.')
    return img


# =====================================================================================
# BLOOD NIGHT (MYTHICAL): storm, the red moon, the risen sea wall, lightning, the tilt
# =====================================================================================
BSKY = ['#06010A', '#0E0310', '#180516', '#24081C', '#340C24', '#4A122C']
BCLOUD = ['#0A020A', '#160410', '#26081A', '#3E0E24', '#6A1830', '#B8304C']
WALL = ['#0E0208', '#1A040E', '#2A0716', '#3E0C20', '#58122A', '#7A1C36']   # = creatures/make.py WALL
BFOAM = ['#B8344E', '#FF8A9A', '#FFE4E4']
MX, MY = 236, 58     # the red moon's centre (open sky between our sail and the enemy mast)
MOON = ['#6A0A1E', '#9A1228', '#C81E36', '#FF2E63', '#FF6A7E', '#FFB0A8']


def blood_sky_img(w=W, h=H, ox=0, oy=0):
    img = new(w, h)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    yy -= oy; xx -= ox
    # the moon's glow lights the sky around it (moon centre at 470, 70)
    dm = np.sqrt((xx - MX) ** 2 + (yy - MY) ** 2)
    v = 0.1 + 0.35 * (yy / HZ) + 0.5 * np.clip(1 - dm / 260, 0, 1) ** 2
    band = quant(np.clip(v, 0, 1), len(BSKY))
    paint_ramp(img, yy <= HZ, band, BSKY)
    sea = yy > HZ
    sv = 0.1 + 0.6 * np.clip(1 - (yy - HZ) / 90, 0, 1) ** 2
    paint_ramp(img, sea, quant(sv, len(WALL)), WALL)
    # the moon's red path on the sea
    r = rng1(4)
    for _ in range(500):
        yv = int(HZ + 2 + (r.rand() ** 1.5) * (h - HZ - 2 - oy))
        x = int(r.normal(MX + ox, 18 + (yv - HZ) * 0.5))
        yv += oy
        L = r.randint(2, 7)
        if 0 <= x < w and 0 <= yv < h:
            img[yv, x:min(w, x + L)] = hx(MOON[3] if r.rand() < 0.3 else MOON[1])
    return img


def storm_clouds(side):
    """boiling storm masses entering from one side; underbellies lit red by the moon."""
    img = new(W, H)
    r = rng1(20 + (side == 'right'))
    for i in range(9):
        f = i / 8
        if side == 'left':
            cx = -40 + f * 300; cy = 16 + 70 * f * (1 - f) * 2 + r.uniform(-8, 8)
        else:
            cx = W + 40 - f * 300; cy = 20 + 64 * f * (1 - f) * 2 + r.uniform(-8, 8)
        cloud_bank(img, cx, cy, r.uniform(90, 160), r.uniform(18, 30), 100 + i + (side == 'right') * 50, BCLOUD,
                   light=(0.35 if side == 'left' else -0.35, 0.85), rim=None, under=BCLOUD[5])
    return img


def blood_moon(d):
    """the red moon, diameter d, with craters and stepped halo rings."""
    pad = d // 2
    s = d + pad * 2
    img = new(s, s)
    yy, xx = np.mgrid[0:s, 0:s].astype(np.float32)
    c = s / 2
    dd = np.sqrt((xx + 0.5 - c) ** 2 + (yy + 0.5 - c) ** 2)
    R = d / 2
    # halo: 3 stepped rings at fixed alpha
    for k, (rr, a) in enumerate(((R + pad * 0.95, 40), (R + pad * 0.6, 70), (R + pad * 0.3, 110))):
        img[dd < rr] = hx(MOON[1], a)
    disc = dd < R
    # light from the upper-left: lit crescent, a darker limb
    lx, ly = (xx + 0.5 - c) / R, (yy + 0.5 - c) / R
    nz = np.sqrt(np.clip(1 - lx * lx - ly * ly, 0, 1))
    L = np.clip(-0.45 * lx - 0.5 * ly + 0.75 * nz, 0, 1)
    paint_ramp(img, disc, quant(L, 5), MOON[:5])
    # maria / craters: blotches one step darker
    n = snoise_np(s, s, 7, d / 3.5)
    put(img, disc & (n > 0.62) & (L < 0.85), MOON[1])
    put(img, disc & (n > 0.75), MOON[0])
    rr_ = rng1(d)
    for _ in range(max(3, d // 12)):
        a = rr_.uniform(0, 6.28); q = rr_.uniform(0.1, 0.75) * R
        cx_, cy_ = c + math.cos(a) * q, c + math.sin(a) * q
        cr = rr_.uniform(1.5, d / 16 + 1.5)
        cm = (np.sqrt((xx + 0.5 - cx_) ** 2 + (yy + 0.5 - cy_) ** 2) < cr) & disc
        put(img, cm, MOON[1])
        put(img, cm & (yy + 0.5 > cy_ + cr * 0.3), MOON[3])
    put(img, disc & ~shrink(disc, 1) & (lx < 0) & (ly < 0.2), MOON[5])
    return img


def snoise_np(w, h, seed, scale):
    r = rng1(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    v = np.zeros((h, w), np.float32)
    for o in range(3):
        for _ in range(3):
            a = r.uniform(0, math.pi); f = (2 ** o) / scale
            v += np.sin((xx * math.cos(a) + yy * math.sin(a)) * f * 2 * math.pi + r.uniform(0, 6.28)) / (2 ** o)
    v -= v.min(); v /= v.max()
    return v


def sea_wall(top, t=0, w=W, h=H):
    """the risen sea behind the rail: a wall whose crest reaches `top`, lit red from above,
    with stepped bands, streaming foam lines and a curling crest. Transparent above."""
    img = new(w, h)
    xx = np.arange(w, dtype=np.float32)
    hump = np.exp(-((xx - 440) / 170.0) ** 2)            # the wall towers behind the enemy ship (the eye's place)
    crest = HZ - (HZ - top) * (0.45 + 0.55 * hump) + 6 * np.sin(xx / 37.0 + t * 0.6) + 4 * np.sin(xx / 13.0 - t * 0.9)
    yy, X = np.mgrid[0:h, 0:w].astype(np.float32)
    m = yy >= crest[None, :]
    depth = (yy - crest[None, :])
    v = 0.15 + 0.75 * np.clip(1 - depth / max(40.0, (HZ + 40 - top)), 0, 1) ** 1.5
    v += 0.06 * np.sin(X / 23.0 + yy / 7.0 + t)
    paint_ramp(img, m, quant(np.clip(v, 0, 1), len(WALL)), WALL)
    # streaming lines down the face (the water falls back as it rises)
    r = rng1(31)
    for _ in range(int(w / 5)):
        x = r.randint(0, w)
        y0 = int(crest[x]) + r.randint(6, 30)
        L = r.randint(8, 40)
        off = (t * 4 + r.randint(0, 40)) % 40
        for y in range(y0 + off, min(h, y0 + off + L)):
            img[y, x] = hx(WALL[min(5, 3 + (y - y0 < 20))])
    # the crest: foam lip with curling claws, lit by the moon
    for x in range(w):
        y = int(crest[x])
        if 0 <= y < h:
            img[y, x] = hx(BFOAM[2] if (x + t) % 7 else BFOAM[1])
            if y + 1 < h: img[y + 1, x] = hx(BFOAM[1])
            if y + 2 < h: img[y + 2, x] = hx(BFOAM[0])
            if y + 3 < h and (x // 3 + t) % 3 == 0: img[y + 3, x] = hx(BFOAM[0])
    # spray flecks above the crest
    for _ in range(int(w / 3)):
        x = r.randint(0, w)
        y = int(crest[x]) - r.randint(2, 10) - t % 3
        if 0 <= y < h:
            img[y, x] = hx(BFOAM[1] if r.rand() < 0.5 else BFOAM[0])
    return img


def lightning(seed, w=96, h=230):
    """a forked bolt: midpoint-displaced main channel + 2-4 branches; white core, pink then red glow."""
    r = rng1(seed)
    img = new(w, h)
    core = np.zeros((h, w), bool)

    def bolt(x0, y0, x1, y1, rough, depth):
        pts = [(x0, y0), (x1, y1)]
        for _ in range(6):
            np_ = []
            for (a, b) in zip(pts[:-1], pts[1:]):
                mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
                L = math.hypot(b[0] - a[0], b[1] - a[1])
                mx += r.normal(0, rough * L * 0.18)
                np_ += [a, (mx, my)]
            np_.append(pts[-1]); pts = np_
        for (a, b) in zip(pts[:-1], pts[1:]):
            n = int(max(abs(b[0] - a[0]), abs(b[1] - a[1]))) + 1
            for i in range(n + 1):
                x = int(round(a[0] + (b[0] - a[0]) * i / n)); y = int(round(a[1] + (b[1] - a[1]) * i / n))
                if 0 <= x < w and 0 <= y < h:
                    core[y, x] = True
                    if depth == 0 and y < h * 0.85:
                        if x + 1 < w: core[y, x + 1] = True
        return pts

    main = bolt(w / 2 + r.uniform(-10, 10), 0, w / 2 + r.uniform(-20, 20), h - 1, 1.0, 0)
    for k in range(r.randint(2, 5)):
        p = main[r.randint(len(main) // 5, len(main) * 3 // 4)]
        ex = p[0] + r.uniform(-40, 40); ey = p[1] + r.uniform(25, 70)
        bolt(p[0], p[1], ex, min(h - 1, ey), 1.2, 1)
    g1 = grow(core, 1) & ~core
    g2 = grow(core, 2, True) & ~grow(core, 1)
    put(img, g2, '#B8304C')
    put(img, g1, '#FF6A80')
    put(img, core, '#FFF4F4')
    return img


def grade_blood(src_img, rimcol='#E0405E'):
    """re-light a deck layer for the blood night: luminance -> a wine ramp; top edges catch the red moon."""
    out = src_img.copy()
    a = src_img[:, :, 3] > 0
    lum = (0.3 * src_img[:, :, 0] + 0.59 * src_img[:, :, 1] + 0.11 * src_img[:, :, 2]) / 255.0
    RAMP = ['#06010A', '#10030E', '#1C0614', '#2A0A1C', '#3C1024', '#52182E', '#6E2238', '#923048', '#C04A5C']
    band = quant(np.clip(lum * 1.05, 0, 1), len(RAMP))
    paint_ramp(out, a, band, RAMP)
    top = a & ~np.pad(a[:-1, :], ((1, 0), (0, 0)))
    put(out, top & (band >= 2), rimcol)
    return out


def deck_layers():
    L = {}
    for n in ('sky', 'ship', 'deck', 'us'):
        L[n] = load(os.path.join(DECK, f'deck-{n}.png'))
    return L


def tilt_layer(img, deg, cx=320, cy=260, extend=True):
    """rotate a 640x360 layer by deg (clockwise) around the deck pivot, RotSprite, edges extended first."""
    pad = 60
    if extend:
        big = np.pad(img, ((pad, pad), (pad, pad), (0, 0)), mode='edge')
        # only extend what touches the frame edge (sky/sea/deck); transparent stays transparent
    else:
        big = np.pad(img, ((pad, pad), (pad, pad), (0, 0)), mode='constant')
    r = rotsprite(big, deg, cx=cx + pad, cy=cy + pad)
    return r[pad:pad + H, pad:pad + W].copy()


def blood():
    sky = blood_sky_img()
    save(sky, os.path.join(OUT, 'blood_sky.png'))
    man('blood_sky', 'blood_sky.png', W, H, 1, 0, [0, 0], 0, 'MYTHICAL zone: replaces deck-sky.png. Dark wine sky lit around the moon spot (236,58), the moon\'s red path on the sea.')
    for side in ('left', 'right'):
        c = storm_clouds(side)
        save(c, os.path.join(OUT, f'blood_clouds_{side}.png'))
        man(f'blood_clouds_{side}', f'blood_clouds_{side}.png', W, H, 1, 0, [0, 0], 0, f'storm masses entering from the {side}: slide in from off-screen ({"-" if side == "left" else "+"}320 px) over 600 ms, red-lit underbellies.')
    moons = [blood_moon(d) for d in (48, 72, 104)]
    for d, m in zip((48, 72, 104), moons):
        save(m, os.path.join(OUT, f'blood_moon_{d}.png'))
        man(f'blood_moon_{d}', f'blood_moon_{d}.png', m.shape[1], m.shape[0], 1, 0, [m.shape[1] // 2, m.shape[0] // 2], 0,
            f'the RED MOON, {d} px disc + stepped halo, drawn natively (no scaling). Grow 48 -> 72 -> 104 by swapping under a flash. Centre it on (236, 58).')
    walls = [sea_wall(top, t) for t, top in enumerate((128, 92, 46))]
    save(sheet(walls), os.path.join(OUT, 'blood_wall.png'))
    man('blood_wall', 'blood_wall.png', W, H, 3, 0, [0, 0], 0, 'the risen sea wall behind the rail, 3 heights (crest at ~128 / 92 / 46): swap 0-1-2 as it rises. Draw over blood_sky, under deck-ship. The kraken eye goes INSIDE the high wall: kraken_eye anchor at about (440, 118).')
    wall_loop = [sea_wall(46, t) for t in range(4)]
    save(sheet(wall_loop), os.path.join(OUT, 'blood_wall_high_loop.png'))
    man('blood_wall_high_loop', 'blood_wall_high_loop.png', W, H, 4, 0, [0, 0], 6, 'the high wall heaving (4-frame loop) once it has risen')
    bolts = [lightning(s) for s in (3, 8, 15)]
    save(sheet(bolts), os.path.join(OUT, 'blood_lightning.png'))
    man('blood_lightning', 'blood_lightning.png', 96, 230, 3, 0, [48, 229], 0, '3 forked bolt shapes (white core, pink, red glow). Show each 2-3 frames, anchored on the sea at y ~ 150-200; flip for variety.')
    # the deck graded for the blood night, upright and tilted 6 degrees (pre-drawn, swap under the impact frame)
    L = deck_layers()
    ship = new(W, H)
    for n in ('ship', 'deck', 'us'):
        blit(ship, grade_blood(L[n]), 0, 0)
    save(ship, os.path.join(OUT, 'blood_deck.png'))
    man('blood_deck', 'blood_deck.png', W, H, 1, 0, [0, 0], 0, 'deck-ship + deck-deck + deck-us re-lit for the blood night (wine ramp, red moon rim on top edges), upright')
    tilt_sky = tilt_layer(blood_sky_img(), 6)
    save(tilt_sky, os.path.join(OUT, 'blood_sky_tilt.png'))
    tilt_walls = [tilt_layer(wl, 6, extend=False) for wl in walls]
    # the wall must still reach the frame bottom after tilting: fill the lower gap with the wall's deep tone
    for tw in tilt_walls:
        for x in range(W):
            col = np.where(tw[:, x, 3] > 0)[0]
            if len(col):
                tw[col.max():, x] = hx(WALL[0])
    save(sheet(tilt_walls), os.path.join(OUT, 'blood_wall_tilt.png'))
    deck_only = new(W, H)
    for n in ('ship', 'deck', 'us'):
        blit(deck_only, grade_blood(L[n]), 0, 0)
    # extend the deck floor downward/sideways before rotating so no corner opens
    dk = grade_blood(L['deck'])
    big = new(W, H); blit(big, dk, 0, 0)
    tilt_deck = tilt_layer(deck_only, 6, extend=False)
    floor = tilt_layer(dk, 6, extend=True)
    base = floor.copy(); base[:, :, 3] = np.where(base[:, :, 3] > 0, 255, 0)
    # keep the floor fill only below the rail (rows the deck owns)
    fill = new(W, H); fill[200:] = floor[200:]
    blit(fill, tilt_deck, 0, 0)
    save(fill, os.path.join(OUT, 'blood_deck_tilt.png'))
    man('blood_sky_tilt', 'blood_sky_tilt.png', W, H, 1, 0, [0, 0], 0, 'blood_sky with the horizon TILTED 6 deg (clockwise, pivot 320,260). Swap with blood_sky under the impact frame.')
    man('blood_wall_tilt', 'blood_wall_tilt.png', W, H, 3, 0, [0, 0], 0, 'blood_wall, tilted 6 deg, same 3 heights')
    man('blood_deck_tilt', 'blood_deck_tilt.png', W, H, 1, 0, [0, 0], 0, 'blood_deck tilted 6 deg (RotSprite, the floor extended so no corner opens). Rotate the captain/chest/crew sprites yourself or leave them level (anime cheat: the world tilts, the hero does not).')
    return sky, walls, moons, bolts, ship


# =====================================================================================
# WOODBLOCK (an optional MYTHICAL style switch): black, blood red, bone white only
# =====================================================================================
WB = dict(k='#0C0806', r='#B01828', b='#EFE2C6')


def wb_deck():
    """the deck layers recut as a print: black masses, red mid-tones, bone lights, hard black lines."""
    L = deck_layers()
    comp = new(W, H)
    for n in ('ship', 'deck', 'us'):
        blit(comp, L[n], 0, 0)
    a = comp[:, :, 3] > 0
    lum = (0.3 * comp[:, :, 0] + 0.59 * comp[:, :, 1] + 0.11 * comp[:, :, 2]) / 255.0
    out = new(W, H)
    put(out, a & (lum < 0.2), WB['k'])
    put(out, a & (lum >= 0.2) & (lum < 0.5), WB['r'])
    put(out, a & (lum >= 0.5), WB['b'])
    # hard black lines wherever two regions meet, and around the whole silhouette
    c = comp[:, :, :3].astype(int)       # edges of the ORIGINAL art (planks, rails, ropes) become the cut lines
    diff = np.zeros((H, W), bool)
    diff[:, 1:] |= np.abs(c[:, 1:] - c[:, :-1]).sum(-1) > 40
    diff[1:, :] |= np.abs(c[1:, :] - c[:-1, :]).sum(-1) > 40
    put(out, diff & a, WB['k'])
    outline(out, WB['k'])
    return out


def seigaiha(img, y0, y1, R=11, t=0, col_bg='r'):
    """the far sea as overlapping wave scales (concentric arcs), rows offset by half a scale."""
    for row, cy in enumerate(range(y1, y0 - R, -R // 2 - 1)):
        off = (R if row % 2 else 0) + t * 2 * (1 if row % 2 else -1)
        for cx in range(-2 * R + off % (2 * R), W + 2 * R, 2 * R):
            if cx + R + 1 <= 0 or cx - R >= W:
                continue
            yy, xx = np.mgrid[max(0, cy - R):min(H, cy + 1), max(0, cx - R):min(W, cx + R + 1)]
            if yy.size == 0:
                continue
            d = np.sqrt((xx + 0.5 - cx) ** 2 + (yy + 0.5 - cy) ** 2)
            sub = img[max(0, cy - R):min(H, cy + 1), max(0, cx - R):min(W, cx + R + 1)]
            m = (d < R) & (yy >= y0)
            sub[m] = hx(WB[col_bg])
            for k, rr in enumerate((R - 1, R - 4, R - 7)):
                ring = (np.abs(d - rr) < 0.75) & m
                sub[ring] = hx(WB['b'] if k < 2 else WB['k'])
            sub[(np.abs(d - R + 0.2) < 0.7) & (yy >= y0)] = hx(WB['k'])


def claw_wave(img, x0, base, height, reach, t=0, flip=False):
    """a great curling wave (the print's claw wave): a rising body striped red/black/bone,
    a lip that curls over, and bone foam claws grasping from the lip."""
    w = reach + 60
    S = new(w, height + 40)
    hh, ww = S.shape[:2]
    body = np.zeros((hh, ww), bool)
    # the body: a rising slope whose top curls forward into a hook
    pts = []
    for i in range(0, 101):
        f = i / 100.0
        # back slope rising, then the crest bending forward and down (hook)
        ang = f * math.pi * 1.25
        x = 10 + reach * (0.55 * f + 0.45 * (1 - math.cos(min(ang, math.pi)) / 2))
        y = hh - 4 - height * math.sin(min(f * 1.35, 1.0) * math.pi / 2)
        if f > 0.74:
            g = (f - 0.74) / 0.26
            x = 10 + reach * 0.98 + 26 * math.sin(g * math.pi * 0.9)
            y = hh - 4 - height + 34 * g * g + 10 * g
        pts.append((x, y))
    from PIL import Image as _I, ImageDraw as _D
    m = _I.new('L', (ww, hh), 0)
    poly = [(8, hh)] + pts + [(pts[-1][0] - 18, pts[-1][1] + 18), (pts[70][0] - 10, hh)]
    _D.Draw(m).polygon(poly, fill=255)
    body = np.array(m) > 127
    yy, xx = np.mgrid[0:hh, 0:ww].astype(np.float32)
    # stripes following the slope: bands at distance from the top edge
    top = np.full(ww, hh, np.float32)
    for x in range(ww):
        col = np.where(body[:, x])[0]
        if len(col):
            top[x] = col[0]
    dpt = yy - top[None, :]
    st = (dpt // 5).astype(int) % 3
    put(S, body & (st == 0), WB['r'])
    put(S, body & (st == 1), WB['k'])
    put(S, body & (st == 2), WB['r'])
    put(S, body & ((dpt.astype(int) % 5) == 0) & (dpt > 6), WB['b'])
    # the lip: a thick bone band along the crest
    lip = body & (dpt < 4)
    put(S, lip, WB['b'])
    # claws: hooked bone fingers along the crest, each outlined black
    for k in range(8):
        f = 0.55 + k * 0.055
        i = min(100, int(f * 100))
        px_, py_ = pts[i]
        L = 7 + (k % 3) * 3
        bend = (t % 3 - 1) * 0.15
        for s in range(L):
            g = s / L
            cx_ = px_ + (6 + 4 * g) * g * 2 + bend * s
            cy_ = py_ - 4 + 10 * g * g
            rr = 2.2 * (1 - g) + 0.6
            cm = (xx + 0.5 - cx_) ** 2 + (yy + 0.5 - cy_) ** 2 < rr * rr
            S[cm] = hx(WB['b'])
    # spray dots flung from the claws
    r = rng1(5 + t)
    for _ in range(24):
        i = r.randint(60, 100)
        px_, py_ = pts[i]
        x = int(px_ + r.uniform(0, 30)); y = int(py_ - r.uniform(4, 26))
        if 0 <= x < ww - 1 and 0 <= y < hh - 1:
            S[y:y + 2, x:x + 2] = hx(WB['b'])
    outline(S, WB['k'])
    if flip:
        S = S[:, ::-1].copy()
    blit(img, S, x0 if not flip else x0 - ww, base - hh)


def woodblock():
    # sky: flat red, a bone moon cut by black cloud bars, black rain lines
    sky = new(W, H, WB['r'])
    dm = np.sqrt((XX - MX) ** 2 + (YY - MY) ** 2)
    put(sky, dm < 40, WB['k'])
    put(sky, dm < 38, WB['b'])
    for (y, x0, x1) in ((44, 150, 330), (62, 190, 300), (80, 120, 280)):
        sky[y - 2:y + 2, x0:x1] = hx(WB['k'])
        sky[y - 1:y + 1, x0 + 4:x1 - 4] = hx(WB['r'])
    # the print's dark band across the top of the sky (bokashi, cut hard), with a wavy lower edge
    edge = 26 + 8 * np.sin(XX / 53.0) + 4 * np.sin(XX / 17.0 + 1)
    put(sky, YY < edge, WB['k'])
    put(sky, (YY >= edge) & (YY < edge + 3) & ((XX.astype(int) // 3) % 2 == 0), WB['k'])
    # rain: long thin black diagonals (the print's rain)
    r = rng1(3)
    for _ in range(140):
        x = r.randint(-100, W); y = r.randint(0, 150); L = r.randint(20, 60)
        for i in range(L):
            xx_, yy_ = x + i // 3, y + i
            if 0 <= xx_ < W and 0 <= yy_ < 156 and dm[yy_, xx_] > 40:
                sky[yy_, xx_] = hx(WB['k'])
    # horizon line and the far sea as wave scales
    sky[HZ - 1:HZ + 1, :] = hx(WB['k'])
    seas = []
    for t in range(3):
        s = sky.copy()
        seigaiha(s, HZ + 1, H, R=11, t=t)
        # the great claw waves rise at both edges, framing the ship (they also stand for the risen sea wall)
        claw_wave(s, -14, 214, 176, 160, t=t)
        claw_wave(s, W + 14, 214, 196, 180, t=t, flip=True)
        seas.append(s)
    save(sheet(seas), os.path.join(OUT, 'woodblock_world.png'))
    man('woodblock_world', 'woodblock_world.png', W, H, 3, 0, [0, 0], 4, 'the WOODBLOCK blood night (3 colours only): red sky, bone moon barred with black, rain lines, the sea as wave scales and two great claw waves framing the ship. 3-frame loop. Draw woodblock_deck over it. Swap the whole scene on the MYTHICAL impact frame.')
    deck = wb_deck()
    save(deck, os.path.join(OUT, 'woodblock_deck.png'))
    man('woodblock_deck', 'woodblock_deck.png', W, H, 1, 0, [0, 0], 0, 'deck-ship + deck-deck + deck-us recut in the 3 print colours with hard black lines')
    return seas, deck


def golden_deck():
    """the deck layers warmed for the golden hour: a gold glaze + gold rim on edges facing the sun (top-left)."""
    L = deck_layers()
    out = new(W, H)
    for n in ('ship', 'deck', 'us'):
        blit(out, L[n], 0, 0)
    a = out[:, :, 3] > 0
    g = np.array(hx('#FFB040')[:3], np.float32)
    rgb = out[:, :, :3].astype(np.float32)
    rgb = rgb * 0.78 + g * 0.22 * (rgb / 255.0 + 0.35)
    out[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    top = a & ~np.pad(a[:-1, :], ((1, 0), (0, 0)))
    left = a & ~np.pad(a[:, :-1], ((0, 0), (1, 0)))
    put(out, (top | left) & (YY < 210), '#FFD878')
    save(out, os.path.join(OUT, 'golden_deck.png'))
    man('golden_deck', 'golden_deck.png', W, H, 1, 0, [0, 0], 0, 'deck-ship + deck-deck + deck-us glazed gold, with a gold rim on the edges facing the sun (top-left)')
    return out


# ---------------------------------------------------------------- previews
def fcell(name, fw, fh, i, row=0):
    a = load(os.path.join(OUT, name))
    return a[row * fh:(row + 1) * fh, i * fw:(i + 1) * fw].copy()


def preview():
    from PIL import Image as I
    sprites = []
    for d in (48, 72, 104):
        sprites.append((f'blood_moon_{d}', load(os.path.join(OUT, f'blood_moon_{d}.png'))))
    sprites.append(('blood_lightning x3', load(os.path.join(OUT, 'blood_lightning.png'))))
    sh = load(os.path.join(OUT, 'maelstrom_ship.png'))
    b = new(sh.shape[1], sh.shape[0], MR[2]); blit(b, sh, 0, 0)
    sprites.append(('maelstrom_ship (8 headings)', b))
    top = label_sheet(sprites, 3, maxw=2560)
    full = [('golden_sky', load(os.path.join(OUT, 'golden_sky.png'))),
            ('golden_rays f0 (over black)', on_black(fcell('golden_rays.png', W, H, 0))),
            ('golden_deck', on_black(load(os.path.join(OUT, 'golden_deck.png')))),
            ('blood_sky', load(os.path.join(OUT, 'blood_sky.png'))),
            ('blood_clouds_left + right', on_black(both('blood_clouds_left.png', 'blood_clouds_right.png'))),
            ('blood_wall 0 / 1 / 2 (shown: 1)', on_black(fcell('blood_wall.png', W, H, 1))),
            ('blood_deck', on_black(load(os.path.join(OUT, 'blood_deck.png')))),
            ('blood_sky_tilt', load(os.path.join(OUT, 'blood_sky_tilt.png'))),
            ('blood_deck_tilt', on_black(load(os.path.join(OUT, 'blood_deck_tilt.png')))),
            ('woodblock_world f0', fcell('woodblock_world.png', W, H, 0)),
            ('woodblock_deck', on_black(load(os.path.join(OUT, 'woodblock_deck.png')))),
            ('maelstrom_base', load(os.path.join(OUT, 'maelstrom_base.png')))]
    for i in range(4):
        full.append((f'maelstrom_ring{i} f0', on_black(fcell(f'maelstrom_ring{i}.png', W, H, 0))))
    full.append(('maelstrom_still', load(os.path.join(OUT, 'maelstrom_still.png'))))
    for s in (1, 2, 3):
        full.append((f'maelstrom_fall{s} f0', fcell(f'maelstrom_fall{s}.png', W, H, 0)))
    bottom = label_sheet(full, 1, maxw=2700)
    out = I.new('RGBA', (max(top.width, bottom.width), top.height + bottom.height), (20, 18, 28, 255))
    out.paste(top, (0, 0)); out.paste(bottom, (0, top.height))
    out.save(os.path.join(OUT, 'preview.png'))


def on_black(a):
    b = new(a.shape[1], a.shape[0], '#14121C'); blit(b, a, 0, 0); return b


def both(f1, f2):
    a = load(os.path.join(OUT, f1)); blit(a, load(os.path.join(OUT, f2)), 0, 0); return a


def preview_scene():
    from PIL import Image as I
    CR = os.path.join(HERE, '..', 'creatures')
    # LEGENDARY: golden hour
    g = load(os.path.join(OUT, 'golden_sky.png'))
    blit(g, load(os.path.join(OUT, 'golden_deck.png')), 0, 0)
    blit(g, fcell('golden_rays.png', W, H, 0), 0, 0)
    # MYTHICAL, tilted: everything swapped under the impact frame
    t = load(os.path.join(OUT, 'blood_sky_tilt.png'))
    m = load(os.path.join(OUT, 'blood_moon_104.png')); blit(t, m, MX - m.shape[1] // 2, MY - m.shape[0] // 2)
    blit(t, both('blood_clouds_left.png', 'blood_clouds_right.png'), 0, 0)
    blit(t, fcell('blood_wall_tilt.png', W, H, 2), 0, 0)
    eye = load(os.path.join(CR, 'kraken_eye.png'))
    blit(t, eye[:, 224 * 3:224 * 4], 440 - 112, 118 - 78)
    blit(t, fcell('blood_lightning.png', 96, 230, 2), 540, -40)
    blit(t, load(os.path.join(OUT, 'blood_deck_tilt.png')), 0, 0)
    # woodblock
    w = fcell('woodblock_world.png', W, H, 0); blit(w, load(os.path.join(OUT, 'woodblock_deck.png')), 0, 0)
    tiles = [g, t, w, load(os.path.join(OUT, 'maelstrom_still.png')), fcell('maelstrom_fall2.png', W, H, 3), fcell('maelstrom_fall3.png', W, H, 5)]
    out = I.new('RGBA', (2560, 2160))
    for i, s in enumerate(tiles):
        out.paste(I.fromarray(s).resize((1280, 720), I.NEAREST), ((i % 2) * 1280, (i // 2) * 720))
    out.save(os.path.join(OUT, 'preview-scene.png'))


if __name__ == '__main__':
    what = sys.argv[1:] or ['maelstrom', 'golden', 'blood', 'woodblock']
    if 'maelstrom' in what:
        maelstrom()
    if 'golden' in what:
        golden(); golden_deck()
    if 'blood' in what:
        blood()
    if 'woodblock' in what:
        woodblock()
    if len(what) == 4:
        json.dump(MAN, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1)
        preview(); preview_scene()
    print('ok')
