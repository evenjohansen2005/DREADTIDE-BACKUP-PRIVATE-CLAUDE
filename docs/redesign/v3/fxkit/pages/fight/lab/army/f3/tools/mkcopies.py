# mkcopies.py (f3): builds f3/m/<piece>/ = a copy of a round-2 piece with f3's fixes, WITHOUT touching the original folder.
# Each copy's index.html gets <base href="../../../<src>/"> so the piece still finds its own art and the shared stage; only piece.js is ours.
# Every replacement must match exactly the stated number of times (asserted), so the list below IS the record of what f3 changed.
import os, re, sys
ARMY = '/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/army'
M = ARMY + '/f3/m'; ABS = '/fxkit/pages/fight/lab/army/f3/'
def copy(name, src, edits, page=None, extra_head='', extra_scripts=''):
    d = os.path.join(M, name); os.makedirs(d, exist_ok=True)
    s = open(os.path.join(ARMY, src, 'piece.js')).read()
    for e in edits:
        old, new, n = e if len(e) == 3 else (e[0], e[1], 1)
        if old.startswith('re:'):
            s2, k = re.subn(old[3:], new, s)
        else:
            k = s.count(old); s2 = s.replace(old, new)
        if n is not None and k != n: sys.exit('%s: %r matched %d (want %d)' % (name, old[:60], k, n))
        s = s2
    open(os.path.join(d, 'piece.js'), 'w').write('/* f3 COPY of army/%s/piece.js with f3 edits (tools/mkcopies.py lists every one). */\n' % src + s)
    h = open(os.path.join(ARMY, src, page or 'index.html')).read()
    base = '../../../%s/' % src
    if '<base href="../">' in h: h = h.replace('<base href="../">', '<base href="%s">' % base)
    else: h = h.replace('<head>', '<head><base href="%s">' % base, 1)
    assert h.count('src="piece.js"') == 1, name
    h = h.replace('src="piece.js"', 'src="%sm/%s/piece.js"' % (ABS, name))
    if extra_scripts: h = h.replace('<script src="%sm/%s/piece.js"' % (ABS, name), extra_scripts + '<script src="%sm/%s/piece.js"' % (ABS, name))
    open(os.path.join(d, 'index.html'), 'w').write(h)
    print('ok', name)

R2D1 = '/fxkit/pages/fight/lab/chestswarm/r2d/ladder-1.png'
# b15: the KRAKEN'S chest arrives as the r2d ladder's own rung 1 (the chest every later shot climbs), not a14's separate kraken skin
copy('b15', 'b15', [("TYPES.forEach(function (k) { load(k, 'type-' + k + '.png'); });", "TYPES.forEach(function (k) { load(k, k === 'kraken' ? '%s' : 'type-' + k + '.png'); });" % R2D1)])
# b11: the seals on the KRAKEN'S chest skin (r2d) instead of r2a
copy('b11', 'b11', [("'r2a'", "'r2d'", None)])
# b10: r2d skin; the docked counter shows the flow's real luck (x311,040, b12's number) instead of b10's stand-in x48
copy('b10', 'b10', [("'r2a'", "'r2d'", 2), ("word('x48'", "word('x1,000'", 1)])
# b01: its EPIC/LEGENDARY/crowned chest sprites rebuilt from r2d (f3/art/b01/)
copy('b01', 'b01', [("load('epic', 'epic.png'), load('leg_body', 'leg_body.png'), load('leg_crowned', 'leg_crowned.png'), load('crown', 'crown.png')",
                     "load('epic', '%sart/b01/epic.png'), load('leg_body', '%sart/b01/leg_body.png'), load('leg_crowned', '%sart/b01/leg_crowned.png'), load('crown', '%sart/b01/crown.png')" % (ABS, ABS, ABS, ABS), 1)])
# b04: r2d skin; the leftover paper is ripped away 700 ms earlier and in 300 ms (verdict: "still for ~1 s"); the torn rim reads as PAPER (white fibres in the bone lip);
#      ?nocnt hides its counter (used to bake the MYTHICAL frame for the break)
copy('b04', 'b04', [("'r2a'", "'r2d'", 2), ("rip: 7300, sealSlam: 7560", "rip: 6600, sealSlam: 6860", 1),
                     ("seg(t, T.rip, T.rip + 420)", "seg(t, T.rip, T.rip + 300)", 1), ("260 * E.in(seg(t, T.rip, T.rip + 380))", "260 * E.in(seg(t, T.rip, T.rip + 300))", 1),
                     ("else if ((R > 0 && de < rr + lip[b]) || (wc > 0 && dc < wc + 1.6)) c = 2;", "else if ((R > 0 && de < rr + lip[b]) || (wc > 0 && dc < wc + 1.6)) c = (((X * 73) ^ (y * 151)) % 5 === 0 || ((X * 31 + y * 17) % 7 === 0)) ? 4 : 2;", 1),
                     ("px.fillStyle = css(cls === 2 ? BONE : INK);", "px.fillStyle = cls === 4 ? '#FFFBF0' : css(cls === 2 ? BONE : INK);", 1),
                     ("function counter(x, t, mode) {", "function counter(x, t, mode) { if (/nocnt/.test(location.search)) return;", 1),
                     # owner 190: LUCK is the chest's luck: x1,000 (the KRAKEN'S chest) until MYTHICAL lands, then x2,000 (the counter's own pop at 6500)
                     ("    B.cntN = [textArt('LUCK', 11, GREEN, INK), textArt('x311,040', 24, GREEN, INK)];", "    B.cntN = [textArt('LUCK', 11, GREEN, INK), textArt('x1,000', 24, GREEN, INK)]; B.cntN2 = [textArt('LUCK', 11, GREEN, INK), textArt('x2,000', 24, GREEN, INK)];", 1),
                     ("dilate(textArt('x311,040', 24, BONE, INK), RED, 1)", "dilate(textArt('x1,000', 24, BONE, INK), RED, 1)", 1),
                     ("var C = mode === 'w' ? B.cntW : B.cntN;", "var C = mode === 'w' ? B.cntW : t >= 6500 ? B.cntN2 : B.cntN;", 1)])
# w2 at CALAMITY: the KRAKEN'S chest (r2d rung 7, lid seam row 31) and the CALAMITY night world (calworld.js) instead of the noon deck; snow for life
copy('w2', 'w2', [("var ONE_IN = R(1 / (TI.p * GP[GI]));", "var ONE_IN = 20000;   /* f3, owner 190: 1 in N = the final LUCK (x1,000 KRAKEN'S x2 MYTHICAL x10 CALAMITY); the grade is not in it */", 1),("im = STAGE.chest('r2a', rung)", "im = STAGE.chest('r2d', rung)", 1), ("seam = { 5: 58, 6: 59, 7: 60 }[rung]", "seam = { 5: 24, 6: 27, 7: 31 }[rung]", 1),
                  ("SKY = mk(); var g = SKY.getContext('2d');", "SKY = F3CAL(px, disc, hash, R); var g = SKY.getContext('2d'); if (0) {", 1),
                  ("    FG = mk(); var f = FG.getContext('2d');", "    }\n    FG = mk(); var f = FG.getContext('2d');", 1),
                  (r"re:\n    var d = f\.getImageData\(0, 0, 640, 360\), a = d\.data; for \(var p = 0;[^\n]*\n", "\n    F3RELIT(f);\n", 1),
                  ("var drift = R(t / 400) % 640;", "var drift = 0;", 1), ("drift = R(tw / 300) % 640;", "drift = 0;", 1),
                  ("    stormKnot(g, t, CX + 28, 16);", "    F3SNOW(g, t, 320, 180, 70); stormKnot(g, t, CX + 28, 16);", 1),
                  ("    g.drawImage(fg, HSX, HSY, 214, 120, 0, 0, 214, 120);", "    g.drawImage(fg, HSX, HSY, 214, 120, 0, 0, 214, 120); if (!fz) F3SNOW(g, tw, 214, 120, 40);", 1)],
     page='cal/index.html', extra_scripts='<script src="%sm/calworld.js"></script>' % ABS)
# b06 and b08: copies for the v2 fixes (see below when edits are added)
# b06: THE BREAK shatters b04's MYTHICAL picture (the verdict: "the MYTHICAL frame is the soldier's own"): art/myth-b04.png is b04's hold
#      (4 frames, 2nd-darkest per pixel = no rain or flying scraps), moved up 40 art px so b04's gem sits on b06's screen point L; b06 adds its own
#      rain, embers, chest and gem life on top; no MYTHICAL word (b04's seal was the word). The counter docks top-left, where b04 had it.
copy('b06', 'b06', [
  ("  var A = {}, IMG = null, U = null, MB = null;", "  var A = {}, IMG = null, U = null, MB = null;\n  var F3IMG = new Image(); F3IMG.src = '/fxkit/pages/fight/lab/army/f3/art/myth-b04.png';\n  (function hook() { if (!window.PIECEAPI) return setTimeout(hook, 5); var r0 = window.PIECEAPI.ready; window.PIECEAPI.ready = function () { return r0() && !!A.bakeMs; }; })();", 1),
  ("    init: function (S) {", "    init: function (S) { var self = this; if (!F3IMG.complete || !F3IMG.width) { setTimeout(function () { self.init(S); }, 30); return; }", 1),
  ("    x.drawImage(A.sky[Math.floor(t / 90) % 12], 0, 0);", "    x.drawImage(F3IMG, 0, 0);", 1),
  ("    x.drawImage(A.ship, 0, 0);\n", "", 1),
  ("    x.drawImage(A.wordM.c, LX - (A.wordM.w >> 1), 155);\n", "", 1),
  ("A.num = bakeText('x311,040'", "A.num = bakeText('x2,000'", 1), ("A.numC = bakeText('x311,040'", "A.numC = bakeText('x20,000'", 1),
  ("      A.luck = bakeText('LUCK', 14, [G.a, G.b], [G.line]);", "      A.luck = bakeText('LUCK', 14, [G.a, G.b], [G.line]); CNT.x = A.luck.w + 5 + (A.num.w >> 1) - 6 + 2; CNT.y = 8 + (A.num.h >> 1);", 1)])
# b08: break the teal monotone with a second light: cold MOONLIGHT shafts falling diagonally from the top-left through the cathedral (foam #E8FFF9 on
#      the wall faces, pale teal stipple in the air), drifting slowly; sparkles of foam twinkle on the frozen walls. Palette stays navy/teal/foam.
copy('b08', 'b08', [
  ("B.cnt = 'x311,040'.split('');", "B.cnt = 'x20,000'.split('');", 1),
  ("        buf[y * W + x] = c;\n      }\n    }\n    // cracks in the walls after the word lands",
   "        var msh = ((x + y * 0.62 + t * 0.012) % 74 + 74) % 74, inSh = msh < 11 && y < 165;\n"
   "        if (inSh) { var ef = 1 - msh / 11; if (dw && dw.de < 14) c = dw.de < 5 ? U.F : (dith(x, y, 0.55 * ef + 0.2) ? U.T2 : c); else if (dw) { if (dith(x, y, 0.35 * ef)) c = U.T2; } else if (!tw2 && y < 150 && dith(x, y, 0.18 * ef * (1 - y / 165))) c = U.N5; }\n"
   "        if (dw && h2(x * 7 + R(t / 260), y * 3) > 0.9965) c = U.F;\n"
   "        buf[y * W + x] = c;\n      }\n    }\n    // cracks in the walls after the word lands", 1)])
# b12: the luck builds under the KRAKEN'S night (b15's moonlit world) instead of a sudden dusk: a navy night wash over the deck layers until the
#      counter docks (11 s); then the climb brings the light back (night -> b11's spotlight -> b10's pre-dawn deck -> b14's sunrise gold).
# b12 (owner 188, "the BIG luck in the middle"): every rise is a BIG CENTRE moment. The centre layouts are ~1.2-1.9x b12's: x1 and x20 on one
#      line at 36/44 art px (144/176 screen px tall), x360 50, x4,320 60, x311,040 76 art px = about 1,000 screen px wide. Reels, causes and pops are b12's (honest).
copy('b12', 'b12', [
  ("    { c: 1500, h: 2250, m: 20, tag: 'x20', label: \"KRAKEN'S CHEST\", st: 'cream', src: 'chest' },\n    { c: 3360, h: 3950, m: 3, tag: 'x3', label: 'THUNDERSTRUCK', st: 'ice', src: 'chest' },\n    { c: 4560, h: 5150, m: 6, tag: 'x6', label: 'THUNDERSTRUCK', st: 'ice', src: 'chest' },\n    { c: 5760, h: 6350, m: 12, tag: 'x12', label: 'THUNDERSTRUCK', st: 'ice', src: 'chest' },\n    { c: 7480, h: 8250, m: 72, tag: 'x72', label: 'KRAKEN-KISSED', st: 'cream', src: 'arm' }",
   "    { c: 1500, h: 2250, m: 1000, tag: 'x1,000', label: \"KRAKEN'S CHEST\", st: 'cream', src: 'chest' }", 1),
  ("var IGNITE = 18050, FINAL = 311040,", "var IGNITE = 18050, FINAL = 1000,", 1),
  ("    1: { m: 0, F: 16, lF: 15, ly: 22, ny: 22, cl: 9, cx: 160 },\n    2: { m: 0, F: 21, lF: 18, ly: 24, ny: 24, cl: 11, cx: 160 },\n    3: { m: 1, F: 32, lF: 10, ly: 12, ny: 37, cl: 8, cx: 160 },\n    4: { m: 1, F: 35, lF: 11, ly: 16, ny: 45, cl: 9, cx: 160 },\n    5: { m: 1, F: 46, lF: 12, ly: 19, ny: 57, cl: 11, cx: 160 },",
   "    1: { m: 0, F: 36, lF: 28, ly: 46, ny: 46, cl: 13, cx: 160 },\n    2: { m: 0, F: 44, lF: 30, ly: 50, ny: 50, cl: 14, cx: 160 },\n    3: { m: 1, F: 50, lF: 13, ly: 13, ny: 52, cl: 10, cx: 160 },\n    4: { m: 1, F: 60, lF: 14, ly: 13, ny: 60, cl: 11, cx: 160 },\n    5: { m: 1, F: 76, lF: 16, ly: 12, ny: 72, cl: 13, cx: 160 },", 1),
  ("      layer(c, img('deck-ship')); layer(c, img('deck-deck')); layer(c, img('deck-us'));\n",
                     "      layer(c, img('deck-ship')); layer(c, img('deck-deck')); layer(c, img('deck-us'));\n      if (t < 11000) { c.fillStyle = K.hexA('#070B24', 0.55); c.fillRect(0, 0, AW, AH); c.fillStyle = '#E8E0C8'; for (var si = 0; si < 40; si++) { var sx = (si * 73) % AW, sy = (si * 37) % 60; if (((si * 13 + (t / 400 | 0)) % 9) !== 0) c.fillRect(sx, sy, 1, 1); } }\n", 1)])
