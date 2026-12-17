# tournament/kinds.py: the creature designs for fishlab.py. Each kind is a function(chunk) that builds its parts and returns the half extent to frame.
import math
from mathutils import Vector
import fishlab as F
from fishlab import hexl, mixc, sstep, Body, fin, eye, blob, tube, cone


def shark(chunk=1.0):
    """Ironhead Shark (Epic): a reef shark that rams ships. A riveted iron ram helm over the snout, a gold band, a lamp-yellow slit eye in the visor."""
    L = 1.7
    sp = {'L': L, 'chunk': chunk, 'nose': 0.10, 'nt': 2.1, 'nb': 2.7,
          'top': [(0, .110), (.10, .150), (.22, .178), (.36, .172), (.52, .132), (.70, .080), (.86, .042), (1, .026)],
          'bot': [(0, .080), (.10, .112), (.22, .130), (.36, .122), (.52, .094), (.70, .058), (.86, .034), (1, .024)],
          'wid': [(0, .095), (.10, .128), (.22, .142), (.36, .130), (.52, .098), (.70, .058), (.86, .030), (1, .015)],
          'mid': [(0, -.012), (.2, 0), (.6, .004), (.85, .016), (1, .034)]}
    B = Body(sp); back = hexl('#3B5878'); back2 = hexl('#27405E'); belly = hexl('#EEF4FA'); mark = hexl('#1D3048')

    def skin(s, v, side, z):
        edge = -0.16 + 0.07 * math.sin(s * 15 + 1) * sstep(.25, .4, s) + 0.20 * sstep(.75, 1, s)      # the belly line: a slow saw wave, anime style
        c = mixc(belly, mixc(back, back2, sstep(.2, .9, v)), sstep(edge - .012, edge + .012, v))
        for k in range(5):                                                                                                 # five blade marks falling from the back
            s0 = .40 + k * .095; w = .020 - k * .002; d = abs(s - s0 - (1 - v) * .035)
            c = mixc(mark, c, sstep(w * (v - .15) / .85 - .004, w * (v - .15) / .85 + .004, d) if v > .15 else 1.0)
        return c
    B.build('body', paintfn=skin, NS=260, NA=128)

    # fins: (s, z) outlines in body units. Sharp, swept, a notch in the dorsal: read as "fast and dangerous"
    c = chunk; fc = hexl('#2C4666'); ft = hexl('#16263A')
    fcol = lambda u, t: mixc(fc, ft, sstep(.35, 1, t))
    zt = B.ztop; zb = B.zbot
    fin('dorsal', L, [(.34, zt(.34) - .02), (.56, zt(.56) - .02)], [(.34, zt(.34) - .02), (.43, zt(.4) + .13 * c), (.555, zt(.5) + .235 * c), (.565, zt(.5) + .10 * c), (.535, zt(.54) + .035), (.56, zt(.56) - .02)], th=(.022, .003), rays=0, col=fcol)
    fin('dorsal2', L, [(.76, zt(.76) - .012), (.84, zt(.84) - .01)], [(.76, zt(.76) - .012), (.815, zt(.8) + .05 * c), (.875, zt(.84) + .058 * c), (.85, zt(.84) + .012), (.84, zt(.84) - .01)], th=(.012, .002), col=fcol)
    fin('anal', L, [(.74, zb(.74) + .012), (.82, zb(.82) + .01)], [(.74, zb(.74) + .012), (.80, zb(.8) - .04 * c), (.865, zb(.84) - .05 * c), (.84, zb(.84) - .008), (.82, zb(.82) + .01)], th=(.012, .002), col=fcol)
    zr = B.mid(1.0)                                                                                                        # the tail: a tall upper blade, a short lower one
    fin('tail', L, [(.975, zr - .022), (.975, zr + .022)], [(.975, zr - .022), (1.05, zr - .10 * c), (1.11, zr - .185 * c), (1.075, zr - .05), (1.06, zr + .01), (1.10, zr + .10 * c), (1.20, zr + .24 * c), (1.265, zr + .335 * c), (1.16, zr + .10 * c), (1.05, zr + .045), (.975, zr + .022)],
        th=(.016, .003), col=fcol, NU=70)
    for sd in (1, -1):
        y = B.surf(.33, zb(.33) + .05)
        fin('pec%d' % sd, L, [(.27, zb(.3) + .05), (.39, zb(.38) + .04)], [(.27, zb(.3) + .05), (.36, zb(.3) - .07 * c), (.50, zb(.3) - .20 * c), (.535, zb(.3) - .225 * c), (.47, zb(.3) - .08 * c), (.41, zb(.38) + .0), (.39, zb(.38) + .04)],
            th=(.018, .003), y0=y - .01, roll=38, side=sd, col=fcol)
        fin('pel%d' % sd, L, [(.62, zb(.62) + .02), (.68, zb(.68) + .02)], [(.62, zb(.62) + .02), (.67, zb(.65) - .04 * c), (.725, zb(.68) - .055 * c), (.70, zb(.68)), (.68, zb(.68) + .02)], th=(.010, .002), y0=B.surf(.65, zb(.65) + .02) - .006, roll=30, side=sd, col=fcol)

    # the iron ram helm: a shell standing off the snout, cut back in a slant, gold band at its edge, a dark visor slot with the eye in it
    iron = hexl('#7C8794'); iron2 = hexl('#4A535F'); gold = hexl('#F2B632'); s_end = 0.235

    def helm(s, v, side, z):
        cc = mixc(iron, iron2, sstep(.1, -.6, v))
        for sx in (.075, .155): cc = mixc(hexl('#20252D'), cc, sstep(.0022, .0036, abs(s - sx)))                              # plate seams
        cc = mixc(hexl('#20252D'), cc, sstep(.012, .022, abs(v - .62)) if s > .075 else 1.0)
        cc = mixc(cc, hexl('#0B0D12'), (1 - sstep(.085, .10, abs(v - .30) + max(0, abs(s - .138) - .050) * 2.2)))           # visor slot
        return cc
    h = B.build('helm', s0=-0.004, s1=s_end, grow=.010, arc=104, cls='metal', paintfn=helm, NS=120, NA=128); so = h.modifiers.new('so', 'SOLIDIFY'); so.thickness = .018 * L; so.offset = 1
    hb = B.build('helmband', s0=s_end - .028, s1=s_end + .004, grow=.020, arc=108, cls='gold', paintfn=lambda s, v, sd, z: gold, NS=6, NA=64); so = hb.modifiers.new('so', 'SOLIDIFY'); so.thickness = .016 * L; so.offset = 1
    hr = B.build('helmridge', s0=.01, s1=s_end - .02, grow=.024, arc=9, cls='gold', paintfn=lambda s, v, sd, z: gold, NS=30, NA=8); so = hr.modifiers.new('so', 'SOLIDIFY'); so.thickness = .016 * L; so.offset = 1
    for sd in (1, -1):
        for k in range(6):                                                                                                 # rivets along the lower rim and before the band
            s = .035 + k * .031; cz, t, b, w = B.sect(s); z = cz - b * .12
            blob('riv', B.P(s, z, sd, .028), .012 * L, col='#D9DEE6', cls='metal', n=5, sides=8)
        for k in range(4):
            s = s_end - .048; cz, t, b, w = B.sect(s); z = cz + t * (.80 - k * .30)
            blob('riv', B.P(s, z, sd, .028), .012 * L, col='#D9DEE6', cls='metal', n=5, sides=8)
        cz, t, b, w = B.sect(.135); ze = cz + t * .30; pe = B.P(.138, ze, sd, .012)
        eye('eye%d' % sd, pe, .030 * L * chunk ** .5, (-.25, sd, .12), hexl('#FFD23E'), ir=2.0, pw=.16, ph=.66, glow=True)
    # the ram: a blunt gold-tipped iron prow
    cz, t, b, w = B.sect(.0); tube('ram', [Vector(((-.5 + .03) * L, 0, (cz + .035) * L)), Vector(((-.5 - .03) * L, 0, (cz + .05) * L)), Vector(((-.5 - .085) * L, 0, (cz + .085) * L))], [.034 * L, .026 * L, .006 * L], col='#F2B632', cls='gold', sides=10)

    # the mouth: under the helm, a dark cut with a row of teeth
    for sd in (1, -1):
        pts = []
        for k in range(9):
            s = .030 + k * .026; cz, t, b, w = B.sect(s); z = cz - b * (.42 + .26 * sstep(0, 8, k) - .14 * sstep(5, 8, k)); pts.append(B.P(s, z, sd, .001))
        tube('mouth%d' % sd, pts, [.007 * L] * 9, col='#14080C', cls='dark', sides=6)
        for k in range(1, 8):
            p = pts[k]; cone('tooth', p + Vector((0, 0, .002 * L)), p + Vector((.006 * L, sd * .004 * L, -.040 * L * (1 if k % 2 else .7))), .011 * L, col='#FFFFFF')
        for k in range(4):                                                                                                 # gill slits behind the band
            s = s_end + .035 + k * .026; cz, t, b, w = B.sect(s)
            tube('gill', [B.P(s + .012 * j, cz + t * (.34 - .30 * j), sd, .0005) for j in range(4)], [.0028 * L, .0046 * L, .0046 * L, .0028 * L], col='#1B2C42', cls='dark', sides=5)
    return (L * .5 * 1.62, L * .5 * (.78 + .30 * chunk))


KINDS = {'shark': shark}
