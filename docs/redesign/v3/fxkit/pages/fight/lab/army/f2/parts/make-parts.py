# f2: copies the army pieces this flow uses into parts/ (never edits the originals) and registers each as window.PARTS.<id>.
# Re-run: python3 parts/make-parts.py (from army/f2). Every patch is listed here.
import re, os, shutil
A = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(A, 'f2', 'parts')
def part(src, pid, extra=()):
    s = open(os.path.join(A, src)).read()
    s = s.replace('window.PIECE =', 'window.PARTS.%s =' % pid).replace('window.PIECE=', 'window.PARTS.%s=' % pid)
    s = s.replace("chest('r2a'", "chest('r2d'")
    for a, b in extra:
        assert a in s, (src, a); s = s.replace(a, b)
    open(os.path.join(OUT, pid + '.js'), 'w').write('/* f2 copy of army/%s (credit: its soldier). Patched by make-parts.py. */\nwindow.PARTS = window.PARTS || {};\n' % src + s)
part('b15/piece.js', 'b15', [("'type-' + k + '.png'", "'parts/b15/type-' + k + '.png'"), ("location.search.match(/only=(\\w+)/)", "'?only=kraken'.match(/only=(\\w+)/)")])
part('b11/piece.js', 'b11')
part('b10/piece.js', 'b10', [('drawCounter(c, t, k);', 'if (!window.F2_NOCOUNTER) drawCounter(c, t, k);   /* f2: the flow draws ONE counter for the whole climb */')])
part('b14/piece.js', 'b14', [("'art/' + n + '.png'", "'parts/b14art/' + n + '.png'")])
part('b02/piece.js', 'b02')
part('b03/piece.js', 'b03', [('var GEM5 = [42, 58], GEM6 = [49, 61];', 'var GEM5 = [40, 36], GEM6 = [40, 38];   /* f2: the r2d gem (was r2a) */')])
import re as _re
_s = open(os.path.join(OUT, 'b03.js')).read().replace('CX4 - 51 + GEM6', 'CX4 - 40 + GEM6').replace('cb - 94 + GEM6', 'cb - 68 + GEM6'); open(os.path.join(OUT, 'b03.js'), 'w').write(_s)
part('w1/piece.js', 'w1', [('    SKYG = grey(SKY); FGG = grey(FG);', '    if (TI.n === \'MYTHICAL\') {   /* f2: b13\'s verdict "a MYTHICAL weapon on a noon deck loses the tier\'s world": the same stage at NIGHT under the kraken\'s moon */\n      var NB = [\'#08061A\', \'#0E0820\', \'#160A28\', \'#200C2E\', \'#2E0E34\', \'#421238\', \'#5C163A\', \'#7A1C3E\', \'#9A2444\'], ny0 = 0; g.clearRect(0, 0, 640, 360);\n      for (var ni = 0; ni < NB.length; ni++) { var ny1 = R(HZ * Math.pow((ni + 1) / NB.length, 0.8)); px(g, 0, ny0, 640, ny1 - ny0, NB[ni]); if (ni > 0) for (var nx = 0; nx < 640; nx += 2) if (hash(nx, ni) < 0.5) px(g, nx + (ny0 & 1), ny0 - 1, 1, 1, NB[ni]); ny0 = ny1; }\n      for (var st = 0; st < 140; st++) { var sx0 = hash(st, 71) * 640, sy0 = hash(st, 72) * 120; px(g, sx0, sy0, 1, 1, st % 5 ? \'#6A5A8A\' : \'#F4E6C8\'); }\n      [[44, \'#2A1238\'], [36, \'#3A1844\'], [29, \'#5A2A52\'], [24, \'#F4E6C8\']].forEach(function (s) { disc(g, 470, 58, s[0], s[1]); });\n      px(g, 462, 50, 5, 4, \'#DCCBA8\'); px(g, 476, 62, 6, 4, \'#DCCBA8\'); px(g, 468, 68, 3, 2, \'#DCCBA8\');\n      var NS = [\'#5A1636\', \'#3E102C\', \'#2C0C24\', \'#200A1E\', \'#18081A\'];\n      for (ni = 0; ni < 70; ni++) { var nyy = HZ + ni, nk = Math.min(NS.length - 1, Math.floor(Math.pow(ni / 60, 0.7) * NS.length)); px(g, 0, nyy, 640, 1, NS[nk]); }\n      for (ni = 0; ni < 120; ni++) { var ngx = 470 + (hash(ni, 31) - 0.5) * (20 + ni * 0.9), ngy = HZ + 2 + Math.pow(hash(ni, 32), 1.4) * 60, ngw = 2 + R(hash(ni, 33) * 6); px(g, ngx, ngy, ngw, 1, ni % 3 ? \'#F4E6C8\' : \'#C86A8A\'); }\n      var nd = f.getImageData(0, 0, 640, 360), na = nd.data; for (var np = 0; np < na.length; np += 4) { if (na[np + 3] < 8) continue; na[np] = R(na[np] * 0.52 + 10); na[np + 1] = R(na[np + 1] * 0.42 + 4); na[np + 2] = R(na[np + 2] * 0.58 + 16); } f.putImageData(nd, 0, 0);\n    }\n    SKYG = grey(SKY); FGG = grey(FG);'), ("var TI = TIERS[(Q.tier || window.W1_TIER || '').toUpperCase()]", "TIERS.LEGENDARY = { n: 'LEGENDARY', p: 0.028160, base: 1100, id: 'legendary', name: 'NOONBLADE', c: '#FFD23C', hi: '#FFF0B0', mid: '#FFB020', lo: '#8A4A08', ink: '#1A0E04', k: 1 };\n  var TI = TIERS[(window.W1_TIER || '').toUpperCase()]")])
shutil.copy(os.path.join(A, 'w1/weapon.js'), os.path.join(OUT, 'weapon.js'))
print('ok')
